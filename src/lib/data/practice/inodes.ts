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
    }
];
