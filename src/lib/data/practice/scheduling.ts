export interface ProcessBurst {
    type: 'cpu' | 'io';
    duration: number;
    channel?: 'A' | 'B';
}

export interface SchedulingProcessSpec {
    id: 'A' | 'B' | 'C';
    arrival: number;
    initialPriority: number;
    bursts: ProcessBurst[];
}

export interface StudentMistakeItem {
    id: string;
    timeLabel: string;
    title: string;
    explanation: string;
    isRealError: boolean;
}

export interface SchedulingExercise {
    id: string;
    number: number;
    mode: 'build-gantt' | 'find-errors';
    title: string;
    difficulty: 'Intermedio' | 'Avanzado';
    statement: string;
    quantum: number;
    channels: Array<'A' | 'B'>;
    priorityFormulaLabel: string;
    priorityFormulaKey: 'ej1' | 'ej2' | 'catalano-1c2025' | 'villamayor-1c2025' | 'rivalta-1c2025';
    /** Whether higher-priority Ready processes can preempt a Running process */
    preemptive?: boolean;
    routineDurations: {
        1: number; // New -> Ready
        2: number; // Ready -> Running
        3: number; // Running -> Ready (quantum)
        4: number; // Running -> Blocked (I/O req)
        5: number; // Blocked -> Ready (I/O done)
        6: number; // Running -> Terminated
    };
    processes: SchedulingProcessSpec[];
    hints: string[];
    /** Only for mode === 'find-errors': selectable statements (mix of real errors and distractors) */
    studentMistakes?: StudentMistakeItem[];
    /** Summary of the student's submitted Gantt for Exercise 2 */
    studentSubmissionSummary?: Array<{
        range: string;
        activity: string;
        hasError?: boolean;
        note?: string;
    }>;
}

export const schedulingExercises: SchedulingExercise[] = [
    {
        id: 'rr-prioridades-ej1',
        number: 1,
        mode: 'build-gantt',
        title: 'Gantt: RR con Prioridades Variables y 2 Canales E/S',
        difficulty: 'Intermedio',
        statement:
            'Se tiene un sistema operativo que utiliza Round Robin con prioridades variables sin desalojo del procesador, con dos canales de E/S (A y B), siendo el canal A el de mayor prioridad al atender interrupciones. Quantum = 15u. La prioridad (menor número = mayor prioridad) se recalcula al actualizar la cola de listos como: Nueva prioridad = Prioridad inicial + tiempo total bloqueado × 2. Rutinas atómicas: 1 y 6 = 10u; 2, 3, 4 y 5 = 5u.',
        quantum: 15,
        channels: ['A', 'B'],
        priorityFormulaLabel: 'P = P_inicial + T_bloqueado × 2',
        priorityFormulaKey: 'ej1',
        routineDurations: { 1: 10, 2: 5, 3: 5, 4: 5, 5: 5, 6: 10 },
        processes: [
            {
                id: 'A',
                arrival: 0,
                initialPriority: 30,
                bursts: [
                    { type: 'cpu', duration: 5 },
                    { type: 'io', duration: 20, channel: 'A' },
                    { type: 'cpu', duration: 5 }
                ]
            },
            {
                id: 'B',
                arrival: 10,
                initialPriority: 20,
                bursts: [
                    { type: 'cpu', duration: 15 },
                    { type: 'io', duration: 10, channel: 'B' },
                    { type: 'cpu', duration: 5 }
                ]
            },
            {
                id: 'C',
                arrival: 30,
                initialPriority: 10,
                bursts: [
                    { type: 'cpu', duration: 10 },
                    { type: 'io', duration: 10, channel: 'A' },
                    { type: 'cpu', duration: 20 },
                    { type: 'io', duration: 15, channel: 'A' },
                    { type: 'cpu', duration: 5 },
                    { type: 'io', duration: 30, channel: 'A' },
                    { type: 'cpu', duration: 5 }
                ]
            }
        ],
        hints: [
            'En t=0 llega A → corre Rutina 1 (10u: t=0..10). Justo en t=10 llega B, así que antes de despachar a A se atiende Rutina 1 de B (t=10..20).',
            'En t=20 ambos están en Listos: A (Prio 30) y B (Prio 20). Como menor número = mayor prioridad, se despacha B (Rutina 2: t=20..25) y ejecuta su ráfaga completa de 15u (t=25..40) sin ser desalojado cuando llega C en t=30.',
            'Recordá que las rutinas del SO son atómicas y que el canal A y el canal B pueden trabajar en paralelo, pero si dos interrupciones coinciden en el mismo instante, se atiende primero la del canal A.'
        ]
    },
    {
        id: 'rr-prioridades-correccion-ej2',
        number: 2,
        mode: 'find-errors',
        title: 'Corrección de Examen: Detectá los Errores del Alumno',
        difficulty: 'Avanzado',
        statement:
            'En un examen de Sistemas Operativos (RR con prioridades variables sin desalojo, Q = 10u, P = P_inicial + T_ejecución + ⌊T_bloqueado / 2⌋, mismas rutinas atómicas 1,6=10u y 2,3,4,5=5u) un alumno entregó el diagrama de Gantt resumido abajo. Identificá cuáles de las observaciones corresponden a errores reales de su entrega y luego revisá la animación paso a paso del Gantt correcto.',
        quantum: 10,
        channels: ['A'],
        priorityFormulaLabel: 'P = P_inicial + T_ejec + ⌊T_bloq / 2⌋',
        priorityFormulaKey: 'ej2',
        routineDurations: { 1: 10, 2: 5, 3: 5, 4: 5, 5: 5, 6: 10 },
        processes: [
            {
                id: 'A',
                arrival: 0,
                initialPriority: 30,
                bursts: [
                    { type: 'cpu', duration: 5 },
                    { type: 'io', duration: 30, channel: 'A' },
                    { type: 'cpu', duration: 15 }
                ]
            },
            {
                id: 'B',
                arrival: 5,
                initialPriority: 20,
                bursts: [
                    { type: 'cpu', duration: 15 },
                    { type: 'io', duration: 5, channel: 'A' },
                    { type: 'cpu', duration: 10 },
                    { type: 'io', duration: 5, channel: 'A' },
                    { type: 'cpu', duration: 5 }
                ]
            },
            {
                id: 'C',
                arrival: 30,
                initialPriority: 10,
                bursts: [
                    { type: 'cpu', duration: 10 },
                    { type: 'io', duration: 15, channel: 'A' },
                    { type: 'cpu', duration: 15 }
                ]
            }
        ],
        studentSubmissionSummary: [
            { range: '0 – 10', activity: 'SO A: Rutina 1 (10u) → A pasa a Listos (Prio 30)' },
            { range: '10 – 20', activity: 'SO B: Rutina 1 (10u) → B pasa a Listos (Prio 20)' },
            { range: '20 – 25', activity: 'SO B: Rutina 2 (5u) → B entra a Ejecución' },
            {
                range: '25 – 30',
                activity: 'B ejecuta solo 5u y se corta en t=30 cuando llega C',
                hasError: true,
                note: 'Desalojo indebido antes de cumplir Q=10u y sin Rutina 3'
            },
            {
                range: '30 – 45',
                activity: 'SO C: Rutina 1 (10u) + Rutina 2 (5u) → C pasa directo a CPU',
                hasError: true,
                note: 'B fue sacado sin Rutina 3 y sin completar su quantum'
            },
            {
                range: '45 – 60',
                activity: 'C ejecuta 10u (45..55) + SO C Rutina 4 (55..60)',
                note: 'Consecuencia desplazada del error anterior'
            },
            {
                range: '60 – 80',
                activity: 'SO B Rutina 2 (60..65), B ejecuta 10u (65..75), SO B Rutina 4 (75..80); E/S C en 60..75',
                hasError: true,
                note: 'B ejecutó 5u + 10u = 15u y luego C terminó E/S en t=75, pero SO C Rutina 5 se hizo recién en t=80..85'
            },
            {
                range: '95 – 120',
                activity: 'C ejecuta 15u seguidas (95..110) sin respetar Q=10u + Rutina 6 (110..120)',
                hasError: true,
                note: 'Violación del quantum: C ejecutó 15u continuas cuando Q=10u (debía cortar a las 10u con Rutina 3)'
            },
            {
                range: '120 – 170',
                activity: 'A ejecuta 5u (125..130), E/S A 30u (135..165), B ejecuta 10u (140..150) y E/S B 5u (165..170)'
            },
            {
                range: '200 – 215',
                activity: 'A ejecuta solo 5u (200..205) y luego SO A Rutina 6 (205..215)',
                hasError: true,
                note: 'Al proceso A le faltaron 10u de su última ráfaga (debía ejecutar 15u, no 5u)'
            }
        ],
        studentMistakes: [
            {
                id: 'err-preempt-b',
                timeLabel: 't = 30',
                title: 'Desalojó a B a mitad de su quantum (5u de 10u) y sin ejecutar Rutina 3',
                explanation:
                    'El algoritmo es sin desalojo y Q = 10u. Cuando llega C en t = 30, B llevaba solo 5u ejecutadas: debía completar sus 10u (hasta t = 35) y recién ahí pasar a Listos mediante Rutina 3 (5u).',
                isRealError: true
            },
            {
                id: 'err-c-quantum',
                timeLabel: 't = 95..110',
                title: 'C ejecutó 15u seguidas violando el quantum de 10u',
                explanation:
                    'La última ráfaga de C es de 15u, pero el quantum es 10u. Al llegar a 10u debe ejecutarse Rutina 3 (Ejecución → Listos), recalcular prioridades y volver a despachar antes de correr las 5u restantes.',
                isRealError: true
            },
            {
                id: 'err-a-missing-cpu',
                timeLabel: 't = 200..205',
                title: 'El proceso A solo ejecutó 5u en su última ráfaga en lugar de 15u',
                explanation:
                    'Según el enunciado, A tiene: ejecuta 5u; E/S 30u; ejecuta 15u. En el diagrama del alumno A solo corre 5u al final (200..205) y pasa directo a Rutina 6 (Finalizado), omitiendo 10u de CPU.',
                isRealError: true
            },
            {
                id: 'dist-a-arrival',
                timeLabel: 't = 10..20',
                title: 'Error en t = 10: debía despachar a A antes de admitir a B con Rutina 1',
                explanation:
                    'Esto NO es un error del alumno: B llegó en t = 5 mientras el SO ejecutaba Rutina 1 de A (0..10). Al liberarse el SO en t = 10, corresponde admitir a B (Rutina 1) y luego elegir al de mayor prioridad entre los listos (B con 20 le gana a A con 30).',
                isRealError: false
            },
            {
                id: 'dist-rutina-6',
                timeLabel: 't = 110..120',
                title: 'La Rutina 6 de finalización debía durar 5u en lugar de 10u',
                explanation:
                    'Esto NO es un error: el enunciado especifica explícitamente que las rutinas 1 y 6 duran 10u, mientras que 2, 3, 4 y 5 duran 5u.',
                isRealError: false
            }
        ],
        hints: [
            'Chequeá el quantum (10u) en cada ráfaga larga: ¿hay algún proceso que se cortó ANTES de los 10u o que corrió MÁS de 10u seguidas?',
            'Sumá el tiempo total de CPU que ejecutó cada proceso en el diagrama del alumno y comparalo con el enunciado: A debe sumar 5+15=20u, B 15+10+5=30u y C 10+15=25u.',
            'Recordá que Rutina 1 y 6 duran 10u, y que en t=10 ya había llegado B (en t=5), así que admitirlo antes de despachar es válido.'
        ]
    },
    {
        id: 'rr-catalano-1c2025',
        number: 3,
        mode: 'build-gantt',
        title: 'Gantt: RR con Desalojo y 2 Canales (Parcial 1C 2025 – Catalano)',
        difficulty: 'Avanzado',
        statement:
            'Se tiene un sistema operativo que utiliza Round Robin con prioridades variables y desalojo del procesador, con dos canales de E/S (A y B), siendo A el de mayor prioridad. Quantum = 10u. Nueva prioridad = Prioridad inicial + tiempo total suspendido / 2 (menor valor = mayor prioridad; admite decimales y se recalcula al actualizar la cola de listos). Rutinas: 1 y 6 = 10u (atómicas); 2, 3, 4 y 5 = 5u.',
        quantum: 10,
        channels: ['A', 'B'],
        priorityFormulaLabel: 'P = P_inicial + T_suspendido / 2',
        priorityFormulaKey: 'catalano-1c2025',
        preemptive: true,
        routineDurations: { 1: 10, 2: 5, 3: 5, 4: 5, 5: 5, 6: 10 },
        processes: [
            {
                id: 'A',
                arrival: 0,
                initialPriority: 30,
                bursts: [
                    { type: 'cpu', duration: 10 },
                    { type: 'io', duration: 10, channel: 'A' },
                    { type: 'cpu', duration: 5 }
                ]
            },
            {
                id: 'B',
                arrival: 5,
                initialPriority: 20,
                bursts: [
                    { type: 'cpu', duration: 15 },
                    { type: 'io', duration: 15, channel: 'B' },
                    { type: 'cpu', duration: 5 }
                ]
            },
            {
                id: 'C',
                arrival: 30,
                initialPriority: 10,
                bursts: [
                    { type: 'cpu', duration: 10 },
                    { type: 'io', duration: 35, channel: 'A' },
                    { type: 'cpu', duration: 10 },
                    { type: 'io', duration: 25, channel: 'A' },
                    { type: 'cpu', duration: 5 }
                ]
            }
        ],
        hints: [
            'Atención: la fórmula suma el tiempo TOTAL suspendido (bloqueado + espera de interrupción) dividido 2, no solo la duración nominal de la E/S.',
            'Como hay desalojo, cuando C llega en t=30 (P=10, mayor prioridad que B con P=20 y A con P=30), al admitirlo se desaloja al proceso en ejecución mediante Rutina 3.',
            'Si coinciden interrupciones de Canal A y Canal B en el mismo instante, se atiende primero Canal A.'
        ]
    },
    {
        id: 'rr-villamayor-1c2025',
        number: 4,
        mode: 'build-gantt',
        title: 'Gantt: RR + Canal Multiplexor e IRQs (Parcial 1C 2025 – Villamayor)',
        difficulty: 'Intermedio',
        statement:
            'Planificación de corto plazo Round Robin (quantum = 15u) con reevaluación dinámica de prioridades P = P_inicial + T_ejecución (menor valor = mayor prioridad). Cuenta con 2 dispositivos en canal multiplexor (pueden operar en paralelo): Disco (IRQ 5 → Canal A, mayor prioridad) y Monitor (IRQ 10 → Canal B). Rutinas: 1 = 10u, 2 = 10u, 3 = 5u, 4 = 5u, 5 = 5u, 6 = 15u (2 a 5 atómicas).',
        quantum: 15,
        channels: ['A', 'B'],
        priorityFormulaLabel: 'P = P_inicial + T_ejecución',
        priorityFormulaKey: 'villamayor-1c2025',
        preemptive: false,
        routineDurations: { 1: 10, 2: 10, 3: 5, 4: 5, 5: 5, 6: 15 },
        processes: [
            {
                id: 'A',
                arrival: 0,
                initialPriority: 6,
                bursts: [
                    { type: 'cpu', duration: 5 },
                    { type: 'io', duration: 15, channel: 'A' },
                    { type: 'cpu', duration: 10 },
                    { type: 'io', duration: 10, channel: 'B' },
                    { type: 'cpu', duration: 5 }
                ]
            },
            {
                id: 'B',
                arrival: 40,
                initialPriority: 10,
                bursts: [
                    { type: 'cpu', duration: 15 },
                    { type: 'io', duration: 25, channel: 'A' },
                    { type: 'cpu', duration: 25 }
                ]
            }
        ],
        hints: [
            'En un canal multiplexor el Disco (IRQ 5) y el Monitor (IRQ 10) pueden trabajar en paralelo. Si ambos interrumpen a la vez, gana la IRQ de menor número (Disco, IRQ 5).',
            'Ojo con las duraciones de rutinas de este parcial: Rutina 2 (despacho) dura 10u y Rutina 6 (finalización) dura 15u.',
            'Como la prioridad empeora a medida que el proceso consume CPU (P0 + Te), el proceso que menos ejecutó tiende a tener prioridad más alta.'
        ]
    },
    {
        id: 'rr-rivalta-1c2025',
        number: 5,
        mode: 'build-gantt',
        title: 'Gantt: RR con Desalojo y Última Ráfaga (Parcial 1C 2025 – Rivalta)',
        difficulty: 'Avanzado',
        statement:
            'Sistema con un único canal de E/S (Canal A), planificación Round Robin (quantum = 15u) y prioridades variables con desalojo. La prioridad se calcula como P = P_inicial + T_última_ráfaga / 2 (menor valor = mayor prioridad). Rutinas: 1 = 10u, 2 = 10u, 3 = 5u, 4 = 5u, 5 = 5u, 6 = 15u (2 a 5 atómicas).',
        quantum: 15,
        channels: ['A'],
        priorityFormulaLabel: 'P = P_inicial + T_última_ráfaga / 2',
        priorityFormulaKey: 'rivalta-1c2025',
        preemptive: true,
        routineDurations: { 1: 10, 2: 10, 3: 5, 4: 5, 5: 5, 6: 15 },
        processes: [
            {
                id: 'A',
                arrival: 0,
                initialPriority: 10,
                bursts: [
                    { type: 'cpu', duration: 10 },
                    { type: 'io', duration: 5, channel: 'A' },
                    { type: 'cpu', duration: 10 },
                    { type: 'io', duration: 10, channel: 'A' },
                    { type: 'cpu', duration: 20 }
                ]
            },
            {
                id: 'B',
                arrival: 35,
                initialPriority: 10,
                bursts: [
                    { type: 'cpu', duration: 15 },
                    { type: 'io', duration: 20, channel: 'A' },
                    { type: 'cpu', duration: 20 }
                ]
            }
        ],
        hints: [
            'Tanto A como B arrancan con P_inicial = 10, pero al terminar su primera ráfaga de 10u, la prioridad de A sube numéricamente a 10 + 10/2 = 15 (menor prioridad que B recién llegado con 10).',
            'Al haber un único canal de E/S, si un proceso pide E/S mientras el canal está ocupado, espera en cola hasta que el canal se libere.',
            'Recordá que Rutina 2 dura 10u y Rutina 6 dura 15u.'
        ]
    }
];
