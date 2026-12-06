export interface SemaphoreInit {
    name: string;
    label?: string;
    initialValue: number;
}

export interface ProcessPrimitives {
    process: string;
    beforeRC: string; // Supports multiple lines, e.g., "P(E)\nP(M)"
    afterRC: string;  // Supports multiple lines, e.g., "V(M)\nV(D)"
}

export type ExerciseKind = 'sequence' | 'producer-consumer';

export interface SemaphoreExercise {
    id: string;
    number: number;
    kind: ExerciseKind;
    title: string;
    difficulty: 'Básico' | 'Intermedio' | 'Avanzado';
    statement: string;
    processes: string[];
    /** Label shown in the middle action box per process (defaults to "RC") */
    processActions?: Record<string, string>;
    /** Number of primitive input slots before/after the critical section (default 1) */
    slotsBefore?: number;
    slotsAfter?: number;
    /** Only for kind === 'sequence' */
    targetSequence?: string[];
    /** Only for kind === 'producer-consumer' */
    producerConsumerConfig?: {
        producers: string[];
        consumers: string[];
        bufferCapacity: number;
    };
    /** Default initial semaphore template shown when user starts/clears */
    defaultSemaphores: SemaphoreInit[];
    hints: string[];
    modelSolution: {
        semaphores: SemaphoreInit[];
        primitives: ProcessPrimitives[];
    };
}

export const semaphoreExercises: SemaphoreExercise[] = [
    {
        id: 'cabd',
        number: 1,
        kind: 'sequence',
        title: 'Secuencia cíclica CABD',
        difficulty: 'Básico',
        statement:
            'Determine el uso de las primitivas P() y V(), de forma tal que la secuencia normal de ejecución sea CABD. Determinar los semáforos a utilizar y sus valores iniciales.',
        targetSequence: ['C', 'A', 'B', 'D'],
        processes: ['A', 'B', 'C', 'D'],
        slotsBefore: 1,
        slotsAfter: 1,
        defaultSemaphores: [
            { name: 'sA', initialValue: 0 },
            { name: 'sB', initialValue: 0 },
            { name: 'sC', initialValue: 0 },
            { name: 'sD', initialValue: 0 }
        ],
        hints: [
            'Necesitás un semáforo por proceso (ej: sA, sB, sC, sD) para habilitar su entrada a la Región Crítica (RC).',
            'Solo el semáforo del primer proceso de la secuencia (C) debe arrancar en 1; el resto arranca en 0 para quedarse bloqueado hasta que le toque.',
            'Al salir de su RC, cada proceso hace V() sobre el semáforo del proceso siguiente: C habilita a A, A habilita a B, B habilita a D y D vuelve a habilitar a C.'
        ],
        modelSolution: {
            semaphores: [
                { name: 'sA', initialValue: 0 },
                { name: 'sB', initialValue: 0 },
                { name: 'sC', initialValue: 1 },
                { name: 'sD', initialValue: 0 }
            ],
            primitives: [
                { process: 'A', beforeRC: 'P(sA)', afterRC: 'V(sB)' },
                { process: 'B', beforeRC: 'P(sB)', afterRC: 'V(sD)' },
                { process: 'C', beforeRC: 'P(sC)', afterRC: 'V(sA)' },
                { process: 'D', beforeRC: 'P(sD)', afterRC: 'V(sC)' }
            ]
        }
    },
    {
        id: 'dbac',
        number: 2,
        kind: 'sequence',
        title: 'Secuencia cíclica DBAC',
        difficulty: 'Básico',
        statement:
            'Determine el uso de las primitivas P() y V() para que los procesos A, B, C y D ejecuten sus regiones críticas en el orden cíclico DBAC. Indique los semáforos y sus valores iniciales.',
        targetSequence: ['D', 'B', 'A', 'C'],
        processes: ['A', 'B', 'C', 'D'],
        slotsBefore: 1,
        slotsAfter: 1,
        defaultSemaphores: [
            { name: 'sA', initialValue: 0 },
            { name: 'sB', initialValue: 0 },
            { name: 'sC', initialValue: 0 },
            { name: 'sD', initialValue: 0 }
        ],
        hints: [
            'Identificá qué proceso ejecuta primero: en DBAC el único semáforo que debe iniciar en 1 es el de D.',
            'Armá la cadena de avisos con V(): D → B → A → C → D.',
            'Verificá que el último proceso (C) libere al primero (D) para que el ciclo pueda repetirse sin deadlock.'
        ],
        modelSolution: {
            semaphores: [
                { name: 'sA', initialValue: 0 },
                { name: 'sB', initialValue: 0 },
                { name: 'sC', initialValue: 0 },
                { name: 'sD', initialValue: 1 }
            ],
            primitives: [
                { process: 'A', beforeRC: 'P(sA)', afterRC: 'V(sC)' },
                { process: 'B', beforeRC: 'P(sB)', afterRC: 'V(sA)' },
                { process: 'C', beforeRC: 'P(sC)', afterRC: 'V(sD)' },
                { process: 'D', beforeRC: 'P(sD)', afterRC: 'V(sB)' }
            ]
        }
    },
    {
        id: 'ecadb',
        number: 3,
        kind: 'sequence',
        title: 'Secuencia cíclica ECADB',
        difficulty: 'Intermedio',
        statement:
            'Determine el uso de las primitivas P() y V() para cinco procesos (A, B, C, D y E) de modo que la secuencia normal de ejecución sea ECADB en forma cíclica. Especifique los semáforos y sus valores iniciales.',
        targetSequence: ['E', 'C', 'A', 'D', 'B'],
        processes: ['A', 'B', 'C', 'D', 'E'],
        slotsBefore: 1,
        slotsAfter: 1,
        defaultSemaphores: [
            { name: 'sA', initialValue: 0 },
            { name: 'sB', initialValue: 0 },
            { name: 'sC', initialValue: 0 },
            { name: 'sD', initialValue: 0 },
            { name: 'sE', initialValue: 0 }
        ],
        hints: [
            'Con 5 procesos necesitás 5 semáforos (por ejemplo sA, sB, sC, sD y sE).',
            'El único semáforo inicializado en 1 es el de E; los otros cuatro arrancan en 0.',
            'Seguí el orden de habilitación: E despierta a C, C a A, A a D, D a B, y B cierra el ciclo despertando a E.'
        ],
        modelSolution: {
            semaphores: [
                { name: 'sA', initialValue: 0 },
                { name: 'sB', initialValue: 0 },
                { name: 'sC', initialValue: 0 },
                { name: 'sD', initialValue: 0 },
                { name: 'sE', initialValue: 1 }
            ],
            primitives: [
                { process: 'A', beforeRC: 'P(sA)', afterRC: 'V(sD)' },
                { process: 'B', beforeRC: 'P(sB)', afterRC: 'V(sE)' },
                { process: 'C', beforeRC: 'P(sC)', afterRC: 'V(sA)' },
                { process: 'D', beforeRC: 'P(sD)', afterRC: 'V(sB)' },
                { process: 'E', beforeRC: 'P(sE)', afterRC: 'V(sC)' }
            ]
        }
    },
    {
        id: 'prod-cons-2p-1c-b3',
        number: 4,
        kind: 'producer-consumer',
        title: 'Productor-Consumidor (2P / 1C · Buffer 3)',
        difficulty: 'Avanzado',
        statement:
            'Tenemos un sistema con 2 procesos productores (P1 y P2) y un proceso consumidor C1. Los procesos productores pueden depositar mensajes en el buffer en cualquier orden, mientras haya lugar, y el proceso consumidor puede consumir en cualquier momento siempre y cuando haya mensajes en el buffer. El buffer tiene una capacidad máxima de 3 mensajes. Solo puede acceder al buffer un proceso a la vez. Determine los semáforos, sus valores iniciales y las primitivas necesarias para que el sistema funcione correctamente.',
        processes: ['P1', 'P2', 'C1'],
        processActions: {
            P1: 'producir()',
            P2: 'producir()',
            C1: 'consumir()'
        },
        slotsBefore: 2,
        slotsAfter: 2,
        producerConsumerConfig: {
            producers: ['P1', 'P2'],
            consumers: ['C1'],
            bufferCapacity: 3
        },
        defaultSemaphores: [
            { name: 'M', label: 'Mútex acceso', initialValue: 0 },
            { name: 'E', label: 'Espacio libre', initialValue: 0 },
            { name: 'D', label: 'Msj disponibles', initialValue: 0 }
        ],
        hints: [
            'Necesitás 3 semáforos: un mútex (M = 1) para exclusión mutua en el buffer, un contador de espacio libre (E = 3, capacidad del buffer) y un contador de mensajes disponibles (D = 0).',
            '¡Cuidado con el orden de los P()! Primero se verifica el recurso contador (P(E) en productores, P(D) en consumidor) y recién después se toma el mútex P(M). Si invertís el orden, puede haber deadlock.',
            'Al salir de producir(), cada productor libera el mútex con V(M) y avisa que hay un mensaje nuevo con V(D). Al salir de consumir(), C1 libera V(M) y suma un espacio libre con V(E).'
        ],
        modelSolution: {
            semaphores: [
                { name: 'M', label: 'Mútex acceso', initialValue: 1 },
                { name: 'E', label: 'Espacio libre', initialValue: 3 },
                { name: 'D', label: 'Msj disponibles', initialValue: 0 }
            ],
            primitives: [
                { process: 'P1', beforeRC: 'P(E)\nP(M)', afterRC: 'V(M)\nV(D)' },
                { process: 'P2', beforeRC: 'P(E)\nP(M)', afterRC: 'V(M)\nV(D)' },
                { process: 'C1', beforeRC: 'P(D)\nP(M)', afterRC: 'V(M)\nV(E)' }
            ]
        }
    }
];
