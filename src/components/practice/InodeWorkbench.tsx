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
    HardDrive,
    Layers
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { InodeExercise, inodeExercises } from '@/lib/data/practice/inodes';
import {
    FileInodeSolution,
    InodeTraceStep,
    buildInodeTraceForFile,
    solveInodeExercise
} from '@/lib/utils/inodeEngine';

interface FileAnswerInput {
    dataBlocks: string;
    directUsed: string;
    singleDataBlocks: string;
    doubleDataBlocks: string;
    tripleDataBlocks: string;
    totalIndexBlocks: string;
    fullReadAccesses: string;
    lastBlockAccesses: string;
}

interface GlobalAnswerInput {
    pointersPerBlock: string;
    totalBytesAllFiles: string;
    totalFullReadAccesses: string;
}

function createEmptyFileAnswer(): FileAnswerInput {
    return {
        dataBlocks: '',
        directUsed: '',
        singleDataBlocks: '',
        doubleDataBlocks: '',
        tripleDataBlocks: '',
        totalIndexBlocks: '',
        fullReadAccesses: '',
        lastBlockAccesses: ''
    };
}

function createEmptyAnswers(exercise: InodeExercise): {
    global: GlobalAnswerInput;
    files: Record<string, FileAnswerInput>;
} {
    const files: Record<string, FileAnswerInput> = {};
    for (const f of exercise.files) {
        files[f.id] = createEmptyFileAnswer();
    }
    return {
        global: {
            pointersPerBlock: '',
            totalBytesAllFiles: '',
            totalFullReadAccesses: ''
        },
        files
    };
}

function parseIntClean(raw: string): number | null {
    const cleaned = raw.replace(/[.\s,]/g, '');
    if (cleaned === '') return null;
    if (!/^\d+$/.test(cleaned)) return null;
    return parseInt(cleaned, 10);
}

export function InodeWorkbench() {
    const [selectedIdx, setSelectedIdx] = useState(0);
    const exercise: InodeExercise = inodeExercises[selectedIdx];
    const solution = useMemo(() => solveInodeExercise(exercise), [exercise]);

    const [activeFileIdx, setActiveFileIdx] = useState(0);
    const activeFile = exercise.files[activeFileIdx];
    const activeFileSol: FileInodeSolution = solution.files[activeFileIdx];

    const [answers, setAnswers] = useState(() => createEmptyAnswers(exercise));
    const [checked, setChecked] = useState(false);
    const [revealedHints, setRevealedHints] = useState(0);

    // Animation state (for active file diagram)
    const [showAnim, setShowAnim] = useState(false);
    const [stepIdx, setStepIdx] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);

    const trace: InodeTraceStep[] = useMemo(
        () => buildInodeTraceForFile(exercise, activeFileSol, solution.pointersPerBlock),
        [exercise, activeFileSol, solution.pointersPerBlock]
    );

    const currentStep: InodeTraceStep | null = showAnim ? trace[stepIdx] ?? null : null;

    const handleSelectExercise = (idx: number) => {
        const nextEx = inodeExercises[idx];
        setSelectedIdx(idx);
        setActiveFileIdx(0);
        setAnswers(createEmptyAnswers(nextEx));
        setChecked(false);
        setRevealedHints(0);
        setShowAnim(false);
        setStepIdx(0);
        setIsPlaying(false);
    };

    const handleSelectFile = (idx: number) => {
        setActiveFileIdx(idx);
        setStepIdx(0);
        setIsPlaying(false);
    };

    const handleClear = () => {
        setAnswers(createEmptyAnswers(exercise));
        setChecked(false);
        setShowAnim(false);
        setStepIdx(0);
        setIsPlaying(false);
    };

    const updateGlobal = (field: keyof GlobalAnswerInput, val: string) => {
        setChecked(false);
        setAnswers((prev) => ({
            ...prev,
            global: { ...prev.global, [field]: val }
        }));
    };

    const updateFileField = (fileId: string, field: keyof FileAnswerInput, val: string) => {
        setChecked(false);
        setAnswers((prev) => ({
            ...prev,
            files: {
                ...prev.files,
                [fileId]: { ...prev.files[fileId], [field]: val }
            }
        }));
    };

    const handleCheck = () => {
        setChecked(true);
    };

    const handleShowResolution = () => {
        // Fill all answers with model values and launch step-by-step animation for active file
        const filledFiles: Record<string, FileAnswerInput> = {};
        for (const fs of solution.files) {
            filledFiles[fs.fileId] = {
                dataBlocks: String(fs.dataBlocks),
                directUsed: String(fs.directUsed),
                singleDataBlocks: String(fs.singleDataBlocks),
                doubleDataBlocks: String(fs.doubleDataBlocks),
                tripleDataBlocks: String(fs.tripleDataBlocks),
                totalIndexBlocks: String(fs.totalIndexBlocks),
                fullReadAccesses: String(fs.fullReadAccesses),
                lastBlockAccesses: String(fs.lastBlockAccesses)
            };
        }
        setAnswers({
            global: {
                pointersPerBlock: String(solution.pointersPerBlock),
                totalBytesAllFiles: String(solution.totalBytesAllFiles),
                totalFullReadAccesses: String(solution.totalFullReadAccesses)
            },
            files: filledFiles
        });
        setChecked(false);
        setShowAnim(true);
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
        if (!showAnim) {
            setShowAnim(true);
            setStepIdx(0);
            setIsPlaying(true);
            return;
        }
        if (stepIdx >= trace.length - 1) {
            setStepIdx(0);
            setIsPlaying(true);
        } else {
            setIsPlaying((p) => !p);
        }
    };

    useEffect(() => {
        if (!isPlaying || !showAnim) return;
        const timer = setInterval(() => {
            handleNextStep();
        }, 1700);
        return () => clearInterval(timer);
    }, [isPlaying, showAnim, handleNextStep]);

    // Validation helper for any numeric field
    const fieldStatus = (raw: string, expected: number): 'idle' | 'ok' | 'err' => {
        if (!checked) return 'idle';
        const val = parseIntClean(raw);
        return val === expected ? 'ok' : 'err';
    };

    // Overall check summary
    const checkSummary = useMemo(() => {
        if (!checked) return null;
        const issues: string[] = [];

        if (parseIntClean(answers.global.pointersPerBlock) !== solution.pointersPerBlock) {
            issues.push(
                `Punteros por bloque: dividí tamaño de bloque / tamaño de puntero (${exercise.blockSizeBytes} / ${exercise.pointerSizeBytes} = ${solution.pointersPerBlock}).`
            );
        }

        const fAns = answers.files[activeFile.id];
        if (parseIntClean(fAns.dataBlocks) !== activeFileSol.dataBlocks) {
            issues.push(
                `${activeFile.label} · BD: usá techo ⌈${activeFile.sizeBytes} / ${exercise.blockSizeBytes}⌉ = ${activeFileSol.dataBlocks}.`
            );
        }
        if (parseIntClean(fAns.directUsed) !== activeFileSol.directUsed) {
            issues.push(
                `${activeFile.label} · Directos: entran hasta ${exercise.directPointersCount} BD directos (en este archivo: ${activeFileSol.directUsed}).`
            );
        }
        if (parseIntClean(fAns.singleDataBlocks) !== activeFileSol.singleDataBlocks) {
            issues.push(
                `${activeFile.label} · Ind. Simple: caben hasta ${solution.pointersPerBlock} BD (en este archivo: ${activeFileSol.singleDataBlocks}).`
            );
        }
        if (parseIntClean(fAns.doubleDataBlocks) !== activeFileSol.doubleDataBlocks) {
            issues.push(
                `${activeFile.label} · Ind. Doble: recibe los BD restantes tras directos + simple (en este archivo: ${activeFileSol.doubleDataBlocks}).`
            );
        }
        if (parseIntClean(fAns.tripleDataBlocks) !== activeFileSol.tripleDataBlocks) {
            issues.push(
                `${activeFile.label} · Ind. Triple: debería ser ${activeFileSol.tripleDataBlocks}.`
            );
        }
        if (parseIntClean(fAns.totalIndexBlocks) !== activeFileSol.totalIndexBlocks) {
            issues.push(
                `${activeFile.label} · Bloques de índice: sumá 1 por ind. simple (si se usa) + 1 de N1 y los bloques de N2 del ind. doble (total: ${activeFileSol.totalIndexBlocks}).`
            );
        }
        if (parseIntClean(fAns.fullReadAccesses) !== activeFileSol.fullReadAccesses) {
            issues.push(
                `${activeFile.label} · Accesos completo: BD (${activeFileSol.dataBlocks}) + bloques índice (${activeFileSol.totalIndexBlocks}) = ${activeFileSol.fullReadAccesses}.`
            );
        }
        if (parseIntClean(fAns.lastBlockAccesses) !== activeFileSol.lastBlockAccesses) {
            issues.push(
                `${activeFile.label} · Accesos último bloque: directo=1, simple=2, doble=3, triple=4 (para este archivo: ${activeFileSol.lastBlockAccesses}).`
            );
        }

        if (answers.global.totalBytesAllFiles.trim() !== '') {
            if (parseIntClean(answers.global.totalBytesAllFiles) !== solution.totalBytesAllFiles) {
                issues.push(
                    `Tamaño total (3 archivos): (${solution.files.map((f) => f.totalBlocksOnDisk).join(' + ')}) × ${exercise.blockSizeBytes} = ${solution.totalBytesAllFiles.toLocaleString('es-AR')} bytes.`
                );
            }
        }
        if (answers.global.totalFullReadAccesses.trim() !== '') {
            if (
                parseIntClean(answers.global.totalFullReadAccesses) !==
                solution.totalFullReadAccesses
            ) {
                issues.push(
                    `Accesos totales (3 archivos): ${solution.files.map((f) => f.fullReadAccesses).join(' + ')} = ${solution.totalFullReadAccesses}.`
                );
            }
        }

        return {
            ok: issues.length === 0,
            issues
        };
    }, [checked, answers, solution, exercise, activeFile, activeFileSol]);

    const inputTone = (status: 'idle' | 'ok' | 'err') =>
        status === 'ok'
            ? 'bg-emerald-500/10 border-emerald-500 text-emerald-700 dark:text-emerald-300 font-bold'
            : status === 'err'
            ? 'bg-red-500/10 border-red-500 text-red-700 dark:text-red-300 font-bold'
            : 'bg-background border-border text-foreground';

    const revealed = currentStep?.revealedLevels ?? {
        direct: true,
        single: true,
        double: true,
        triple: true
    };
    const highlights = currentStep?.highlightNodes ?? [];
    const activeAns = answers.files[activeFile.id];

    return (
        <div className="space-y-8">
            {/* Selector de Ejercicios */}
            <div className="flex flex-wrap items-center gap-3">
                {inodeExercises.map((ex, idx) => {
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

            {/* Enunciado */}
            <div className="p-6 md:p-8 rounded-3xl bg-card border border-border space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider">
                            Ejercicio {exercise.number}
                        </span>
                        <span className="text-xs font-mono bg-muted px-2.5 py-1 rounded-lg font-bold text-foreground">
                            Bloque: {exercise.blockSizeBytes} B
                        </span>
                        <span className="text-xs font-mono bg-muted px-2.5 py-1 rounded-lg font-bold text-foreground">
                            Puntero: {exercise.pointerSizeBytes} B
                        </span>
                        <span className="text-xs font-mono bg-muted px-2.5 py-1 rounded-lg font-bold text-foreground">
                            ISAM: {exercise.directPointersCount} dir + S + D + T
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

                <p className="text-base text-foreground/90 leading-relaxed font-medium">
                    {exercise.statement}
                </p>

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

            {/* Tabs de Archivos */}
            <div className="flex flex-wrap items-center gap-2">
                {exercise.files.map((f, idx) => {
                    const isSelected = idx === activeFileIdx;
                    return (
                        <button
                            key={f.id}
                            onClick={() => handleSelectFile(idx)}
                            className={cn(
                                'px-4 py-2 rounded-xl border text-xs sm:text-sm font-bold transition-all flex items-center gap-2',
                                isSelected
                                    ? 'bg-foreground text-background border-foreground shadow-md'
                                    : 'bg-card border-border text-muted-foreground hover:text-foreground hover:border-primary/40'
                            )}
                        >
                            <HardDrive className="w-3.5 h-3.5" />
                            {f.label}
                        </button>
                    );
                })}
            </div>

            {/* Zona Principal: Formulario a mano + Diagrama visual I-Nodo */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                {/* Columna Izquierda: Inputs interactivos */}
                <div className="xl:col-span-5 space-y-5">
                    {/* Parámetro base + Archivo actual */}
                    <div className="p-5 md:p-6 rounded-3xl bg-card border border-border space-y-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">
                                    Cálculo a mano · {activeFile.label}
                                </h3>
                                <p className="text-xs text-muted-foreground">
                                    Completá los bloques y accesos de este archivo.
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <label className="space-y-1">
                                <span className="text-[11px] font-bold text-muted-foreground block">
                                    Punteros / bloque (K)
                                </span>
                                <input
                                    type="text"
                                    inputMode="numeric"
                                    value={answers.global.pointersPerBlock}
                                    onChange={(e) =>
                                        updateGlobal('pointersPerBlock', e.target.value)
                                    }
                                    placeholder="ej: 128"
                                    className={cn(
                                        'w-full px-3 py-2 rounded-xl border font-mono text-sm focus:outline-none focus:ring-2 focus:ring-primary/30',
                                        inputTone(
                                            fieldStatus(
                                                answers.global.pointersPerBlock,
                                                solution.pointersPerBlock
                                            )
                                        )
                                    )}
                                />
                            </label>

                            <label className="space-y-1">
                                <span className="text-[11px] font-bold text-muted-foreground block">
                                    Bloques de datos (BD)
                                </span>
                                <input
                                    type="text"
                                    inputMode="numeric"
                                    value={activeAns.dataBlocks}
                                    onChange={(e) =>
                                        updateFileField(activeFile.id, 'dataBlocks', e.target.value)
                                    }
                                    placeholder="⌈tamaño / B⌉"
                                    className={cn(
                                        'w-full px-3 py-2 rounded-xl border font-mono text-sm focus:outline-none focus:ring-2 focus:ring-primary/30',
                                        inputTone(
                                            fieldStatus(
                                                activeAns.dataBlocks,
                                                activeFileSol.dataBlocks
                                            )
                                        )
                                    )}
                                />
                            </label>
                        </div>

                        <div className="pt-2 border-t border-border/60 space-y-2">
                            <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                                Distribución de BD en el I-Nodo
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                {[
                                    {
                                        key: 'directUsed' as const,
                                        label: `BD Directos (0..${exercise.directPointersCount - 1})`,
                                        expected: activeFileSol.directUsed
                                    },
                                    {
                                        key: 'singleDataBlocks' as const,
                                        label: 'BD Ind. Simple',
                                        expected: activeFileSol.singleDataBlocks
                                    },
                                    {
                                        key: 'doubleDataBlocks' as const,
                                        label: 'BD Ind. Doble',
                                        expected: activeFileSol.doubleDataBlocks
                                    },
                                    {
                                        key: 'tripleDataBlocks' as const,
                                        label: 'BD Ind. Triple',
                                        expected: activeFileSol.tripleDataBlocks
                                    }
                                ].map((f) => (
                                    <label key={f.key} className="space-y-1">
                                        <span className="text-[11px] font-semibold text-muted-foreground block">
                                            {f.label}
                                        </span>
                                        <input
                                            type="text"
                                            inputMode="numeric"
                                            value={activeAns[f.key]}
                                            onChange={(e) =>
                                                updateFileField(
                                                    activeFile.id,
                                                    f.key,
                                                    e.target.value
                                                )
                                            }
                                            placeholder="0"
                                            className={cn(
                                                'w-full px-3 py-2 rounded-xl border font-mono text-sm focus:outline-none focus:ring-2 focus:ring-primary/30',
                                                inputTone(fieldStatus(activeAns[f.key], f.expected))
                                            )}
                                        />
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div className="pt-2 border-t border-border/60 grid grid-cols-3 gap-3">
                            <label className="space-y-1">
                                <span className="text-[11px] font-semibold text-muted-foreground block">
                                    Bloques índice
                                </span>
                                <input
                                    type="text"
                                    inputMode="numeric"
                                    value={activeAns.totalIndexBlocks}
                                    onChange={(e) =>
                                        updateFileField(
                                            activeFile.id,
                                            'totalIndexBlocks',
                                            e.target.value
                                        )
                                    }
                                    placeholder="0"
                                    className={cn(
                                        'w-full px-3 py-2 rounded-xl border font-mono text-sm focus:outline-none focus:ring-2 focus:ring-primary/30',
                                        inputTone(
                                            fieldStatus(
                                                activeAns.totalIndexBlocks,
                                                activeFileSol.totalIndexBlocks
                                            )
                                        )
                                    )}
                                />
                            </label>

                            <label className="space-y-1">
                                <span className="text-[11px] font-semibold text-muted-foreground block">
                                    Accesos completo
                                </span>
                                <input
                                    type="text"
                                    inputMode="numeric"
                                    value={activeAns.fullReadAccesses}
                                    onChange={(e) =>
                                        updateFileField(
                                            activeFile.id,
                                            'fullReadAccesses',
                                            e.target.value
                                        )
                                    }
                                    placeholder="BD + índ."
                                    className={cn(
                                        'w-full px-3 py-2 rounded-xl border font-mono text-sm focus:outline-none focus:ring-2 focus:ring-primary/30',
                                        inputTone(
                                            fieldStatus(
                                                activeAns.fullReadAccesses,
                                                activeFileSol.fullReadAccesses
                                            )
                                        )
                                    )}
                                />
                            </label>

                            <label className="space-y-1">
                                <span className="text-[11px] font-semibold text-muted-foreground block">
                                    Último bloque
                                </span>
                                <input
                                    type="text"
                                    inputMode="numeric"
                                    value={activeAns.lastBlockAccesses}
                                    onChange={(e) =>
                                        updateFileField(
                                            activeFile.id,
                                            'lastBlockAccesses',
                                            e.target.value
                                        )
                                    }
                                    placeholder="1..4"
                                    className={cn(
                                        'w-full px-3 py-2 rounded-xl border font-mono text-sm focus:outline-none focus:ring-2 focus:ring-primary/30',
                                        inputTone(
                                            fieldStatus(
                                                activeAns.lastBlockAccesses,
                                                activeFileSol.lastBlockAccesses
                                            )
                                        )
                                    )}
                                />
                            </label>
                        </div>
                    </div>

                    {/* Totales de los 3 archivos (items b y c) */}
                    <div className="p-5 md:p-6 rounded-3xl bg-card border border-border space-y-3">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                            Totales de los 3 archivos (ítems b y c)
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <label className="space-y-1">
                                <span className="text-[11px] font-semibold text-muted-foreground block">
                                    (b) Tamaño total en disco (bytes)
                                </span>
                                <input
                                    type="text"
                                    inputMode="numeric"
                                    value={answers.global.totalBytesAllFiles}
                                    onChange={(e) =>
                                        updateGlobal('totalBytesAllFiles', e.target.value)
                                    }
                                    placeholder="ej: 83456"
                                    className={cn(
                                        'w-full px-3 py-2 rounded-xl border font-mono text-sm focus:outline-none focus:ring-2 focus:ring-primary/30',
                                        answers.global.totalBytesAllFiles.trim() === ''
                                            ? 'bg-background border-border text-foreground'
                                            : inputTone(
                                                  fieldStatus(
                                                      answers.global.totalBytesAllFiles,
                                                      solution.totalBytesAllFiles
                                                  )
                                              )
                                    )}
                                />
                            </label>

                            <label className="space-y-1">
                                <span className="text-[11px] font-semibold text-muted-foreground block">
                                    (c) Accesos leer 3 archivos completos
                                </span>
                                <input
                                    type="text"
                                    inputMode="numeric"
                                    value={answers.global.totalFullReadAccesses}
                                    onChange={(e) =>
                                        updateGlobal('totalFullReadAccesses', e.target.value)
                                    }
                                    placeholder="ej: 163"
                                    className={cn(
                                        'w-full px-3 py-2 rounded-xl border font-mono text-sm focus:outline-none focus:ring-2 focus:ring-primary/30',
                                        answers.global.totalFullReadAccesses.trim() === ''
                                            ? 'bg-background border-border text-foreground'
                                            : inputTone(
                                                  fieldStatus(
                                                      answers.global.totalFullReadAccesses,
                                                      solution.totalFullReadAccesses
                                                  )
                                              )
                                    )}
                                />
                            </label>
                        </div>
                    </div>
                </div>

                {/* Columna Derecha: Diagrama visual interactivo del I-Nodo ISAM */}
                <div className="xl:col-span-7 p-5 md:p-6 rounded-3xl bg-card border border-border space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <h3 className="text-sm font-bold uppercase tracking-wider text-foreground flex items-center gap-1.5">
                                <Layers className="w-4 h-4 text-primary" />
                                Diagrama I-Nodo ISAM · {activeFile.label}
                            </h3>
                            <p className="text-xs text-muted-foreground">
                                {showAnim
                                    ? `Construcción paso a paso (${stepIdx + 1}/${trace.length})`
                                    : 'Tocá "Ver resolución paso a paso" para animar la construcción del diagrama.'}
                            </p>
                        </div>
                        {showAnim && (
                            <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-lg bg-primary/10 text-primary">
                                {activeFileSol.dataBlocks} BD · {activeFileSol.totalIndexBlocks} índ.
                            </span>
                        )}
                    </div>

                    {!showAnim ? (
                        <div className="rounded-2xl border border-dashed border-border bg-muted/20 p-10 text-center space-y-3">
                            <p className="text-sm text-muted-foreground">
                                Intentá completar los cálculos a mano primero. Cuando quieras ver el diagrama armado paso a paso, hacé clic en{' '}
                                <strong className="text-foreground">Ver resolución paso a paso</strong>.
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
                            {/* Estructura del I-Nodo (izquierda) */}
                            <div className="md:col-span-4 rounded-2xl border border-border bg-muted/30 p-3 space-y-1.5 font-mono text-xs">
                                <div className="text-center text-[11px] font-black uppercase tracking-wider text-muted-foreground pb-1 border-b border-border">
                                    I-Nodo ({activeFile.sizeBytes.toLocaleString('es-AR')} B)
                                </div>

                                {/* Directos 0..9 resumidos en bloque */}
                                <div
                                    className={cn(
                                        'p-2.5 rounded-xl border text-center transition-all',
                                        highlights.includes('direct') ||
                                            (highlights.includes('last-block') &&
                                                activeFileSol.lastBlockLevel === 'direct')
                                            ? 'bg-primary/20 border-primary text-primary font-black scale-[1.02]'
                                            : revealed.direct
                                            ? 'bg-background border-border text-foreground'
                                            : 'bg-muted/40 border-border/50 text-muted-foreground/50'
                                    )}
                                >
                                    <div>Directos 0..{exercise.directPointersCount - 1}</div>
                                    {revealed.direct && (
                                        <div className="text-[10px] opacity-75">
                                            {activeFileSol.directUsed} usados ·{' '}
                                            {exercise.directPointersCount - activeFileSol.directUsed}{' '}
                                            NULL
                                        </div>
                                    )}
                                </div>

                                {/* Ind. Simple */}
                                <div
                                    className={cn(
                                        'p-2 rounded-xl border text-center transition-all',
                                        highlights.includes('single') ||
                                            (highlights.includes('last-block') &&
                                                activeFileSol.lastBlockLevel === 'single')
                                            ? 'bg-amber-500/20 border-amber-500 text-amber-700 dark:text-amber-300 font-black scale-[1.02]'
                                            : revealed.single
                                            ? 'bg-background border-border text-foreground'
                                            : 'bg-muted/40 border-border/50 text-muted-foreground/50'
                                    )}
                                >
                                    Ind. simple
                                </div>

                                {/* Ind. Doble */}
                                <div
                                    className={cn(
                                        'p-2 rounded-xl border text-center transition-all',
                                        highlights.includes('double-l1') ||
                                            (highlights.includes('last-block') &&
                                                activeFileSol.lastBlockLevel === 'double')
                                            ? 'bg-amber-500/20 border-amber-500 text-amber-700 dark:text-amber-300 font-black scale-[1.02]'
                                            : revealed.double
                                            ? 'bg-background border-border text-foreground'
                                            : 'bg-muted/40 border-border/50 text-muted-foreground/50'
                                    )}
                                >
                                    Ind. doble
                                </div>

                                {/* Ind. Triple */}
                                <div
                                    className={cn(
                                        'p-2 rounded-xl border text-center transition-all',
                                        highlights.includes('triple')
                                            ? 'bg-muted border-primary text-foreground font-black'
                                            : revealed.triple
                                            ? 'bg-background border-border text-muted-foreground'
                                            : 'bg-muted/40 border-border/50 text-muted-foreground/50'
                                    )}
                                >
                                    Ind. triple
                                </div>
                            </div>

                            {/* Ramas del diagrama (derecha) */}
                            <div className="md:col-span-8 flex flex-col justify-between gap-3">
                                {/* Rama Directos */}
                                <div className="flex items-center gap-2 min-h-[48px]">
                                    <ArrowRight className="w-4 h-4 shrink-0 text-muted-foreground" />
                                    {revealed.direct ? (
                                        <motion.div
                                            initial={{ opacity: 0, x: -8 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            className={cn(
                                                'px-3 py-2 rounded-xl border text-xs font-mono font-bold transition-all',
                                                highlights.includes('direct') ||
                                                    (highlights.includes('last-block') &&
                                                        activeFileSol.lastBlockLevel === 'direct')
                                                    ? 'bg-purple-500/25 border-purple-500 text-purple-700 dark:text-purple-200 shadow-md'
                                                    : 'bg-purple-500/10 border-purple-500/30 text-purple-700 dark:text-purple-300'
                                            )}
                                        >
                                            {activeFileSol.directUsed} bloque(s) de datos (BD 0..
                                            {activeFileSol.directUsed - 1})
                                        </motion.div>
                                    ) : (
                                        <span className="text-xs text-muted-foreground/40 italic">
                                            pendiente...
                                        </span>
                                    )}
                                </div>

                                {/* Rama Indirecto Simple */}
                                <div className="flex flex-wrap items-center gap-2 min-h-[48px]">
                                    <ArrowRight className="w-4 h-4 shrink-0 text-muted-foreground" />
                                    {revealed.single ? (
                                        activeFileSol.singleDataBlocks > 0 ? (
                                            <>
                                                <motion.div
                                                    initial={{ opacity: 0, x: -8 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    className={cn(
                                                        'px-3 py-2 rounded-xl border text-[11px] font-mono transition-all',
                                                        highlights.includes('single') ||
                                                            (highlights.includes('last-block') &&
                                                                activeFileSol.lastBlockLevel ===
                                                                    'single')
                                                            ? 'bg-amber-500/25 border-amber-500 text-amber-800 dark:text-amber-200 font-bold shadow-md'
                                                            : 'bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-300'
                                                    )}
                                                >
                                                    <div>Bloque índice ({solution.pointersPerBlock} ptr)</div>
                                                    <div className="text-[10px] opacity-80">
                                                        {activeFileSol.singleDataBlocks} a BD ·{' '}
                                                        {solution.pointersPerBlock -
                                                            activeFileSol.singleDataBlocks}{' '}
                                                        NULL
                                                    </div>
                                                </motion.div>
                                                <ArrowRight className="w-3.5 h-3.5 shrink-0 text-muted-foreground" />
                                                <motion.div
                                                    initial={{ opacity: 0, x: -8 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    className={cn(
                                                        'px-3 py-2 rounded-xl border text-xs font-mono font-bold',
                                                        highlights.includes('last-block') &&
                                                            activeFileSol.lastBlockLevel === 'single'
                                                            ? 'bg-purple-500/25 border-purple-500 text-purple-700 dark:text-purple-200 shadow-md'
                                                            : 'bg-purple-500/10 border-purple-500/30 text-purple-700 dark:text-purple-300'
                                                    )}
                                                >
                                                    {activeFileSol.singleDataBlocks} BD (BD 0..
                                                    {activeFileSol.singleDataBlocks - 1})
                                                </motion.div>
                                            </>
                                        ) : (
                                            <span className="px-2.5 py-1 rounded-lg bg-muted text-muted-foreground font-mono text-xs font-bold">
                                                NULL
                                            </span>
                                        )
                                    ) : (
                                        <span className="text-xs text-muted-foreground/40 italic">
                                            pendiente...
                                        </span>
                                    )}
                                </div>

                                {/* Rama Indirecto Doble */}
                                <div className="flex flex-wrap items-center gap-2 min-h-[54px]">
                                    <ArrowRight className="w-4 h-4 shrink-0 text-muted-foreground" />
                                    {revealed.double ? (
                                        activeFileSol.doubleDataBlocks > 0 ? (
                                            <>
                                                <motion.div
                                                    initial={{ opacity: 0, x: -8 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    className={cn(
                                                        'px-2.5 py-1.5 rounded-xl border text-[11px] font-mono',
                                                        highlights.includes('double-l1') ||
                                                            (highlights.includes('last-block') &&
                                                                activeFileSol.lastBlockLevel ===
                                                                    'double')
                                                            ? 'bg-amber-500/25 border-amber-500 text-amber-800 dark:text-amber-200 font-bold shadow-md'
                                                            : 'bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-300'
                                                    )}
                                                >
                                                    <div>Índ. N1</div>
                                                    <div className="text-[10px] opacity-80">
                                                        {activeFileSol.doubleL1UsedPointers} ptr ·{' '}
                                                        {solution.pointersPerBlock -
                                                            activeFileSol.doubleL1UsedPointers}{' '}
                                                        NULL
                                                    </div>
                                                </motion.div>
                                                <ArrowRight className="w-3.5 h-3.5 shrink-0 text-muted-foreground" />
                                                <motion.div
                                                    initial={{ opacity: 0, x: -8 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    className={cn(
                                                        'px-2.5 py-1.5 rounded-xl border text-[11px] font-mono',
                                                        highlights.includes('double-l2') ||
                                                            (highlights.includes('last-block') &&
                                                                activeFileSol.lastBlockLevel ===
                                                                    'double')
                                                            ? 'bg-amber-500/25 border-amber-500 text-amber-800 dark:text-amber-200 font-bold shadow-md'
                                                            : 'bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-300'
                                                    )}
                                                >
                                                    <div>Índ. N2</div>
                                                    <div className="text-[10px] opacity-80">
                                                        {activeFileSol.doubleL2LastUsedPointers} a BD ·{' '}
                                                        {solution.pointersPerBlock -
                                                            activeFileSol.doubleL2LastUsedPointers}{' '}
                                                        NULL
                                                    </div>
                                                </motion.div>
                                                <ArrowRight className="w-3.5 h-3.5 shrink-0 text-muted-foreground" />
                                                <motion.div
                                                    initial={{ opacity: 0, x: -8 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    className={cn(
                                                        'px-2.5 py-1.5 rounded-xl border text-xs font-mono font-bold',
                                                        highlights.includes('last-block') &&
                                                            activeFileSol.lastBlockLevel === 'double'
                                                            ? 'bg-purple-500/25 border-purple-500 text-purple-700 dark:text-purple-200 shadow-md'
                                                            : 'bg-purple-500/10 border-purple-500/30 text-purple-700 dark:text-purple-300'
                                                    )}
                                                >
                                                    {activeFileSol.doubleDataBlocks} BD (0..
                                                    {activeFileSol.doubleDataBlocks - 1})
                                                </motion.div>
                                            </>
                                        ) : (
                                            <span className="px-2.5 py-1 rounded-lg bg-muted text-muted-foreground font-mono text-xs font-bold">
                                                NULL
                                            </span>
                                        )
                                    ) : (
                                        <span className="text-xs text-muted-foreground/40 italic">
                                            pendiente...
                                        </span>
                                    )}
                                </div>

                                {/* Rama Indirecto Triple */}
                                <div className="flex items-center gap-2 min-h-[36px]">
                                    <ArrowRight className="w-4 h-4 shrink-0 text-muted-foreground" />
                                    {revealed.triple ? (
                                        <span className="px-2.5 py-1 rounded-lg bg-muted text-muted-foreground font-mono text-xs font-bold">
                                            {activeFileSol.tripleDataBlocks > 0
                                                ? `${activeFileSol.tripleDataBlocks} BD`
                                                : 'NULL'}
                                        </span>
                                    ) : (
                                        <span className="text-xs text-muted-foreground/40 italic">
                                            pendiente...
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Botones principales */}
            <div className="flex flex-wrap items-center gap-3">
                <button
                    onClick={handleCheck}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-primary text-primary-foreground font-bold text-sm shadow-lg shadow-primary/20 hover:brightness-110 active:scale-[0.98] transition-all"
                >
                    <CheckCircle2 className="w-4 h-4" />
                    Verificar mis respuestas
                </button>

                <button
                    onClick={handleShowResolution}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-card border border-border hover:border-primary/50 text-foreground font-bold text-sm transition-all"
                >
                    <Sparkles className="w-4 h-4 text-primary" />
                    Ver resolución paso a paso
                </button>
            </div>

            {/* Resultado del Checker */}
            <AnimatePresence>
                {checkSummary && (
                    <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        className={cn(
                            'p-5 rounded-3xl border space-y-2',
                            checkSummary.ok
                                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                                : 'bg-red-500/10 border-red-500/30 text-red-700 dark:text-red-300'
                        )}
                    >
                        <div className="flex items-center gap-2 font-bold text-sm">
                            {checkSummary.ok ? (
                                <CheckCircle2 className="w-5 h-5 shrink-0" />
                            ) : (
                                <AlertCircle className="w-5 h-5 shrink-0" />
                            )}
                            <span>
                                {checkSummary.ok
                                    ? `¡Excelente! Todos los cálculos verificados para ${activeFile.label} son correctos.`
                                    : 'Revisá los campos marcados en rojo:'}
                            </span>
                        </div>
                        {checkSummary.issues.length > 0 && (
                            <ul className="list-disc pl-6 space-y-1 text-xs sm:text-sm opacity-90">
                                {checkSummary.issues.map((msg, i) => (
                                    <li key={i}>{msg}</li>
                                ))}
                            </ul>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Controles del Reproductor Paso a Paso */}
            {showAnim && currentStep && (
                <div className="p-6 rounded-3xl bg-card border border-border space-y-4 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-primary/10 text-primary">
                                Resolución paso a paso · {activeFile.label}
                            </span>
                            <span className="text-xs font-mono text-muted-foreground">
                                Paso {stepIdx + 1} / {trace.length}
                            </span>
                        </div>

                        <div className="flex items-center gap-2">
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
                                title="Reiniciar"
                            >
                                <RotateCcw className="w-4 h-4" />
                            </button>
                        </div>
                    </div>

                    <div className="w-full h-1.5 rounded-full bg-muted overflow-hidden">
                        <div
                            className="h-full bg-primary transition-all duration-300"
                            style={{ width: `${((stepIdx + 1) / trace.length) * 100}%` }}
                        />
                    </div>

                    {currentStep.formula && (
                        <div className="px-4 py-2.5 rounded-xl bg-muted/50 border border-border font-mono text-xs text-primary font-bold">
                            {currentStep.formula}
                        </div>
                    )}

                    <div className="p-4 rounded-2xl border border-border bg-muted/30 flex items-start gap-3">
                        <ArrowRight className="w-4 h-4 mt-0.5 shrink-0 text-primary" />
                        <p className="text-sm leading-relaxed font-medium text-foreground">
                            {currentStep.message}
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}
