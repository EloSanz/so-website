'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GitBranch, X, Cpu, HardDrive, Database, FileCode, ChevronDown, ArrowDown } from 'lucide-react';
import { StateDiagram as StateDiagramType, StateDiagramNode, StateDiagramTransition } from '@/lib/data/types';

/* ─── Icon map ─── */
const ICON_MAP = {
    cpu: Cpu,
    disk: HardDrive,
    memory: Database,
    file: FileCode,
} as const;

/* ─── Color palette (one per node index) ─── */
const PALETTE = [
    { border: '#8b5cf6', bg: 'rgba(139,92,246,0.12)', dot: '#a78bfa', text: '#c4b5fd' },
    { border: '#06b6d4', bg: 'rgba(6,182,212,0.12)', dot: '#22d3ee', text: '#67e8f9' },
    { border: '#10b981', bg: 'rgba(16,185,129,0.12)', dot: '#34d399', text: '#6ee7b7' },
    { border: '#f59e0b', bg: 'rgba(245,158,11,0.12)', dot: '#fbbf24', text: '#fde68a' },
    { border: '#f43f5e', bg: 'rgba(244,63,94,0.12)', dot: '#fb7185', text: '#fda4af' },
];

/* ─── Single node card ─── */
interface NodeCardProps {
    node: StateDiagramNode;
    index: number;
    isActive: boolean;
    onSelect: (id: string) => void;
}

const NodeCard: React.FC<NodeCardProps> = ({ node, index, isActive, onSelect }) => {
    const p = PALETTE[index % PALETTE.length];
    const IconComponent = node.icon ? ICON_MAP[node.icon as keyof typeof ICON_MAP] : null;

    return (
        <motion.button
            onClick={() => onSelect(node.id)}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.06 }}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            style={{
                border: `2px solid ${isActive ? p.border : p.border + '66'}`,
                background: isActive ? p.bg.replace('0.12', '0.22') : p.bg,
                boxShadow: isActive ? `0 0 20px ${p.border}44` : `0 0 6px ${p.border}18`,
                outline: isActive ? `2px solid ${p.border}33` : 'none',
                outlineOffset: 3,
            }}
            className="relative w-full max-w-xs flex flex-col items-center gap-2 px-4 py-5 rounded-2xl cursor-pointer transition-colors duration-200 select-none text-left"
        >
            {/* Step badge */}
            <span
                style={{ background: p.bg, border: `1px solid ${p.border}88`, color: p.text }}
                className="absolute -top-2.5 -left-2.5 w-5 h-5 rounded-full text-[9px] font-black flex items-center justify-center"
            >
                {index + 1}
            </span>

            {/* Pulse dot */}
            <span className="relative flex h-2.5 w-2.5">
                {isActive && (
                    <span
                        style={{ background: p.dot }}
                        className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-60"
                    />
                )}
                <span style={{ background: p.dot }} className="relative inline-flex rounded-full h-2.5 w-2.5" />
            </span>

            {/* Icon */}
            {IconComponent && (
                <IconComponent
                    style={{ color: p.text }}
                    className={`w-6 h-6 ${isActive ? 'animate-pulse' : ''}`}
                    strokeWidth={1.5}
                />
            )}

            {/* Label */}
            <span className="text-xs font-bold text-white text-center leading-tight">
                {node.label}
            </span>
        </motion.button>
    );
};

/* ─── Transition arrow row ─── */
interface TransitionRowProps {
    transition: StateDiagramTransition;
    fromIndex: number;
}

const TransitionRow: React.FC<TransitionRowProps> = ({ transition, fromIndex }) => {
    const p = PALETTE[fromIndex % PALETTE.length];
    return (
        <div className="col-span-full flex items-center justify-center gap-2 py-1">
            <ArrowDown style={{ color: p.border }} className="w-3.5 h-3.5 opacity-70 flex-shrink-0" />
            <span
                style={{ color: p.text, background: p.bg, border: `1px solid ${p.border}44` }}
                className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full"
            >
                {transition.label}
            </span>
            <ArrowDown style={{ color: p.border }} className="w-3.5 h-3.5 opacity-70 flex-shrink-0" />
        </div>
    );
};

/* ─── Main component ─── */
interface StateDiagramProps {
    diagram: StateDiagramType;
    title?: string;
    subtitle?: string;
}

const StateDiagramInner: React.FC<StateDiagramProps> = ({ diagram, title = 'Diagrama de Estados', subtitle }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [activeNode, setActiveNode] = useState<string | null>(null);

    const handleSelect = (id: string) => setActiveNode(prev => prev === id ? null : id);
    const handleToggle = () => {
        setIsOpen(prev => !prev);
        if (isOpen) setActiveNode(null);
    };

    // Build a map from node id → index for quick lookup
    const nodeIndexMap = new Map(diagram.nodes.map((n, i) => [n.id, i]));

    // Build interleaved list: [node, transition?, node, transition?, ...]
    // For a linear sequence A→B→C, each node is followed by the transition that leaves from it.
    // For non-linear graphs, transitions are shown per their `from` node.
    const transitionsByFrom = new Map<string, StateDiagramTransition[]>();
    for (const t of diagram.transitions) {
        const arr = transitionsByFrom.get(t.from) ?? [];
        arr.push(t);
        transitionsByFrom.set(t.from, arr);
    }

    const activeNodeData = diagram.nodes.find(n => n.id === activeNode);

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
                onClick={handleToggle}
                className="w-full px-6 py-4 flex items-center gap-3 hover:bg-muted/20 transition-colors duration-200 group"
            >
                <div className="p-2 rounded-lg bg-primary/10">
                    <GitBranch className="w-4 h-4 text-primary" />
                </div>
                <div className="text-left">
                    <h4 className="text-sm font-bold text-foreground tracking-tight">{title}</h4>
                    {subtitle && <p className="text-[11px] text-muted-foreground">{subtitle}</p>}
                </div>
                <div className="ml-auto flex items-center gap-3">
                    <span className="text-[10px] text-muted-foreground/50 font-mono hidden sm:block">
                        {diagram.nodes.length} estados · {diagram.transitions.length} transiciones
                    </span>
                    <span className={`text-[10px] font-bold uppercase tracking-widest transition-colors ${isOpen ? 'text-primary' : 'text-muted-foreground/50 group-hover:text-muted-foreground'}`}>
                        {isOpen ? 'Colapsar' : 'Ver diagrama'}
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

            {/* Collapsible body */}
            <AnimatePresence initial={false}>
                {isOpen && (
                    <motion.div
                        key="diagram-body"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.35, ease: 'easeInOut' }}
                        className="overflow-hidden"
                    >
                        <div className="border-t border-border/60 px-6 pt-5 pb-4">
                            {/* Single centered column */}
                            <div className="flex flex-col items-center gap-3 w-full">
                                {diagram.nodes.map((node, i) => (
                                    <React.Fragment key={node.id}>
                                        <NodeCard
                                            node={node}
                                            index={i}
                                            isActive={activeNode === node.id}
                                            onSelect={handleSelect}
                                        />
                                        {/* Show transitions that depart FROM this node */}
                                        {(transitionsByFrom.get(node.id) ?? []).map(t => (
                                            <TransitionRow
                                                key={`${t.from}-${t.to}`}
                                                transition={t}
                                                fromIndex={nodeIndexMap.get(t.from) ?? i}
                                            />
                                        ))}
                                    </React.Fragment>
                                ))}
                            </div>

                            {/* Node description panel */}
                            <AnimatePresence mode="wait">
                                {activeNodeData?.description && (
                                    <motion.div
                                        key={activeNodeData.id}
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        transition={{ duration: 0.25 }}
                                        className="overflow-hidden mt-4"
                                    >
                                        <div className="mx-auto max-w-xl p-4 rounded-2xl bg-primary/5 border border-primary/15 flex items-start gap-3">
                                            <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                                            <p className="text-sm text-foreground/75 leading-relaxed flex-1">
                                                {activeNodeData.description}
                                            </p>
                                            <button
                                                onClick={() => setActiveNode(null)}
                                                className="text-muted-foreground/40 hover:text-muted-foreground transition-colors flex-shrink-0"
                                            >
                                                <X className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Footer */}
                        <div className="px-6 py-3 border-t border-border/40 bg-muted/10 text-[10px] text-muted-foreground/50 text-center font-medium tracking-wide">
                            Hacé click en un nodo para ver su descripción
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export const StateDiagram: React.FC<StateDiagramProps> = (props) => <StateDiagramInner {...props} />;
