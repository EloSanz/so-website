'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Layers, ChevronLeft, ChevronRight, ChevronDown, Info } from 'lucide-react';
import { MemoryDiagram as MemoryDiagramType, MemoryDiagramSlide } from '@/lib/data/types';

/* ─── SVG Visuals ─── */

/** Paginación: dirección lógica [p|d] → tabla de páginas → frame físico */
const PaginationVisual: React.FC = () => (
    <svg viewBox="0 0 460 330" className="w-full max-w-lg mx-auto" aria-label="Diagrama de Paginación">
        <defs>
            <marker id="arrowP" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L7,3 L0,6 Z" fill="#8b5cf6" />
            </marker>
            <marker id="arrowC" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L7,3 L0,6 Z" fill="#06b6d4" />
            </marker>
            <marker id="arrowG" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L7,3 L0,6 Z" fill="#10b981" />
            </marker>
        </defs>

        {/* ── PASO 1: Dirección lógica ── */}
        <text x="20" y="22" fill="#64748b" fontSize="11" fontWeight="bold">① Dirección lógica</text>
        <rect x="20" y="30" width="420" height="52" rx="10" fill="rgba(139,92,246,0.12)" stroke="#8b5cf6" strokeWidth="2" />
        {/* Campo p */}
        <rect x="30" y="38" width="160" height="36" rx="7" fill="rgba(139,92,246,0.35)" />
        <text x="110" y="54" textAnchor="middle" fill="#ddd6fe" fontSize="10">Nº de Página</text>
        <text x="110" y="69" textAnchor="middle" fill="#e9d5ff" fontSize="16" fontWeight="bold">p = 3</text>
        {/* Separador */}
        <line x1="198" y1="38" x2="198" y2="74" stroke="#8b5cf688" strokeWidth="2" strokeDasharray="4,3" />
        {/* Campo d */}
        <rect x="206" y="38" width="224" height="36" rx="7" fill="rgba(139,92,246,0.18)" />
        <text x="318" y="54" textAnchor="middle" fill="#c4b5fd" fontSize="10">Desplazamiento (offset)</text>
        <text x="318" y="69" textAnchor="middle" fill="#ddd6fe" fontSize="16" fontWeight="bold">d = 72</text>

        {/* Flecha paso 1→2 por p */}
        <line x1="110" y1="82" x2="110" y2="108" stroke="#8b5cf6" strokeWidth="2" markerEnd="url(#arrowP)" />
        <text x="118" y="100" fill="#a78bfa" fontSize="10">usa p para indexar</text>

        {/* ── PASO 2: Tabla de Páginas ── */}
        <text x="20" y="122" fill="#64748b" fontSize="11" fontWeight="bold">② Tabla de Páginas (en RAM)</text>
        <rect x="20" y="130" width="200" height="130" rx="10" fill="rgba(6,182,212,0.08)" stroke="#06b6d4" strokeWidth="2" />
        {/* Cabecera */}
        <rect x="28" y="138" width="184" height="22" rx="5" fill="rgba(6,182,212,0.2)" />
        <text x="80" y="153" fill="#67e8f9" fontSize="10" fontWeight="bold">Página</text>
        <text x="175" y="153" textAnchor="middle" fill="#67e8f9" fontSize="10" fontWeight="bold">Frame</text>
        {/* Filas */}
        {[
            { page: 0, frame: 2 },
            { page: 1, frame: 5 },
            { page: 2, frame: 1 },
            { page: 3, frame: 7, active: true },
            { page: 4, frame: 4 },
        ].map((row, i) => (
            <React.Fragment key={i}>
                <rect x="28" y={162 + i * 19} width="184" height="17" rx="4"
                    fill={row.active ? 'rgba(6,182,212,0.3)' : 'rgba(6,182,212,0.05)'}
                    stroke={row.active ? '#22d3ee' : 'transparent'} strokeWidth="1.5" />
                <text x="80" y={174 + i * 19} fill={row.active ? '#e0f2fe' : '#64748b'} fontSize="11"
                    fontWeight={row.active ? 'bold' : 'normal'}>
                    Pág {row.page}
                </text>
                <text x="175" y={174 + i * 19} textAnchor="middle"
                    fill={row.active ? '#22d3ee' : '#475569'} fontSize="11"
                    fontWeight={row.active ? 'bold' : 'normal'}>
                    → Frame {row.frame}
                </text>
            </React.Fragment>
        ))}

        {/* Flecha salida de tabla: frame 7 */}
        <line x1="220" y1="196" x2="260" y2="196" stroke="#06b6d4" strokeWidth="2" markerEnd="url(#arrowC)" />
        <text x="238" y="190" textAnchor="middle" fill="#22d3ee" fontSize="10">frame = 7</text>

        {/* ── PASO 3: Cálculo ── */}
        <text x="268" y="122" fill="#64748b" fontSize="11" fontWeight="bold">③ Cálculo</text>
        <rect x="265" y="130" width="175" height="130" rx="10" fill="rgba(245,158,11,0.08)" stroke="#f59e0b" strokeWidth="2" />
        <text x="352" y="158" textAnchor="middle" fill="#fde68a" fontSize="11" fontWeight="bold">Dir. Física =</text>
        <text x="352" y="178" textAnchor="middle" fill="#fcd34d" fontSize="11">frame × tam_pág + d</text>
        <line x1="280" y1="186" x2="430" y2="186" stroke="#f59e0b44" strokeWidth="1" />
        <text x="352" y="203" textAnchor="middle" fill="#fde68a" fontSize="11">= 7 × 256 + 72</text>
        <line x1="280" y1="210" x2="430" y2="210" stroke="#f59e0b44" strokeWidth="1" />
        <text x="352" y="228" textAnchor="middle" fill="#fef3c7" fontSize="14" fontWeight="bold">= 1864</text>

        {/* Flecha paso 3→4 */}
        <line x1="352" y1="262" x2="352" y2="286" stroke="#10b981" strokeWidth="2" markerEnd="url(#arrowG)" />

        {/* ── PASO 4: Resultado ── */}
        <text x="245" y="278" fill="#64748b" fontSize="11" fontWeight="bold">④ Dirección Física</text>
        <rect x="245" y="288" width="215" height="36" rx="10" fill="rgba(16,185,129,0.15)" stroke="#10b981" strokeWidth="2" />
        <text x="352" y="311" textAnchor="middle" fill="#a7f3d0" fontSize="16" fontWeight="bold">0x0748  →  1864</text>

        {/* Nota: d se preserva */}
        <text x="20" y="284" fill="#64748b" fontSize="10" fontStyle="italic">El offset d = 72 se preserva</text>
        <text x="20" y="298" fill="#64748b" fontSize="10" fontStyle="italic">intacto en la dirección física.</text>
        <text x="20" y="312" fill="#64748b" fontSize="10" fontStyle="italic">Solo cambia el número de página</text>
        <text x="20" y="326" fill="#64748b" fontSize="10" fontStyle="italic">por el frame físico.</text>
    </svg>
);


/** Segmentación: dirección lógica [s|offset] → SMT (base+límite) → físico */
const SegmentationVisual: React.FC = () => (
    <svg viewBox="0 0 460 330" className="w-full max-w-lg mx-auto" aria-label="Diagrama de Segmentación">
        <defs>
            <marker id="arrowS" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L7,3 L0,6 Z" fill="#f59e0b" />
            </marker>
            <marker id="arrowC" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L7,3 L0,6 Z" fill="#f43f5e" />
            </marker>
            <marker id="arrowG" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L7,3 L0,6 Z" fill="#10b981" />
            </marker>
        </defs>

        {/* ── PASO 1: Dirección lógica ── */}
        <text x="20" y="22" fill="#64748b" fontSize="11" fontWeight="bold">① Dirección lógica</text>
        <rect x="20" y="30" width="420" height="52" rx="10" fill="rgba(245,158,11,0.12)" stroke="#f59e0b" strokeWidth="2" />
        {/* Campo s */}
        <rect x="30" y="38" width="160" height="36" rx="7" fill="rgba(245,158,11,0.35)" />
        <text x="110" y="54" textAnchor="middle" fill="#fef3c7" fontSize="10">Segmento (s)</text>
        <text x="110" y="69" textAnchor="middle" fill="#fde68a" fontSize="16" fontWeight="bold">s = 2</text>
        {/* Separador */}
        <line x1="198" y1="38" x2="198" y2="74" stroke="#f59e0b88" strokeWidth="2" strokeDasharray="4,3" />
        {/* Campo off */}
        <rect x="206" y="38" width="224" height="36" rx="7" fill="rgba(245,158,11,0.18)" />
        <text x="318" y="54" textAnchor="middle" fill="#fcd34d" fontSize="10">Desplazamiento (offset)</text>
        <text x="318" y="69" textAnchor="middle" fill="#fde68a" fontSize="16" fontWeight="bold">off = 120</text>

        {/* Flechas paso 1→2 por s */}
        <line x1="110" y1="82" x2="110" y2="108" stroke="#f59e0b" strokeWidth="2" markerEnd="url(#arrowS)" />
        <text x="118" y="100" fill="#fbbf24" fontSize="10">usa s en SMT</text>

        {/* ── PASO 2: SMT ── */}
        <text x="20" y="122" fill="#64748b" fontSize="11" fontWeight="bold">② Tabla de Segmentos (SMT)</text>
        <rect x="20" y="130" width="220" height="130" rx="10" fill="rgba(244,63,94,0.08)" stroke="#f43f5e" strokeWidth="2" />
        {/* Cabecera */}
        <rect x="28" y="138" width="204" height="22" rx="5" fill="rgba(244,63,94,0.2)" />
        <text x="50" y="153" fill="#fda4af" fontSize="10" fontWeight="bold">Seg</text>
        <text x="120" y="153" textAnchor="middle" fill="#fda4af" fontSize="10" fontWeight="bold">Base (Inicio)</text>
        <text x="190" y="153" textAnchor="middle" fill="#fda4af" fontSize="10" fontWeight="bold">Límite (Tamaño)</text>
        {/* Filas */}
        {[
            { seg: 0, base: '0x0000', limit: 600 },
            { seg: 1, base: '0x0400', limit: 1200 },
            { seg: 2, base: '0x0900', limit: 800, active: true },
            { seg: 3, base: '0x1100', limit: 400 },
        ].map((row, i) => (
            <React.Fragment key={i}>
                <rect x="28" y={162 + i * 22} width="204" height="20" rx="4"
                    fill={row.active ? 'rgba(244,63,94,0.3)' : 'rgba(244,63,94,0.05)'}
                    stroke={row.active ? '#fb7185' : 'transparent'} strokeWidth="1.5" />
                <text x="50" y={176 + i * 22} fill={row.active ? '#fff' : '#64748b'} fontSize="11" fontWeight={row.active ? 'bold' : 'normal'}>{row.seg}</text>
                <text x="120" y={176 + i * 22} textAnchor="middle" fill={row.active ? '#fca5a5' : '#475569'} fontSize="11" fontWeight={row.active ? 'bold' : 'normal'}>{row.base}</text>
                <text x="190" y={176 + i * 22} textAnchor="middle" fill={row.active ? '#fca5a5' : '#475569'} fontSize="11" fontWeight={row.active ? 'bold' : 'normal'}>{row.limit}</text>
            </React.Fragment>
        ))}

        {/* Flecha salida de base */}
        <line x1="240" y1="216" x2="270" y2="216" stroke="#f43f5e" strokeWidth="2" markerEnd="url(#arrowC)" />
        <text x="255" y="210" textAnchor="middle" fill="#fb7185" fontSize="10">base</text>

        {/* ── PASO 3: Verificación y Cálculo ── */}
        <text x="280" y="122" fill="#64748b" fontSize="11" fontWeight="bold">③ Verificación y Suma</text>
        <rect x="275" y="130" width="165" height="130" rx="10" fill="rgba(16,185,129,0.08)" stroke="#10b981" strokeWidth="2" />

        <text x="357" y="152" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="bold">1. Control de Límite</text>
        <text x="357" y="168" textAnchor="middle" fill="#a7f3d0" fontSize="11" fontWeight="bold">off &lt; límite ?</text>
        <text x="357" y="184" textAnchor="middle" fill="#a7f3d0" fontSize="11">120 &lt; 800 <tspan fill="#34d399" fontWeight="bold">✓ OK</tspan></text>

        <line x1="285" y1="196" x2="430" y2="196" stroke="#10b98144" strokeWidth="1" />

        <text x="357" y="212" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="bold">2. Suma Base + Offset</text>
        <text x="357" y="228" textAnchor="middle" fill="#a7f3d0" fontSize="12">0x0900 + 120</text>
        <text x="357" y="246" textAnchor="middle" fill="#6ee7b7" fontSize="14" fontWeight="bold">= 0x0978</text>

        {/* Flecha paso 3→4 */}
        <line x1="357" y1="260" x2="357" y2="286" stroke="#10b981" strokeWidth="2" markerEnd="url(#arrowG)" />

        {/* ── PASO 4: Resultado ── */}
        <text x="245" y="278" fill="#64748b" fontSize="11" fontWeight="bold">④ Dirección Física</text>
        <rect x="245" y="288" width="215" height="36" rx="10" fill="rgba(16,185,129,0.15)" stroke="#10b981" strokeWidth="2" />
        <text x="352" y="311" textAnchor="middle" fill="#a7f3d0" fontSize="16" fontWeight="bold">0x0978  →  2424</text>

        {/* Nota fragmentación */}
        <text x="20" y="284" fill="#64748b" fontSize="10" fontStyle="italic">A diferencia de la paginación,</text>
        <text x="20" y="298" fill="#64748b" fontSize="10" fontStyle="italic">el offset sí se suma a la base</text>
        <text x="20" y="312" fill="#64748b" fontSize="10" fontStyle="italic">en lugar de concatenarse.</text>
    </svg>
);

/** Tablas: MPT de 1 nivel vs multinivel vs TLB */
const TableVisual: React.FC = () => (
    <svg viewBox="0 0 460 330" className="w-full max-w-lg mx-auto" aria-label="Tipos de Tablas de Páginas">
        {/* MPT 1 nivel */}
        <rect x="10" y="20" width="130" height="250" rx="10" fill="rgba(139,92,246,0.08)" stroke="#8b5cf6" strokeWidth="2" />
        <text x="75" y="44" textAnchor="middle" fill="#c4b5fd" fontSize="12" fontWeight="bold">MPT 1 Nivel</text>
        <text x="75" y="60" textAnchor="middle" fill="#a78bfa" fontSize="10">(Tabla Plana en RAM)</text>

        {Array.from({ length: 12 }).map((_, i) => (
            <rect key={i} x="20" y={75 + i * 14} width="110" height="10" rx="3"
                fill={i < 4 ? 'rgba(139,92,246,0.35)' : 'rgba(139,92,246,0.08)'}
                stroke="#8b5cf633" strokeWidth="1" />
        ))}
        {/* Punteado para indicar que sigue */}
        <circle cx="75" cy="245" r="2" fill="#a78bfa" />
        <circle cx="75" cy="250" r="2" fill="#a78bfa" />
        <circle cx="75" cy="255" r="2" fill="#a78bfa" />

        <rect x="10" y="280" width="130" height="40" rx="6" fill="rgba(139,92,246,0.15)" />
        <text x="75" y="296" textAnchor="middle" fill="#ddd6fe" fontSize="10" fontWeight="bold">Ocupa MUCHÍSIMO</text>
        <text x="75" y="310" textAnchor="middle" fill="#c4b5fd" fontSize="10">ej: 4MB fijos por proceso</text>

        {/* Separador */}
        <line x1="155" y1="40" x2="155" y2="260" stroke="#64748b33" strokeWidth="1" strokeDasharray="4,4" />

        {/* MPT multinivel */}
        <rect x="170" y="20" width="145" height="250" rx="10" fill="rgba(6,182,212,0.08)" stroke="#06b6d4" strokeWidth="2" />
        <text x="242" y="44" textAnchor="middle" fill="#67e8f9" fontSize="12" fontWeight="bold">MPT Multinivel</text>
        <text x="242" y="60" textAnchor="middle" fill="#22d3ee" fontSize="10">(Paginación de la tabla)</text>

        {/* Directorio */}
        <rect x="180" y="75" width="50" height="120" rx="6" fill="rgba(6,182,212,0.15)" stroke="#06b6d4" strokeWidth="1.5" />
        <text x="205" y="90" textAnchor="middle" fill="#67e8f9" fontSize="10" fontWeight="bold">Directorio</text>
        {[0, 1, 2, 3, 4, 5].map(i => (
            <rect key={i} x="185" y={98 + i * 15} width="40" height="10" rx="2"
                fill={i < 2 ? 'rgba(6,182,212,0.4)' : 'rgba(6,182,212,0.05)'}
                stroke="#06b6d433" strokeWidth="1" />
        ))}

        {/* Sub-tablas */}
        {/* Tabla 0 */}
        <rect x="250" y="75" width="55" height="45" rx="4" fill="rgba(6,182,212,0.2)" stroke="#22d3ee" strokeWidth="1.5" />
        <text x="277" y="88" textAnchor="middle" fill="#cffafe" fontSize="9">Sub-tab 0</text>
        {[0, 1].map(i => <rect key={i} x="254" y={96 + i * 11} width="47" height="8" rx="2" fill="rgba(6,182,212,0.3)" />)}
        <line x1="225" y1="103" x2="250" y2="90" stroke="#22d3ee" strokeWidth="1.5" strokeDasharray="3,2" />

        {/* Tabla 1 */}
        <rect x="250" y="130" width="55" height="45" rx="4" fill="rgba(6,182,212,0.2)" stroke="#22d3ee" strokeWidth="1.5" />
        <text x="277" y="143" textAnchor="middle" fill="#cffafe" fontSize="9">Sub-tab 1</text>
        {[0, 1].map(i => <rect key={i} x="254" y={151 + i * 11} width="47" height="8" rx="2" fill="rgba(6,182,212,0.3)" />)}
        <line x1="225" y1="118" x2="250" y2="145" stroke="#22d3ee" strokeWidth="1.5" strokeDasharray="3,2" />

        <rect x="170" y="280" width="145" height="40" rx="6" fill="rgba(6,182,212,0.15)" />
        <text x="242" y="296" textAnchor="middle" fill="#e0f2fe" fontSize="10" fontWeight="bold">Ahorra MUCHA RAM</text>
        <text x="242" y="310" textAnchor="middle" fill="#bae6fd" fontSize="10">Solo se cargan tablas usadas</text>

        {/* Separador */}
        <line x1="330" y1="40" x2="330" y2="260" stroke="#64748b33" strokeWidth="1" strokeDasharray="4,4" />

        {/* TLB */}
        <rect x="345" y="20" width="105" height="250" rx="10" fill="rgba(245,158,11,0.08)" stroke="#f59e0b" strokeWidth="2" />
        <text x="397" y="44" textAnchor="middle" fill="#fde68a" fontSize="12">TLB</text>
        <text x="397" y="60" textAnchor="middle" fill="#fcd34d" fontSize="10">(Caché HW)</text>

        {[
            { p: 'p=5', f: 'f=12', hit: true },
            { p: 'p=2', f: 'f=3', hit: true },
            { p: 'p=8', f: 'f=1', hit: false },
            { p: 'p=1', f: 'f=9', hit: true },
            { p: 'p=4', f: 'f=6', hit: false },
        ].map((row, i) => (
            <React.Fragment key={i}>
                <rect x="350" y={75 + i * 30} width="95" height="24" rx="5"
                    fill={row.hit ? 'rgba(245,158,11,0.25)' : 'rgba(245,158,11,0.06)'}
                    stroke={row.hit ? '#fbbf24' : '#f59e0b44'} strokeWidth="1.5" />
                <text x="368" y={91 + i * 30} textAnchor="middle" fill={row.hit ? '#fef3c7' : '#78716c'} fontSize="10">{row.p}</text>
                <text x="397" y={91 + i * 30} textAnchor="middle" fill={row.hit ? '#fde68a' : '#57534e'} fontSize="10">{row.f}</text>
                <text x="430" y={91 + i * 30} textAnchor="middle" fill={row.hit ? '#10b981' : '#64748b'} fontSize="10" fontWeight={row.hit ? "bold" : "normal"}>{row.hit ? 'HIT' : 'miss'}</text>
            </React.Fragment>
        ))}

        <rect x="345" y="280" width="105" height="40" rx="6" fill="rgba(245,158,11,0.15)" />
        <text x="397" y="296" textAnchor="middle" fill="#fef3c7" fontSize="10" fontWeight="bold">Traducción rápida</text>
        <text x="397" y="310" textAnchor="middle" fill="#fde68a" fontSize="10">99% tasa de acierto</text>
    </svg>
);

const VISUALS: Record<MemoryDiagramSlide['visual'], React.FC> = {
    pagination: PaginationVisual,
    segmentation: SegmentationVisual,
    table: TableVisual,
};

/* ─── Main Component ─── */
interface MemoryDiagramProps {
    diagram: MemoryDiagramType;
    title?: string;
}

export const MemoryDiagram: React.FC<MemoryDiagramProps> = ({
    diagram,
    title = 'Diagrama de Memoria',
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [current, setCurrent] = useState(0);

    const slide = diagram.slides[current];
    const Visual = VISUALS[slide.visual];
    const total = diagram.slides.length;

    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="my-8 rounded-3xl border border-border bg-muted/20 overflow-hidden"
        >
            {/* Header toggle */}
            <button
                onClick={() => { setIsOpen(p => !p); if (isOpen) setCurrent(0); }}
                className="w-full px-6 py-4 flex items-center gap-3 hover:bg-muted/20 transition-colors duration-200 group"
            >
                <div className="p-2 rounded-lg bg-primary/10">
                    <Layers className="w-4 h-4 text-primary" />
                </div>
                <div className="text-left">
                    <h4 className="text-sm font-bold text-foreground tracking-tight">{title}</h4>
                    <p className="text-[11px] text-muted-foreground">{total} diagramas interactivos</p>
                </div>
                <div className="ml-auto flex items-center gap-3">
                    <span className={`text-[10px] font-bold uppercase tracking-widest transition-colors ${isOpen ? 'text-primary' : 'text-muted-foreground/50 group-hover:text-muted-foreground'}`}>
                        {isOpen ? 'Colapsar' : 'Ver diagramas'}
                    </span>
                    <motion.div
                        animate={{ rotate: isOpen ? 180 : 0 }}
                        transition={{ duration: 0.25, ease: 'easeInOut' }}
                        className="text-muted-foreground/50 group-hover:text-muted-foreground transition-colors"
                    >
                        <ChevronDown className="w-4 h-4" />
                    </motion.div>
                </div>
            </button>

            {/* Body */}
            <AnimatePresence initial={false}>
                {isOpen && (
                    <motion.div
                        key="mem-body"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.35, ease: 'easeInOut' }}
                        className="overflow-hidden"
                    >
                        <div className="border-t border-border/60 px-6 pt-5 pb-4 space-y-5">
                            {/* Slide navigation dots */}
                            <div className="flex items-center justify-center gap-2">
                                {diagram.slides.map((s, i) => (
                                    <button
                                        key={i}
                                        onClick={() => setCurrent(i)}
                                        className={`rounded-full transition-all duration-200 text-[10px] font-bold px-3 py-1 border ${i === current
                                            ? 'bg-primary text-primary-foreground border-primary'
                                            : 'bg-transparent text-muted-foreground border-border hover:border-primary/50 hover:text-foreground'
                                            }`}
                                    >
                                        {s.title}
                                    </button>
                                ))}
                            </div>

                            {/* Slide content */}
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={current}
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    transition={{ duration: 0.25 }}
                                    className="space-y-4"
                                >
                                    {/* Description */}
                                    <p className="text-sm text-foreground/75 leading-relaxed text-center max-w-lg mx-auto">
                                        {slide.description}
                                    </p>

                                    {/* SVG Visual */}
                                    <div className="rounded-2xl bg-muted/30 border border-border/50 p-4">
                                        <Visual />
                                    </div>

                                    {/* Example */}
                                    {slide.example && (
                                        <div className="rounded-xl bg-muted/40 border border-border/50 px-4 py-3 font-mono text-xs text-foreground/70 leading-relaxed">
                                            {slide.example}
                                        </div>
                                    )}

                                    {/* Highlight */}
                                    {slide.highlight && (
                                        <div className="p-4 rounded-2xl bg-primary/5 border border-primary/10 border-l-4 border-l-primary flex gap-3">
                                            <Info className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                                            <p className="text-sm text-primary font-medium italic leading-relaxed">
                                                {slide.highlight}
                                            </p>
                                        </div>
                                    )}
                                </motion.div>
                            </AnimatePresence>

                            {/* Prev / Next */}
                            <div className="flex items-center justify-between pt-1">
                                <button
                                    onClick={() => setCurrent(p => Math.max(0, p - 1))}
                                    disabled={current === 0}
                                    className="flex items-center gap-1 text-xs text-muted-foreground disabled:opacity-30 hover:text-foreground transition-colors"
                                >
                                    <ChevronLeft className="w-4 h-4" /> Anterior
                                </button>
                                <span className="text-[10px] text-muted-foreground/50 font-mono">
                                    {current + 1} / {total}
                                </span>
                                <button
                                    onClick={() => setCurrent(p => Math.min(total - 1, p + 1))}
                                    disabled={current === total - 1}
                                    className="flex items-center gap-1 text-xs text-muted-foreground disabled:opacity-30 hover:text-foreground transition-colors"
                                >
                                    Siguiente <ChevronRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        <div className="px-6 py-3 border-t border-border/40 bg-muted/10 text-[10px] text-muted-foreground/50 text-center font-medium tracking-wide">
                            Hace click en los tabs para navegar entre diagramas
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};
