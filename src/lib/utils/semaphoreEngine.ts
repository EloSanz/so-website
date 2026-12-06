import { ProcessPrimitives, SemaphoreExercise, SemaphoreInit } from '@/lib/data/practice/semaphores';

export type ParsedOp = {
    type: 'P' | 'V';
    semaphore: string;
    raw: string;
};

export interface TraceStep {
    index: number;
    phase: 'init' | 'check' | 'P' | 'RC' | 'V' | 'blocked-attempt' | 'error' | 'done';
    activeProcess?: string;
    activeLineIndex?: number;
    activeSemaphore?: string;
    delta?: -1 | 1;
    semaphoreValues: Record<string, number>;
    executionOrder: string[];
    blockedProcesses: string[];
    readyProcesses: string[];
    bufferItems?: string[];
    message: string;
}

export interface CheckResult {
    ok: boolean;
    summary: string;
    details: string[];
    trace: TraceStep[];
}

/**
 * Parses a primitive cell like "P(sA)", "P(E)\nP(M)", or "V(M), V(D)".
 */
export function parsePrimitives(
    input: string,
    expectedType: 'P' | 'V'
): { ops: ParsedOp[]; error?: string } {
    const trimmed = input.trim();
    if (!trimmed) {
        return { ops: [] };
    }

    const parts = trimmed
        .split(/[\n,;]+/)
        .map((s) => s.trim())
        .filter(Boolean);

    const ops: ParsedOp[] = [];
    for (const part of parts) {
        const match = part.match(/^([PpVv])\s*\(\s*([A-Za-z_][A-Za-z0-9_]*)\s*\)$/);
        if (!match) {
            return {
                ops: [],
                error: `Sintaxis inválida "${part}". Usá el formato ${expectedType}(nombreSemaforo), por ejemplo ${expectedType}(M).`
            };
        }
        const type = match[1].toUpperCase() as 'P' | 'V';
        if (type !== expectedType) {
            return {
                ops: [],
                error: `Se esperaba una operación ${expectedType}() pero escribiste "${part}".`
            };
        }
        ops.push({
            type,
            semaphore: match[2],
            raw: `${type}(${match[2]})`
        });
    }

    return { ops };
}

function validateAndParse(
    exercise: SemaphoreExercise,
    semaphores: SemaphoreInit[],
    primitives: ProcessPrimitives[]
): {
    errors: string[];
    semMap: Record<string, number>;
    parsedByProcess: Record<string, { before: ParsedOp[]; after: ParsedOp[] }>;
} {
    const errors: string[] = [];
    const cleanedSems = semaphores
        .map((s) => ({ name: s.name.trim(), initialValue: s.initialValue }))
        .filter((s) => s.name.length > 0);

    if (cleanedSems.length === 0) {
        return {
            errors: ['Agregá al menos un semáforo con su valor inicial en la tabla de Semáforos.'],
            semMap: {},
            parsedByProcess: {}
        };
    }

    const semMap: Record<string, number> = {};
    for (const sem of cleanedSems) {
        if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(sem.name)) {
            errors.push(`Nombre de semáforo inválido: "${sem.name}". Usá letras y números sin espacios (ej: sA o M).`);
            continue;
        }
        if (sem.name in semMap) {
            errors.push(`El semáforo "${sem.name}" está duplicado en la tabla.`);
            continue;
        }
        if (!Number.isInteger(sem.initialValue) || sem.initialValue < 0) {
            errors.push(`El valor inicial de "${sem.name}" debe ser un entero mayor o igual a 0.`);
            continue;
        }
        semMap[sem.name] = sem.initialValue;
    }

    const parsedByProcess: Record<string, { before: ParsedOp[]; after: ParsedOp[] }> = {};
    for (const proc of exercise.processes) {
        const entry = primitives.find((p) => p.process === proc);
        const beforeRes = parsePrimitives(entry?.beforeRC ?? '', 'P');
        const afterRes = parsePrimitives(entry?.afterRC ?? '', 'V');

        if (beforeRes.error) {
            errors.push(`Proceso ${proc} (antes de RC): ${beforeRes.error}`);
        } else if (beforeRes.ops.length === 0) {
            errors.push(`Proceso ${proc}: falta definir al menos una primitiva P() antes de la acción.`);
        }

        if (afterRes.error) {
            errors.push(`Proceso ${proc} (después de RC): ${afterRes.error}`);
        } else if (afterRes.ops.length === 0) {
            errors.push(`Proceso ${proc}: falta definir al menos una primitiva V() después de la acción.`);
        }

        for (const op of [...beforeRes.ops, ...afterRes.ops]) {
            if (!(op.semaphore in semMap)) {
                errors.push(`Proceso ${proc}: el semáforo "${op.semaphore}" en ${op.raw} no está declarado en la tabla.`);
            }
        }

        parsedByProcess[proc] = { before: beforeRes.ops, after: afterRes.ops };
    }

    return { errors, semMap, parsedByProcess };
}

function canPassAllP(
    ops: ParsedOp[],
    state: Record<string, number>
): boolean {
    const temp = { ...state };
    for (const op of ops) {
        if ((temp[op.semaphore] ?? 0) <= 0) return false;
        temp[op.semaphore] -= 1;
    }
    return true;
}

function applyAllP(ops: ParsedOp[], state: Record<string, number>): Record<string, number> {
    const next = { ...state };
    for (const op of ops) {
        next[op.semaphore] -= 1;
    }
    return next;
}

function applyAllV(ops: ParsedOp[], state: Record<string, number>): Record<string, number> {
    const next = { ...state };
    for (const op of ops) {
        next[op.semaphore] += 1;
    }
    return next;
}

/**
 * Main entrypoint: dispatches to sequence or producer-consumer evaluator.
 */
export function evaluateSemaphoreSolution(
    exercise: SemaphoreExercise,
    semaphores: SemaphoreInit[],
    primitives: ProcessPrimitives[],
    cyclesToSimulate = 2
): CheckResult {
    const { errors, semMap, parsedByProcess } = validateAndParse(exercise, semaphores, primitives);
    if (errors.length > 0) {
        return {
            ok: false,
            summary: 'Hay errores de definición o sintaxis antes de simular.',
            details: errors,
            trace: []
        };
    }

    if (exercise.kind === 'producer-consumer') {
        return evaluateProducerConsumer(exercise, semMap, parsedByProcess);
    }

    return evaluateSequence(exercise, semMap, parsedByProcess, cyclesToSimulate);
}

/**
 * Evaluates cyclic sequence exercises (e.g., CABD, DBAC, ECADB).
 */
function evaluateSequence(
    exercise: SemaphoreExercise,
    semMap: Record<string, number>,
    parsedByProcess: Record<string, { before: ParsedOp[]; after: ParsedOp[] }>,
    cyclesToSimulate: number
): CheckResult {
    const targetSequence = exercise.targetSequence ?? [];
    const currentValues: Record<string, number> = { ...semMap };
    const executionOrder: string[] = [];
    const trace: TraceStep[] = [];
    let stepIndex = 0;

    const getReadyAndBlocked = (state: Record<string, number>) => {
        const ready: string[] = [];
        const blocked: string[] = [];
        for (const p of exercise.processes) {
            if (canPassAllP(parsedByProcess[p].before, state)) ready.push(p);
            else blocked.push(p);
        }
        return { ready, blocked };
    };

    const initialRB = getReadyAndBlocked(currentValues);
    trace.push({
        index: stepIndex++,
        phase: 'init',
        semaphoreValues: { ...currentValues },
        executionOrder: [],
        blockedProcesses: initialRB.blocked,
        readyProcesses: initialRB.ready,
        message: `Estado inicial cargado. Semáforos: ${Object.entries(currentValues)
            .map(([k, v]) => `${k}=${v}`)
            .join(', ')}.`
    });

    const totalSteps = targetSequence.length * cyclesToSimulate;

    for (let turn = 0; turn < totalSteps; turn++) {
        const expectedProc = targetSequence[turn % targetSequence.length];
        const cycleNum = Math.floor(turn / targetSequence.length) + 1;
        const { ready, blocked } = getReadyAndBlocked(currentValues);

        trace.push({
            index: stepIndex++,
            phase: 'check',
            semaphoreValues: { ...currentValues },
            executionOrder: [...executionOrder],
            blockedProcesses: blocked,
            readyProcesses: ready,
            message:
                ready.length === 1
                    ? `Ciclo ${cycleNum} · Turno ${turn + 1}: solo el proceso ${ready[0]} puede cruzar su P() (el resto está bloqueado en 0).`
                    : ready.length === 0
                    ? `Ciclo ${cycleNum} · Turno ${turn + 1}: ningún proceso puede cruzar su P(). ¡Deadlock!`
                    : `Ciclo ${cycleNum} · Turno ${turn + 1}: varios procesos habilitados simultáneamente (${ready.join(', ')}).`
        });

        if (ready.length === 0) {
            trace.push({
                index: stepIndex++,
                phase: 'error',
                semaphoreValues: { ...currentValues },
                executionOrder: [...executionOrder],
                blockedProcesses: blocked,
                readyProcesses: ready,
                message: `Deadlock en el turno ${turn + 1} (se esperaba ${expectedProc}): todos los semáforos requeridos están en 0.`
            });
            return {
                ok: false,
                summary: `Deadlock detectado en el turno ${turn + 1}.`,
                details: [
                    `Se esperaba que ejecutara ${expectedProc}, pero ningún proceso tiene su semáforo en > 0.`,
                    turn === 0
                        ? `Revisá los valores iniciales: el semáforo de ${expectedProc} debe iniciar en 1.`
                        : `Revisá el V() del proceso anterior (${executionOrder[executionOrder.length - 1]}): debería liberar al semáforo de ${expectedProc}.`
                ],
                trace
            };
        }

        if (ready.length > 1) {
            trace.push({
                index: stepIndex++,
                phase: 'error',
                semaphoreValues: { ...currentValues },
                executionOrder: [...executionOrder],
                blockedProcesses: blocked,
                readyProcesses: ready,
                message: `Ambigüedad en el turno ${turn + 1}: los procesos ${ready.join(' y ')} pueden entrar a RC al mismo tiempo (se esperaba solo ${expectedProc}).`
            });
            return {
                ok: false,
                summary: `Orden no determinista en el turno ${turn + 1}.`,
                details: [
                    `Hay más de un proceso habilitado al mismo tiempo: ${ready.join(', ')}.`,
                    `Para garantizar la secuencia estricta ${targetSequence.join('')}, solo un semáforo debe estar habilitado en cada paso.`
                ],
                trace
            };
        }

        const chosen = ready[0];
        if (chosen !== expectedProc) {
            trace.push({
                index: stepIndex++,
                phase: 'error',
                activeProcess: chosen,
                semaphoreValues: { ...currentValues },
                executionOrder: [...executionOrder],
                blockedProcesses: blocked,
                readyProcesses: ready,
                message: `Orden incorrecto en el turno ${turn + 1}: quedó habilitado ${chosen}, pero la secuencia requiere ${expectedProc}.`
            });
            return {
                ok: false,
                summary: `Orden incorrecto en el turno ${turn + 1} (Ciclo ${cycleNum}).`,
                details: [
                    `Se habilitó el proceso ${chosen} en lugar de ${expectedProc}.`,
                    turn === 0
                        ? `Para arrancar con ${expectedProc}, su semáforo debe ser el único inicializado en 1.`
                        : `El proceso ${executionOrder[executionOrder.length - 1]} liberó a ${chosen}, pero debería liberar a ${expectedProc}.`
                ],
                trace
            };
        }

        // Execute P()
        parsedByProcess[chosen].before.forEach((op, lineIdx) => {
            const beforeVal = currentValues[op.semaphore];
            currentValues[op.semaphore] = beforeVal - 1;
            const rb = getReadyAndBlocked(currentValues);
            trace.push({
                index: stepIndex++,
                phase: 'P',
                activeProcess: chosen,
                activeLineIndex: lineIdx,
                activeSemaphore: op.semaphore,
                delta: -1,
                semaphoreValues: { ...currentValues },
                executionOrder: [...executionOrder],
                blockedProcesses: rb.blocked,
                readyProcesses: rb.ready,
                message: `Proceso ${chosen} ejecuta ${op.raw}: ${op.semaphore} pasa de ${beforeVal} → ${currentValues[op.semaphore]}.`
            });
        });

        // Execute RC
        executionOrder.push(chosen);
        const rbRC = getReadyAndBlocked(currentValues);
        trace.push({
            index: stepIndex++,
            phase: 'RC',
            activeProcess: chosen,
            semaphoreValues: { ...currentValues },
            executionOrder: [...executionOrder],
            blockedProcesses: rbRC.blocked,
            readyProcesses: rbRC.ready,
            message: `Proceso ${chosen} ingresa y ejecuta su Región Crítica (RC). Se registra "${chosen}" en el orden de ejecución.`
        });

        // Execute V()
        parsedByProcess[chosen].after.forEach((op, lineIdx) => {
            const beforeVal = currentValues[op.semaphore];
            currentValues[op.semaphore] = beforeVal + 1;
            const rb = getReadyAndBlocked(currentValues);
            trace.push({
                index: stepIndex++,
                phase: 'V',
                activeProcess: chosen,
                activeLineIndex: lineIdx,
                activeSemaphore: op.semaphore,
                delta: 1,
                semaphoreValues: { ...currentValues },
                executionOrder: [...executionOrder],
                blockedProcesses: rb.blocked,
                readyProcesses: rb.ready,
                message: `Proceso ${chosen} sale de RC y ejecuta ${op.raw}: ${op.semaphore} pasa de ${beforeVal} → ${currentValues[op.semaphore]}.`
            });
        });
    }

    const finalRB = getReadyAndBlocked(currentValues);
    trace.push({
        index: stepIndex++,
        phase: 'done',
        semaphoreValues: { ...currentValues },
        executionOrder: [...executionOrder],
        blockedProcesses: finalRB.blocked,
        readyProcesses: finalRB.ready,
        message: `¡Simulación completada! Se verificaron ${cyclesToSimulate} ciclos completos sin deadlocks ni ambigüedades: ${executionOrder.join(' → ')}.`
    });

    return {
        ok: true,
        summary: `¡Excelente! La solución cumple la secuencia ${targetSequence.join('')} en forma cíclica.`,
        details: [
            `Se simularon ${cyclesToSimulate} ciclos completos (${executionOrder.join(' → ')}) sin deadlocks ni ejecuciones simultáneas no deseadas.`
        ],
        trace
    };
}

/**
 * Evaluates Producer-Consumer exercises (e.g., P1, P2, C1 with Buffer of capacity N).
 * Checks: underflow, free producer ordering, mutual exclusion, inverted-P deadlock trap,
 * buffer overflow, and full consume/replenish cycle, plus builds an animated buffer trace.
 */
function evaluateProducerConsumer(
    exercise: SemaphoreExercise,
    semMap: Record<string, number>,
    parsedByProcess: Record<string, { before: ParsedOp[]; after: ParsedOp[] }>
): CheckResult {
    const cfg = exercise.producerConsumerConfig!;
    const { producers, consumers, bufferCapacity } = cfg;
    const issues: string[] = [];

    // Helper: check if running first k P() ops of procA causes deadlock with procB
    const checkPartialDeadlock = (
        state: Record<string, number>,
        blockedProc: string,
        helperProcs: string[]
    ): string | null => {
        const ops = parsedByProcess[blockedProc].before;
        if (ops.length < 2) return null;
        // Simulate blockedProc passing its first P() and then blocking on a subsequent P()
        const temp = { ...state };
        let passed = 0;
        for (const op of ops) {
            if ((temp[op.semaphore] ?? 0) > 0) {
                temp[op.semaphore] -= 1;
                passed++;
            } else {
                break;
            }
        }
        // If it passed at least 1 P() and then got stuck before completing all P()
        if (passed > 0 && passed < ops.length) {
            const stuckOp = ops[passed];
            const heldOp = ops[0];
            const anyHelperCanRun = helperProcs.some((h) => canPassAllP(parsedByProcess[h].before, temp));
            if (!anyHelperCanRun) {
                return `¡Deadlock por orden invertido de P()! Si ${blockedProc} ejecuta ${heldOp.raw} primero y luego se bloquea en ${stuckOp.raw}, retiene "${heldOp.semaphore}" e impide que ${helperProcs.join('/')} acceda al buffer para desbloquearlo.`;
            }
        }
        return null;
    };

    // 1. Check initial state (buffer empty = 0)
    for (const c of consumers) {
        if (canPassAllP(parsedByProcess[c].before, semMap)) {
            issues.push(`Underflow: ${c} puede entrar a consumir() con el buffer vacío (0/${bufferCapacity} mensajes).`);
        }
        const dlEmpty = checkPartialDeadlock(semMap, c, producers);
        if (dlEmpty) issues.push(dlEmpty);
    }

    for (const p of producers) {
        if (!canPassAllP(parsedByProcess[p].before, semMap)) {
            issues.push(`El productor ${p} no puede producir con el buffer vacío. Ambos productores (${producers.join(', ')}) deben poder depositar mensajes en cualquier orden.`);
        }
    }

    // 2. Check mutual exclusion while P1 is inside producir()
    if (canPassAllP(parsedByProcess[producers[0]].before, semMap)) {
        const insideP1 = applyAllP(parsedByProcess[producers[0]].before, semMap);
        for (const other of exercise.processes.filter((x) => x !== producers[0])) {
            if (canPassAllP(parsedByProcess[other].before, insideP1)) {
                issues.push(`Violación de exclusión mutua: mientras ${producers[0]} está dentro de producir(), ${other} también puede entrar al buffer al mismo tiempo.`);
            }
        }
    }

    // 3. Fill the buffer to capacity (alternating P1, P2, P1...)
    let state = { ...semMap };
    let filledCount = 0;
    for (let i = 0; i < bufferCapacity; i++) {
        const prod = producers[i % producers.length];
        if (!canPassAllP(parsedByProcess[prod].before, state)) {
            issues.push(`El buffer solo permitió depositar ${i} mensajes antes de bloquearse (la capacidad máxima es ${bufferCapacity}).`);
            break;
        }
        state = applyAllP(parsedByProcess[prod].before, state);
        state = applyAllV(parsedByProcess[prod].after, state);
        filledCount++;
    }

    // 4. When buffer is full (filledCount === bufferCapacity), no producer may enter; check inverted P deadlock on full buffer
    if (filledCount === bufferCapacity) {
        for (const p of producers) {
            if (canPassAllP(parsedByProcess[p].before, state)) {
                issues.push(`Overflow: con el buffer lleno (${bufferCapacity}/${bufferCapacity}), ${p} igual pudo entrar a producir() superando la capacidad máxima.`);
            }
            const dlFull = checkPartialDeadlock(state, p, consumers);
            if (dlFull && !issues.includes(dlFull)) issues.push(dlFull);
        }

        // 5. Check mutual exclusion while C1 is inside consumir() (with buffer full -> 1 consumer inside, buffer has items)
        const c0 = consumers[0];
        if (!canPassAllP(parsedByProcess[c0].before, state)) {
            issues.push(`Con el buffer lleno (${bufferCapacity} mensajes), ${c0} no puede consumir(). Revisá el V() de los productores y el P() de ${c0}.`);
        } else {
            // Consume 1 first so there is both 1 free slot AND items available, then check mutex while C1 is inside
            const afterOneConsume = applyAllV(
                parsedByProcess[c0].after,
                applyAllP(parsedByProcess[c0].before, state)
            );
            if (canPassAllP(parsedByProcess[c0].before, afterOneConsume)) {
                const insideC1 = applyAllP(parsedByProcess[c0].before, afterOneConsume);
                for (const p of producers) {
                    if (canPassAllP(parsedByProcess[p].before, insideC1)) {
                        issues.push(`Violación de exclusión mutua: mientras ${c0} está dentro de consumir(), ${p} también puede acceder al buffer simultáneamente.`);
                    }
                }
            }

            // 6. Drain all bufferCapacity items and verify consumer blocks on empty again
            let drainState = { ...state };
            let drained = 0;
            for (let i = 0; i < bufferCapacity; i++) {
                if (!canPassAllP(parsedByProcess[c0].before, drainState)) {
                    issues.push(`${c0} solo pudo consumir ${i} de los ${bufferCapacity} mensajes depositados.`);
                    break;
                }
                drainState = applyAllP(parsedByProcess[c0].before, drainState);
                drainState = applyAllV(parsedByProcess[c0].after, drainState);
                drained++;
            }
            if (drained === bufferCapacity) {
                if (canPassAllP(parsedByProcess[c0].before, drainState)) {
                    issues.push(`Underflow tras vaciar el buffer: ${c0} pudo consumir un mensaje extra cuando ya no quedaban mensajes.`);
                }
                for (const p of producers) {
                    if (!canPassAllP(parsedByProcess[p].before, drainState)) {
                        issues.push(`Tras vaciar el buffer, ${p} no pudo volver a producir. Revisá que ${c0} libere el espacio libre con V().`);
                    }
                }
            }
        }
    }

    // Build an instructive step-by-step trace of the buffer scenario!
    const trace = buildProducerConsumerTrace(exercise, semMap, parsedByProcess, issues.length === 0);

    if (issues.length > 0) {
        return {
            ok: false,
            summary: 'La solución presenta problemas de sincronización.',
            details: issues,
            trace
        };
    }

    return {
        ok: true,
        summary: '¡Excelente! La solución cumple exclusión mutua, capacidad del buffer y evita deadlocks.',
        details: [
            `Verificado: sin underflow con buffer vacío, sin overflow al llegar a ${bufferCapacity} mensajes, exclusión mutua garantizada y sin deadlock por orden invertido de P().`,
            'Podés reproducir la animación paso a paso para ver el buffer en acción.'
        ],
        trace
    };
}

function buildProducerConsumerTrace(
    exercise: SemaphoreExercise,
    semMap: Record<string, number>,
    parsedByProcess: Record<string, { before: ParsedOp[]; after: ParsedOp[] }>,
    isSolutionValid: boolean
): TraceStep[] {
    const cfg = exercise.producerConsumerConfig!;
    const { producers, consumers, bufferCapacity } = cfg;
    const currentValues: Record<string, number> = { ...semMap };
    const executionOrder: string[] = [];
    const bufferItems: string[] = [];
    const trace: TraceStep[] = [];
    let stepIndex = 0;
    let msgCounter = 1;

    const getRB = (state: Record<string, number>) => {
        const ready: string[] = [];
        const blocked: string[] = [];
        for (const p of exercise.processes) {
            if (canPassAllP(parsedByProcess[p].before, state)) ready.push(p);
            else blocked.push(p);
        }
        return { ready, blocked };
    };

    const initRB = getRB(currentValues);
    trace.push({
        index: stepIndex++,
        phase: 'init',
        semaphoreValues: { ...currentValues },
        executionOrder: [],
        blockedProcesses: initRB.blocked,
        readyProcesses: initRB.ready,
        bufferItems: [],
        message: `Estado inicial: Buffer vacío (0/${bufferCapacity}). Semáforos: ${Object.entries(currentValues)
            .map(([k, v]) => `${k}=${v}`)
            .join(', ')}.`
    });

    // Scripted scenario: try C1 (empty) -> P1 -> P2 -> P1 (full) -> try P2 (full) -> C1 -> P2
    const scenario: Array<{ proc: string; kind: 'producer' | 'consumer'; expectBlocked?: boolean }> = [
        { proc: consumers[0], kind: 'consumer', expectBlocked: true },
        { proc: producers[0], kind: 'producer' },
        { proc: producers[1] ?? producers[0], kind: 'producer' },
        { proc: producers[0], kind: 'producer' },
        { proc: producers[1] ?? producers[0], kind: 'producer', expectBlocked: true },
        { proc: consumers[0], kind: 'consumer' },
        { proc: producers[1] ?? producers[0], kind: 'producer' }
    ];

    for (const action of scenario) {
        const { proc, kind, expectBlocked } = action;
        const opsBefore = parsedByProcess[proc].before;
        const opsAfter = parsedByProcess[proc].after;

        if (!canPassAllP(opsBefore, currentValues)) {
            // Find which P() blocks
            const temp = { ...currentValues };
            let blockingLine = 0;
            let blockingSem = opsBefore[0]?.semaphore ?? '';
            for (let i = 0; i < opsBefore.length; i++) {
                if ((temp[opsBefore[i].semaphore] ?? 0) > 0) {
                    temp[opsBefore[i].semaphore] -= 1;
                } else {
                    blockingLine = i;
                    blockingSem = opsBefore[i].semaphore;
                    break;
                }
            }
            const rb = getRB(currentValues);
            trace.push({
                index: stepIndex++,
                phase: expectBlocked ? 'blocked-attempt' : 'error',
                activeProcess: proc,
                activeLineIndex: blockingLine,
                activeSemaphore: blockingSem,
                semaphoreValues: { ...currentValues },
                executionOrder: [...executionOrder],
                blockedProcesses: rb.blocked,
                readyProcesses: rb.ready,
                bufferItems: [...bufferItems],
                message: expectBlocked
                    ? `${proc} intenta ejecutar ${opsBefore[blockingLine].raw}, pero ${blockingSem}=0 → queda correctamente bloqueado (${kind === 'consumer' ? 'buffer vacío' : 'buffer lleno'}).`
                    : `${proc} quedó bloqueado inesperadamente en ${opsBefore[blockingLine].raw} (${blockingSem}=0).`
            });
            if (!expectBlocked) return trace;
            continue;
        }

        if (expectBlocked && !isSolutionValid) {
            const rb = getRB(currentValues);
            trace.push({
                index: stepIndex++,
                phase: 'error',
                activeProcess: proc,
                semaphoreValues: { ...currentValues },
                executionOrder: [...executionOrder],
                blockedProcesses: rb.blocked,
                readyProcesses: rb.ready,
                bufferItems: [...bufferItems],
                message: `Error: ${proc} pudo pasar sus P() cuando debería haberse bloqueado (${kind === 'consumer' ? 'buffer vacío: underflow' : 'buffer lleno: overflow'}).`
            });
            return trace;
        }

        // Execute each P()
        opsBefore.forEach((op, lineIdx) => {
            const beforeVal = currentValues[op.semaphore];
            currentValues[op.semaphore] = beforeVal - 1;
            const rb = getRB(currentValues);
            trace.push({
                index: stepIndex++,
                phase: 'P',
                activeProcess: proc,
                activeLineIndex: lineIdx,
                activeSemaphore: op.semaphore,
                delta: -1,
                semaphoreValues: { ...currentValues },
                executionOrder: [...executionOrder],
                blockedProcesses: rb.blocked,
                readyProcesses: rb.ready,
                bufferItems: [...bufferItems],
                message: `${proc} ejecuta ${op.raw}: ${op.semaphore} pasa de ${beforeVal} → ${currentValues[op.semaphore]}.`
            });
        });

        // Execute producir() or consumir()
        let rcMessage = '';
        if (kind === 'producer') {
            const msgLabel = `Msg ${msgCounter++} (${proc})`;
            bufferItems.push(msgLabel);
            executionOrder.push(`${proc}: +Msg`);
            rcMessage = `${proc} ejecuta producir() y deposita "${msgLabel}" en el buffer (${bufferItems.length}/${bufferCapacity}).`;
        } else {
            const removed = bufferItems.shift() ?? 'Msg';
            executionOrder.push(`${proc}: -Msg`);
            rcMessage = `${proc} ejecuta consumir() y retira "${removed}" del buffer (${bufferItems.length}/${bufferCapacity}).`;
        }

        const rbRC = getRB(currentValues);
        trace.push({
            index: stepIndex++,
            phase: 'RC',
            activeProcess: proc,
            semaphoreValues: { ...currentValues },
            executionOrder: [...executionOrder],
            blockedProcesses: rbRC.blocked,
            readyProcesses: rbRC.ready,
            bufferItems: [...bufferItems],
            message: rcMessage
        });

        // Execute each V()
        opsAfter.forEach((op, lineIdx) => {
            const beforeVal = currentValues[op.semaphore];
            currentValues[op.semaphore] = beforeVal + 1;
            const rb = getRB(currentValues);
            trace.push({
                index: stepIndex++,
                phase: 'V',
                activeProcess: proc,
                activeLineIndex: lineIdx,
                activeSemaphore: op.semaphore,
                delta: 1,
                semaphoreValues: { ...currentValues },
                executionOrder: [...executionOrder],
                blockedProcesses: rb.blocked,
                readyProcesses: rb.ready,
                bufferItems: [...bufferItems],
                message: `${proc} ejecuta ${op.raw}: ${op.semaphore} pasa de ${beforeVal} → ${currentValues[op.semaphore]}.`
            });
        });
    }

    const finalRB = getRB(currentValues);
    trace.push({
        index: stepIndex++,
        phase: isSolutionValid ? 'done' : 'error',
        semaphoreValues: { ...currentValues },
        executionOrder: [...executionOrder],
        blockedProcesses: finalRB.blocked,
        readyProcesses: finalRB.ready,
        bufferItems: [...bufferItems],
        message: isSolutionValid
            ? `¡Escenario completado! Se demostró bloqueo con buffer vacío, producción libre entre ${producers.join(' y ')}, bloqueo con buffer lleno (${bufferCapacity}/${bufferCapacity}) y consumo seguro.`
            : 'La traza terminó, pero revisá las advertencias del verificador (exclusión mutua o riesgo de deadlock).'
    });

    return trace;
}
