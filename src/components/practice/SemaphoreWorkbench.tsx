'use client';

import React, { useState, useEffect, useCallback } from 'react';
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
    Plus,
    Trash2,
    Sparkles,
    Eraser,
    Lock,
    Unlock,
    ArrowRight,
    Database,
    ShieldAlert,
    MapPin,
    ArrowDown
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
    ProcessPrimitives,
    SemaphoreExercise,
    SemaphoreInit,
    semaphoreExercises
} from '@/lib/data/practice/semaphores';
import {
    CheckResult,
    PrisonZoneState,
    TraceStep,
    evaluatePipelineSolution,
    evaluateSemaphoreSolution
} from '@/lib/utils/semaphoreEngine';

function createEmptyPrimitives(exercise: SemaphoreExercise): ProcessPrimitives[] {
    const beforeEmpty = Array(exercise.slotsBefore ?? 1).fill('').join('\n');
    const afterEmpty = Array(exercise.slotsAfter ?? 1).fill('').join('\n');
    return exercise.processes.map((proc) => ({
        process: proc,
        beforeRC: beforeEmpty,
        afterRC: afterEmpty
    }));
}

function createEmptyPipelinePrimitives(
    exercise: SemaphoreExercise
): Record<string, Record<string, string>> {
    const result: Record<string, Record<string, string>> = {};
    const slots = exercise.pipelineConfig?.slots ?? [];
    for (const proc of exercise.processes) {
        result[proc] = {};
        for (const slot of slots) {
            if (slot.type !== 'action') {
                result[proc][slot.id] = '';
            }
        }
    }
    return result;
}

function createDefaultSemaphores(exercise: SemaphoreExercise): SemaphoreInit[] {
    return exercise.defaultSemaphores.map((s) => ({ ...s }));
}

function getLines(value: string, count: number): string[] {
    const split = value.split('\n');
    const result: string[] = [];
    for (let i = 0; i < count; i++) {
        result.push(split[i] ?? '');
    }
    return result;
}

export function SemaphoreWorkbench() {
    const [selectedIdx, setSelectedIdx] = useState(0);
    const exercise: SemaphoreExercise = semaphoreExercises[selectedIdx];
    const slotsBefore = exercise.slotsBefore ?? 1;
    const slotsAfter = exercise.slotsAfter ?? 1;

    // User editable state
    const [primitives, setPrimitives] = useState<ProcessPrimitives[]>(() =>
        createEmptyPrimitives(exercise)
    );
    const [pipelinePrimitives, setPipelinePrimitives] = useState<
        Record<string, Record<string, string>>
    >(() => createEmptyPipelinePrimitives(exercise));
    const [semaphores, setSemaphores] = useState<SemaphoreInit[]>(() =>
        createDefaultSemaphores(exercise)
    );

    // Hints
    const [revealedHints, setRevealedHints] = useState(0);

    // Checker & Animation state
    const [checkResult, setCheckResult] = useState<CheckResult | null>(null);
    const [animSource, setAnimSource] = useState<'user' | 'model' | null>(null);
    const [trace, setTrace] = useState<TraceStep[]>([]);
    const [stepIdx, setStepIdx] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [speedMs, setSpeedMs] = useState(1100);

    const handleSelectExercise = (idx: number) => {
        const nextEx = semaphoreExercises[idx];
        setSelectedIdx(idx);
        setPrimitives(createEmptyPrimitives(nextEx));
        setPipelinePrimitives(createEmptyPipelinePrimitives(nextEx));
        setSemaphores(createDefaultSemaphores(nextEx));
        setRevealedHints(0);
        setCheckResult(null);
        setAnimSource(null);
        setTrace([]);
        setStepIdx(0);
        setIsPlaying(false);
    };

    const handleClear = () => {
        setPrimitives(createEmptyPrimitives(exercise));
        setPipelinePrimitives(createEmptyPipelinePrimitives(exercise));
        setSemaphores(createDefaultSemaphores(exercise));
        setCheckResult(null);
        setAnimSource(null);
        setTrace([]);
        setStepIdx(0);
        setIsPlaying(false);
    };

    const invalidateSimulation = () => {
        setIsPlaying(false);
        setCheckResult(null);
        if (animSource === 'user') {
            setAnimSource(null);
            setTrace([]);
            setStepIdx(0);
        }
    };

    const updatePrimitiveLine = (
        proc: string,
        field: 'beforeRC' | 'afterRC',
        lineIdx: number,
        value: string,
        totalSlots: number
    ) => {
        invalidateSimulation();
        setPrimitives((prev) =>
            prev.map((p) => {
                if (p.process !== proc) return p;
                const lines = getLines(p[field], totalSlots);
                lines[lineIdx] = value;
                return { ...p, [field]: lines.join('\n') };
            })
        );
    };

    const updatePipelineSlot = (proc: string, slotId: string, value: string) => {
        invalidateSimulation();
        setPipelinePrimitives((prev) => ({
            ...prev,
            [proc]: {
                ...(prev[proc] ?? {}),
                [slotId]: value
            }
        }));
    };

    const updateSemaphoreName = (idx: number, name: string) => {
        invalidateSimulation();
        setSemaphores((prev) => prev.map((s, i) => (i === idx ? { ...s, name } : s)));
    };

    const updateSemaphoreValue = (idx: number, raw: string) => {
        invalidateSimulation();
        const parsed = raw === '' ? 0 : Math.max(0, parseInt(raw, 10) || 0);
        setSemaphores((prev) =>
            prev.map((s, i) => (i === idx ? { ...s, initialValue: parsed } : s))
        );
    };

    const addSemaphoreRow = () => {
        invalidateSimulation();
        setSemaphores((prev) => [...prev, { name: '', initialValue: 0 }]);
    };

    const removeSemaphoreRow = (idx: number) => {
        invalidateSimulation();
        setSemaphores((prev) => prev.filter((_, i) => i !== idx));
    };

    const handleCheck = () => {
        setIsPlaying(false);
        const result =
            exercise.kind === 'pipeline'
                ? evaluatePipelineSolution(exercise, semaphores, pipelinePrimitives)
                : evaluateSemaphoreSolution(exercise, semaphores, primitives, 2);
        setCheckResult(result);
        if (result.trace.length > 0) {
            setAnimSource('user');
            setTrace(result.trace);
            setStepIdx(0);
        } else {
            setAnimSource(null);
            setTrace([]);
            setStepIdx(0);
        }
    };

    const handleShowModelAnimation = () => {
        setIsPlaying(false);
        const modelSems = exercise.modelSolution.semaphores.map((s) => ({ ...s }));
        setSemaphores(modelSems);

        if (exercise.kind === 'pipeline' && exercise.modelSolution.pipelinePrimitives) {
            const clonedPipe: Record<string, Record<string, string>> = {};
            for (const [proc, slotsMap] of Object.entries(
                exercise.modelSolution.pipelinePrimitives
            )) {
                clonedPipe[proc] = { ...slotsMap };
            }
            setPipelinePrimitives(clonedPipe);
            const result = evaluatePipelineSolution(exercise, modelSems, clonedPipe);
            setCheckResult(null);
            setAnimSource('model');
            setTrace(result.trace);
            setStepIdx(0);
            setIsPlaying(true);
            return;
        }

        const modelPrims = exercise.modelSolution.primitives.map((p) => ({ ...p }));
        setPrimitives(modelPrims);

        const result = evaluateSemaphoreSolution(exercise, modelSems, modelPrims, 2);
        setCheckResult(null);
        setAnimSource('model');
        setTrace(result.trace);
        setStepIdx(0);
        setIsPlaying(true);
    };

    const handleNextStep = useCallback(() => {
        setStepIdx((prev) => {
            if (prev < trace.length - 1) return prev + 1;
            setIsPlaying(false);
            return prev;
        });
    }, [trace.length]);

    const handlePrevStep = () => {
        setIsPlaying(false);
        setStepIdx((prev) => Math.max(0, prev - 1));
    };

    const handleResetAnim = () => {
        setIsPlaying(false);
        setStepIdx(0);
    };

    const handleTogglePlay = () => {
        if (trace.length === 0) return;
        if (stepIdx >= trace.length - 1) {
            setStepIdx(0);
            setIsPlaying(true);
        } else {
            setIsPlaying((prev) => !prev);
        }
    };

    useEffect(() => {
        if (!isPlaying || trace.length === 0) return;
        const timer = setInterval(() => {
            handleNextStep();
        }, speedMs);
        return () => clearInterval(timer);
    }, [isPlaying, speedMs, trace.length, handleNextStep]);

    const currentStep: TraceStep | null = trace.length > 0 ? trace[stepIdx] ?? null : null;
    const isPC = exercise.kind === 'producer-consumer';
    const isPipeline = exercise.kind === 'pipeline';
    const pcCfg = exercise.producerConsumerConfig;
    const pipeCfg = exercise.pipelineConfig;
    const bufferItems = currentStep?.bufferItems ?? [];
    const zoneState: PrisonZoneState = currentStep?.zoneState ?? {
        patio1: [],
        patio2: [],
        patio3: [],
        pasillo: [],
        patioPrincipal: [],
        salaInmunizacion: [],
        enfermeria: []
    };

    return (
        <div className="space-y-8">
            {/* Selector de Ejercicios */}
            <div className="flex flex-wrap items-center gap-3">
                {semaphoreExercises.map((ex, idx) => {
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

            {/* Enunciado del Ejercicio */}
            <div className="p-6 md:p-8 rounded-3xl bg-card border border-border space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-3">
                        <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider">
                            Ejercicio {exercise.number}
                        </span>
                        {exercise.targetSequence && (
                            <span className="text-xs font-semibold text-muted-foreground">
                                Secuencia objetivo:{' '}
                                <span className="font-mono font-bold text-foreground bg-muted px-2 py-0.5 rounded-md">
                                    {exercise.targetSequence.join(' → ')}
                                </span>{' '}
                                (cíclica)
                            </span>
                        )}
                        {isPC && pcCfg && (
                            <span className="text-xs font-semibold text-muted-foreground">
                                Buffer:{' '}
                                <span className="font-mono font-bold text-foreground bg-muted px-2 py-0.5 rounded-md">
                                    Máx. {pcCfg.bufferCapacity} mensajes
                                </span>{' '}
                                · Acceso exclusivo (1 proceso a la vez)
                            </span>
                        )}
                        {isPipeline && pipeCfg && (
                            <span className="text-xs font-semibold text-muted-foreground">
                                Flujo:{' '}
                                <span className="font-mono font-bold text-foreground bg-muted px-2 py-0.5 rounded-md">
                                    Patio (3) → Pasillo (1) → Patio Princ (5, máx 2/pab) → Inmu (1) → Enfermería
                                </span>
                            </span>
                        )}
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

                <p className="text-base text-foreground/90 leading-relaxed font-medium">
                    {exercise.statement}
                </p>

                {/* Pistas progresivas */}
                <AnimatePresence>
                    {revealedHints > 0 && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="overflow-hidden"
                        >
                            <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20 space-y-2 mt-2">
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

            {/* Mesa de Trabajo Interactiva (3 paneles) */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                {/* Panel 1: Tabla de Procesos (P(), Acción/RC, V()) */}
                <div className="xl:col-span-5 p-5 md:p-6 rounded-3xl bg-card border border-border space-y-4">
                    <div>
                        <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">
                            Procesos y Primitivas
                        </h3>
                        <p className="text-xs text-muted-foreground">
                            Completá <code className="font-mono text-primary">P(sem)</code> arriba y{' '}
                            <code className="font-mono text-primary">V(sem)</code> abajo de cada acción.
                        </p>
                    </div>

                    <div className="overflow-x-auto">
                        {isPipeline && pipeCfg ? (
                            <div
                                className="grid gap-2.5 min-w-[340px]"
                                style={{
                                    gridTemplateColumns: `repeat(${exercise.processes.length}, minmax(0, 1fr))`
                                }}
                            >
                                {exercise.processes.map((proc) => {
                                    const isActiveProc = currentStep?.activeProcess === proc;
                                    const isBlockedAttempt =
                                        isActiveProc && currentStep?.phase === 'blocked-attempt';

                                    return (
                                        <div
                                            key={proc}
                                            className={cn(
                                                'rounded-2xl border p-2 flex flex-col gap-1.5 transition-all duration-300',
                                                isBlockedAttempt
                                                    ? 'border-red-500/70 bg-red-500/5'
                                                    : isActiveProc
                                                    ? 'border-primary bg-primary/5'
                                                    : 'border-border bg-muted/20'
                                            )}
                                        >
                                            <div className="text-center text-xs font-black tracking-tight py-1 text-foreground">
                                                {proc}
                                            </div>
                                            {pipeCfg.slots.map((slot) => {
                                                const isActiveSlot =
                                                    isActiveProc &&
                                                    currentStep?.activeSlotId === slot.id;

                                                if (slot.type === 'action') {
                                                    return (
                                                        <div
                                                            key={slot.id}
                                                            className={cn(
                                                                'py-1.5 px-1 rounded-lg text-center font-mono text-[11px] font-bold border transition-all',
                                                                isActiveSlot
                                                                    ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                                                                    : 'bg-muted/70 text-muted-foreground border-border/60'
                                                            )}
                                                        >
                                                            {slot.label}
                                                        </div>
                                                    );
                                                }

                                                const val = pipelinePrimitives[proc]?.[slot.id] ?? '';
                                                const isSlotP =
                                                    isActiveSlot && currentStep?.phase === 'P';
                                                const isSlotV =
                                                    isActiveSlot && currentStep?.phase === 'V';
                                                const isSlotBlocked =
                                                    isActiveSlot &&
                                                    currentStep?.phase === 'blocked-attempt';

                                                return (
                                                    <input
                                                        key={slot.id}
                                                        type="text"
                                                        value={val}
                                                        onChange={(e) =>
                                                            updatePipelineSlot(
                                                                proc,
                                                                slot.id,
                                                                e.target.value
                                                            )
                                                        }
                                                        placeholder={slot.placeholder}
                                                        aria-label={`${proc} ${slot.id}`}
                                                        className={cn(
                                                            'w-full text-center font-mono text-[11px] sm:text-xs py-1 px-1 rounded-lg border transition-all focus:outline-none focus:ring-2 focus:ring-primary/30',
                                                            isSlotBlocked
                                                                ? 'bg-red-500/20 border-red-500 text-red-700 dark:text-red-300 font-bold'
                                                                : isSlotP
                                                                ? 'bg-amber-500/20 border-amber-500 text-amber-700 dark:text-amber-300 font-bold'
                                                                : isSlotV
                                                                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-700 dark:text-emerald-300 font-bold'
                                                                : 'bg-background border-border text-foreground placeholder:text-muted-foreground/35'
                                                        )}
                                                    />
                                                );
                                            })}
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                        <div
                            className="grid gap-3 min-w-[300px]"
                            style={{
                                gridTemplateColumns: `repeat(${exercise.processes.length}, minmax(0, 1fr))`
                            }}
                        >
                            {primitives.map((item) => {
                                const actionLabel = exercise.processActions?.[item.process] ?? 'RC';
                                const beforeLines = getLines(item.beforeRC, slotsBefore);
                                const afterLines = getLines(item.afterRC, slotsAfter);
                                const isActiveProc = currentStep?.activeProcess === item.process;
                                const isPhaseRC = isActiveProc && currentStep?.phase === 'RC';
                                const isBlockedAttempt =
                                    isActiveProc && currentStep?.phase === 'blocked-attempt';
                                const isReady =
                                    currentStep?.phase === 'check' &&
                                    currentStep.readyProcesses.includes(item.process);
                                const isBlocked =
                                    currentStep &&
                                    currentStep.phase !== 'done' &&
                                    currentStep.blockedProcesses.includes(item.process) &&
                                    !isActiveProc;

                                return (
                                    <div
                                        key={item.process}
                                        className={cn(
                                            'rounded-2xl border p-2.5 flex flex-col gap-2 transition-all duration-300',
                                            isBlockedAttempt
                                                ? 'border-red-500/70 bg-red-500/5 shadow-lg shadow-red-500/10'
                                                : isActiveProc
                                                ? 'border-primary bg-primary/5 shadow-lg shadow-primary/10'
                                                : isReady
                                                ? 'border-emerald-500/60 bg-emerald-500/5'
                                                : 'border-border bg-muted/20'
                                        )}
                                    >
                                        {/* Encabezado de Proceso */}
                                        <div className="flex items-center justify-between px-1">
                                            <span
                                                className={cn(
                                                    'text-base font-black tracking-tight',
                                                    isBlockedAttempt
                                                        ? 'text-red-500'
                                                        : isActiveProc
                                                        ? 'text-primary'
                                                        : 'text-foreground'
                                                )}
                                            >
                                                {item.process}
                                            </span>
                                            {currentStep && (
                                                <span
                                                    title={
                                                        isBlockedAttempt
                                                            ? 'Bloqueado al intentar entrar'
                                                            : isActiveProc
                                                            ? 'En ejecución'
                                                            : isReady
                                                            ? 'Habilitado'
                                                            : 'Bloqueado'
                                                    }
                                                >
                                                    {isBlockedAttempt ? (
                                                        <ShieldAlert className="w-3.5 h-3.5 text-red-500" />
                                                    ) : isActiveProc || isReady ? (
                                                        <Unlock className="w-3.5 h-3.5 text-emerald-500" />
                                                    ) : isBlocked ? (
                                                        <Lock className="w-3.5 h-3.5 text-muted-foreground/50" />
                                                    ) : null}
                                                </span>
                                            )}
                                        </div>

                                        {/* Celdas P() antes de RC */}
                                        <div className="flex flex-col gap-1.5">
                                            {beforeLines.map((line, lIdx) => {
                                                const isLineActiveP =
                                                    isActiveProc &&
                                                    currentStep?.phase === 'P' &&
                                                    (currentStep.activeLineIndex ?? 0) === lIdx;
                                                const isLineBlocked =
                                                    isBlockedAttempt &&
                                                    (currentStep?.activeLineIndex ?? 0) === lIdx;

                                                return (
                                                    <input
                                                        key={`p-${lIdx}`}
                                                        type="text"
                                                        value={line}
                                                        onChange={(e) =>
                                                            updatePrimitiveLine(
                                                                item.process,
                                                                'beforeRC',
                                                                lIdx,
                                                                e.target.value,
                                                                slotsBefore
                                                            )
                                                        }
                                                        placeholder={
                                                            isPC
                                                                ? lIdx === 0
                                                                    ? 'P(...)'
                                                                    : 'P(...)'
                                                                : `P(s${item.process})`
                                                        }
                                                        aria-label={`Primitiva P ${lIdx + 1} del proceso ${item.process}`}
                                                        className={cn(
                                                            'w-full text-center font-mono text-xs sm:text-sm py-2 px-1.5 rounded-xl border transition-all focus:outline-none focus:ring-2 focus:ring-primary/30',
                                                            isLineBlocked
                                                                ? 'bg-red-500/20 border-red-500 text-red-700 dark:text-red-300 font-bold scale-[1.03]'
                                                                : isLineActiveP
                                                                ? 'bg-amber-500/20 border-amber-500 text-amber-700 dark:text-amber-300 font-bold scale-[1.03]'
                                                                : 'bg-background border-border text-foreground placeholder:text-muted-foreground/35'
                                                        )}
                                                    />
                                                );
                                            })}
                                        </div>

                                        {/* Celda RC / producir() / consumir() */}
                                        <motion.div
                                            animate={isPhaseRC ? { scale: [1, 1.06, 1] } : { scale: 1 }}
                                            transition={{ duration: 0.35 }}
                                            className={cn(
                                                'py-2.5 px-1 rounded-xl text-center font-mono text-xs font-black tracking-tight border transition-all',
                                                isPhaseRC
                                                    ? 'bg-primary text-primary-foreground border-primary shadow-md shadow-primary/30'
                                                    : 'bg-muted/70 text-muted-foreground border-border/60'
                                            )}
                                        >
                                            {actionLabel}
                                        </motion.div>

                                        {/* Celdas V() después de RC */}
                                        <div className="flex flex-col gap-1.5">
                                            {afterLines.map((line, lIdx) => {
                                                const isLineActiveV =
                                                    isActiveProc &&
                                                    currentStep?.phase === 'V' &&
                                                    (currentStep.activeLineIndex ?? 0) === lIdx;

                                                return (
                                                    <input
                                                        key={`v-${lIdx}`}
                                                        type="text"
                                                        value={line}
                                                        onChange={(e) =>
                                                            updatePrimitiveLine(
                                                                item.process,
                                                                'afterRC',
                                                                lIdx,
                                                                e.target.value,
                                                                slotsAfter
                                                            )
                                                        }
                                                        placeholder="V(...)"
                                                        aria-label={`Primitiva V ${lIdx + 1} del proceso ${item.process}`}
                                                        className={cn(
                                                            'w-full text-center font-mono text-xs sm:text-sm py-2 px-1.5 rounded-xl border transition-all focus:outline-none focus:ring-2 focus:ring-primary/30',
                                                            isLineActiveV
                                                                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-700 dark:text-emerald-300 font-bold scale-[1.03]'
                                                                : 'bg-background border-border text-foreground placeholder:text-muted-foreground/35'
                                                        )}
                                                    />
                                                );
                                            })}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                        )}
                    </div>
                </div>

                {/* Panel 2: Tabla de Semáforos */}
                <div className="xl:col-span-4 p-5 md:p-6 rounded-3xl bg-card border border-border space-y-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">
                                Semáforos
                            </h3>
                            <p className="text-xs text-muted-foreground">
                                Definí nombres y valores iniciales.
                            </p>
                        </div>
                        <button
                            onClick={addSemaphoreRow}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-muted hover:bg-muted/80 border border-border text-xs font-bold text-foreground transition-colors"
                            title="Agregar semáforo"
                        >
                            <Plus className="w-3.5 h-3.5" />
                            Agregar
                        </button>
                    </div>

                    <div className="rounded-2xl border border-border overflow-hidden">
                        <div className="grid grid-cols-12 bg-muted/50 px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground border-b border-border">
                            <div className="col-span-5">Semáforo</div>
                            <div className="col-span-3 text-center">Inicial</div>
                            <div className="col-span-3 text-center">Actual</div>
                            <div className="col-span-1" />
                        </div>

                        <div className="divide-y divide-border">
                            {semaphores.map((sem, idx) => {
                                const trimmed = sem.name.trim();
                                const liveVal =
                                    currentStep && trimmed in currentStep.semaphoreValues
                                        ? currentStep.semaphoreValues[trimmed]
                                        : null;
                                const isChanged =
                                    currentStep?.activeSemaphore === trimmed &&
                                    (currentStep.phase === 'P' || currentStep.phase === 'V');
                                const isBlockingSem =
                                    currentStep?.activeSemaphore === trimmed &&
                                    currentStep.phase === 'blocked-attempt';

                                return (
                                    <div
                                        key={idx}
                                        className={cn(
                                            'grid grid-cols-12 items-center px-3 py-2 gap-2 transition-colors',
                                            isBlockingSem
                                                ? 'bg-red-500/10'
                                                : isChanged && currentStep?.delta === -1
                                                ? 'bg-amber-500/10'
                                                : isChanged && currentStep?.delta === 1
                                                ? 'bg-emerald-500/10'
                                                : 'bg-background'
                                        )}
                                    >
                                        <div className="col-span-5 space-y-1">
                                            <input
                                                type="text"
                                                value={sem.name}
                                                onChange={(e) =>
                                                    updateSemaphoreName(idx, e.target.value)
                                                }
                                                placeholder="sX"
                                                aria-label={`Nombre del semáforo ${idx + 1}`}
                                                className="w-full font-mono text-xs sm:text-sm bg-muted/40 border border-border rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-primary/30"
                                            />
                                            {sem.label && (
                                                <div className="text-[10px] text-muted-foreground px-1 truncate">
                                                    {sem.label}
                                                </div>
                                            )}
                                        </div>
                                        <div className="col-span-3">
                                            <input
                                                type="number"
                                                min={0}
                                                max={20}
                                                value={sem.initialValue}
                                                onChange={(e) =>
                                                    updateSemaphoreValue(idx, e.target.value)
                                                }
                                                aria-label={`Valor inicial del semáforo ${sem.name || idx + 1}`}
                                                className="w-full text-center font-mono text-xs sm:text-sm bg-muted/40 border border-border rounded-lg px-1 py-1 focus:outline-none focus:ring-2 focus:ring-primary/30"
                                            />
                                        </div>
                                        <div className="col-span-3 flex items-center justify-center gap-1">
                                            {liveVal !== null ? (
                                                <motion.span
                                                    key={`${trimmed}-${liveVal}-${stepIdx}`}
                                                    initial={isChanged || isBlockingSem ? { scale: 1.35 } : false}
                                                    animate={{ scale: 1 }}
                                                    className={cn(
                                                        'inline-flex items-center justify-center min-w-[28px] px-1.5 py-0.5 rounded-lg font-mono text-xs sm:text-sm font-black',
                                                        isBlockingSem
                                                            ? 'bg-red-500/20 text-red-600 dark:text-red-400'
                                                            : liveVal > 0
                                                            ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                                                            : 'bg-muted text-muted-foreground'
                                                    )}
                                                >
                                                    {liveVal}
                                                </motion.span>
                                            ) : (
                                                <span className="text-xs text-muted-foreground/40 font-mono">
                                                    —
                                                </span>
                                            )}
                                            {isChanged && currentStep?.delta && (
                                                <span
                                                    className={cn(
                                                        'text-[10px] font-black font-mono',
                                                        currentStep.delta > 0
                                                            ? 'text-emerald-500'
                                                            : 'text-amber-500'
                                                    )}
                                                >
                                                    {currentStep.delta > 0 ? '+1' : '-1'}
                                                </span>
                                            )}
                                        </div>
                                        <div className="col-span-1 flex justify-end">
                                            <button
                                                onClick={() => removeSemaphoreRow(idx)}
                                                disabled={semaphores.length <= 1}
                                                className="p-1 rounded-lg text-muted-foreground hover:text-red-500 hover:bg-red-500/10 transition-colors disabled:opacity-20"
                                                title="Quitar semáforo"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Panel 3: Orden de Ejecución, Buffer Visual o Mapa de la Penitenciaría */}
                <div className="xl:col-span-3 p-5 md:p-6 rounded-3xl bg-card border border-border space-y-4">
                    {isPipeline && pipeCfg ? (
                        <>
                            <div>
                                <h3 className="text-sm font-bold uppercase tracking-wider text-foreground flex items-center gap-1.5">
                                    <MapPin className="w-4 h-4 text-primary" />
                                    Mapa de Zonas
                                </h3>
                                <p className="text-xs text-muted-foreground">
                                    Ocupación en vivo
                                </p>
                            </div>

                            <div className="space-y-2">
                                {/* 3 Patios propios */}
                                <div className="grid grid-cols-3 gap-1.5">
                                    {[
                                        { label: 'Patio P1', items: zoneState.patio1 },
                                        { label: 'Patio P2', items: zoneState.patio2 },
                                        { label: 'Patio P3', items: zoneState.patio3 }
                                    ].map((patio) => (
                                        <div
                                            key={patio.label}
                                            className={cn(
                                                'p-2 rounded-xl border text-center space-y-1 transition-colors',
                                                patio.items.length > 0
                                                    ? 'bg-primary/10 border-primary/40'
                                                    : 'bg-muted/30 border-border'
                                            )}
                                        >
                                            <div className="text-[10px] font-bold text-muted-foreground">
                                                {patio.label}
                                            </div>
                                            <div className="text-[10px] font-mono font-black text-foreground">
                                                {patio.items.length}/{pipeCfg.zoneCapacities.patioEach}
                                            </div>
                                            {patio.items.length > 0 && (
                                                <div className="flex flex-wrap justify-center gap-0.5">
                                                    {patio.items.map((id) => (
                                                        <span
                                                            key={id}
                                                            className="px-1 py-0.5 rounded bg-primary text-primary-foreground font-mono text-[9px] font-bold"
                                                        >
                                                            {id}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>

                                <div className="flex justify-center">
                                    <ArrowDown className="w-3.5 h-3.5 text-muted-foreground/50" />
                                </div>

                                {/* Pasillo central */}
                                <div
                                    className={cn(
                                        'p-2.5 rounded-xl border space-y-1 transition-colors',
                                        zoneState.pasillo.length > 0
                                            ? 'bg-amber-500/10 border-amber-500/40'
                                            : 'bg-muted/30 border-border'
                                    )}
                                >
                                    <div className="flex items-center justify-between text-[11px] font-bold">
                                        <span>Pasillo central</span>
                                        <span className="font-mono">
                                            {zoneState.pasillo.length}/{pipeCfg.zoneCapacities.pasillo}
                                        </span>
                                    </div>
                                    {zoneState.pasillo.length > 0 && (
                                        <div className="flex flex-wrap gap-1">
                                            {zoneState.pasillo.map((id) => (
                                                <span
                                                    key={id}
                                                    className="px-1.5 py-0.5 rounded-md bg-amber-500 text-white font-mono text-[10px] font-bold"
                                                >
                                                    {id}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                <div className="flex justify-center">
                                    <ArrowDown className="w-3.5 h-3.5 text-muted-foreground/50" />
                                </div>

                                {/* Patio principal */}
                                <div
                                    className={cn(
                                        'p-2.5 rounded-xl border space-y-1.5 transition-colors',
                                        zoneState.patioPrincipal.length > 0
                                            ? 'bg-primary/10 border-primary/40'
                                            : 'bg-muted/30 border-border'
                                    )}
                                >
                                    <div className="flex items-center justify-between text-[11px] font-bold">
                                        <span>Patio principal</span>
                                        <span className="font-mono">
                                            {zoneState.patioPrincipal.length}/
                                            {pipeCfg.zoneCapacities.patioPrincipalTotal}
                                        </span>
                                    </div>
                                    <div className="text-[10px] text-muted-foreground">
                                        Máx. {pipeCfg.zoneCapacities.patioPrincipalPerPavilion} por pabellón
                                    </div>
                                    {zoneState.patioPrincipal.length > 0 && (
                                        <div className="flex flex-wrap gap-1">
                                            {zoneState.patioPrincipal.map((id) => (
                                                <span
                                                    key={id}
                                                    className="px-1.5 py-0.5 rounded-md bg-primary text-primary-foreground font-mono text-[10px] font-bold"
                                                >
                                                    {id}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                <div className="flex justify-center">
                                    <ArrowDown className="w-3.5 h-3.5 text-muted-foreground/50" />
                                </div>

                                {/* Sala de inmunización */}
                                <div
                                    className={cn(
                                        'p-2.5 rounded-xl border space-y-1 transition-colors',
                                        zoneState.salaInmunizacion.length > 0
                                            ? 'bg-purple-500/10 border-purple-500/40'
                                            : 'bg-muted/30 border-border'
                                    )}
                                >
                                    <div className="flex items-center justify-between text-[11px] font-bold">
                                        <span>Sala de inmunización</span>
                                        <span className="font-mono">
                                            {zoneState.salaInmunizacion.length}/
                                            {pipeCfg.zoneCapacities.salaInmunizacion}
                                        </span>
                                    </div>
                                    {zoneState.salaInmunizacion.length > 0 && (
                                        <div className="flex flex-wrap gap-1">
                                            {zoneState.salaInmunizacion.map((id) => (
                                                <span
                                                    key={id}
                                                    className="px-1.5 py-0.5 rounded-md bg-purple-500 text-white font-mono text-[10px] font-bold"
                                                >
                                                    {id}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                <div className="flex justify-center">
                                    <ArrowDown className="w-3.5 h-3.5 text-muted-foreground/50" />
                                </div>

                                {/* Enfermería */}
                                <div
                                    className={cn(
                                        'p-2.5 rounded-xl border space-y-1 transition-colors',
                                        zoneState.enfermeria.length > 0
                                            ? 'bg-emerald-500/10 border-emerald-500/40'
                                            : 'bg-muted/30 border-border'
                                    )}
                                >
                                    <div className="flex items-center justify-between text-[11px] font-bold">
                                        <span>Enfermería</span>
                                        <span className="font-mono">
                                            {zoneState.enfermeria.length} / ∞
                                        </span>
                                    </div>
                                    {zoneState.enfermeria.length > 0 && (
                                        <div className="flex flex-wrap gap-1">
                                            {zoneState.enfermeria.map((id) => (
                                                <span
                                                    key={id}
                                                    className="px-1.5 py-0.5 rounded-md bg-emerald-500 text-white font-mono text-[10px] font-bold"
                                                >
                                                    {id}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </>
                    ) : isPC && pcCfg ? (
                        <>
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="text-sm font-bold uppercase tracking-wider text-foreground flex items-center gap-1.5">
                                        <Database className="w-4 h-4 text-primary" />
                                        Buffer ({bufferItems.length}/{pcCfg.bufferCapacity})
                                    </h3>
                                    <p className="text-xs text-muted-foreground">
                                        {pcCfg.producers.join(' / ')} → Buffer → {pcCfg.consumers.join(' / ')}
                                    </p>
                                </div>
                            </div>

                            {/* Slots del Buffer animados */}
                            <div className="space-y-2 p-3 rounded-2xl bg-muted/30 border border-border">
                                {Array.from({ length: pcCfg.bufferCapacity }).map((_, slotIdx) => {
                                    const item = bufferItems[slotIdx];
                                    return (
                                        <div
                                            key={slotIdx}
                                            className={cn(
                                                'h-10 rounded-xl border flex items-center justify-between px-3 font-mono text-xs transition-all',
                                                item
                                                    ? 'bg-primary/15 border-primary/40 text-foreground font-bold'
                                                    : 'bg-background/60 border-dashed border-border text-muted-foreground/50'
                                            )}
                                        >
                                            <span className="text-[10px] uppercase opacity-60">
                                                Slot {slotIdx + 1}
                                            </span>
                                            <AnimatePresence mode="wait">
                                                {item ? (
                                                    <motion.span
                                                        key={item}
                                                        initial={{ opacity: 0, scale: 0.85 }}
                                                        animate={{ opacity: 1, scale: 1 }}
                                                        exit={{ opacity: 0, scale: 0.85 }}
                                                        className="text-primary font-black"
                                                    >
                                                        {item}
                                                    </motion.span>
                                                ) : (
                                                    <span key="empty" className="text-[11px]">
                                                        libre
                                                    </span>
                                                )}
                                            </AnimatePresence>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Mini historial de operaciones */}
                            {currentStep && currentStep.executionOrder.length > 0 && (
                                <div className="space-y-1.5">
                                    <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                        Historial de accesos
                                    </div>
                                    <div className="flex flex-wrap gap-1.5">
                                        {currentStep.executionOrder.map((ev, i) => (
                                            <span
                                                key={`${ev}-${i}`}
                                                className={cn(
                                                    'px-2 py-0.5 rounded-lg font-mono text-[10px] font-bold border',
                                                    ev.includes('+Msg')
                                                        ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                                                        : 'bg-blue-500/10 border-blue-500/20 text-blue-600 dark:text-blue-400'
                                                )}
                                            >
                                                {ev}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </>
                    ) : (
                        <>
                            <div>
                                <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">
                                    Orden de ejecución
                                </h3>
                                <p className="text-xs text-muted-foreground">Traza en vivo</p>
                            </div>

                            <div className="min-h-[160px] rounded-2xl bg-muted/30 border border-border p-3 flex flex-wrap xl:flex-col gap-2 content-start">
                                {currentStep && currentStep.executionOrder.length > 0 ? (
                                    currentStep.executionOrder.map((proc, idx) => {
                                        const cycleLen = exercise.targetSequence?.length ?? 4;
                                        const isNewCycle = idx > 0 && idx % cycleLen === 0;
                                        const isLatest =
                                            idx === currentStep.executionOrder.length - 1;
                                        return (
                                            <React.Fragment key={`${proc}-${idx}`}>
                                                {isNewCycle && (
                                                    <div className="w-full h-px bg-border my-1 hidden xl:block" />
                                                )}
                                                <motion.div
                                                    initial={{ opacity: 0, y: -6, scale: 0.9 }}
                                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                                    className={cn(
                                                        'flex items-center justify-between px-3 py-1.5 rounded-xl font-mono text-xs font-black border',
                                                        isLatest && currentStep.phase === 'RC'
                                                            ? 'bg-primary text-primary-foreground border-primary shadow-md shadow-primary/20'
                                                            : 'bg-background text-foreground border-border'
                                                    )}
                                                >
                                                    <span className="text-[10px] opacity-60 mr-2">
                                                        #{idx + 1}
                                                    </span>
                                                    <span>{proc}</span>
                                                </motion.div>
                                            </React.Fragment>
                                        );
                                    })
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-center text-xs text-muted-foreground/60 py-8">
                                        Ejecutá el checker o la animación para ver el orden.
                                    </div>
                                )}
                            </div>
                        </>
                    )}
                </div>
            </div>

            {/* Barra de Acciones Principales */}
            <div className="flex flex-wrap items-center gap-3">
                <button
                    onClick={handleCheck}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-primary text-primary-foreground font-bold text-sm shadow-lg shadow-primary/20 hover:brightness-110 active:scale-[0.98] transition-all"
                >
                    <CheckCircle2 className="w-4 h-4" />
                    Verificar mi solución
                </button>

                <button
                    onClick={handleShowModelAnimation}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-card border border-border hover:border-primary/50 text-foreground font-bold text-sm transition-all"
                >
                    <Sparkles className="w-4 h-4 text-primary" />
                    Ver resolución paso a paso
                </button>
            </div>

            {/* Resultado del Checker */}
            <AnimatePresence>
                {checkResult && (
                    <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        className={cn(
                            'p-5 rounded-3xl border space-y-2',
                            checkResult.ok
                                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                                : 'bg-red-500/10 border-red-500/30 text-red-700 dark:text-red-300'
                        )}
                    >
                        <div className="flex items-center gap-2 font-bold text-sm">
                            {checkResult.ok ? (
                                <CheckCircle2 className="w-5 h-5 shrink-0" />
                            ) : (
                                <AlertCircle className="w-5 h-5 shrink-0" />
                            )}
                            <span>{checkResult.summary}</span>
                        </div>
                        {checkResult.details.length > 0 && (
                            <ul className="list-disc pl-6 space-y-1 text-xs sm:text-sm opacity-90">
                                {checkResult.details.map((d, i) => (
                                    <li key={i}>{d}</li>
                                ))}
                            </ul>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Reproductor de Animación Paso a Paso */}
            {trace.length > 0 && currentStep && (
                <div className="p-6 rounded-3xl bg-card border border-border space-y-5 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <span
                                className={cn(
                                    'px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider',
                                    animSource === 'model'
                                        ? 'bg-primary/10 text-primary'
                                        : 'bg-muted text-foreground'
                                )}
                            >
                                {animSource === 'model'
                                    ? 'Animando resolución modelo'
                                    : 'Animando tu solución'}
                            </span>
                            <span className="text-xs font-mono text-muted-foreground">
                                Paso {stepIdx + 1} / {trace.length}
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
                                        {stepIdx >= trace.length - 1 ? 'Repetir' : 'Reproducir'}
                                    </>
                                )}
                            </button>

                            <button
                                onClick={handleNextStep}
                                disabled={stepIdx >= trace.length - 1}
                                className="p-2 rounded-xl bg-muted border border-border text-foreground hover:bg-muted/80 disabled:opacity-30 transition-all"
                                title="Paso siguiente"
                            >
                                <SkipForward className="w-4 h-4" />
                            </button>

                            <button
                                onClick={handleResetAnim}
                                className="p-2 rounded-xl bg-muted border border-border text-foreground hover:bg-muted/80 transition-all"
                                title="Reiniciar animación"
                            >
                                <RotateCcw className="w-4 h-4" />
                            </button>

                            <div className="h-6 w-px bg-border mx-1 hidden sm:block" />

                            <div className="flex items-center gap-1 bg-muted/50 p-1 rounded-xl border border-border">
                                {[
                                    { label: '1x', ms: 1100 },
                                    { label: '1.5x', ms: 700 },
                                    { label: '2x', ms: 420 }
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
                            className={cn(
                                'h-full transition-all duration-300',
                                currentStep.phase === 'error'
                                    ? 'bg-red-500'
                                    : currentStep.phase === 'blocked-attempt'
                                    ? 'bg-amber-500'
                                    : currentStep.phase === 'done'
                                    ? 'bg-emerald-500'
                                    : 'bg-primary'
                            )}
                            style={{
                                width: `${((stepIdx + 1) / trace.length) * 100}%`
                            }}
                        />
                    </div>

                    {/* Narración del paso actual */}
                    <div
                        className={cn(
                            'p-4 rounded-2xl border flex items-start gap-3 transition-colors',
                            currentStep.phase === 'error'
                                ? 'bg-red-500/10 border-red-500/30 text-red-700 dark:text-red-300'
                                : currentStep.phase === 'blocked-attempt'
                                ? 'bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-300'
                                : currentStep.phase === 'done'
                                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                                : 'bg-muted/30 border-border text-foreground'
                        )}
                    >
                        <ArrowRight className="w-4 h-4 mt-0.5 shrink-0 text-primary" />
                        <p className="text-sm leading-relaxed font-medium">{currentStep.message}</p>
                    </div>
                </div>
            )}
        </div>
    );
}
