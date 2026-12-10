import Link from 'next/link';
import type { Metadata } from 'next';
import { Home, ChevronRight, ArrowLeft } from 'lucide-react';
import { ColoquioWorkbench } from '@/components/practice/ColoquioWorkbench';

export const metadata: Metadata = {
    title: 'Coloquios, Linux IPC y Casos de Parcial | Sistemas Operativos',
    description:
        'Casos reales de parciales y finales de Semáforos + Mensajes, árboles de fork(), preguntas de coloquio sobre sockets TCP/IP y cheat sheet de depuración en Linux.'
};

export default function ColoquiosPracticePage() {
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
                <span className="text-foreground font-bold">Coloquios, Linux y Casos de Parcial</span>
            </nav>

            <header className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-2">
                        <div className="text-xs font-bold uppercase tracking-widest text-primary">
                            Parte Práctica · Parciales, Finales y Coloquios
                        </div>
                        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-foreground">
                            Coloquios, Linux IPC y Casos Integradores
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
                    Entrená con problemas reales de parciales y finales que combinan semáforos y mensajes entre hosts, trazado de árboles <code className="font-mono text-primary">fork()</code>, preguntas típicas de coloquio de TPs y comandos de Linux para monitorear y limpiar recursos IPC.
                </p>
            </header>

            <ColoquioWorkbench />
        </div>
    );
}
