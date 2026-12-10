export interface InodeFileSpec {
    id: string;
    label: string;
    sizeBytes: number;
}

export interface InodeExercise {
    id: string;
    number: number;
    title: string;
    difficulty: 'Básico' | 'Intermedio';
    statement: string;
    blockSizeBytes: number;
    pointerSizeBytes: number;
    directPointersCount: number;
    files: InodeFileSpec[];
    hints: string[];
}

export const inodeExercises: InodeExercise[] = [
    {
        id: 'isam-ej17',
        number: 1,
        title: 'I-Nodos ISAM · Bloques de 512 B',
        difficulty: 'Básico',
        statement:
            'Suponga un disco con bloques de 512 bytes. Un archivo de 75.231 bytes, otro de 7 bytes y otro de 5.630 bytes. Un file system con estructura de i-nodos ISAM (10 punteros directos, 1 indirecto simple, 1 indirecto doble, 1 indirecto triple). Cada puntero ocupa 4 bytes. Determinar: (a) diagrama de i-nodos de cada archivo, (b) tamaño total en bytes necesario para almacenar los 3 archivos, (c) cantidad de accesos a disco para leer los 3 archivos completos (asumiendo los i-nodos en memoria), y (d) cantidad de accesos para leer el último bloque de cada archivo.',
        blockSizeBytes: 512,
        pointerSizeBytes: 4,
        directPointersCount: 10,
        files: [
            { id: 'f1', label: 'Archivo 1 (75.231 B)', sizeBytes: 75231 },
            { id: 'f2', label: 'Archivo 2 (7 B)', sizeBytes: 7 },
            { id: 'f3', label: 'Archivo 3 (5.630 B)', sizeBytes: 5630 }
        ],
        hints: [
            'Primero calculá cuántos punteros entran en un bloque índice: K = Tamaño de bloque / Tamaño de puntero = 512 / 4 = 128 punteros por bloque.',
            'La cantidad de bloques de datos (BD) de un archivo siempre se redondea hacia arriba (función techo): BD = ⌈tamaño / 512⌉. Ej: ⌈75231 / 512⌉ = 147 BD.',
            'Para el tamaño en disco y accesos completos, sumá los bloques de datos (BD) + los bloques de índice (punteros) utilizados en indirectos, y multiplicá por 512 B para obtener el tamaño en bytes.',
            'Para leer el último bloque de un archivo: directo = 1 acceso; indirecto simple = 2 accesos (1 índice + 1 dato); indirecto doble = 3 accesos (índice N1 + índice N2 + 1 dato).'
        ]
    },
    {
        id: 'isam-1kb',
        number: 2,
        title: 'I-Nodos ISAM · Bloques de 1024 B',
        difficulty: 'Intermedio',
        statement:
            'Suponga un disco con bloques de 1024 bytes (1 KB) y punteros de 4 bytes en un file system con i-nodos ISAM (10 directos, 1 indirecto simple, 1 doble, 1 triple). Se tienen tres archivos: uno de 300.000 bytes, otro de 12.000 bytes y otro de 500 bytes. Determinar diagrama de i-nodos, tamaño total en bytes en disco, accesos para leer los 3 completos (asumiendo i-nodos en memoria) y accesos al último bloque de cada uno.',
        blockSizeBytes: 1024,
        pointerSizeBytes: 4,
        directPointersCount: 10,
        files: [
            { id: 'f1', label: 'Archivo 1 (300.000 B)', sizeBytes: 300000 },
            { id: 'f2', label: 'Archivo 2 (12.000 B)', sizeBytes: 12000 },
            { id: 'f3', label: 'Archivo 3 (500 B)', sizeBytes: 500 }
        ],
        hints: [
            'Con bloques de 1024 B y punteros de 4 B, cada bloque índice guarda K = 1024 / 4 = 256 punteros.',
            'Para el archivo de 300.000 B: ⌈300000 / 1024⌉ = 293 BD → 10 directos + 256 en indirecto simple = 266 BD → faltan 27 BD en indirecto doble.',
            'Para el archivo de 12.000 B: ⌈12000 / 1024⌉ = 12 BD → 10 directos + 2 en indirecto simple (1 bloque índice).'
        ]
    },
    {
        id: 'isam-2kb-parcial-3c2024',
        number: 3,
        title: 'I-Nodos ISAM · Bloques de 2 KB (Parcial 3C 2024)',
        difficulty: 'Básico',
        statement:
            'Suponga un sistema operativo que utiliza i-nodos ISAM (10 directos, 1 indirecto simple, 1 doble, 1 triple) con bloques de disco de 2 KB (2048 B) y punteros de 8 bytes. Un usuario almacena un archivo de 27,5 KB (28.160 bytes). Determine: estructura de punteros e indirecciones usadas, cantidad de bloques de datos y de índice, tamaño total ocupado en disco y accesos necesarios. (Dato extra de examen: la fragmentación interna en el último bloque es de 0,5 KB = 512 B).',
        blockSizeBytes: 2048,
        pointerSizeBytes: 8,
        directPointersCount: 10,
        files: [
            { id: 'f1', label: 'archivo.dat (27,5 KB)', sizeBytes: 28160 }
        ],
        hints: [
            'Con bloques de 2048 B y punteros de 8 B, cada bloque de índice guarda K = 2048 / 8 = 256 punteros.',
            'Cantidad de bloques de datos: ⌈28160 / 2048⌉ = ⌈13,75⌉ = 14 BD. Como los 10 directos no alcanzan, los 4 bloques restantes van en el indirecto simple (1 bloque índice).',
            'Recordá que 1 archivo = 1 i-nodo siempre que no supere el tamaño máximo direccionable: (10 + 256 + 256² + 256³) × 2 KB ≈ 32 GB.'
        ]
    },
    {
        id: 'isam-4kb-villamayor-1c2025',
        number: 4,
        title: 'I-Nodos Clásicos · Bloques de 4 KB y 32 bits (Parcial 1C 2025)',
        difficulty: 'Intermedio',
        statement:
            'Suponga un sistema operativo que utiliza i-nodos clásicos (10 directos, 1 indirecto simple, 1 doble, 1 triple) con punteros de 32 bits (4 bytes) y bloques de disco de 4 KB (4096 B). Un usuario almacena un archivo de 143 KB (146.432 bytes). Determine bloques de datos, bloques índice, tamaño total en disco y accesos. (Nota: la fragmentación interna del último bloque es de 1 KB = 1024 B).',
        blockSizeBytes: 4096,
        pointerSizeBytes: 4,
        directPointersCount: 10,
        files: [
            { id: 'f1', label: 'datos.bin (143 KB)', sizeBytes: 146432 }
        ],
        hints: [
            '¡Atención con la trampa clásica! Con bloques de 4096 B y punteros de 32 bits (4 B), cada bloque índice almacena K = 4096 / 4 = 1024 punteros (no 256).',
            'Bloques de datos: ⌈146432 / 4096⌉ = ⌈35,75⌉ = 36 BD → 10 directos + 26 en el indirecto simple (1 bloque de índice).',
            'El último bloque solo usa 3 KB de 4 KB, generando 1 KB (1024 B) de fragmentación interna.'
        ]
    },
    {
        id: 'isam-1kb-multi-3c2024',
        number: 5,
        title: 'I-Nodos ISAM · Multi-archivo 1 KB y punteros de 2 B (Parcial 3C 2024)',
        difficulty: 'Intermedio',
        statement:
            'En un file system que utiliza i-nodos ISAM (10 directos, 1 indirecto simple, 1 doble, 1 triple) con bloques de 1 KB (1024 B) y direcciones de 2 bytes se almacenan 3 archivos: db.json (1,5 MB = 1.572.864 B), scripts.js (230 KB = 235.520 B) y readme.md (129 B). Determine las indirecciones utilizadas por cada archivo, el tamaño total en disco y los accesos de lectura completos y al último bloque.',
        blockSizeBytes: 1024,
        pointerSizeBytes: 2,
        directPointersCount: 10,
        files: [
            { id: 'f1', label: 'db.json (1,5 MB)', sizeBytes: 1572864 },
            { id: 'f2', label: 'scripts.js (230 KB)', sizeBytes: 235520 },
            { id: 'f3', label: 'readme.md (129 B)', sizeBytes: 129 }
        ],
        hints: [
            'Con bloques de 1024 B y punteros de 2 B, cada bloque de índice guarda K = 1024 / 2 = 512 punteros.',
            'db.json ocupa 1536 BD exactos (0 B de fragmentación interna): 10 directos + 512 indirecto simple + 1014 en indirecto doble (1 bloque N1 + ⌈1014/512⌉ = 2 bloques N2).',
            'scripts.js ocupa 230 BD exactos (10 directos + 220 en indirecto simple). readme.md ocupa 1 solo bloque directo (895 B de fragmentación interna).'
        ]
    }
];
