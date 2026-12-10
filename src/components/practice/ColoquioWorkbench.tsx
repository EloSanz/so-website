'use client';

import React, { useState } from 'react';
import {
    Terminal,
    Network,
    GitFork,
    ShieldAlert,
    Lightbulb,
    Eye,
    EyeOff,
    ChevronDown,
    ChevronUp,
    CheckCircle2,
    Cpu
} from 'lucide-react';
import {
    syncCaseStudies,
    linuxCommands,
    forkTreeExercises,
    coloquioQAs
} from '@/lib/data/practice/coloquios';
import { cn } from '@/lib/utils';

type TabKey = 'cases' | 'coloquio' | 'linux';

export function ColoquioWorkbench() {
    const [activeTab, setActiveTab] = useState<TabKey>('cases');
    const [selectedCaseId, setSelectedCaseId] = useState<string>(syncCaseStudies[0].id);
    const [showHints, setShowHints] = useState<boolean>(false);
    const [showSolution, setShowSolution] = useState<boolean>(false);
    const [openForkSolution, setOpenForkSolution] = useState<Record<string, boolean>>({});
    const [openQaIds, setOpenQaIds] = useState<Record<string, boolean>>({ 'tcp-lifecycle': true });

    const activeCase =
        syncCaseStudies.find((c) => c.id === selectedCaseId) ?? syncCaseStudies[0];

    const handleSelectCase = (id: string) => {
        setSelectedCaseId(id);
        setShowHints(false);
        setShowSolution(false);
    };

    const categories = Array.from(new Set(linuxCommands.map((c) => c.category)));

    return (
        <div className="space-y-8">
            {/* Selector de pestañas principales */}
            <div className="flex flex-wrap gap-2 p-1.5 rounded-2xl bg-muted/50 border border-border w-fit">
                <button
                    onClick={() => setActiveTab('cases')}
                    className={cn(
                        'inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all',
                        activeTab === 'cases'
                            ? 'bg-primary text-primary-foreground shadow-sm'
                            : 'text-muted-foreground hover:text-foreground'
                    )}
                >
                    <Cpu className="w-3.5 h-3.5" />
                    Semáforos + Mensajes ({syncCaseStudies.length})
                </button>
                <button
                    onClick={() => setActiveTab('coloquio')}
                    className={cn(
                        'inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all',
                        activeTab === 'coloquio'
                            ? 'bg-primary text-primary-foreground shadow-sm'
                            : 'text-muted-foreground hover:text-foreground'
                    )}
                >
                    <Network className="w-3.5 h-3.5" />
                    Coloquios y Árboles fork()
                </button>
                <button
                    onClick={() => setActiveTab('linux')}
                    className={cn(
                        'inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all',
                        activeTab === 'linux'
                            ? 'bg-primary text-primary-foreground shadow-sm'
                            : 'text-muted-foreground hover:text-foreground'
                    )}
                >
                    <Terminal className="w-3.5 h-3.5" />
                    Cheat Sheet Linux IPC ({linuxCommands.length})
                </button>
            </div>

            {/* TAB 1: Casos de Parcial Semáforos + Mensajes */}
            {activeTab === 'cases' && (
                <div className="space-y-6">
                    <div className="flex flex-wrap gap-2">
                        {syncCaseStudies.map((cs, idx) => (
                            <button
                                key={cs.id}
                                onClick={() => handleSelectCase(cs.id)}
                                className={cn(
                                    'px-4 py-2.5 rounded-xl text-xs font-bold border transition-all text-left',
                                    cs.id === activeCase.id
                                        ? 'bg-primary/10 border-primary text-primary'
                                        : 'bg-card border-border text-muted-foreground hover:border-primary/40 hover:text-foreground'
                                )}
                            >
                                <span className="opacity-60 mr-1.5">#{idx + 1}</span>
                                {cs.title}
                            </button>
                        ))}
                    </div>

                    <div className="p-6 md:p-8 rounded-3xl bg-card border border-border space-y-6">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                            <div className="space-y-1.5">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-primary/10 text-primary">
                                        {activeCase.source}
                                    </span>
                                    <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400">
                                        {activeCase.difficulty}
                                    </span>
                                    {activeCase.tools.map((t) => (
                                        <span
                                            key={t}
                                            className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-muted text-muted-foreground"
                                        >
                                            {t}
                                        </span>
                                    ))}
                                </div>
                                <h2 className="text-2xl font-extrabold text-foreground">
                                    {activeCase.title}
                                </h2>
                            </div>
                        </div>

                        <p className="text-sm md:text-base text-foreground/90 leading-relaxed">
                            {activeCase.statement}
                        </p>

                        <div className="p-4 rounded-2xl bg-muted/40 border border-border space-y-2">
                            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                Resumen de recursos y restricciones
                            </div>
                            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-foreground">
                                {activeCase.resources.map((r) => (
                                    <li key={r} className="flex items-start gap-2">
                                        <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
                                        <span>{r}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="flex flex-wrap gap-3">
                            <button
                                onClick={() => setShowHints((v) => !v)}
                                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/20 text-xs font-bold transition-colors"
                            >
                                <Lightbulb className="w-3.5 h-3.5" />
                                {showHints ? 'Ocultar pistas' : 'Ver pistas de diseño'}
                            </button>
                            <button
                                onClick={() => setShowSolution((v) => !v)}
                                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground hover:opacity-90 text-xs font-bold transition-opacity"
                            >
                                {showSolution ? (
                                    <>
                                        <EyeOff className="w-3.5 h-3.5" />
                                        Ocultar solución modelo
                                    </>
                                ) : (
                                    <>
                                        <Eye className="w-3.5 h-3.5" />
                                        Ver solución modelo y análisis de deadlock
                                    </>
                                )}
                            </button>
                        </div>

                        {showHints && (
                            <div className="p-5 rounded-2xl bg-amber-500/5 border border-amber-500/20 space-y-2.5">
                                <div className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                                    Pistas clave
                                </div>
                                <ul className="space-y-2 text-sm text-foreground/90 list-disc pl-5">
                                    {activeCase.hints.map((h, i) => (
                                        <li key={i}>{h}</li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {showSolution && (
                            <div className="space-y-6 pt-2 border-t border-border">
                                {/* Tabla de semáforos */}
                                <div className="space-y-2">
                                    <h3 className="text-sm font-bold text-foreground">
                                        1. Semáforos y valores iniciales
                                    </h3>
                                    <div className="overflow-x-auto rounded-2xl border border-border">
                                        <table className="w-full text-xs text-left">
                                            <thead className="bg-muted/60 text-muted-foreground uppercase text-[10px]">
                                                <tr>
                                                    <th className="px-4 py-2.5">Semáforo</th>
                                                    <th className="px-4 py-2.5">Valor inicial</th>
                                                    <th className="px-4 py-2.5">Propósito</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-border">
                                                {activeCase.semaphores.map((s) => (
                                                    <tr key={s.name} className="bg-card">
                                                        <td className="px-4 py-2.5 font-mono font-bold text-primary">
                                                            {s.name}
                                                        </td>
                                                        <td className="px-4 py-2.5 font-mono font-bold">
                                                            {s.initialValue}
                                                        </td>
                                                        <td className="px-4 py-2.5 text-muted-foreground">
                                                            {s.purpose}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>

                                {/* Mensajes si aplica */}
                                {activeCase.messages && activeCase.messages.length > 0 && (
                                    <div className="space-y-2">
                                        <h3 className="text-sm font-bold text-foreground">
                                            2. Intercambio de mensajes (IPC entre hosts / módulos)
                                        </h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                            {activeCase.messages.map((m, i) => (
                                                <div
                                                    key={i}
                                                    className="p-3.5 rounded-2xl bg-muted/40 border border-border space-y-1 text-xs"
                                                >
                                                    <div className="font-bold text-foreground">
                                                        {m.from} → {m.to}
                                                    </div>
                                                    <div className="font-mono text-primary font-semibold">
                                                        {m.content}
                                                    </div>
                                                    <div className="text-muted-foreground">{m.mode}</div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Pseudocódigo */}
                                <div className="space-y-2">
                                    <h3 className="text-sm font-bold text-foreground">
                                        {activeCase.messages ? '3.' : '2.'} Pseudocódigo de sincronización
                                    </h3>
                                    <pre className="p-4 rounded-2xl bg-zinc-950 text-zinc-100 text-xs font-mono overflow-x-auto leading-relaxed border border-zinc-800">
                                        <code>{activeCase.pseudocode}</code>
                                    </pre>
                                </div>

                                {/* Análisis de deadlock */}
                                <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 flex items-start gap-3">
                                    <ShieldAlert className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                                    <div className="space-y-1">
                                        <div className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                                            Análisis de Deadlock
                                        </div>
                                        <p className="text-sm text-foreground/90 leading-relaxed">
                                            {activeCase.deadlockAnalysis}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* TAB 2: Coloquios y Árboles fork() */}
            {activeTab === 'coloquio' && (
                <div className="space-y-8">
                    {/* Árboles de fork() */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-2">
                            <GitFork className="w-5 h-5 text-primary" />
                            <h2 className="text-xl font-extrabold text-foreground">
                                Trazado de árboles con fork()
                            </h2>
                        </div>
                        {forkTreeExercises.map((ex) => {
                            const isOpen = !!openForkSolution[ex.id];
                            return (
                                <div
                                    key={ex.id}
                                    className="p-6 rounded-3xl bg-card border border-border space-y-4"
                                >
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <h3 className="text-lg font-bold text-foreground">{ex.title}</h3>
                                        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-primary/10 text-primary">
                                            {ex.source}
                                        </span>
                                    </div>
                                    <p className="text-sm text-muted-foreground">{ex.question}</p>
                                    <pre className="p-4 rounded-2xl bg-zinc-950 text-zinc-100 text-xs font-mono overflow-x-auto border border-zinc-800">
                                        <code>{ex.code}</code>
                                    </pre>
                                    <button
                                        onClick={() =>
                                            setOpenForkSolution((prev) => ({
                                                ...prev,
                                                [ex.id]: !prev[ex.id]
                                            }))
                                        }
                                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-bold"
                                    >
                                        {isOpen ? 'Ocultar resolución' : 'Ver resolución paso a paso'}
                                    </button>
                                    {isOpen && (
                                        <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 space-y-2">
                                            <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                                                Resultado: {ex.totalProcesses} procesos totales en ejecución
                                            </div>
                                            <ol className="list-decimal pl-5 space-y-1 text-sm text-foreground/90">
                                                {ex.stepByStep.map((s, idx) => (
                                                    <li key={idx}>{s}</li>
                                                ))}
                                            </ol>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    {/* Preguntas frecuentes de Coloquio */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-2">
                            <Network className="w-5 h-5 text-primary" />
                            <h2 className="text-xl font-extrabold text-foreground">
                                Preguntas clave de Coloquio (TPs en Linux)
                            </h2>
                        </div>
                        <div className="space-y-3">
                            {coloquioQAs.map((qa) => {
                                const open = !!openQaIds[qa.id];
                                return (
                                    <div
                                        key={qa.id}
                                        className="rounded-2xl bg-card border border-border overflow-hidden"
                                    >
                                        <button
                                            onClick={() =>
                                                setOpenQaIds((prev) => ({
                                                    ...prev,
                                                    [qa.id]: !prev[qa.id]
                                                }))
                                            }
                                            className="w-full p-5 flex items-center justify-between gap-4 text-left hover:bg-muted/30 transition-colors"
                                        >
                                            <div className="space-y-1">
                                                <span className="text-[10px] font-bold uppercase tracking-widest text-primary">
                                                    {qa.topic}
                                                </span>
                                                <div className="text-sm md:text-base font-bold text-foreground">
                                                    {qa.question}
                                                </div>
                                            </div>
                                            {open ? (
                                                <ChevronUp className="w-4 h-4 text-muted-foreground shrink-0" />
                                            ) : (
                                                <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />
                                            )}
                                        </button>
                                        {open && (
                                            <div className="px-5 pb-5 pt-1 text-sm text-muted-foreground leading-relaxed border-t border-border/60">
                                                {qa.answer}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}

            {/* TAB 3: Cheat Sheet Linux IPC */}
            {activeTab === 'linux' && (
                <div className="space-y-6">
                    {categories.map((cat) => (
                        <div key={cat} className="space-y-3">
                            <h2 className="text-base font-extrabold text-foreground flex items-center gap-2">
                                <Terminal className="w-4 h-4 text-primary" />
                                {cat}
                            </h2>
                            <div className="overflow-x-auto rounded-2xl border border-border">
                                <table className="w-full text-xs text-left">
                                    <thead className="bg-muted/60 text-muted-foreground uppercase text-[10px]">
                                        <tr>
                                            <th className="px-4 py-2.5 w-64">Comando</th>
                                            <th className="px-4 py-2.5">¿Qué hace y cuándo usarlo en el TP / coloquio?</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {linuxCommands
                                            .filter((c) => c.category === cat)
                                            .map((c) => (
                                                <tr key={c.command} className="bg-card">
                                                    <td className="px-4 py-3 font-mono font-bold text-primary whitespace-nowrap">
                                                        {c.command}
                                                    </td>
                                                    <td className="px-4 py-3 text-foreground/90">
                                                        {c.description}
                                                    </td>
                                                </tr>
                                            ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
