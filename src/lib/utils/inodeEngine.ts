import { InodeExercise, InodeFileSpec } from '@/lib/data/practice/inodes';

export interface FileInodeSolution {
    fileId: string;
    label: string;
    sizeBytes: number;
    dataBlocks: number;
    directUsed: number;
    singleDataBlocks: number;
    singleIndexBlocks: number;
    doubleDataBlocks: number;
    doubleL1UsedPointers: number;
    doubleL2LastUsedPointers: number;
    doubleIndexBlocks: number; // 1 (L1) + doubleL1UsedPointers (L2 blocks)
    tripleDataBlocks: number;
    tripleIndexBlocks: number;
    totalIndexBlocks: number;
    totalBlocksOnDisk: number;
    totalBytesOnDisk: number;
    fullReadAccesses: number;
    lastBlockAccesses: number;
    lastBlockLevel: 'direct' | 'single' | 'double' | 'triple';
}

export interface ExerciseInodeSolution {
    pointersPerBlock: number;
    files: FileInodeSolution[];
    totalBlocksAllFiles: number;
    totalBytesAllFiles: number;
    totalFullReadAccesses: number;
    totalLastBlockAccesses: number;
}

export interface InodeTraceStep {
    index: number;
    phase: 'calc' | 'direct' | 'single' | 'double' | 'triple' | 'last-block' | 'summary';
    highlightNodes: Array<'direct' | 'single' | 'double-l1' | 'double-l2' | 'triple' | 'last-block'>;
    revealedLevels: {
        direct: boolean;
        single: boolean;
        double: boolean;
        triple: boolean;
    };
    remainingAfterStep: number;
    message: string;
    formula?: string;
}

export function solveSingleFile(
    file: InodeFileSpec,
    blockSizeBytes: number,
    pointersPerBlock: number,
    directPointersCount: number
): FileInodeSolution {
    const dataBlocks = Math.max(1, Math.ceil(file.sizeBytes / blockSizeBytes));
    let remaining = dataBlocks;

    // 1. Direct pointers
    const directUsed = Math.min(remaining, directPointersCount);
    remaining -= directUsed;

    // 2. Single indirect
    const singleDataBlocks = Math.min(remaining, pointersPerBlock);
    const singleIndexBlocks = singleDataBlocks > 0 ? 1 : 0;
    remaining -= singleDataBlocks;

    // 3. Double indirect
    const maxDouble = pointersPerBlock * pointersPerBlock;
    const doubleDataBlocks = Math.min(remaining, maxDouble);
    let doubleL1UsedPointers = 0;
    let doubleL2LastUsedPointers = 0;
    let doubleIndexBlocks = 0;
    if (doubleDataBlocks > 0) {
        doubleL1UsedPointers = Math.ceil(doubleDataBlocks / pointersPerBlock);
        const mod = doubleDataBlocks % pointersPerBlock;
        doubleL2LastUsedPointers = mod === 0 ? pointersPerBlock : mod;
        doubleIndexBlocks = 1 + doubleL1UsedPointers;
    }
    remaining -= doubleDataBlocks;

    // 4. Triple indirect (fallback if huge file)
    const tripleDataBlocks = remaining;
    let tripleIndexBlocks = 0;
    if (tripleDataBlocks > 0) {
        const l2Count = Math.ceil(tripleDataBlocks / pointersPerBlock);
        const l1Count = Math.ceil(l2Count / pointersPerBlock);
        tripleIndexBlocks = 1 + l1Count + l2Count;
    }

    const totalIndexBlocks = singleIndexBlocks + doubleIndexBlocks + tripleIndexBlocks;
    const totalBlocksOnDisk = dataBlocks + totalIndexBlocks;
    const totalBytesOnDisk = totalBlocksOnDisk * blockSizeBytes;

    // Assuming i-node is already in memory: reading full file reads all data blocks + all index blocks
    const fullReadAccesses = totalBlocksOnDisk;

    let lastBlockLevel: 'direct' | 'single' | 'double' | 'triple' = 'direct';
    let lastBlockAccesses = 1;
    if (tripleDataBlocks > 0) {
        lastBlockLevel = 'triple';
        lastBlockAccesses = 4;
    } else if (doubleDataBlocks > 0) {
        lastBlockLevel = 'double';
        lastBlockAccesses = 3;
    } else if (singleDataBlocks > 0) {
        lastBlockLevel = 'single';
        lastBlockAccesses = 2;
    }

    return {
        fileId: file.id,
        label: file.label,
        sizeBytes: file.sizeBytes,
        dataBlocks,
        directUsed,
        singleDataBlocks,
        singleIndexBlocks,
        doubleDataBlocks,
        doubleL1UsedPointers,
        doubleL2LastUsedPointers,
        doubleIndexBlocks,
        tripleDataBlocks,
        tripleIndexBlocks,
        totalIndexBlocks,
        totalBlocksOnDisk,
        totalBytesOnDisk,
        fullReadAccesses,
        lastBlockAccesses,
        lastBlockLevel
    };
}

export function solveInodeExercise(exercise: InodeExercise): ExerciseInodeSolution {
    const pointersPerBlock = Math.floor(exercise.blockSizeBytes / exercise.pointerSizeBytes);
    const files = exercise.files.map((f) =>
        solveSingleFile(f, exercise.blockSizeBytes, pointersPerBlock, exercise.directPointersCount)
    );

    const totalBlocksAllFiles = files.reduce((acc, f) => acc + f.totalBlocksOnDisk, 0);
    const totalBytesAllFiles = files.reduce((acc, f) => acc + f.totalBytesOnDisk, 0);
    const totalFullReadAccesses = files.reduce((acc, f) => acc + f.fullReadAccesses, 0);
    const totalLastBlockAccesses = files.reduce((acc, f) => acc + f.lastBlockAccesses, 0);

    return {
        pointersPerBlock,
        files,
        totalBlocksAllFiles,
        totalBytesAllFiles,
        totalFullReadAccesses,
        totalLastBlockAccesses
    };
}

export function buildInodeTraceForFile(
    exercise: InodeExercise,
    sol: FileInodeSolution,
    pointersPerBlock: number
): InodeTraceStep[] {
    const steps: InodeTraceStep[] = [];
    let idx = 0;

    // Step 1: Base calculation
    steps.push({
        index: idx++,
        phase: 'calc',
        highlightNodes: [],
        revealedLevels: { direct: false, single: false, double: false, triple: false },
        remainingAfterStep: sol.dataBlocks,
        formula: `BD = ⌈${sol.sizeBytes.toLocaleString('es-AR')} / ${exercise.blockSizeBytes}⌉ = ${sol.dataBlocks} BD  |  K = ${exercise.blockSizeBytes} / ${exercise.pointerSizeBytes} = ${pointersPerBlock} punteros/bloque`,
        message: `El archivo de ${sol.sizeBytes.toLocaleString('es-AR')} bytes necesita ${sol.dataBlocks} bloques de datos (BD). Cada bloque índice almacena ${pointersPerBlock} punteros.`
    });

    // Step 2: Direct pointers
    const remAfterDirect = sol.dataBlocks - sol.directUsed;
    steps.push({
        index: idx++,
        phase: 'direct',
        highlightNodes: ['direct'],
        revealedLevels: { direct: true, single: false, double: false, triple: false },
        remainingAfterStep: remAfterDirect,
        formula: `Directos: ${sol.directUsed} de ${exercise.directPointersCount} usados → faltan ${remAfterDirect} BD`,
        message:
            remAfterDirect === 0
                ? `Los ${sol.directUsed} bloque(s) de datos entran directamente en los punteros directos (0..${sol.directUsed - 1}). No hace falta indirección.`
                : `Se ocupan los ${sol.directUsed} punteros directos (0..${exercise.directPointersCount - 1}). Todavía nos falta referenciar ${remAfterDirect} BD.`
    });

    // Step 3: Single indirect
    const remAfterSingle = remAfterDirect - sol.singleDataBlocks;
    steps.push({
        index: idx++,
        phase: 'single',
        highlightNodes: ['single'],
        revealedLevels: { direct: true, single: true, double: false, triple: false },
        remainingAfterStep: remAfterSingle,
        formula:
            sol.singleDataBlocks > 0
                ? `Ind. Simple: 1 bloque índice (${sol.singleDataBlocks} punteros usados, ${pointersPerBlock - sol.singleDataBlocks} NULL) → faltan ${remAfterSingle} BD`
                : 'Ind. Simple: NULL (no se necesita)',
        message:
            sol.singleDataBlocks > 0
                ? `El puntero Indirecto Simple apunta a 1 bloque índice con ${sol.singleDataBlocks} punteros a BD (${pointersPerBlock - sol.singleDataBlocks} quedan en NULL). ${
                      remAfterSingle > 0
                          ? `Aún nos falta referenciar ${remAfterSingle} BD.`
                          : '¡Ya quedaron referenciados todos los bloques de datos!'
                  }`
                : 'El puntero Indirecto Simple queda en NULL porque el archivo ya quedó cubierto con los punteros directos.'
    });

    // Step 4: Double indirect
    const remAfterDouble = remAfterSingle - sol.doubleDataBlocks;
    steps.push({
        index: idx++,
        phase: 'double',
        highlightNodes: sol.doubleDataBlocks > 0 ? ['double-l1', 'double-l2'] : [],
        revealedLevels: { direct: true, single: true, double: true, triple: false },
        remainingAfterStep: remAfterDouble,
        formula:
            sol.doubleDataBlocks > 0
                ? `Ind. Doble: 1 bloque N1 (${sol.doubleL1UsedPointers} ptr) + ${sol.doubleL1UsedPointers} bloque(s) N2 (${sol.doubleDataBlocks} BD) → ${sol.doubleIndexBlocks} bloques índice`
                : 'Ind. Doble: NULL (no se necesita)',
        message:
            sol.doubleDataBlocks > 0
                ? `El Indirecto Doble usa 1 bloque índice Nivel 1 (${sol.doubleL1UsedPointers} puntero usado, ${pointersPerBlock - sol.doubleL1UsedPointers} NULL) que apunta a ${sol.doubleL1UsedPointers} bloque(s) índice Nivel 2 con los últimos ${sol.doubleDataBlocks} BD (${pointersPerBlock - sol.doubleL2LastUsedPointers} NULL en el último bloque).`
                : 'El puntero Indirecto Doble queda en NULL.'
    });

    // Step 5: Triple indirect
    steps.push({
        index: idx++,
        phase: 'triple',
        highlightNodes: ['triple'],
        revealedLevels: { direct: true, single: true, double: true, triple: true },
        remainingAfterStep: 0,
        formula:
            sol.tripleDataBlocks > 0
                ? `Ind. Triple: ${sol.tripleDataBlocks} BD (${sol.tripleIndexBlocks} bloques índice)`
                : 'Ind. Triple: NULL',
        message:
            sol.tripleDataBlocks > 0
                ? `Los ${sol.tripleDataBlocks} BD restantes se direccionan mediante Indirecto Triple.`
                : 'El puntero Indirecto Triple queda en NULL. Diagrama completo.'
    });

    // Step 6: Last block accesses
    const levelLabelMap = {
        direct: 'un puntero directo (1 acceso directo al BD)',
        single: 'Indirecto Simple (1 bloque índice + 1 BD = 2 accesos)',
        double: 'Indirecto Doble (1 índice N1 + 1 índice N2 + 1 BD = 3 accesos)',
        triple: 'Indirecto Triple (3 bloques índice + 1 BD = 4 accesos)'
    };
    steps.push({
        index: idx++,
        phase: 'last-block',
        highlightNodes: ['last-block'],
        revealedLevels: { direct: true, single: true, double: true, triple: true },
        remainingAfterStep: 0,
        formula: `Último bloque (BD #${sol.dataBlocks}) → ${sol.lastBlockAccesses} acceso(s) a disco`,
        message: `Para leer el último bloque (BD #${sol.dataBlocks}), se recorre ${levelLabelMap[sol.lastBlockLevel]}.`
    });

    // Step 7: Summary
    steps.push({
        index: idx++,
        phase: 'summary',
        highlightNodes: [],
        revealedLevels: { direct: true, single: true, double: true, triple: true },
        remainingAfterStep: 0,
        formula: `Total: ${sol.dataBlocks} BD + ${sol.totalIndexBlocks} índice(s) = ${sol.totalBlocksOnDisk} bloques (${sol.totalBytesOnDisk.toLocaleString('es-AR')} bytes) · ${sol.fullReadAccesses} accesos completo`,
        message: `Resumen del archivo: ocupa ${sol.totalBlocksOnDisk} bloques en disco (${sol.totalBytesOnDisk.toLocaleString('es-AR')} bytes), requiere ${sol.fullReadAccesses} accesos para leerlo completo y ${sol.lastBlockAccesses} acceso(s) para su último bloque.`
    });

    return steps;
}
