import Link from 'next/link';
import type { Metadata } from 'next';
import { Home, ChevronRight, ArrowLeft } from 'lucide-react';
import { InodeWorkbench } from '@/components/practice/InodeWorkbench';

export const metadata: Metadata = {
    title: 'Práctica de I-Nodos ISAM | Sistemas Operativos',
    description:
        'Ejercicios interactivos de File Systems con I-Nodos ISAM: cálculo de bloques de datos, indirección simple/doble/triple, tamaño en disco y accesos paso a paso.'
};

export default function InodosPracticePage() {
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
                <span className="text-foreground font-bold">I-Nodos ISAM</span>
            </nav>

            <header className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-2">
                        <div className="text-xs font-bold uppercase tracking-widest text-primary">
                            Parte Práctica · File Systems
                        </div>
                        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-foreground">
                            Ejercicios de I-Nodos ISAM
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
                    Calculá a mano los bloques de datos, los bloques de índice (indirecto simple, doble y triple), el tamaño total en disco y la cantidad de accesos para leer archivos completos o su último bloque. Luego verificá tus resultados y animá el diagrama del I-Nodo paso a paso.
                </p>
            </header>

            <InodeWorkbench />
        </div>
    );
}
