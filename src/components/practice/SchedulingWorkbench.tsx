'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Play,
    Pause,
    SkipBack,
    SkipForward,
    RotateCcw,
    CheckCircle2,
    AlertCircle,
    Lightbulb,
    Sparkles,
    Eraser,
    ArrowRight,
    Cpu,
    Clock,
    CheckSquare,
    Square
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { SchedulingExercise, schedulingExercises } from '@/lib/data/practice/scheduling';
import {
    GanttSlice,
    ProcessState,
    RoutineCode,
    simulateSchedulingExercise
} from '@/lib/utils/schedulingEngine';

type BrushValue =
    | { kind: 'so'; proc: 'A' | 'B' | 'C'; routine: RoutineCode }
    | { kind: 'proc'; proc: 'A' | 'B' | 'C' }
    | { kind: 'erase' };

const PROC_COLORS: Record<'A' | 'B' | 'C', { bg: string; border: string; text: string; solid: string }> = {
    A: {
        bg: 'bg-emerald-500/20',
        border: 'border-emerald-500/50',
        text: 'text-emerald-700 dark:text-emerald-300',
        solid: 'bg-emerald-500 text-white'
    },
    B: {
        bg: 'bg-blue-500/20',
        border: 'border-blue-500/50',
        text: 'text-blue-700 dark:text-blue-300',
        solid: 'bg-blue-500 text-white'
    },
    C: {
        bg: 'bg-orange-500/20',
        border: 'border-orange-500/50',
        text: 'text-orange-700 dark:text-orange-300',
        solid: 'bg-orange-500 text-white'
    }
};

const STATE_LABELS: Array<{ key: ProcessState; label: string }> = [
    { key: 'New', label: 'Nuevos' },
    { key: 'Ready', label: 'Listos' },
    { key: 'Running', label: 'Ejecución' },
    { key: 'Blocked', label: 'Bloqueados' },
    { key: 'Terminated', label: 'Finalizados' }
];

export function SchedulingWorkbench() {
    const [selectedIdx, setSelectedIdx] = useState(0);
    const exercise: SchedulingExercise = schedulingExercises[selectedIdx];
    const simulation = useMemo(() => simulateSchedulingExercise(exercise), [exercise]);

    const [revealedHints, setRevealedHints] = useState(0);

    // Exercise 1: manual Gantt paint state (slice index -> user cell)
    const [brush, setBrush] = useState<BrushValue>({ kind: 'so', proc: 'A', routine: 1 });
    const [userCells, setUserCells] = useState<
        Record<number, { kind: 'so' | 'proc'; proc: 'A' | 'B' | 'C'; routine?: RoutineCode }>
    >({});
    const [ganttChecked, setGanttChecked] = useState(false);

    // Exercise 2: selected mistakes
    const [selectedMistakeIds, setSelectedMistakeIds] = useState<string[]>([]);
    const [mistakesChecked, setMistakesChecked] = useState(false);

    // Step-by-step animation state
    const [showSolutionAnim, setShowSolutionAnim] = useState(false);
    const [stepIdx, setStepIdx] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [speedMs, setSpeedMs] = useState(750);

    const handleSelectExercise = (idx: number) => {
        setSelectedIdx(idx);
        setRevealedHints(0);
        setUserCells({});
        setGanttChecked(false);
        setSelectedMistakeIds([]);
        setMistakesChecked(false);
        setShowSolutionAnim(false);
        setStepIdx(0);
        setIsPlaying(false);
    };

    const handleClear = () => {
        setUserCells({});
        setGanttChecked(false);
        setSelectedMistakeIds([]);
        setMistakesChecked(false);
        setShowSolutionAnim(false);
        setStepIdx(0);
        setIsPlaying(false);
    };

    const handlePaintCell = (sliceIndex: number) => {
        setGanttChecked(false);
        if (brush.kind === 'erase') {
            setUserCells((prev) => {
                const copy = { ...prev };
                delete copy[sliceIndex];
                return copy;
            });
            return;
        }
        setUserCells((prev) => ({
            ...prev,
            [sliceIndex]:
                brush.kind === 'so'
                    ? { kind: 'so', proc: brush.proc, routine: brush.routine }
                    : { kind: 'proc', proc: brush.proc }
        }));
    };

    const toggleMistake = (id: string) => {
        setMistakesChecked(false);
        setSelectedMistakeIds((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
        );
    };

    const handleShowSolutionAnim = () => {
        setShowSolutionAnim(true);
        setStepIdx(0);
        setIsPlaying(true);
    };

    const handleNextStep = useCallback(() => {
        setStepIdx((prev) => {
            if (prev < simulation.slices.length - 1) return prev + 1;
            setIsPlaying(false);
            return prev;
        });
    }, [simulation.slices.length]);

    const handlePrevStep = () => {
        setIsPlaying(false);
        setStepIdx((prev) => Math.max(0, prev - 1));
    };

    const handleResetAnim = () => {
        setIsPlaying(false);
        setStepIdx(0);
    };

    const handleTogglePlay = () => {
        if (!showSolutionAnim) {
            setShowSolutionAnim(true);
            setStepIdx(0);
            setIsPlaying(true);
            return;
        }
        if (stepIdx >= simulation.slices.length - 1) {
            setStepIdx(0);
            setIsPlaying(true);
        } else {
            setIsPlaying((p) => !p);
        }
    };

    useEffect(() => {
        if (!isPlaying || !showSolutionAnim) return;
        const timer = setInterval(() => {
            handleNextStep();
        }, speedMs);
        return () => clearInterval(timer);
    }, [isPlaying, showSolutionAnim, speedMs, handleNextStep]);

    // Check Exercise 1 manual cells (first 16 slices = t=0..80u interactive practice window)
    const PRACTICE_SLICE_COUNT = Math.min(16, simulation.slices.length);
    const ganttCheckResult = useMemo(() => {
        if (!ganttChecked) return null;
        let correct = 0;
        let attempted = 0;
        let firstDiffMsg = '';

        for (let i = 0; i < PRACTICE_SLICE_COUNT; i++) {
            const expected = simulation.slices[i];
            const user = userCells[i];
            if (!user) continue;
            attempted++;
            const match =
                user.kind === expected.cpuKind &&
                user.proc === expected.cpuProcess &&
                (user.kind === 'proc' || user.routine === expected.soRoutine);
            if (match) {
                correct++;
            } else if (!firstDiffMsg) {
                const expLabel =
                    expected.cpuKind === 'so'
                        ? `SO ${expected.cpuProcess} (Rutina ${expected.soRoutine})`
                        : expected.cpuKind === 'proc'
                        ? `CPU ${expected.cpuProcess}`
                        : 'CPU Ociosa';
                firstDiffMsg = `En t=${expected.start}..${expected.end}u correspondía ${expLabel}. (${expected.eventNote})`;
            }
        }

        if (attempted === 0) {
            return {
                ok: false,
                summary: 'Pintá al menos algunos bloques de 5u en la grilla antes de verificar.',
                detail: ''
            };
        }

        const allFullAndRight = correct === PRACTICE_SLICE_COUNT;
        return {
            ok: allFullAndRight,
            summary: allFullAndRight
                ? `¡Impecable! Acertaste los ${PRACTICE_SLICE_COUNT} bloques iniciales (t=0..${PRACTICE_SLICE_COUNT * 5}u).`
                : `Acertaste ${correct} de ${attempted} bloques pintados (${PRACTICE_SLICE_COUNT} totales en la ventana inicial).`,
            detail: firstDiffMsg
        };
    }, [ganttChecked, userCells, simulation.slices, PRACTICE_SLICE_COUNT]);

    // Check Exercise 2 mistakes
    const mistakesResult = useMemo(() => {
        if (!mistakesChecked || !exercise.studentMistakes) return null;
        const realIds = exercise.studentMistakes.filter((m) => m.isRealError).map((m) => m.id);
        const missed = realIds.filter((id) => !selectedMistakeIds.includes(id));
        const falsePos = selectedMistakeIds.filter((id) => !realIds.includes(id));
        const ok = missed.length === 0 && falsePos.length === 0;
        return {
            ok,
            missedCount: missed.length,
            falsePosCount: falsePos.length,
            totalReal: realIds.length
        };
    }, [mistakesChecked, exercise.studentMistakes, selectedMistakeIds]);

    const activeSlice: GanttSlice | null = showSolutionAnim
        ? simulation.slices[stepIdx] ?? null
        : null;

    return (
        <div className="space-y-8">
            {/* Selector de Ejercicios */}
            <div className="flex flex-wrap items-center gap-3">
                {schedulingExercises.map((ex, idx) => {
                    const isSelected = idx === selectedIdx;
                    return (
                        <button
                            key={ex.id}
                            onClick={() => handleSelectExercise(idx)}
                            className={cn(
                                'px-4 py-2.5 rounded-2xl border text-left transition-all flex items-center gap-3',
                                isSelected
                                    ? 'bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20'
                                    : 'bg-card border-border hover:border-primary/40 text-foreground'
                            )}
                        >
                            <span
                                className={cn(
                                    'w-6 h-6 rounded-lg flex items-center justify-center text-xs font-black',
                                    isSelected
                                        ? 'bg-primary-foreground/20 text-primary-foreground'
                                        : 'bg-primary/10 text-primary'
                                )}
                            >
                                {ex.number}
                            </span>
                            <div>
                                <div className="text-xs font-bold leading-tight">{ex.title}</div>
                                <div
                                    className={cn(
                                        'text-[10px] font-semibold uppercase tracking-wider',
                                        isSelected
                                            ? 'text-primary-foreground/75'
                                            : 'text-muted-foreground'
                                    )}
                                >
                                    {ex.difficulty}
                                </div>
                            </div>
                        </button>
                    );
                })}
            </div>

            {/* Enunciado + Procesos + Rutinas */}
            <div className="p-6 md:p-8 rounded-3xl bg-card border border-border space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider">
                            Ejercicio {exercise.number}
                        </span>
                        <span className="text-xs font-mono bg-muted px-2.5 py-1 rounded-lg font-bold text-foreground">
                            Q = {exercise.quantum}u
                        </span>
                        <span className="text-xs font-mono bg-muted px-2.5 py-1 rounded-lg font-bold text-foreground">
                            {exercise.priorityFormulaLabel}
                        </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            onClick={() =>
                                setRevealedHints((h) => Math.min(exercise.hints.length, h + 1))
                            }
                            disabled={revealedHints >= exercise.hints.length}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 text-xs font-bold hover:bg-amber-500/20 transition-colors disabled:opacity-40"
                        >
                            <Lightbulb className="w-3.5 h-3.5" />
                            Pista ({revealedHints}/{exercise.hints.length})
                        </button>
                        <button
                            onClick={handleClear}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-muted text-muted-foreground hover:text-foreground border border-border text-xs font-bold transition-colors"
                        >
                            <Eraser className="w-3.5 h-3.5" />
                            Limpiar
                        </button>
                    </div>
                </div>

                <p className="text-sm sm:text-base text-foreground/90 leading-relaxed font-medium">
                    {exercise.statement}
                </p>

                {/* Tabla de procesos y rutinas */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                    <div className="lg:col-span-7 p-4 rounded-2xl bg-muted/30 border border-border space-y-2">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                            Procesos del sistema
                        </div>
                        <div className="space-y-1.5 text-xs sm:text-sm font-mono">
                            {exercise.processes.map((p) => (
                                <div key={p.id} className="flex flex-wrap items-center gap-2">
                                    <span
                                        className={cn(
                                            'px-2 py-0.5 rounded-md font-black text-xs',
                                            PROC_COLORS[p.id].solid
                                        )}
                                    >
                                        {p.id}
                                    </span>
                                    <span className="text-muted-foreground">
                                        t={p.arrival}, P₀={p.initialPriority}:
                                    </span>
                                    <span className="text-foreground">
                                        {p.bursts
                                            .map((b) =>
                                                b.type === 'cpu'
                                                    ? `CPU ${b.duration}u`
                                                    : `E/S${exercise.channels.length > 1 ? ` ${b.channel}` : ''} ${b.duration}u`
                                            )
                                            .join(' → ')}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="lg:col-span-5 p-4 rounded-2xl bg-muted/30 border border-border space-y-2">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                            Rutinas del SO (atómicas)
                        </div>
                        <div className="grid grid-cols-2 gap-1.5 text-[11px] font-mono">
                            <div><strong>1:</strong> Nuevo→Listo (10u)</div>
                            <div><strong>2:</strong> Listo→Ejec (5u)</div>
                            <div><strong>3:</strong> Ejec→Listo (5u)</div>
                            <div><strong>4:</strong> Ejec→Bloq (5u)</div>
                            <div><strong>5:</strong> Bloq→Listo (5u)</div>
                            <div><strong>6:</strong> Ejec→Fin (10u)</div>
                        </div>
                    </div>
                </div>

                {/* Pistas */}
                <AnimatePresence>
                    {revealedHints > 0 && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="overflow-hidden"
                        >
                            <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20 space-y-2">
                                <div className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                                    <Lightbulb className="w-3.5 h-3.5" />
                                    Pistas
                                </div>
                                <ul className="space-y-1.5 text-sm text-foreground/80 list-disc pl-5">
                                    {exercise.hints.slice(0, revealedHints).map((hint, i) => (
                                        <li key={i}>{hint}</li>
                                    ))}
                                </ul>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* MODO 1: Construir Gantt a mano (primeros 80u) */}
            {exercise.mode === 'build-gantt' && (
                <div className="p-6 rounded-3xl bg-card border border-border space-y-5">
                    <div className="space-y-1">
                        <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">
                            Práctica a mano: Completá los primeros {PRACTICE_SLICE_COUNT * 5}u del Gantt
                        </h3>
                        <p className="text-xs text-muted-foreground">
                            Elegí una herramienta abajo (Rutina del SO o CPU de un proceso) y hacé clic en cada bloque de 5u. Luego verificá o reproducí la resolución completa.
                        </p>
                    </div>

                    {/* Paleta de pinceles */}
                    <div className="flex flex-wrap items-center gap-2 p-3 rounded-2xl bg-muted/30 border border-border">
                        {exercise.processes.map((p) => p.id).map((proc) => (
                            <div key={proc} className="flex items-center gap-1 pr-2 border-r border-border last:border-r-0">
                                <button
                                    onClick={() => setBrush({ kind: 'proc', proc })}
                                    className={cn(
                                        'px-2.5 py-1 rounded-lg font-mono text-xs font-bold border transition-all',
                                        brush.kind === 'proc' && brush.proc === proc
                                            ? PROC_COLORS[proc].solid + ' border-transparent shadow-sm'
                                            : 'bg-background border-border text-foreground hover:border-primary/40'
                                    )}
                                >
                                    CPU {proc}
                                </button>
                                {([1, 2, 3, 4, 5, 6] as RoutineCode[]).map((r) => (
                                    <button
                                        key={r}
                                        onClick={() => setBrush({ kind: 'so', proc, routine: r })}
                                        className={cn(
                                            'w-7 h-7 rounded-lg font-mono text-[11px] font-bold border transition-all',
                                            brush.kind === 'so' &&
                                                brush.proc === proc &&
                                                brush.routine === r
                                                ? PROC_COLORS[proc].solid + ' border-transparent shadow-sm'
                                                : 'bg-background border-border text-muted-foreground hover:text-foreground'
                                        )}
                                        title={`SO ${proc}: Rutina ${r}`}
                                    >
                                        {proc}{r}
                                    </button>
                                ))}
                            </div>
                        ))}
                        <button
                            onClick={() => setBrush({ kind: 'erase' })}
                            className={cn(
                                'px-2.5 py-1 rounded-lg text-xs font-bold border transition-all',
                                brush.kind === 'erase'
                                    ? 'bg-red-500 text-white border-red-500'
                                    : 'bg-background border-border text-muted-foreground'
                            )}
                        >
                            Borrar
                        </button>
                    </div>

                    {/* Grilla editable de 16 bloques (t=0..80u) */}
                    <div className="overflow-x-auto pb-2">
                        <div className="grid grid-cols-16 gap-1 min-w-[720px]">
                            {simulation.slices.slice(0, PRACTICE_SLICE_COUNT).map((sl, idx) => {
                                const user = userCells[idx];
                                const isMatch =
                                    ganttChecked && user
                                        ? user.kind === sl.cpuKind &&
                                          user.proc === sl.cpuProcess &&
                                          (user.kind === 'proc' || user.routine === sl.soRoutine)
                                        : null;

                                return (
                                    <button
                                        key={idx}
                                        onClick={() => handlePaintCell(idx)}
                                        className={cn(
                                            'flex flex-col items-center justify-between p-1.5 rounded-xl border min-h-[64px] transition-all hover:border-primary/60',
                                            isMatch === true
                                                ? 'border-emerald-500 bg-emerald-500/15'
                                                : isMatch === false
                                                ? 'border-red-500 bg-red-500/15'
                                                : user
                                                ? cn(PROC_COLORS[user.proc].bg, PROC_COLORS[user.proc].border)
                                                : 'bg-background border-border'
                                        )}
                                    >
                                        <span className="text-[9px] font-mono text-muted-foreground">
                                            {sl.start}-{sl.end}
                                        </span>
                                        <span className="font-mono text-xs font-black text-foreground">
                                            {user
                                                ? user.kind === 'so'
                                                    ? `SO ${user.proc}${user.routine}`
                                                    : user.proc
                                                : '·'}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Acciones Ejercicio 1 */}
                    <div className="flex flex-wrap items-center gap-3">
                        <button
                            onClick={() => setGanttChecked(true)}
                            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-primary text-primary-foreground font-bold text-sm shadow-lg shadow-primary/20 hover:brightness-110 transition-all"
                        >
                            <CheckCircle2 className="w-4 h-4" />
                            Verificar mi Gantt
                        </button>
                        <button
                            onClick={handleShowSolutionAnim}
                            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-card border border-border hover:border-primary/50 text-foreground font-bold text-sm transition-all"
                        >
                            <Sparkles className="w-4 h-4 text-primary" />
                            Ver resolución paso a paso completa
                        </button>
                    </div>

                    {ganttCheckResult && (
                        <div
                            className={cn(
                                'p-4 rounded-2xl border space-y-1 text-sm',
                                ganttCheckResult.ok
                                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                                    : 'bg-amber-500/10 border-amber-500/30 text-amber-800 dark:text-amber-300'
                            )}
                        >
                            <div className="font-bold flex items-center gap-2">
                                {ganttCheckResult.ok ? (
                                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                                ) : (
                                    <AlertCircle className="w-4 h-4 shrink-0" />
                                )}
                                {ganttCheckResult.summary}
                            </div>
                            {ganttCheckResult.detail && (
                                <p className="text-xs opacity-90 pl-6">{ganttCheckResult.detail}</p>
                            )}
                        </div>
                    )}
                </div>
            )}

            {/* MODO 2: Corrección de examen del alumno */}
            {exercise.mode === 'find-errors' &&
                exercise.studentSubmissionSummary &&
                exercise.studentMistakes && (
                    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                        {/* Resumen de la entrega del alumno */}
                        <div className="xl:col-span-6 p-6 rounded-3xl bg-card border border-border space-y-4">
                            <div>
                                <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">
                                    Respuesta entregada por el alumno
                                </h3>
                                <p className="text-xs text-muted-foreground">
                                    Analizá cada tramo para detectar violaciones de quantum, desalojos o ráfagas faltantes.
                                </p>
                            </div>

                            <div className="space-y-2">
                                {exercise.studentSubmissionSummary.map((row, i) => (
                                    <div
                                        key={i}
                                        className={cn(
                                            'p-3 rounded-xl border text-xs space-y-1 transition-colors',
                                            mistakesChecked && row.hasError
                                                ? 'bg-red-500/10 border-red-500/40'
                                                : 'bg-muted/25 border-border'
                                        )}
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="font-mono font-black text-primary">
                                                t = {row.range}u
                                            </span>
                                            {mistakesChecked && row.hasError && (
                                                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-red-500/20 text-red-600 dark:text-red-300">
                                                    Con error
                                                </span>
                                            )}
                                        </div>
                                        <div className="text-foreground/90 font-medium">
                                            {row.activity}
                                        </div>
                                        {mistakesChecked && row.note && (
                                            <div className="text-[11px] text-red-600 dark:text-red-300">
                                                → {row.note}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Checklist de errores */}
                        <div className="xl:col-span-6 p-6 rounded-3xl bg-card border border-border space-y-4">
                            <div>
                                <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">
                                    Marcá los errores reales de la entrega
                                </h3>
                                <p className="text-xs text-muted-foreground">
                                    Ojo: hay afirmaciones verdaderas (errores reales) y distractores.
                                </p>
                            </div>

                            <div className="space-y-2.5">
                                {exercise.studentMistakes.map((item) => {
                                    const checkedItem = selectedMistakeIds.includes(item.id);
                                    const isCorrectPick =
                                        mistakesChecked && checkedItem === item.isRealError;
                                    return (
                                        <button
                                            key={item.id}
                                            onClick={() => toggleMistake(item.id)}
                                            className={cn(
                                                'w-full text-left p-3.5 rounded-2xl border transition-all flex items-start gap-3',
                                                mistakesChecked
                                                    ? isCorrectPick
                                                        ? 'bg-emerald-500/10 border-emerald-500/40'
                                                        : 'bg-red-500/10 border-red-500/40'
                                                    : checkedItem
                                                    ? 'bg-primary/10 border-primary'
                                                    : 'bg-background border-border hover:border-primary/40'
                                            )}
                                        >
                                            {checkedItem ? (
                                                <CheckSquare className="w-4 h-4 mt-0.5 shrink-0 text-primary" />
                                            ) : (
                                                <Square className="w-4 h-4 mt-0.5 shrink-0 text-muted-foreground" />
                                            )}
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-muted text-muted-foreground">
                                                        {item.timeLabel}
                                                    </span>
                                                    <span className="text-xs sm:text-sm font-bold text-foreground">
                                                        {item.title}
                                                    </span>
                                                </div>
                                                {mistakesChecked && (
                                                    <p className="text-xs text-foreground/80 leading-relaxed pt-1">
                                                        {item.explanation}
                                                    </p>
                                                )}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="flex flex-wrap items-center gap-3 pt-2">
                                <button
                                    onClick={() => setMistakesChecked(true)}
                                    className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-primary text-primary-foreground font-bold text-sm shadow-lg shadow-primary/20 hover:brightness-110 transition-all"
                                >
                                    <CheckCircle2 className="w-4 h-4" />
                                    Verificar mi corrección
                                </button>
                                <button
                                    onClick={handleShowSolutionAnim}
                                    className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-card border border-border hover:border-primary/50 text-foreground font-bold text-sm transition-all"
                                >
                                    <Sparkles className="w-4 h-4 text-primary" />
                                    Ver Gantt correcto paso a paso
                                </button>
                            </div>

                            {mistakesResult && (
                                <div
                                    className={cn(
                                        'p-4 rounded-2xl border text-sm font-bold flex items-center gap-2',
                                        mistakesResult.ok
                                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                                            : 'bg-amber-500/10 border-amber-500/30 text-amber-800 dark:text-amber-300'
                                    )}
                                >
                                    {mistakesResult.ok ? (
                                        <>
                                            <CheckCircle2 className="w-5 h-5 shrink-0" />
                                            ¡Excelente! Detectaste exactamente los {mistakesResult.totalReal} errores reales.
                                        </>
                                    ) : (
                                        <>
                                            <AlertCircle className="w-5 h-5 shrink-0" />
                                            Te faltaron {mistakesResult.missedCount} error(es) real(es) y marcaste {mistakesResult.falsePosCount} distractor(es). Revisá las explicaciones arriba.
                                        </>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                )}

            {/* ANIMACIÓN PASO A PASO DEL GANTT CORRECTO + DIAGRAMA DE 5 ESTADOS */}
            {showSolutionAnim && activeSlice && (
                <div className="p-6 rounded-3xl bg-card border border-border space-y-6 shadow-sm">
                    {/* Header controles */}
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-3">
                            <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-primary/10 text-primary flex items-center gap-1.5">
                                <Cpu className="w-3.5 h-3.5" />
                                Resolución Gantt paso a paso
                            </span>
                            <span className="text-xs font-mono text-muted-foreground flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5" />
                                t = {activeSlice.start}..{activeSlice.end}u (Total:{' '}
                                {simulation.totalTime}u)
                            </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <button
                                onClick={handlePrevStep}
                                disabled={stepIdx === 0}
                                className="p-2 rounded-xl bg-muted border border-border text-foreground hover:bg-muted/80 disabled:opacity-30 transition-all"
                                title="Paso anterior"
                            >
                                <SkipBack className="w-4 h-4" />
                            </button>
                            <button
                                onClick={handleTogglePlay}
                                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground font-bold text-xs uppercase tracking-wider shadow-md shadow-primary/20 hover:brightness-110 transition-all"
                            >
                                {isPlaying ? (
                                    <>
                                        <Pause className="w-4 h-4" />
                                        Pausar
                                    </>
                                ) : (
                                    <>
                                        <Play className="w-4 h-4" />
                                        {stepIdx >= simulation.slices.length - 1
                                            ? 'Repetir'
                                            : 'Reproducir'}
                                    </>
                                )}
                            </button>
                            <button
                                onClick={handleNextStep}
                                disabled={stepIdx >= simulation.slices.length - 1}
                                className="p-2 rounded-xl bg-muted border border-border text-foreground hover:bg-muted/80 disabled:opacity-30 transition-all"
                                title="Paso siguiente"
                            >
                                <SkipForward className="w-4 h-4" />
                            </button>
                            <button
                                onClick={handleResetAnim}
                                className="p-2 rounded-xl bg-muted border border-border text-foreground hover:bg-muted/80 transition-all"
                                title="Reiniciar"
                            >
                                <RotateCcw className="w-4 h-4" />
                            </button>

                            <div className="flex items-center gap-1 bg-muted/50 p-1 rounded-xl border border-border">
                                {[
                                    { label: '1x', ms: 750 },
                                    { label: '1.5x', ms: 450 },
                                    { label: '2x', ms: 240 }
                                ].map((opt) => (
                                    <button
                                        key={opt.label}
                                        onClick={() => setSpeedMs(opt.ms)}
                                        className={cn(
                                            'px-2 py-1 rounded-lg text-[11px] font-mono font-bold transition-colors',
                                            speedMs === opt.ms
                                                ? 'bg-background text-primary shadow-sm'
                                                : 'text-muted-foreground hover:text-foreground'
                                        )}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Barra de progreso */}
                    <div className="w-full h-1.5 rounded-full bg-muted overflow-hidden">
                        <div
                            className="h-full bg-primary transition-all duration-200"
                            style={{
                                width: `${((stepIdx + 1) / simulation.slices.length) * 100}%`
                            }}
                        />
                    </div>

                    {/* Narración del tick actual */}
                    <div className="p-4 rounded-2xl border border-border bg-muted/30 flex items-start gap-3">
                        <ArrowRight className="w-4 h-4 mt-0.5 shrink-0 text-primary" />
                        <p className="text-sm font-medium text-foreground">{activeSlice.eventNote}</p>
                    </div>

                    {/* Diagrama de 5 Estados en vivo */}
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                        {STATE_LABELS.map((st) => {
                            const procsInState = exercise.processes.map((p) => p.id).filter(
                                (id) => activeSlice.states[id] === st.key
                            );
                            return (
                                <div
                                    key={st.key}
                                    className="p-3 rounded-2xl bg-muted/30 border border-border space-y-2 text-center"
                                >
                                    <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                        {st.label}
                                    </div>
                                    <div className="flex flex-wrap justify-center gap-1.5 min-h-[28px]">
                                        {procsInState.length > 0 ? (
                                            procsInState.map((pid) => (
                                                <span
                                                    key={pid}
                                                    className={cn(
                                                        'px-2 py-0.5 rounded-lg font-mono text-xs font-black',
                                                        PROC_COLORS[pid].solid
                                                    )}
                                                >
                                                    {pid} (P:{activeSlice.priorities[pid]})
                                                </span>
                                            ))
                                        ) : (
                                            <span className="text-[11px] text-muted-foreground/40">
                                                —
                                            </span>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Tabla Gantt completa con scroll horizontal */}
                    <div className="overflow-x-auto pb-2">
                        <table className="border-collapse text-[11px] font-mono w-max">
                            <thead>
                                <tr>
                                    <th className="sticky left-0 z-10 bg-card border border-border px-2.5 py-1.5 text-left text-muted-foreground">
                                        Fila
                                    </th>
                                    {simulation.slices.map((sl, i) => (
                                        <th
                                            key={i}
                                            onClick={() => {
                                                setIsPlaying(false);
                                                setStepIdx(i);
                                            }}
                                            className={cn(
                                                'border border-border px-1.5 py-1 min-w-[30px] text-center cursor-pointer transition-colors',
                                                i === stepIdx
                                                    ? 'bg-primary text-primary-foreground font-black'
                                                    : i < stepIdx
                                                    ? 'bg-muted/50 text-foreground'
                                                    : 'bg-background text-muted-foreground/50'
                                            )}
                                        >
                                            {sl.end}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {/* Filas SO */}
                                {exercise.processes.map((p) => p.id).map((pid) => (
                                    <tr key={`so-${pid}`}>
                                        <td className="sticky left-0 z-10 bg-card border border-border px-2.5 py-1 font-bold text-foreground">
                                            SO {pid}
                                        </td>
                                        {simulation.slices.map((sl, i) => {
                                            const visible = i <= stepIdx;
                                            const active =
                                                visible &&
                                                sl.cpuKind === 'so' &&
                                                sl.cpuProcess === pid;
                                            return (
                                                <td
                                                    key={i}
                                                    className={cn(
                                                        'border border-border text-center py-1',
                                                        active
                                                            ? cn(
                                                                  PROC_COLORS[pid].bg,
                                                                  PROC_COLORS[pid].text,
                                                                  'font-black'
                                                              )
                                                            : '',
                                                        i === stepIdx && 'ring-1 ring-inset ring-primary'
                                                    )}
                                                >
                                                    {active ? sl.soRoutine : ''}
                                                </td>
                                            );
                                        })}
                                    </tr>
                                ))}

                                {/* Filas CPU */}
                                {exercise.processes.map((p) => p.id).map((pid) => (
                                    <tr key={`cpu-${pid}`}>
                                        <td className="sticky left-0 z-10 bg-card border border-border px-2.5 py-1 font-bold text-foreground">
                                            CPU {pid}
                                        </td>
                                        {simulation.slices.map((sl, i) => {
                                            const visible = i <= stepIdx;
                                            const active =
                                                visible &&
                                                sl.cpuKind === 'proc' &&
                                                sl.cpuProcess === pid;
                                            return (
                                                <td
                                                    key={i}
                                                    className={cn(
                                                        'border border-border text-center py-1',
                                                        active
                                                            ? cn(
                                                                  PROC_COLORS[pid].solid,
                                                                  'font-black'
                                                              )
                                                            : '',
                                                        i === stepIdx && 'ring-1 ring-inset ring-primary'
                                                    )}
                                                >
                                                    {active ? pid : ''}
                                                </td>
                                            );
                                        })}
                                    </tr>
                                ))}

                                {/* Filas E/S A y (si existe) E/S B */}
                                <tr>
                                    <td className="sticky left-0 z-10 bg-card border border-border px-2.5 py-1 font-bold text-muted-foreground">
                                        {exercise.channels.length > 1 ? 'E/S A' : 'E/S'}
                                    </td>
                                    {simulation.slices.map((sl, i) => {
                                        const visible = i <= stepIdx;
                                        const p = visible ? sl.ioA : undefined;
                                        return (
                                            <td
                                                key={i}
                                                className={cn(
                                                    'border border-border text-center py-1',
                                                    p
                                                        ? cn(
                                                              PROC_COLORS[p].bg,
                                                              PROC_COLORS[p].text,
                                                              'font-bold'
                                                          )
                                                        : '',
                                                    i === stepIdx && 'ring-1 ring-inset ring-primary'
                                                )}
                                            >
                                                {p ?? ''}
                                            </td>
                                        );
                                    })}
                                </tr>

                                {exercise.channels.includes('B') && (
                                    <tr>
                                        <td className="sticky left-0 z-10 bg-card border border-border px-2.5 py-1 font-bold text-muted-foreground">
                                            E/S B
                                        </td>
                                        {simulation.slices.map((sl, i) => {
                                            const visible = i <= stepIdx;
                                            const p = visible ? sl.ioB : undefined;
                                            return (
                                                <td
                                                    key={i}
                                                    className={cn(
                                                        'border border-border text-center py-1',
                                                        p
                                                            ? cn(
                                                                  PROC_COLORS[p].bg,
                                                                  PROC_COLORS[p].text,
                                                                  'font-bold'
                                                              )
                                                            : '',
                                                        i === stepIdx &&
                                                            'ring-1 ring-inset ring-primary'
                                                    )}
                                                >
                                                    {p ?? ''}
                                                </td>
                                            );
                                        })}
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Tiempos de finalización */}
                    <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-muted-foreground pt-1">
                        <span className="font-bold text-foreground">Finalización:</span>
                        {exercise.processes.map((p) => p.id).map((pid) => (
                            <span
                                key={pid}
                                className="px-2.5 py-1 rounded-lg bg-muted border border-border text-foreground"
                            >
                                {pid}: t={simulation.finishTimes[pid]}u
                            </span>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
