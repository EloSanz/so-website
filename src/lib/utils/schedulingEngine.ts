import { SchedulingExercise } from '@/lib/data/practice/scheduling';

export type ProcessState = 'New' | 'Ready' | 'Running' | 'Blocked' | 'Terminated';

export type RoutineCode = 1 | 2 | 3 | 4 | 5 | 6;

export interface GanttSlice {
    /** Start time (multiple of 5) */
    start: number;
    /** End time (start + 5) */
    end: number;
    /** What runs on CPU during [start, end) */
    cpuKind: 'idle' | 'so' | 'proc';
    cpuProcess?: 'A' | 'B' | 'C';
    soRoutine?: RoutineCode;
    /** Active I/O per channel during [start, end) */
    ioA?: 'A' | 'B' | 'C';
    ioB?: 'A' | 'B' | 'C';
    /** Snapshot of process states at end of slice */
    states: Record<'A' | 'B' | 'C', ProcessState>;
    /** Current priorities at end of slice */
    priorities: Record<'A' | 'B' | 'C', number>;
    /** Ready queue ordered by priority */
    readyQueue: Array<{ id: 'A' | 'B' | 'C'; priority: number }>;
    /** Human-readable explanation for this 5u slice */
    eventNote: string;
}

export interface SchedulingSimulationResult {
    slices: GanttSlice[];
    totalTime: number;
    finishTimes: Record<'A' | 'B' | 'C', number>;
}

interface SimProc {
    id: 'A' | 'B' | 'C';
    arrival: number;
    initialPriority: number;
    priority: number;
    state: ProcessState;
    burstIdx: number;
    remainingInBurst: number;
    quantumUsed: number;
    totalExec: number;
    totalBlocked: number;
    lastCpuBurst: number;
    readySince: number;
    ioDonePending: boolean;
    ioChannelPending?: 'A' | 'B';
}

function calcPriority(
    key: SchedulingExercise['priorityFormulaKey'],
    p: SimProc
): number {
    if (key === 'ej1') {
        return p.initialPriority + p.totalBlocked * 2;
    }
    if (key === 'catalano-1c2025') {
        return p.initialPriority + p.totalBlocked / 2;
    }
    if (key === 'villamayor-1c2025') {
        return p.initialPriority + p.totalExec;
    }
    if (key === 'rivalta-1c2025') {
        return p.initialPriority + p.lastCpuBurst / 2;
    }
    return p.initialPriority + p.totalExec + Math.floor(p.totalBlocked / 2);
}

/**
 * Simulates the OS scheduling exercise in 5u discrete ticks, following:
 * - Atomic OS routines with configurable durations
 * - Round Robin with dynamic priorities (lower number = higher priority), optional preemption
 * - Channel A interrupt has priority over Channel B
 */
export function simulateSchedulingExercise(
    exercise: SchedulingExercise
): SchedulingSimulationResult {
    const STEP = 5;
    const procOrder: Array<'A' | 'B' | 'C'> = exercise.processes.map((p) => p.id);
    const procs = {} as Record<'A' | 'B' | 'C', SimProc>;
    for (const id of ['A', 'B', 'C'] as const) {
        const spec = exercise.processes.find((p) => p.id === id);
        procs[id] = spec
            ? makeSimProc(spec)
            : {
                  id,
                  arrival: Infinity,
                  initialPriority: 999,
                  priority: 999,
                  state: 'Terminated',
                  burstIdx: 0,
                  remainingInBurst: 0,
                  quantumUsed: 0,
                  totalExec: 0,
                  totalBlocked: 0,
                  lastCpuBurst: 0,
                  readySince: Infinity,
                  ioDonePending: false
              };
    }

    const finishTimes: Record<'A' | 'B' | 'C', number> = { A: 0, B: 0, C: 0 };

    // Active OS routine state
    let activeRoutine: {
        code: RoutineCode;
        procId: 'A' | 'B' | 'C';
        remaining: number;
    } | null = null;

    // Active CPU process
    let runningProc: 'A' | 'B' | 'C' | null = null;

    // Channels state
    const channelActive: Record<'A' | 'B', { procId: 'A' | 'B' | 'C'; remaining: number } | null> = {
        A: null,
        B: null
    };
    const channelQueue: Record<'A' | 'B', Array<'A' | 'B' | 'C'>> = {
        A: [],
        B: []
    };

    // Track admitted processes (for Routine 1)
    const admitted: Record<'A' | 'B' | 'C', boolean> = { A: false, B: false, C: false };

    const slices: GanttSlice[] = [];
    let t = 0;
    const MAX_T = 450;

    const recalcReadyPriorities = () => {
        for (const id of procOrder) {
            if (procs[id].state === 'Ready') {
                procs[id].priority = calcPriority(exercise.priorityFormulaKey, procs[id]);
            }
        }
    };

    const getOrderedReady = (): SimProc[] => {
        return procOrder
            .map((id) => procs[id])
            .filter((p) => p.state === 'Ready')
            .sort((a, b) => {
                if (a.priority !== b.priority) return a.priority - b.priority;
                if (a.readySince !== b.readySince) return a.readySince - b.readySince;
                return a.id.localeCompare(b.id);
            });
    };

    const startNextIOOnChannel = (ch: 'A' | 'B') => {
        if (channelActive[ch] || channelQueue[ch].length === 0) return;
        const nextId = channelQueue[ch].shift()!;
        const p = procs[nextId];
        channelActive[ch] = {
            procId: nextId,
            remaining: p.remainingInBurst
        };
    };

    const allTerminated = () => procOrder.every((id) => procs[id].state === 'Terminated');

    while (!allTerminated() && t < MAX_T) {
        // 1. Decide what occupies CPU during [t, t + STEP) if no atomic routine
        let note = '';

        // Preemptive check: if a process is running and preemption is enabled,
        // check if an I/O completion or arrival needs to be processed or a higher-priority Ready process preempts it.
        if (!activeRoutine && runningProc && exercise.preemptive) {
            const ioReadyA = procOrder.find(
                (id) => procs[id].ioDonePending && procs[id].ioChannelPending === 'A'
            );
            const ioReadyB = procOrder.find(
                (id) => procs[id].ioDonePending && procs[id].ioChannelPending === 'B'
            );
            const ioWinner = ioReadyA ?? ioReadyB;
            const newArrived = procOrder.find(
                (id) => !admitted[id] && procs[id].arrival <= t
            );
            const bestReady = getOrderedReady()[0];
            const runningPrio = procs[runningProc].priority;

            if (ioWinner) {
                activeRoutine = {
                    code: 5,
                    procId: ioWinner,
                    remaining: exercise.routineDurations[5]
                };
                note = `t=${t}: Interrupción fin de E/S (${procs[ioWinner].ioChannelPending}) → SO atiende Rutina 5 para ${ioWinner} (Bloqueado → Listo).`;
            } else if (newArrived) {
                activeRoutine = {
                    code: 1,
                    procId: newArrived,
                    remaining: exercise.routineDurations[1]
                };
                note = `t=${t}: Llegada de ${newArrived} → SO ejecuta Rutina 1 (${exercise.routineDurations[1]}u: Nuevo → Listo).`;
            } else if (bestReady && bestReady.priority < runningPrio) {
                const preemptedId: 'A' | 'B' | 'C' = runningProc;
                runningProc = null;
                activeRoutine = {
                    code: 3,
                    procId: preemptedId,
                    remaining: exercise.routineDurations[3]
                };
                note = `t=${t}: Desalojo por prioridad (${bestReady.id}:${bestReady.priority} < ${preemptedId}:${runningPrio}) → SO ejecuta Rutina 3 para ${preemptedId}.`;
            }
        }

        if (!activeRoutine && !runningProc) {
            // Priority of OS housekeeping when CPU is free:
            // (a) I/O completion interrupts (Routine 5): Channel A before Channel B
            const ioReadyA = procOrder.find(
                (id) => procs[id].ioDonePending && procs[id].ioChannelPending === 'A'
            );
            const ioReadyB = procOrder.find(
                (id) => procs[id].ioDonePending && procs[id].ioChannelPending === 'B'
            );
            const ioWinner = ioReadyA ?? ioReadyB;

            // (b) New process arrivals (Routine 1)
            const newArrived = procOrder.find(
                (id) => !admitted[id] && procs[id].arrival <= t
            );

            if (ioWinner) {
                activeRoutine = {
                    code: 5,
                    procId: ioWinner,
                    remaining: exercise.routineDurations[5]
                };
                note = `t=${t}: Interrupción fin de E/S (${procs[ioWinner].ioChannelPending}) → SO ejecuta Rutina 5 para ${ioWinner} (Bloqueado → Listo).`;
            } else if (newArrived) {
                activeRoutine = {
                    code: 1,
                    procId: newArrived,
                    remaining: exercise.routineDurations[1]
                };
                note = `t=${t}: Llegada de ${newArrived} → SO ejecuta Rutina 1 (${exercise.routineDurations[1]}u: Nuevo → Listo).`;
            } else {
                // (c) Dispatch highest-priority Ready process (Routine 2)
                const ready = getOrderedReady();
                if (ready.length > 0) {
                    const chosen = ready[0];
                    activeRoutine = {
                        code: 2,
                        procId: chosen.id,
                        remaining: exercise.routineDurations[2]
                    };
                    note = `t=${t}: Cola de listos [${ready
                        .map((r) => `${r.id}:${r.priority}`)
                        .join(', ')}] → SO despacha a ${chosen.id} con Rutina 2.`;
                } else {
                    note = `t=${t}: CPU ociosa esperando llegada o fin de E/S.`;
                }
            }
        }

        // Capture what runs during [t, t + STEP)
        let cpuKind: 'idle' | 'so' | 'proc' = 'idle';
        let cpuProcess: 'A' | 'B' | 'C' | undefined;
        let soRoutine: RoutineCode | undefined;

        if (activeRoutine) {
            cpuKind = 'so';
            cpuProcess = activeRoutine.procId;
            soRoutine = activeRoutine.code;
            if (!note) {
                note = `t=${t}: SO continúa Rutina ${activeRoutine.code} para ${activeRoutine.procId} (atómica).`;
            }
        } else if (runningProc) {
            cpuKind = 'proc';
            cpuProcess = runningProc;
            const p = procs[runningProc];
            note = `t=${t}: Proceso ${runningProc} ejecuta en CPU (${p.quantumUsed + STEP}/${exercise.quantum}u del quantum).`;
        }

        const ioAProc = channelActive.A?.procId;
        const ioBProc = channelActive.B?.procId;

        // 2. Advance time by STEP (5u)
        const nextT = t + STEP;

        // Update blocked time for all currently Blocked processes
        for (const id of procOrder) {
            if (procs[id].state === 'Blocked') {
                procs[id].totalBlocked += STEP;
            }
        }

        // Advance I/O channels
        for (const ch of ['A', 'B'] as const) {
            const active = channelActive[ch];
            if (active) {
                active.remaining -= STEP;
                if (active.remaining <= 0) {
                    const doneProc = procs[active.procId];
                    doneProc.ioDonePending = true;
                    doneProc.ioChannelPending = ch;
                    channelActive[ch] = null;
                    startNextIOOnChannel(ch);
                }
            }
        }

        // Advance CPU (routine or process)
        if (activeRoutine) {
            activeRoutine.remaining -= STEP;
            if (activeRoutine.remaining <= 0) {
                const code: RoutineCode = activeRoutine.code;
                const procId: 'A' | 'B' | 'C' = activeRoutine.procId;
                const p: SimProc = procs[procId];
                activeRoutine = null;

                if (code === 1) {
                    admitted[procId] = true;
                    p.state = 'Ready';
                    p.readySince = nextT;
                    recalcReadyPriorities();
                } else if (code === 2) {
                    p.state = 'Running';
                    p.quantumUsed = 0;
                    runningProc = procId;
                } else if (code === 3) {
                    p.state = 'Ready';
                    p.readySince = nextT;
                    p.quantumUsed = 0;
                    recalcReadyPriorities();
                } else if (code === 4) {
                    p.state = 'Blocked';
                    p.burstIdx += 1;
                    const ioBurst = exercise.processes.find((x) => x.id === procId)!.bursts[p.burstIdx];
                    p.remainingInBurst = ioBurst.duration;
                    const ch = ioBurst.channel ?? 'A';
                    channelQueue[ch].push(procId);
                    startNextIOOnChannel(ch);
                } else if (code === 5) {
                    p.ioDonePending = false;
                    p.ioChannelPending = undefined;
                    p.state = 'Ready';
                    p.readySince = nextT;
                    p.burstIdx += 1;
                    const nextCpu = exercise.processes.find((x) => x.id === procId)!.bursts[p.burstIdx];
                    p.remainingInBurst = nextCpu ? nextCpu.duration : 0;
                    recalcReadyPriorities();
                } else if (code === 6) {
                    p.state = 'Terminated';
                    finishTimes[procId] = nextT;
                }
            }
        } else if (runningProc) {
            const runId: 'A' | 'B' | 'C' = runningProc;
            const p: SimProc = procs[runId];
            p.remainingInBurst -= STEP;
            p.quantumUsed += STEP;
            p.totalExec += STEP;

            const spec = exercise.processes.find((x) => x.id === runId)!;
            if (p.remainingInBurst <= 0) {
                // Burst finished -> record last CPU burst and either Routine 4 (I/O next) or Routine 6 (finished!)
                p.lastCpuBurst = spec.bursts[p.burstIdx]?.duration ?? p.quantumUsed;
                const hasMore = p.burstIdx + 1 < spec.bursts.length;
                runningProc = null;
                if (hasMore) {
                    activeRoutine = {
                        code: 4,
                        procId: p.id,
                        remaining: exercise.routineDurations[4]
                    };
                } else {
                    activeRoutine = {
                        code: 6,
                        procId: p.id,
                        remaining: exercise.routineDurations[6]
                    };
                }
            } else if (p.quantumUsed >= exercise.quantum) {
                // Quantum expired -> Routine 3 (Running -> Ready)
                p.lastCpuBurst = p.quantumUsed;
                runningProc = null;
                activeRoutine = {
                    code: 3,
                    procId: p.id,
                    remaining: exercise.routineDurations[3]
                };
            }
        }

        const readySnap = getOrderedReady().map((r) => ({ id: r.id, priority: r.priority }));

        slices.push({
            start: t,
            end: nextT,
            cpuKind,
            cpuProcess,
            soRoutine,
            ioA: ioAProc,
            ioB: ioBProc,
            states: {
                A: procs.A.state,
                B: procs.B.state,
                C: procs.C.state
            },
            priorities: {
                A: procs.A.priority,
                B: procs.B.priority,
                C: procs.C.priority
            },
            readyQueue: readySnap,
            eventNote: note
        });

        t = nextT;
    }

    return {
        slices,
        totalTime: t,
        finishTimes
    };
}

function makeSimProc(spec: SchedulingExercise['processes'][number]): SimProc {
    return {
        id: spec.id,
        arrival: spec.arrival,
        initialPriority: spec.initialPriority,
        priority: spec.initialPriority,
        state: 'New',
        burstIdx: 0,
        remainingInBurst: spec.bursts[0]?.duration ?? 0,
        quantumUsed: 0,
        totalExec: 0,
        totalBlocked: 0,
        lastCpuBurst: 0,
        readySince: spec.arrival,
        ioDonePending: false
    };
}
