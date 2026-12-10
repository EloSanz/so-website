export interface SyncCaseStudy {
    id: string;
    title: string;
    source: string;
    difficulty: 'Intermedio' | 'Avanzado';
    tools: string[];
    statement: string;
    resources: string[];
    hints: string[];
    semaphores: Array<{ name: string; initialValue: string; purpose: string }>;
    messages?: Array<{ from: string; to: string; content: string; mode: string }>;
    pseudocode: string;
    deadlockAnalysis: string;
}

export interface LinuxCommandItem {
    command: string;
    category: 'IPC y Memoria Compartida' | 'Procesos e Hilos' | 'Sockets y Red';
    description: string;
}

export interface ForkTreeExercise {
    id: string;
    title: string;
    source: string;
    code: string;
    question: string;
    totalProcesses: number;
    stepByStep: string[];
}

export interface ColoquioQA {
    id: string;
    topic: string;
    question: string;
    answer: string;
}

export const syncCaseStudies: SyncCaseStudy[] = [
    {
        id: 'peluqueria-sixto',
        title: 'La Peluquería de Sixto',
        source: 'Parcial 1C 2025 · Catalano',
        difficulty: 'Intermedio',
        tools: ['Semáforos P()/V()', 'Mensajes send()/recv()'],
        statement:
            'En la peluquería de Sixto se atienden clientes regulares (sala de espera de 3 asientos) y eventuales (sala de espera de 5 asientos). Al llegar anuncian su llegada en un único tótem. Luego pasan a la única silla de corte. Al terminar, los eventuales se retiran y los regulares vuelven al tótem para reservar su próximo turno. Cada 2 cortes, Sixto le avisa mediante mensajes a una aspiradora robot para que limpie el piso.',
        resources: [
            'Tótem de recepción: 1',
            'Sala de espera regulares: 3 asientos',
            'Sala de espera eventuales: 5 asientos',
            'Silla de corte: 1',
            'Aspiradora robot: se activa cada 2 cortes vía mensajes'
        ],
        hints: [
            'Alcanza con solo 4 semáforos y 3 procesos (Clientes Regulares, Clientes Eventuales y Aspiradora): T = 1 (Tótem), SCR = 3 (Sala Regulares), SCE = 5 (Sala Eventuales) y SP = 1 (Silla Peluquero).',
            'Reservá primero el asiento de sala (P(SCR) o P(SCE)), luego usá el tótem (P(T) / V(T)), y recién al conseguir la silla (P(SP)) liberá el asiento de espera (V(SCR) o V(SCE)).',
            'Los clientes regulares vuelven a pedir P(T) / V(T) para reservar su próximo turno después de liberar la silla con V(SP).',
            'Truco limpio para la aspiradora sin contador ni proceso Peluquero extra: cada cliente envía send(aspiradora) (no bloqueante) al terminar cortar_pelo(), y el proceso Aspiradora ejecuta recv() x2 (bloqueante) antes de limpiar_pelo().'
        ],
        semaphores: [
            { name: 'T', initialValue: '1', purpose: 'Exclusión mutua en el tótem de recepción y reserva de turnos' },
            { name: 'SCR', initialValue: '3', purpose: 'Asientos libres en sala de clientes regulares' },
            { name: 'SCE', initialValue: '5', purpose: 'Asientos libres en sala de clientes eventuales' },
            { name: 'SP', initialValue: '1', purpose: 'Exclusión mutua en la silla del peluquero' }
        ],
        messages: [
            {
                from: 'Cliente Regular / Eventual (al terminar corte)',
                to: 'Aspiradora',
                content: 'send(aspiradora)',
                mode: 'send() NO bloqueante → recv() x2 BLOQUEANTE en la aspiradora'
            }
        ],
        pseudocode: `Proceso ClientesRegulares:
  P(SCR)               // Reserva asiento en sala regulares
  P(T)
    entrada_peluqueria()
  V(T)
  P(SP)                // Espera silla del peluquero libre
  V(SCR)               // Libera asiento de espera al pasar a la silla
    cortar_pelo()
    send(aspiradora)   // NO bloqueante: avisa fin de corte
  V(SP)
  P(T)
    reservar_turno()
  V(T)
  salir_peluqueria()

Proceso ClientesEventuales:
  P(SCE)               // Reserva asiento en sala eventuales
  P(T)
    entrada_peluqueria()
  V(T)
  P(SP)
  V(SCE)
    cortar_pelo()
    send(aspiradora)   // NO bloqueante
  V(SP)
  salir_peluqueria()

Proceso Aspiradora:
  loop:
    recv()             // BLOQUEANTE (1er corte)
    recv()             // BLOQUEANTE (2do corte)
    limpiar_pelo()     // Opcional: rodear con P(SP)/V(SP) si no se permite cortar mientras limpia`,
        deadlockAnalysis:
            'No hay deadlock porque el orden de adquisición es acíclico: sala → tótem (se libera de inmediato) → silla → (regulares vuelven a pedir tótem tras liberar SP). Además, send() no bloqueante + recv() x2 evita un proceso Peluquero extra y simplifica la sincronización. Nota: si el enunciado exigiera que nadie se corte el pelo mientras la aspiradora limpia, basta con envolver limpiar_pelo() entre P(SP) y V(SP).'
    },
    {
        id: 'fablab-3d',
        title: 'Taller de Impresión 3D "FabLab"',
        source: 'Parcial 1C 2025 · Rivalta',
        difficulty: 'Avanzado',
        tools: ['Semáforos P()/V()', 'Mensajes entre hosts'],
        statement:
            'Un estudiante envía un archivo 3D desde su app móvil/web al servidor. El servidor encola hasta 10 trabajos. Un proceso de impresión toma cada trabajo y: (1) analiza material (2 puestos), (2) imprime (5 impresoras), (3) embala (3 puestos), (4) deposita en un locker (5 lockers) y notifica al estudiante. El estudiante retira el pedido del locker. Cada 15 trabajos impresos corre un mantenimiento general que bloquea las 5 impresoras durante 30s simulados.',
        resources: [
            'Cola del servidor: 10 trabajos',
            'Puestos de análisis de material: 2',
            'Impresoras 3D: 5',
            'Mesa de embalaje: 3 puestos',
            'Lockers de retiro: 5',
            'Mantenimiento: cada 15 impresiones bloquea todas las impresoras'
        ],
        hints: [
            'Estudiante y Servidor corren en hosts distintos: no pueden compartir semáforos directamente. El estudiante NO puede hacer V(L); debe enviar send(retirado, Servidor) para que el servidor libere el locker.',
            'Truco elegante para el mantenimiento cada 15 impresiones sin contador ni mutex: usá un semáforo LC = 15 (Limpieza Capacidad). Cada trabajo hace P(LC) antes de P(IM) y envía send(mant, Mantenimiento) tras V(IM). Cuando se completan 15 impresiones, LC llega a 0 (frenando el trabajo #16) y Mantenimiento hace recv(mant) x15 → wait(30) → V(LC) x15.',
            'Cuidado con un error común: NO uses un mutex binario alrededor de imprimir_trabajo() porque anularía el paralelismo de las 5 impresoras (solo imprimiría 1 a la vez).'
        ],
        semaphores: [
            { name: 'C', initialValue: '10', purpose: 'Capacidad de la cola de trabajos en el servidor' },
            { name: 'MA', initialValue: '2', purpose: 'Puestos de análisis de material' },
            { name: 'IM', initialValue: '5', purpose: 'Impresoras 3D disponibles en paralelo' },
            { name: 'ME', initialValue: '3', purpose: 'Puestos en la mesa de embalaje' },
            { name: 'L', initialValue: '5', purpose: 'Lockers libres para retiro' },
            { name: 'LC', initialValue: '15', purpose: 'Cupo de impresiones antes del mantenimiento (Limpieza Capacidad)' }
        ],
        messages: [
            { from: 'Estudiante', to: 'Servidor', content: 'send(archivo, Servidor)', mode: 'send() NO bloqueante → recv() BLOQUEANTE' },
            { from: 'Servidor', to: 'Mantenimiento', content: 'send(mant, Mantenimiento)', mode: 'send() NO bloqueante → recv() x15 BLOQUEANTE' },
            { from: 'Servidor', to: 'Estudiante', content: 'send(retirar, Estudiante)', mode: 'Notifica que el pedido está en el locker' },
            { from: 'Estudiante', to: 'Servidor', content: 'send(retirado, Servidor)', mode: 'Necesario porque están en hosts distintos: habilita V(L)' }
        ],
        pseudocode: `Proceso Estudiante (Host Cliente):
  realizar_modelo()
  send(archivo, Servidor)       // NO bloqueante
  recv(retirar, Servidor)       // BLOQUEANTE: espera aviso de locker
  retirar_modelo()
  send(retirado, Servidor)      // Avisa al servidor para que haga V(L)

Proceso Servidor (Host Servidor — 1 instancia por trabajo):
  recv(archivo, Estudiante)     // BLOQUEANTE
  P(C)                          // Reserva lugar en cola (10)
    obtener_modelo()
  P(MA)                         // Pide puesto de análisis (2)
  V(C)                          // Libera lugar en cola
    analizar_material()
  P(LC)                         // Consume 1 de los 15 cupos pre-mantenimiento
  P(IM)                         // Pide una de las 5 impresoras
  V(MA)                         // Libera análisis de material
    imprime_modelo()
  V(IM)                         // Libera impresora
  send(mant, Mantenimiento)     // NO bloqueante: avisa 1 impresión terminada
  P(ME)                         // Pide puesto de embalaje (3)
    embalar_modelo()
  P(L)                          // Pide locker libre (5)
  V(ME)                         // Libera mesa de embalaje
    depositar_en_locker()
  send(retirar, Estudiante)     // Avisa al estudiante
  recv(retirado, Estudiante)    // Espera confirmación de retiro
  V(L)                          // Libera locker en el host servidor

Proceso Mantenimiento (Host Servidor):
  loop:
    recv(mant, Servidor) x15    // BLOQUEANTE: espera 15 impresiones finalizadas
    wait(30)                    // 30s simulados con LC=0 (ningún trabajo #16+ entra a IM)
    V(LC) x15                   // Rehabilita 15 nuevos cupos de impresión`,
        deadlockAnalysis:
            'No hay deadlock porque la cadena de recursos es estrictamente acíclica (C → MA → LC → IM → ME → L) y cada etapa libera el recurso anterior. El semáforo LC = 15 evita condiciones de carrera en mantenimiento: al llegar el 15° mensaje a Mantenimiento, los 15 trabajos que tomaron LC ya ejecutaron V(IM), y cualquier trabajo #16 queda bloqueado en P(LC) hasta que terminen los 30s y se ejecute V(LC) x15. Nota clave: si el Estudiante intentara hacer V(L) localmente o nunca enviara "retirado", los lockers quedarían bloqueados indefinidamente.'
    },
    {
        id: 'vet-pet',
        title: 'Clínica Veterinaria "Vet Pet"',
        source: 'Final 2C 2022 · Llamado B',
        difficulty: 'Avanzado',
        tools: ['Semáforos P()/V()'],
        statement:
            'Una clínica veterinaria tiene una puerta única (capacidad 1 para entrar o salir), 1 veterinario (control para todas las mascotas) y 1 ayudante (vacunas solo para perros grandes). Por convivencia, dentro de la clínica pueden permanecer simultáneamente como máximo: 3 gatos, O 1 gato + 1 perro chico, O 1 solo perro grande.',
        resources: [
            'Puerta de ingreso/egreso: capacidad 1',
            'Veterinario (controles): 1',
            'Ayudante (vacunas perros grandes): 1',
            'Regla de convivencia: 3 gatos | 1 gato + 1 perro chico | 1 perro grande'
        ],
        hints: [
            'Modelá la capacidad de la clínica con un "peso" en cupos sobre un semáforo sala = 3: cada gato ocupa 1 cupo, cada perro chico ocupa 2 cupos (así 1 perro chico + 1 gato = 3, pero 2 perros chicos = 4 no entran), y cada perro grande ocupa 3 cupos (entra solo)!',
            'Cuidado: si un perro grande hace P(sala) tres veces seguidas sin un mutex de ingreso (o sin proteger la toma atómica), puede quedarse con 2 cupos mientras un gato toma 1 y generar deadlock.',
            'Usá un semáforo puerta = 1 (o mutexIngreso = 1) que serialice la adquisición de cupos de sala al entrar, asegurando que nadie quede a medio camino.'
        ],
        semaphores: [
            { name: 'puerta', initialValue: '1', purpose: 'Exclusión mutua en la puerta (ingreso y egreso)' },
            { name: 'mutexEntrada', initialValue: '1', purpose: 'Evita deadlock al pedir múltiples cupos de sala' },
            { name: 'sala', initialValue: '3', purpose: 'Cupos de convivencia (Gato=1, PerroChico=2, PerroGrande=3)' },
            { name: 'vet', initialValue: '1', purpose: 'Exclusión mutua con el veterinario' },
            { name: 'ayudante', initialValue: '1', purpose: 'Exclusión mutua con el ayudante (vacunas)' }
        ],
        pseudocode: `Proceso Gato:
  P(mutexEntrada)
    P(sala)                 // 1 cupo
  V(mutexEntrada)
  P(puerta)
    ingresar()
  V(puerta)

  P(vet)
    control_veterinario()
  V(vet)

  pagar()
  P(puerta)
    salir()
  V(puerta)
  V(sala)                   // Libera 1 cupo

Proceso PerroChico:
  P(mutexEntrada)
    P(sala); P(sala)        // 2 cupos (permite 1 gato, impide otro perro)
  V(mutexEntrada)
  P(puerta)
    ingresar()
  V(puerta)

  P(vet)
    control_veterinario()
  V(vet)

  pagar()
  P(puerta)
    salir()
  V(puerta)
  V(sala); V(sala)          // Libera 2 cupos

Proceso PerroGrande:
  P(mutexEntrada)
    P(sala); P(sala); P(sala)  // 3 cupos (exclusivo)
  V(mutexEntrada)
  P(puerta)
    ingresar()
  V(puerta)

  P(vet)
    control_veterinario()
  V(vet)
  P(ayudante)
    aplicar_vacuna()
  V(ayudante)

  pagar()
  P(puerta)
    salir()
  V(puerta)
  V(sala); V(sala); V(sala) // Libera 3 cupos`,
        deadlockAnalysis:
            'El truco clave del peso (Gato=1, PerroChico=2, PerroGrande=3 sobre sala=3) satisface exactamente las 3 combinaciones válidas (1+1+1=3, 2+1=3, 3=3) e impide 2 perros chicos (2+2=4). El semáforo mutexEntrada es indispensable: sin él, dos perros grandes podrían tomar 2 y 1 cupos respectivamente y entrar en deadlock esperando el resto.'
    },
    {
        id: 'lab-biotecnologico',
        title: 'Laboratorio Biotecnológico Estéril',
        source: 'Final 1C 2025 · Llamado B',
        difficulty: 'Avanzado',
        tools: ['Semáforos P()/V()', 'Mensajes send()/recv()'],
        statement:
            'Un técnico pasa su tarjeta en la terminal externa (envía mensaje al sistema de ingreso). Debe atravesar un túnel (capacidad 2), luego una sala de esterilización (capacidad 1) y finalmente ocupa una de las 3 estaciones de trabajo del laboratorio. Al terminar, pasa su tarjeta para salir, libera su estación y atraviesa el mismo túnel (capacidad 2) hacia afuera. Cada 8 ingresos, se esteriliza el túnel bloqueándolo por completo durante 1 minuto.',
        resources: [
            'Túnel compartido (ingreso y salida): capacidad 2',
            'Sala de esterilización: capacidad 1',
            'Estaciones de trabajo en laboratorio: 3',
            'Esterilización del túnel: cada 8 ingresos bloquea el túnel completo'
        ],
        hints: [
            'Antes de dejar entrar un técnico al túnel de ingreso, reservá primero una estación libre (P(estaciones)) o asegurate de que el túnel no pueda llenarse con gente esperando estación mientras alguien adentro necesita el túnel para salir (¡clásico deadlock de puente/túnel!).',
            'Reservar P(estaciones) antes de P(tunel) evita que el laboratorio lleno + túnel lleno se bloqueen mutuamente.',
            'Para la esterilización cada 8 ingresos, el proceso LimpiezaTunel toma los 2 cupos del túnel (2×P(tunel)) para garantizar que quede completamente vacío.'
        ],
        semaphores: [
            { name: 'estaciones', initialValue: '3', purpose: 'Estaciones libres en el laboratorio (pre-reserva anti-deadlock)' },
            { name: 'tunel', initialValue: '2', purpose: 'Capacidad máxima del túnel compartido' },
            { name: 'salaEsteril', initialValue: '1', purpose: 'Capacidad de la sala de esterilización' },
            { name: 'mutexIng', initialValue: '1', purpose: 'Protege el contador de ingresos (hasta 8)' },
            { name: 'habEsterilTunel', initialValue: '0', purpose: 'Activa limpieza del túnel cada 8 ingresos' }
        ],
        messages: [
            { from: 'Terminal Externa', to: 'Sistema Ingreso', content: '"SOLICITAR_INGRESO"', mode: 'send() → recv()' },
            { from: 'Terminal Interna', to: 'Sistema Salida', content: '"SOLICITAR_SALIDA"', mode: 'send() → recv()' }
        ],
        pseudocode: `Proceso TecnicoIngreso:
  recv(TerminalExterna, "SOLICITAR_INGRESO")
  P(estaciones)        // Pre-reserva estación para evitar deadlock en el túnel
  P(tunel)
    atravesar_tunel_entrada()
  P(salaEsteril)
  V(tunel)             // Libera túnel apenas pasa a sala estéril
    esterilizarse()
  V(salaEsteril)

  P(mutexIng)
    ingresos = ingresos + 1
    if (ingresos == 8):
      ingresos = 0
      V(habEsterilTunel)
  V(mutexIng)

  trabajar_en_estacion()

Proceso TecnicoSalida:
  recv(TerminalInterna, "SOLICITAR_SALIDA")
  P(tunel)
    atravesar_tunel_salida()
  V(tunel)
  V(estaciones)        // Libera la estación al salir

Proceso EsterilizacionTunel:
  loop:
    P(habEsterilTunel)
    P(tunel); P(tunel) // Bloquea ambos cupos del túnel
    esterilizar_tunel_1min()
    V(tunel); V(tunel)`,
        deadlockAnalysis:
            'Si un técnico ingresara al túnel SIN haber reservado P(estaciones) primero, podrían existir 3 técnicos adentro + 1 en salaEsteril + 2 en el túnel esperando entrar, mientras los 3 de adentro necesitan el túnel para salir → deadlock clásico. Al pedir P(estaciones) antes de P(tunel), siempre hay lugar para que los que entran avancen y quienes salen puedan usar el túnel.'
    }
];

export const linuxCommands: LinuxCommandItem[] = [
    {
        command: 'ipcs',
        category: 'IPC y Memoria Compartida',
        description: 'Muestra todos los recursos IPC de System V activos (memoria compartida, semáforos y colas de mensajes).'
    },
    {
        command: 'ipcs -s -a',
        category: 'IPC y Memoria Compartida',
        description: 'Lista todos los semáforos activos con su ID, permisos, creador y tiempos de última operación.'
    },
    {
        command: 'ipcrm -s <ID>',
        category: 'IPC y Memoria Compartida',
        description: 'Elimina manualmente un semáforo IPC colgado cuando un proceso terminó abruptamente.'
    },
    {
        command: 'ipcrm -m <ID>',
        category: 'IPC y Memoria Compartida',
        description: 'Elimina manualmente un segmento de memoria compartida IPC (System V).'
    },
    {
        command: 'ls -l /dev/shm',
        category: 'IPC y Memoria Compartida',
        description: 'Lista los objetos de memoria compartida y semáforos nombrados POSIX que quedaron abiertos en el sistema.'
    },
    {
        command: 'ps --forest -fu $USER',
        category: 'Procesos e Hilos',
        description: 'Muestra la jerarquía padre-hijo en formato árbol para los procesos del usuario actual.'
    },
    {
        command: 'pstree -p -u $USER',
        category: 'Procesos e Hilos',
        description: 'Visualiza el árbol completo de procesos con sus PIDs y usuario propietario.'
    },
    {
        command: 'ps -o pid,tid,cmd -p <PID>',
        category: 'Procesos e Hilos',
        description: 'Muestra los hilos individuales (TID) pertenecientes a un proceso específico.'
    },
    {
        command: 'top -H -p <PID>',
        category: 'Procesos e Hilos',
        description: 'Monitorea en tiempo real el consumo de CPU y estado de cada hilo de un proceso.'
    },
    {
        command: 'pidstat -t -p <PID>',
        category: 'Procesos e Hilos',
        description: 'Reporta estadísticas detalladas de CPU y estado por cada thread de un proceso.'
    },
    {
        command: 'pkill -f ./cliente',
        category: 'Procesos e Hilos',
        description: 'Envía SIGTERM a todos los procesos cuya línea de comando coincida con ./cliente.'
    },
    {
        command: 'netstat -tulpn',
        category: 'Sockets y Red',
        description: 'Muestra puertos TCP/UDP en escucha y qué proceso (PID/programa) tiene cada socket abierto.'
    }
];

export const forkTreeExercises: ForkTreeExercise[] = [
    {
        id: 'coloquio-catalano-12',
        title: 'Árbol de fork() con condicional y bucle infinito',
        source: 'Coloquio 1C 2025 · Catalano',
        code: `fork();                 // 1er fork
if (fork() == 0) {      // 2do fork
    fork();             // 3er fork (solo hijos del 2do)
}
fork();                 // 4to fork (todos)
while (true) { }`,
        question: 'Diagramá el árbol de procesos e indicá cuántos procesos totales quedan en ejecución.',
        totalProcesses: 12,
        stepByStep: [
            'Inicio: 1 proceso (P1).',
            '1er fork(): P1 crea a P2 → Total: 2 procesos (P1, P2).',
            '2do fork(): P1 y P2 crean a P3 y P4 → Total: 4 procesos. Solo a P3 y P4 les retorna 0.',
            '3er fork() dentro del if: solo entran P3 y P4, creando a P5 y P6 → Total: 6 procesos (P1..P6).',
            '4to fork(): lo ejecutan los 6 procesos activos, duplicando la cantidad → Total: 12 procesos (P1..P12) quedan corriendo en while(true).'
        ]
    }
];

export const coloquioQAs: ColoquioQA[] = [
    {
        id: 'tcp-lifecycle',
        topic: 'Sockets TCP/IP',
        question: '¿Cuáles son las syscalls en orden para establecer una comunicación Cliente-Servidor con sockets TCP/IP?',
        answer:
            'Servidor: socket() (crea descriptor) → setsockopt(SO_REUSEADDR) → bind() (asocia IP y puerto) → listen() (cola de conexiones) → accept() (bloqueante, devuelve nuevo socket para el cliente) → send()/recv() → close(). Cliente: socket() → connect(IP, puerto) → send()/recv() → close().'
    },
    {
        id: 'client-disconnect',
        topic: 'Recuperación ante fallos',
        question: '¿Cómo detecta el servidor que un cliente se desconectó inesperadamente y qué debe hacer?',
        answer:
            'Verificando el valor de retorno de recv(): si devuelve 0 significa que el cliente cerró ordenadamente la conexión (FIN/EOF); si devuelve -1 hubo un error (ej. ECONNRESET). Ante cualquiera de los dos casos, el servidor debe liberar las estructuras del cliente y ejecutar close(client_fd). Además, configurar SO_REUSEADDR en el socket de escucha evita el error "Address already in use" al reiniciar el servidor.'
    },
    {
        id: 'zombie-leak',
        topic: 'Recursos colgados y kill -9',
        question: '¿Qué recursos quedan en el sistema si un programa de TP muere con kill -9 y por qué es grave?',
        answer:
            'Con SIGKILL (kill -9) el proceso no puede ejecutar sus handlers de limpieza: quedan abiertos semáforos y segmentos de memoria compartida (System V en ipcs o POSIX en /dev/shm), y los procesos hijos pueden quedar huérfanos o zombies si el padre no hace wait(). Al relanzar el programa, puede fallar al intentar recrear recursos existentes o bloquearse por semáforos con valores residuales.'
    },
    {
        id: 'threads-vs-fork',
        topic: 'Servidor con Threads vs fork()',
        question: '¿Por qué conviene usar threads en un servidor concurrente frente a fork() y cuál es su principal desventaja?',
        answer:
            'Con threads cada cliente es atendido concurrentemente con menor overhead de creación y cambio de contexto, y todos comparten el mismo espacio de memoria (estructuras de estado del servidor sin necesidad de IPC extra). La desventaja es el menor aislamiento: un fallo grave (ej. Segmentation Fault) en un hilo tumba todo el proceso servidor, y todo acceso compartido exige sincronización estricta (mutex/semáforos).'
    }
];
