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

export type ExerciseKind = 'sequence' | 'producer-consumer' | 'pipeline';

export interface PipelineSlot {
    id: string;
    type: 'P' | 'V' | 'action';
    label?: string;
    placeholder?: string;
}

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
    /** Only for kind === 'pipeline' */
    pipelineConfig?: {
        slots: PipelineSlot[];
        /** Maps action slot IDs to zone IDs for the simulator */
        zoneCapacities: {
            patioEach: number;
            pasillo: number;
            patioPrincipalTotal: number;
            patioPrincipalPerPavilion: number;
            salaInmunizacion: number;
        };
    };
    /** Default initial semaphore template shown when user starts/clears */
    defaultSemaphores: SemaphoreInit[];
    hints: string[];
    modelSolution: {
        semaphores: SemaphoreInit[];
        primitives: ProcessPrimitives[];
        /** Only for kind === 'pipeline': process -> slotId -> primitive text */
        pipelinePrimitives?: Record<string, Record<string, string>>;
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
    },
    {
        id: 'penitenciaria-estatal',
        number: 5,
        kind: 'pipeline',
        title: 'La Penitenciaría Estatal (Multietapa)',
        difficulty: 'Avanzado',
        statement:
            'La penitenciaría estatal está formada por 3 pabellones en los cuales residen los internos. Cada pabellón está comunicado con un patio propio (máx. 3 internos simultáneamente). Los patios se comunican con un pasillo central (solo 1 interno por vez) que lleva al patio principal (hasta 5 internos en total, pero no más de 2 de cada pabellón). Desde el patio principal se llega a la enfermería (sin límite de capacidad) pasando por una sala de inmunización (solo 1 persona por vez). Sincronice mediante semáforos el traslado de un interno desde su pabellón hasta la enfermería.',
        processes: ['Interno P1', 'Interno P2', 'Interno P3'],
        pipelineConfig: {
            slots: [
                { id: 'p_patio', type: 'P', placeholder: 'P(...)' },
                { id: 'act_patio', type: 'action', label: 'salir al patio' },
                { id: 'p_pasillo', type: 'P', placeholder: 'P(...)' },
                { id: 'act_pasillo', type: 'action', label: 'entrar al pasillo' },
                { id: 'v_patio', type: 'V', placeholder: 'V(...)' },
                { id: 'p_ip', type: 'P', placeholder: 'P(...)' },
                { id: 'p_pp', type: 'P', placeholder: 'P(...)' },
                { id: 'act_pp', type: 'action', label: 'entrar patio princ' },
                { id: 'v_pasillo', type: 'V', placeholder: 'V(...)' },
                { id: 'p_si', type: 'P', placeholder: 'P(...)' },
                { id: 'act_si', type: 'action', label: 'entrar sala inmu' },
                { id: 'v_pp', type: 'V', placeholder: 'V(...)' },
                { id: 'v_ip', type: 'V', placeholder: 'V(...)' },
                { id: 'act_enf', type: 'action', label: 'entrar enfermería' },
                { id: 'v_si', type: 'V', placeholder: 'V(...)' }
            ],
            zoneCapacities: {
                patioEach: 3,
                pasillo: 1,
                patioPrincipalTotal: 5,
                patioPrincipalPerPavilion: 2,
                salaInmunizacion: 1
            }
        },
        defaultSemaphores: [
            { name: 'P1', label: 'Capacidad Patio 1', initialValue: 0 },
            { name: 'P2', label: 'Capacidad Patio 2', initialValue: 0 },
            { name: 'P3', label: 'Capacidad Patio 3', initialValue: 0 },
            { name: 'PC', label: 'Cap. pasillo central', initialValue: 0 },
            { name: 'PP', label: 'Cap. patio principal', initialValue: 0 },
            { name: 'SI', label: 'Cap. sala inmunización', initialValue: 0 },
            { name: 'IP1', label: 'Cant. internos pab. 1', initialValue: 0 },
            { name: 'IP2', label: 'Cant. internos pab. 2', initialValue: 0 },
            { name: 'IP3', label: 'Cant. internos pab. 3', initialValue: 0 }
        ],
        hints: [
            'Cada zona con límite necesita un semáforo contador inicializado en su capacidad máxima: P1=P2=P3=3, PC=1, PP=5, SI=1, e IP1=IP2=IP3=2 (tope de 2 por pabellón en el patio principal).',
            'Regla de oro en flujos por etapas: pedís el lugar de la zona SIGUIENTE con P() antes de entrar, y recién liberás la zona ANTERIOR con V() una vez que ya saliste de ella.',
            'Para entrar al patio principal necesitás dos P(): el cupo de tu pabellón (IPx) y el cupo total (PP). Al entrar a la sala de inmunización, liberás ambos con V(PP) y V(IPx). La enfermería no tiene límite, así que al entrar solo liberás V(SI).'
        ],
        modelSolution: {
            semaphores: [
                { name: 'P1', label: 'Capacidad Patio 1', initialValue: 3 },
                { name: 'P2', label: 'Capacidad Patio 2', initialValue: 3 },
                { name: 'P3', label: 'Capacidad Patio 3', initialValue: 3 },
                { name: 'PC', label: 'Cap. pasillo central', initialValue: 1 },
                { name: 'PP', label: 'Cap. patio principal', initialValue: 5 },
                { name: 'SI', label: 'Cap. sala inmunización', initialValue: 1 },
                { name: 'IP1', label: 'Cant. internos pab. 1', initialValue: 2 },
                { name: 'IP2', label: 'Cant. internos pab. 2', initialValue: 2 },
                { name: 'IP3', label: 'Cant. internos pab. 3', initialValue: 2 }
            ],
            primitives: [],
            pipelinePrimitives: {
                'Interno P1': {
                    p_patio: 'P(P1)',
                    p_pasillo: 'P(PC)',
                    v_patio: 'V(P1)',
                    p_ip: 'P(IP1)',
                    p_pp: 'P(PP)',
                    v_pasillo: 'V(PC)',
                    p_si: 'P(SI)',
                    v_pp: 'V(PP)',
                    v_ip: 'V(IP1)',
                    v_si: 'V(SI)'
                },
                'Interno P2': {
                    p_patio: 'P(P2)',
                    p_pasillo: 'P(PC)',
                    v_patio: 'V(P2)',
                    p_ip: 'P(IP2)',
                    p_pp: 'P(PP)',
                    v_pasillo: 'V(PC)',
                    p_si: 'P(SI)',
                    v_pp: 'V(PP)',
                    v_ip: 'V(IP2)',
                    v_si: 'V(SI)'
                },
                'Interno P3': {
                    p_patio: 'P(P3)',
                    p_pasillo: 'P(PC)',
                    v_patio: 'V(P3)',
                    p_ip: 'P(IP3)',
                    p_pp: 'P(PP)',
                    v_pasillo: 'V(PC)',
                    p_si: 'P(SI)',
                    v_pp: 'V(PP)',
                    v_ip: 'V(IP3)',
                    v_si: 'V(SI)'
                }
            }
        }
    },
    {
        id: 'tres-chefs-gourmet',
        number: 6,
        kind: 'sequence',
        title: 'Tres Chefs Gourmet (Parcial 2C 2025)',
        difficulty: 'Básico',
        statement:
            'Tres chefs trabajan en la preparación de platos gourmet en una única cocina equipada: Chef 1 lava y corta los ingredientes, Chef 2 realiza la cocción principal y Chef 3 se ocupa del emplatado y decoración final. Cada etapa debe chequearse antes de pasar a la siguiente, respetando estrictamente el orden cíclico Chef1 → Chef2 → Chef3. Defina los semáforos, sus valores iniciales y las primitivas P() y V().',
        targetSequence: ['Chef1', 'Chef2', 'Chef3'],
        processes: ['Chef1', 'Chef2', 'Chef3'],
        processActions: {
            Chef1: 'Lavar y cortar',
            Chef2: 'Cocción principal',
            Chef3: 'Emplatado final'
        },
        slotsBefore: 1,
        slotsAfter: 1,
        defaultSemaphores: [
            { name: 'LC', label: 'Habilitar Chef 1 (Lavar/Cortar)', initialValue: 0 },
            { name: 'CP', label: 'Habilitar Chef 2 (Cocción)', initialValue: 0 },
            { name: 'ED', label: 'Habilitar Chef 3 (Emplatado)', initialValue: 0 }
        ],
        hints: [
            'Es una sincronización de precedencia lineal/cíclica entre 3 procesos: solo el primer paso (Chef1) debe arrancar habilitado con su semáforo en 1.',
            'Como el flujo es estrictamente secuencial (Chef1 → Chef2 → Chef3 → Chef1), la exclusión mutua de la cocina queda garantizada automáticamente sin necesidad de un mutex extra.',
            'Chef1 hace P(LC) y al terminar V(CP); Chef2 hace P(CP) y al terminar V(ED); Chef3 hace P(ED) y al terminar V(LC).'
        ],
        modelSolution: {
            semaphores: [
                { name: 'LC', label: 'Habilitar Chef 1 (Lavar/Cortar)', initialValue: 1 },
                { name: 'CP', label: 'Habilitar Chef 2 (Cocción)', initialValue: 0 },
                { name: 'ED', label: 'Habilitar Chef 3 (Emplatado)', initialValue: 0 }
            ],
            primitives: [
                { process: 'Chef1', beforeRC: 'P(LC)', afterRC: 'V(CP)' },
                { process: 'Chef2', beforeRC: 'P(CP)', afterRC: 'V(ED)' },
                { process: 'Chef3', beforeRC: 'P(ED)', afterRC: 'V(LC)' }
            ]
        }
    }
];
