import Link from 'next/link';
import type { Metadata } from 'next';
import { Home, ChevronRight, ArrowLeft } from 'lucide-react';
import { SchedulingWorkbench } from '@/components/practice/SchedulingWorkbench';

export const metadata: Metadata = {
    title: 'Práctica de Planificación y Gantt | Sistemas Operativos',
    description:
        'Ejercicios interactivos de planificación de CPU con Round Robin, prioridades variables, rutinas atómicas del SO, canales de E/S y diagrama de Gantt animado.'
};

export default function PlanificacionPracticePage() {
    return (
        <div className="flex-1 w-full max-w-6xl mx-auto p-6 md:p-10 lg:p-14 space-y-10">
            <nav className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <Link href="/" className="hover:text-foreground transition-colors flex items-center gap-1">
                    <Home className="w-3 h-3" />
                    Inicio
                </Link>
                <ChevronRight className="w-3 h-3 opacity-50" />
                <Link href="/practica" className="hover:text-foreground transition-colors">
                    Parte Práctica
                </Link>
                <ChevronRight className="w-3 h-3 opacity-50" />
                <span className="text-foreground font-bold">Planificación y Gantt</span>
            </nav>

            <header className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-2">
                        <div className="text-xs font-bold uppercase tracking-widest text-primary">
                            Parte Práctica · Planificación de CPU
                        </div>
                        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-foreground">
                            Planificación y Diagramas de Gantt
                        </h1>
                    </div>
                    <Link
                        href="/practica"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-muted hover:bg-muted/80 border border-border text-xs font-bold text-foreground transition-colors"
                    >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        Volver a Práctica
                    </Link>
                </div>

                <p className="text-base text-muted-foreground leading-relaxed max-w-3xl">
                    Practicá Round Robin con prioridades variables, rutinas atómicas del SO (1 a 6) y canales de E/S. Podés construir el diagrama de Gantt a mano, corregir una entrega de examen detectando errores, y reproducir la simulación exacta paso a paso.
                </p>
            </header>

            <SchedulingWorkbench />
        </div>
    );
}
