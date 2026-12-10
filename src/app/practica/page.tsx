import Link from 'next/link';
import type { Metadata } from 'next';
import { Home, ChevronRight, FlaskConical, ArrowRight, TrafficCone, CheckCircle2, Play, HardDrive, Cpu, Terminal } from 'lucide-react';
import { semaphoreExercises } from '@/lib/data/practice/semaphores';
import { inodeExercises } from '@/lib/data/practice/inodes';
import { schedulingExercises } from '@/lib/data/practice/scheduling';
import { syncCaseStudies } from '@/lib/data/practice/coloquios';

export const metadata: Metadata = {
    title: 'Parte Práctica | Sistemas Operativos',
    description: 'Ejercicios prácticos interactivos de Sistemas Operativos con verificación automática y resolución paso a paso.'
};

export default function PracticaPage() {
    return (
        <div className="flex-1 w-full max-w-5xl mx-auto p-6 md:p-12 lg:p-16 space-y-12">
            <nav className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <Link href="/" className="hover:text-foreground transition-colors flex items-center gap-1">
                    <Home className="w-3 h-3" />
                    Inicio
                </Link>
                <ChevronRight className="w-3 h-3 opacity-50" />
                <span className="text-foreground font-bold">Parte Práctica</span>
            </nav>

            <header className="space-y-4 max-w-3xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider">
                    <FlaskConical className="w-3.5 h-3.5" />
                    Entrenamiento de Parcial y Final
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-foreground">
                    Parte Práctica
                </h1>
                <p className="text-lg text-muted-foreground leading-relaxed">
                    Resolvé ejercicios clásicos a mano, validá tu solución al instante con el checker y seguí la ejecución paso a paso para entender exactamente cómo responde el sistema.
                </p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Link
                    href="/practica/semaforos"
                    className="group relative p-8 rounded-[2rem] bg-card border border-border hover:border-primary/50 transition-all duration-300 hover:shadow-2xl hover:shadow-primary/5 hover:-translate-y-1 overflow-hidden flex flex-col justify-between gap-6"
                >
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300">
                                <TrafficCone className="w-6 h-6" />
                            </div>
                            <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                                {semaphoreExercises.length} ejercicios
                            </span>
                        </div>

                        <div className="space-y-2">
                            <div className="text-[10px] font-bold uppercase tracking-widest text-primary/70">
                                Concurrencia y Sincronización
                            </div>
                            <h2 className="text-2xl font-bold group-hover:text-primary transition-colors">
                                Semáforos: Primitivas P() y V()
                            </h2>
                            <p className="text-sm text-muted-foreground leading-relaxed">
                                Completá las primitivas antes y después de cada Región Crítica (RC), definí los semáforos y valores iniciales, verificá si tu solución evita deadlocks y mirá la traza animada paso a paso.
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-2 pt-1">
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-muted text-muted-foreground">
                                <CheckCircle2 className="w-3 h-3 text-primary" />
                                Checker automático
                            </span>
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-muted text-muted-foreground">
                                <Play className="w-3 h-3 text-primary" />
                                Resolución paso a paso
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center text-sm font-bold text-primary">
                        Ir a los ejercicios
                        <ArrowRight className="w-4 h-4 ml-1.5 group-hover:translate-x-1 transition-transform" />
                    </div>
                </Link>

                <Link
                    href="/practica/inodos"
                    className="group relative p-8 rounded-[2rem] bg-card border border-border hover:border-primary/50 transition-all duration-300 hover:shadow-2xl hover:shadow-primary/5 hover:-translate-y-1 overflow-hidden flex flex-col justify-between gap-6"
                >
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300">
                                <HardDrive className="w-6 h-6" />
                            </div>
                            <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                                {inodeExercises.length} ejercicios
                            </span>
                        </div>

                        <div className="space-y-2">
                            <div className="text-[10px] font-bold uppercase tracking-widest text-primary/70">
                                File Systems y Almacenamiento
                            </div>
                            <h2 className="text-2xl font-bold group-hover:text-primary transition-colors">
                                I-Nodos ISAM: Bloques y Accesos
                            </h2>
                            <p className="text-sm text-muted-foreground leading-relaxed">
                                Calculá punteros directos, indirectos simples/dobles/triples, bloques de índice, tamaño total en disco y accesos al último bloque con un diagrama animado paso a paso.
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-2 pt-1">
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-muted text-muted-foreground">
                                <CheckCircle2 className="w-3 h-3 text-primary" />
                                Checker campo a campo
                            </span>
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-muted text-muted-foreground">
                                <Play className="w-3 h-3 text-primary" />
                                Diagrama animado
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center text-sm font-bold text-primary">
                        Ir a los ejercicios
                        <ArrowRight className="w-4 h-4 ml-1.5 group-hover:translate-x-1 transition-transform" />
                    </div>
                </Link>

                <Link
                    href="/practica/planificacion"
                    className="group relative p-8 rounded-[2rem] bg-card border border-border hover:border-primary/50 transition-all duration-300 hover:shadow-2xl hover:shadow-primary/5 hover:-translate-y-1 overflow-hidden flex flex-col justify-between gap-6"
                >
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300">
                                <Cpu className="w-6 h-6" />
                            </div>
                            <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                                {schedulingExercises.length} ejercicios
                            </span>
                        </div>

                        <div className="space-y-2">
                            <div className="text-[10px] font-bold uppercase tracking-widest text-primary/70">
                                Planificación de Procesos
                            </div>
                            <h2 className="text-2xl font-bold group-hover:text-primary transition-colors">
                                Planificación y Diagramas de Gantt
                            </h2>
                            <p className="text-sm text-muted-foreground leading-relaxed">
                                Simulá Round Robin con prioridades variables, rutinas atómicas del SO (1..6) y canales de E/S, o corregí una entrega de examen detectando errores paso a paso.
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-2 pt-1">
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-muted text-muted-foreground">
                                <CheckCircle2 className="w-3 h-3 text-primary" />
                                Gantt interactivo y corrección
                            </span>
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-muted text-muted-foreground">
                                <Play className="w-3 h-3 text-primary" />
                                5 estados en vivo
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center text-sm font-bold text-primary">
                        Ir a los ejercicios
                        <ArrowRight className="w-4 h-4 ml-1.5 group-hover:translate-x-1 transition-transform" />
                    </div>
                </Link>

                <Link
                    href="/practica/coloquios"
                    className="group relative p-8 rounded-[2rem] bg-card border border-border hover:border-primary/50 transition-all duration-300 hover:shadow-2xl hover:shadow-primary/5 hover:-translate-y-1 overflow-hidden flex flex-col justify-between gap-6"
                >
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300">
                                <Terminal className="w-6 h-6" />
                            </div>
                            <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                                {syncCaseStudies.length} casos + guía Linux
                            </span>
                        </div>

                        <div className="space-y-2">
                            <div className="text-[10px] font-bold uppercase tracking-widest text-primary/70">
                                Parciales, Finales y TPs
                            </div>
                            <h2 className="text-2xl font-bold group-hover:text-primary transition-colors">
                                Coloquios, Linux IPC y Casos Mixtos
                            </h2>
                            <p className="text-sm text-muted-foreground leading-relaxed">
                                Resolvé escenarios reales que combinan semáforos y mensajes entre hosts (Sixto, FabLab, Vet Pet, Lab Estéril), árboles de fork() y comandos Linux de depuración IPC.
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-2 pt-1">
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-muted text-muted-foreground">
                                <CheckCircle2 className="w-3 h-3 text-primary" />
                                Análisis de Deadlock
                            </span>
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-muted text-muted-foreground">
                                <Play className="w-3 h-3 text-primary" />
                                Cheat Sheet Linux
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center text-sm font-bold text-primary">
                        Ir a coloquios y casos
                        <ArrowRight className="w-4 h-4 ml-1.5 group-hover:translate-x-1 transition-transform" />
                    </div>
                </Link>
            </div>
        </div>
    );
}
