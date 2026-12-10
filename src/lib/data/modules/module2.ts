import { Module } from '../types';

export const module2: Module = {
    id: '2',
    title: 'Procesos: Vida y Obra',
    unit: 'Entidades Activas',
    advancedFocus: 'Un proceso es mucho más que código; es un ecosistema vivo con registros, memoria y un DNI llamado PCB.',
    topics: [
        {
            id: 'programa-vs-proceso',
            title: 'Programa vs Proceso',
            content: {
                description: 'La diferencia entre una receta de cocina (estática) y el cocinero preparando el plato (dinámica).',
                items: [
                    'Programa: Entidad pasiva, un archivo en disco esperando ser llamado.',
                    'Proceso: Entidad activa, un programa cargado en RAM junto con su contexto de ejecución.',
                    'Dato: Un mismo programa puede generar varios procesos (ej: tres ventanas de Chrome).'
                ],
                highlight: 'Concepto clave: El programa es siempre igual, el proceso cambia de estado y datos constantemente.'
            }
        },
        {
            id: 'ciclo-codigo',
            title: 'Del Código al Cargador (Loader)',
            content: {
                description: '¿Cómo pasa un `.c` a ser un proceso corriendo? El viaje de la compilación a la RAM.',
                items: [
                    'Compilador: Traduce código fuente a código objeto (lenguaje intermedio).',
                    'Link-Editor: Une los objetos con las bibliotecas (los #include) y genera el Ejecutable.',
                    'Loader: El módulo del SO que lee el ejecutable del disco y lo mete en la RAM.',
                    'Direccionamiento Absoluto: Direcciones fijas (ej: "Ir a la celda 1000"). Imposible de usar en multiprogramación porque no sabés qué procesos ya están en memoria.',
                    'Direccionamiento Relativo (Lógico): El programa se cree dueño de la memoria desde la dirección 0. Usa un "desplazamiento" (offset).',
                    'Relocalización: El Loader o la [[MMU|Memory Management Unit: Componente de hardware que traduce direcciones lógicas a físicas y maneja la protección de memoria.]] traducen la dirección relativa a una física real cuando el proceso se carga.'
                ],
                highlight: '¿Por qué relativo? Porque permite que un programa se cargue en cualquier parte de la RAM sin tener que recompilarlo cada vez.'
            },
            stateDiagram: {
                nodes: [
                    {
                        id: 'source',
                        label: 'Código Fuente',
                        description: 'Archivo .c / .java / .py escrito por el programador. Legible por humanos, no ejecutable.'
                    },
                    {
                        id: 'object',
                        label: 'Código Objeto',
                        description: 'Archivo .o generado por el compilador. Lenguaje de máquina, pero con referencias sin resolver a bibliotecas externas.'
                    },
                    {
                        id: 'executable',
                        label: 'Ejecutable',
                        description: 'Archivo binario (ELF en Linux, PE en Windows) con todas las referencias resueltas. Vive en disco.'
                    },
                    {
                        id: 'ram',
                        label: 'Proceso en RAM',
                        description: 'El ejecutable fue cargado en memoria por el Loader. El SO le asignó un PCB, un PID y está listo para ejecutar.'
                    },
                    {
                        id: 'cpu',
                        label: 'Ejecución en CPU',
                        description: 'El planificador (Scheduler) elige el proceso de la cola de Listos y le asigna el procesador. Las instrucciones se ejecutan ciclo a ciclo.',
                        icon: 'cpu'
                    }
                ],
                transitions: [
                    {
                        from: 'source',
                        to: 'object',
                        label: 'Compilador (gcc -c)'
                    },
                    {
                        from: 'object',
                        to: 'executable',
                        label: 'Link-Editor (ld)'
                    },
                    {
                        from: 'executable',
                        to: 'ram',
                        label: 'Loader del SO'
                    },
                    {
                        from: 'ram',
                        to: 'cpu',
                        label: 'Scheduler del SO'
                    }
                ]
            }
        },
        {
            id: 'pcb',
            title: 'PCB: El Bloque de Control',
            content: {
                description: 'Es el "DNI" o estructura de datos donde el SO anota todo sobre un proceso.',
                items: [
                    'Contexto de Ejecución: Registros de CPU, Stack Pointer y el Program Counter (PC).',
                    'Info de I/O: Archivos abiertos, sockets y dispositivos asignados.',
                    'Privilegios: ¿Qué tiene permitido hacer este proceso?',
                    'Estadísticas: Tiempo de CPU usado, prioridad, etc.'
                ],
                highlight: 'Sin el PCB, el cambio de contexto sería imposible porque no sabríamos dónde retomarlo.'
            }
        },
        {
            id: 'estados',
            title: 'Diagrama de los 5 Estados',
            content: {
                description: 'El ciclo de vida de un proceso desde que nace hasta que muere.',
                items: [
                    'NUEVO: Se está creando el PCB.',
                    'LISTO: Está en la cola esperando que el planificador le dé la CPU.',
                    'EJECUCIÓN: Está usando el procesador en este preciso instante.',
                    'BLOQUEADO: Esperando un evento externo (ej: que el usuario toque una tecla o termine la I/O).',
                    'TERMINADO: Ya no compite por CPU, pero el SO todavía tiene su PCB para estadísticas.'
                ],
                highlight: 'Pregunta de examen: Si un proceso en Ejecución agota su tiempo (Quantum), pasa a LISTO, no a Bloqueado.'
            }
        },
        {
            id: 'jerarquia',
            title: 'La Familia: Fork y Jerarquía',
            content: {
                description: '¿Cómo "nacen" los procesos? No aparecen de la nada, se clonan de un padre.',
                items: [
                    'Llamada `fork()`: El sistema crea un duplicado exacto del proceso padre. El hijo hereda una copia del [[PCB|Process Control Block: La estructura de datos del kernel que guarda el estado de un proceso (registros, PC, etc.)]] pero con su propio PID (Process ID) y el PPID (Parent PID) apuntando al padre.',
                    'Copy-on-Write (COW): El SO es eficiente. El hijo NO recibe una copia física de la RAM de entrada. Ambos comparten las mismas páginas de memoria de forma "Solo Lectura". Recién cuando alguno quiere escribir (modificar un dato), el hardware genera una excepción y el kernel duplica esa página específica.',
                    'Zombies: Si un hijo hace `exit()`, el SO destruye su RAM pero mantiene su PCB en la tabla de procesos esperando que el padre haga un `wait()`. Si el padre se cuelga y no lo reconoce, el hijo queda como un "Zombie".',
                    'Huérfanos: Si el padre muere antes que el hijo, el hijo queda "Huérfano". El proceso `init` (o `systemd`, PID 1) adopta a todos los huérfanos para asegurar que alguien los limpie cuando terminen.'
                ],
                highlight: 'Pregunta de Oro: ¿Si padre e hijo quieren usar el mismo micro, hay context switch? ¡SÍ! Aunque compartan memoria (COW), son procesos distintos con espacios de direccionamiento lógicos independientes. El SO debe hacer un **Process Context Switch** completo para cambiar de uno a otro.'
            }
        },
        {
            id: 'threads',
            title: 'Hilos o Hebras (Threads)',
            content: {
                description: 'Procesos livianos que comparten el espacio de memoria y recursos del proceso padre.',
                items: [
                    'Un hilo es la unidad básica de ejecución que vive dentro de un proceso. Comparten el mismo [[PCB|Process Control Block]] pero cada uno tiene su propio flujo.',
                    '[[TCB|Thread Control Block]]: Estructura de datos que guarda el estado propio de cada hilo (registros, PC y stack).',
                    '[[ULT|User Level Threads]]: Hilos gestionados por una librería de usuario sin intervención del kernel. El cambio es ultra rápido pero una syscall bloqueante detiene a todo el proceso.',
                    '[[KLT|Kernel Level Threads]]: Hilos que el kernel conoce y planifica. Permiten paralelismo real en multinúcleo y si uno se bloquea, el kernel puede ejecutar otro.',
                    'Jacketing: La solución técnica para que un ULT no bloquee a todo el proceso. Una rutina que envuelve la llamada al sistema para interceptarla y ceder la ejecución a otro hilo.',
                    'Modelos: [[Workers|Un hilo coordinador reparte tareas a hilos trabajadores]], [[Teams|Todos los hilos trabajan a la par sobre un pool de datos]] y [[Pipelines|Hilos en serie: la salida de uno es la entrada del otro]].',
                    'Thread Context Switch: Es el cambio de contexto "liviano". Si pasamos de un hilo A a un hilo B del MISMO proceso, no hace falta cambiar las tablas de páginas en la [[MMU|Memory Management Unit]] ni vaciar la cache ([[TLB|Translation Lookaside Buffer: Una cache de alta velocidad dentro de la CPU que almacena las traducciones más recientes de direcciones virtuales a físicas.]]), porque comparten la RAM. Solo se guardan los registros y el PC. ¡Es órdenes de magnitud más rápido que un cambio entre procesos!'
                ],
                highlight: 'Pregunta de Oro: ¿Cómo solucionás el bloqueo total en ULT? ¡Con [[Jacketing|Jacket Routines]]! Una "chaqueta" que protege al proceso de quedar bloqueado por una syscall.'
            }
        },
        {
            id: 'ipc-conceptos',
            title: 'IPC: Comunicación entre Procesos',
            content: {
                description: '¿Cómo se hablan dos procesos? No pueden gritarse de una RAM a otra sin permiso del kernel.',
                items: [
                    'Memoria Compartida: Un área común donde ambos escriben y leen. Es rapidísimo pero requiere sincronización manual (semáforos) para no romper nada.',
                    'Pasaje de Mensajes: El SO hace de cartero. Los procesos se envían copias de datos. Es más seguro y fácil de programar, pero más lento por las copias.',
                    'Mensaje (MSG): Porción discreta de datos con Cabecera (sender, receiver, longitud, tipo) y Cuerpo.',
                    'Comunicación Directa: Los procesos se nombran explícitamente (ej: send(P, mensaje)).',
                    'Comunicación Indirecta: Se usa un buzón intermedio (Mailbox). Cualquiera con permiso puede dejar o sacar mensajes de ahí.'
                ],
                highlight: 'Clave: El propósito de IPC es permitir que dos procesos se sincronicen o intercambien datos de forma explícita.'
            }
        },
        {
            id: 'ipc-sincronizacion',
            title: 'Sincronización de Mensajes',
            content: {
                description: '¿Qué pasa si el receptor no está listo o el emisor tiene mil cosas para mandar?',
                items: [
                    'Sincrónica (Bloqueante): El emisor se queda clavado hasta que se recibe el mensaje. El receptor se bloquea hasta que llega algo.',
                    'Asincrónica (No Bloqueante): El emisor envía el mensaje y continúa ejecutando; el receptor consulta si hay datos disponibles y, si no los hay, sigue con sus tareas.',
                    'Semi-sincrónica: Típico send no bloqueante con receive bloqueante. Ojo: si el productor va muy rápido, las colas de mensajes explotan.'
                ]
            }
        },
        {
            id: 'productor-consumidor',
            title: 'Modelo Productor-Consumidor',
            content: {
                description: 'El problema clásico de la computación concurrente.',
                items: [
                    'Productor: Genera datos y los deposita en un Buffer (zona de memoria intermedia).',
                    'Consumidor: Retira datos del buffer y los procesa.',
                    'Buffer: Amortigua la diferencia de velocidad. Si se llena, el productor debe esperar; si se vacía, el consumidor se frena.',
                    'Ejemplos Reales: El comando `ls | more` (la salida de uno es la entrada del otro) o el Spooler de impresión.'
                ],
                highlight: 'Dato técnico: El Buffer suele ser una cola circular FIFO (First In, First Out).'
            }
        },
        {
            id: 'algoritmos-ipc',
            title: 'Algoritmos y Soluciones',
            content: {
                description: 'Tratando de que el productor y el consumidor no choquen en el mismo buffer.',
                items: [
                    'Sleep & Wakeup: El más simple pero PELIGROSO. Si una señal de wakeup se manda justo cuando el otro se está por dormir pero todavía no lo hizo, la señal se pierde y ambos pueden quedar dormidos para siempre (Race Condition).',
                    'Contadores de Eventos: Variables que solo suben (read, advance, await). Evitan las condiciones de carrera porque no dependen de un estado momentáneo sino de un conteo acumulativo.',
                    'Semáforos (Dijkstra): La solución elegante. Usamos 3 semáforos: Mutex (para que solo uno toque el buffer), Vacío (cuenta huecos libres) y Lleno (cuenta elementos listos).'
                ],
                highlight: 'Mecanismos IPC Reales: Pipes, FIFOs, Señales, Memoria Compartida, Sockets y RPC/RMI.'
            }
        }
    ],
    conversation: {
        id: 'debate-procesos',
        title: 'User123 vs KernelMaster',
        topic: '¿Un proceso hijo comparte TODO con el padre?',
        messages: [
            {
                role: 'student',
                name: 'User123',
                message: 'Che, una duda. Si hago fork(), el hijo es un clon exacto, no? Entonces si el padre tiene un giga de RAM usado, el hijo de golpe me morfa otro giga al nacer? Es un bajón si es así.',
                isRight: false
            },
            {
                role: 'expert',
                name: 'KernelMaster',
                message: '¡Ojo con eso! No es tan así. El SO optimiza esto. Al principio no copia nada físico, solo las tablas de páginas. Usan [[Copy-on-Write|Copy-on-Write: Técnica de optimización donde el hijo comparte la memoria del padre como solo lectura, y la copia real solo ocurre cuando uno intenta modificar un dato.]] (COW). Solo si el hijo quiere escribir algo, ahí el hardware dispara una excepción y el kernel copia solo esa página puntual.',
                isRight: true
            },
            {
                role: 'student',
                name: 'User123',
                message: 'Ahhh, entonces de entrada comparten la RAM física. ¿Y si el padre muere? ¿El hijo se queda sin RAM?',
                isRight: false
            },
            {
                role: 'expert',
                name: 'KernelMaster',
                message: 'No, son independientes en su ciclo de vida. Si el padre muere, el hijo queda [[Huérfano|Proceso cuyo padre ha terminado su ejecución antes que él. Es adoptado por el proceso init (PID 1).]], pero su memoria sigue ahí. La copia COW ya se habrá hecho para lo que haga falta o simplemente heredó el derecho a usar esas páginas. Y si el hijo muere antes, recordá que queda como [[Zombie|Proceso que ya terminó pero sigue en la tabla de procesos porque su padre todavía no leyó su código de salida con wait().]] hasta que el padre lo reconozca.',
                isRight: true
            }
        ],
        conclusion: {
            winner: 'KernelMaster',
            explanation: 'KernelMaster aclaró que el fork() es eficiente gracias a COW y explicó qué pasa con la memoria y el ciclo de vida (huérfanos/zombies) de forma precisa.'
        }
    },
    lab: {
        language: 'Consola Linux',
        task: 'Aprendé a ver qué está pasando realmente en tu sistema Linux, identificando la diferencia entre procesos y hilos desde la consola.'
    },
    animations: [
        {
            id: 'process-states',
            title: 'Simulador de Estados de Procesos',
            description: 'Interactuá con un proceso para verlo saltar entre Listo, Ejecución y Bloqueado según las interrupciones que le tires.',
            instructions: [
                'Iniciá un nuevo proceso para que pase a la cola de "Listos" (Ready).',
                'El planificador (Scheduler) elegirá el proceso para pasar a "Ejecución" (Running).',
                'Usá los controles para generar eventos, como Input/Output (I/O).',
                'Observá cómo los procesos se bloquean y luego regresan a la cola de listos.'
            ]
        }
    ],
    guidedLabs: [
        {
            id: 'ps-top-lab',
            title: 'Exploración de Procesos: ps y top',
            difficulty: 'Medio',
            description: 'Aprendé a ver qué está pasando realmente en tu sistema Linux, identificando la diferencia entre procesos y hilos desde la consola.',
            steps: [
                {
                    id: 'step1',
                    title: 'Monitoreo Dinámico con top',
                    description: 'Abrí una terminal y ejecutá el comando `top`. Observá la tabla de procesos que se actualiza en tiempo real.',
                    command: 'top',
                    explanation: 'En la parte superior verás el "Uptime" y el "Load Average" (carga del sistema de los últimos 1, 5 y 15 min). En la lista de procesos, la columna "S" indica el estado: R (Running), S (Sleeping), T (Stopped) o Z (Zombie).',
                    technicalDetail: 'Si ves un Load Average mayor a la cantidad de CPUs que tenés, el procesador está saturado.'
                },
                {
                    id: 'step2',
                    title: 'Visualización de Hilos (Threads)',
                    description: 'Usamos `ps` con flags específicos para ver cómo un proceso (como Chrome o VS Code) se divide en múltiples hilos.',
                    command: 'ps -eLf',
                    explanation: 'El flag -L añade la columna LWP (Light Weight Process) que es el ID del hilo, y NLWP que indica cuántos hilos tiene ese proceso. Todos los hilos de un proceso comparten el mismo PID (Process ID) pero tienen distinto LWP.',
                    technicalDetail: 'En Linux, los hilos se ven casi igual que los procesos en las tablas del kernel, por eso se les llama LWP.'
                },
                {
                    id: 'step3',
                    title: 'Identificación de Procesos Zombie',
                    description: 'Buscamos procesos que ya terminaron (exit) pero cuyo padre todavía no leyó su código de salida con `wait()`.',
                    command: 'ps aux | grep Z',
                    explanation: 'Un proceso Zombie no consume CPU ni RAM, pero ocupa una entrada en la tabla de procesos. Si el padre no los "limpia", podemos llegar al límite de la tabla de procesos (PID exhaustion).',
                    technicalDetail: 'No podés matar un Zombie con kill -9 porque YA está muerto. Tenés que matar al proceso padre o que este haga el wait().'
                }
            ]
        }
    ],
    examQuestions: [
        {
            type: 'V/F',
            question: '¿Un hilo (thread) tiene su propio espacio de direccionamiento de memoria independiente?',
            answer: 'Falso',
            explanation: 'Los hilos de un mismo proceso comparten el espacio de memoria, lo que facilita la comunicación pero requiere sincronización.'
        },
        {
            type: 'V/F',
            question: 'Si el planificador decide realizar un cambio de contexto (Context Switch) entre un hilo del Proceso A hacia un hilo del Proceso B, ¿este se realiza con un "Thread Context Switch"?',
            answer: 'Falso',
            explanation: 'Aunque el destino sea un hilo, al pertenecer a un PROCESO distinto (B), el kernel debe realizar obligatoriamente un Process Context Switch completo para cambiar el espacio de direccionamiento (tablas de páginas) en la [[MMU|Memory Management Unit]]. El Thread Context Switch solo ocurre entre hilos de un mismo proceso.'
        },
        {
            type: 'V/F',
            question: '¿Cuando un proceso agota su Quantum (tiempo de CPU) pasa al estado Bloqueado?',
            answer: 'Falso',
            explanation: 'Pasa al estado LISTO. Al estado bloqueado solo se va si el proceso pide algo que tarda (I/O) o espera un evento.'
        },
        {
            type: 'V/F',
            question: '¿La solución de Sleep & Wakeup para el problema del Productor-Consumidor garantiza la ausencia de condiciones de carrera (Race Conditions)?',
            answer: 'Falso',
            explanation: 'Es propensa a condiciones de carrera si una señal de wakeup se pierde cuando el proceso receptor aún no se ha dormido pero ya verificó que debía hacerlo, lo que puede llevar a un deadlock.'
        },
        {
            type: 'V/F',
            question: 'En la comunicación indirecta mediante Mailboxes, ¿los procesos deben conocer obligatoriamente el PID del otro para enviarse mensajes?',
            answer: 'Falso',
            explanation: 'No, justamente la ventaja del Mailbox es que actúa como una interfaz intermedia. Un proceso envía al buzón y otro retira de ahí, sin necesidad de referenciarse directamente.'
        },
        {
            type: 'Desarrollo',
            question: 'Explicá la diferencia entre ULT y KLT respecto a qué pasa cuando un hilo hace una System Call bloqueante.',
            answer: 'En ULT, si un hilo se bloquea, el SO bloquea a TODO el proceso porque no sabe que hay otros hilos. En KLT, el SO puede bloquear solo a ese hilo y dejar que los demás sigan ejecutando.'
        },
        {
            type: 'Desarrollo',
            question: 'Mencioná los 3 semáforos necesarios para resolver el modelo Productor-Consumidor y qué función cumple cada uno.',
            answer: '1. Mutex (binario): Garantiza exclusión mutua para que solo un proceso acceda al buffer a la vez. 2. Vacío (contador): Inicializado en N, cuenta los espacios libres disponibles en el buffer. 3. Lleno (contador): Inicializado en 0, cuenta cuántos elementos listos hay para ser consumidos.'
        },
        {
            type: 'Desarrollo',
            question: '¿Qué información mínima debe guardarse en un Context Switch?',
            answer: 'Se deben guardar los registros de la CPU, el Program Counter (PC) para saber qué instrucción seguía, y el Stack Pointer del proceso que sale.'
        },
        {
            type: 'V/F',
            question: 'En la técnica Copy-on-Write (COW), ¿el Sistema Operativo realiza una copia física completa de la memoria RAM del padre al momento exacto de ejecutar fork()?',
            answer: 'Falso',
            explanation: 'COW es perezoso (lazy). Al hacer fork(), padre e hijo comparten las mismas páginas de memoria como "solo lectura". La copia física de una página específica solo se realiza cuando uno de los dos intenta escribir en ella.'
        },
        {
            type: 'Desarrollo',
            question: 'Explicá la diferencia entre un proceso Zombie y un proceso Huérfano.',
            answer: 'Un Zombie es un proceso hijo que ya terminó (exit) pero cuyo padre aún no ha leído su estado (wait()), por lo que sigue ocupando un lugar en la tabla de procesos. Un Huérfano es un proceso cuyo padre murió antes que él; en este caso, el proceso init (PID 1) lo adopta para asegurar su gestión.'
        },
        {
            type: 'V/F',
            question: 'Si un proceso padre y su hijo están compitiendo por el mismo procesador, ¿el SO realiza un "Thread Context Switch" para alternar entre ellos ya que comparten memoria inicial via COW?',
            answer: 'Falso',
            explanation: 'Debe realizar un **Process Context Switch** completo. Aunque compartan memoria física inicialmente, son procesos distintos con espacios de direccionamiento lógicos separados (y sus propias tablas de páginas). Alternar entre ellos requiere un cambio total del contexto del proceso en el kernel y la [[MMU|Memory Management Unit]].'
        },
        {
            type: 'V/F',
            question: 'Los procesos que se encuentran en la cola de listos no están ejecutándose, por tal motivo es incorrecto decir que son procesos.',
            answer: 'Falso',
            explanation: 'Un proceso es una porción de un programa cargado en memoria. No es necesario que esté en ejecución para ser considerado un proceso; puede estar bloqueado, suspendido o listo. Si está en la cola de listos, ya está cargado en memoria y es un proceso válido.'
        },
        {
            type: 'V/F',
            question: 'Si tengo un sistema de tipo I/O bound resulta conveniente programarlo con threads ULT.',
            answer: 'Falso',
            explanation: 'Al usar hilos ULT, si uno de los hilos se bloquea por una syscall de I/O, todos los demás hilos del proceso se bloquearán también (el kernel no los conoce). Se podría usar Jacketing, pero implica reescribir la biblioteca de llamadas al sistema. Si el SO admite hilos KLT, es mejor usarlos para evitar el bloqueo total.'
        },
        {
            type: 'V/F',
            question: 'Los procesos livianos (hilos) poseen su propio espacio de direcciones, por lo tanto, para compartir información entre ellos deben recurrir a mecanismos especiales provistos por el SO.',
            answer: 'Falso',
            explanation: 'Los hilos comparten el espacio de direcciones, archivos y recursos del proceso que los genera. No necesitan mecanismos especiales del SO para comunicarse; simplemente usan los recursos compartidos (ej: escriben en la misma área de memoria). Eso sí, necesitan sincronización para evitar race conditions.'
        },
        {
            type: 'V/F',
            question: 'Los compiladores permiten convertir un programa en proceso.',
            answer: 'Falso',
            explanation: 'El compilador traduce el código fuente a código objeto. Este luego debe ser link-editado (enlazar referencias con bibliotecas) para generar un programa ejecutable. La ejecución de dicho ejecutable (carga en memoria por el Loader) es lo que genera un proceso. La compilación no crea procesos, solo traduce código.'
        },
        {
            type: 'V/F',
            question: 'El overhead producido por cambio de contexto utilizando hilos ULT es menor al producido en los hilos KLT, ya que la información que debe intercambiarse en el procesador es menor.',
            answer: 'Verdadero',
            explanation: 'Los hilos ULT se administran a nivel de usuario y no requieren la intervención del SO para realizar el cambio de contexto (no hay cambio de modo usuario/kernel). En KLT, el cambio de contexto pasa por el kernel, lo que implica un cambio de modo y mayor overhead.'
        },
        {
            type: 'V/F',
            question: 'Para un proceso que ejecuta una única tarea secuencial con mucha entrada/salida, en un entorno de multiprocesamiento, la opción más performante sería hilos a nivel de kernel (KLT).',
            answer: 'Falso',
            explanation: 'Al ser una única tarea secuencial, usar hilos KLT no aprovecharía el paralelismo que ofrecen los múltiples procesadores. Para una sola tarea secuencial, conviene un único proceso pesado, ahorrándose el overhead que implican la creación y el cambio de contexto de los hilos KLT.'
        },
        {
            type: 'V/F',
            question: 'El uso de threads ULT en un sistema no tiene fundamento porque no puede ejecutar parte de un proceso en múltiples núcleos.',
            answer: 'Falso',
            explanation: 'Si bien los hilos ULT no aprovechan el multiprocesamiento (el kernel ve un solo hilo), siguen siendo útiles. Para procesos con mucha I/O, el cambio de contexto entre ULTs es mucho más rápido que entre KLTs, y no requieren intervención del kernel. Son una herramienta válida cuando el paralelismo real no es prioritario.'
        },
        {
            type: 'V/F',
            question: 'Si un proceso padre termina, los procesos hijos de este también terminarán.',
            answer: 'Falso',
            explanation: 'Cuando un proceso padre muere, sus hijos quedan "huérfanos". El SO toma la responsabilidad por ellos: el proceso de inicialización (init, PID 1, o systemd) se convierte en su nuevo padre adoptivo para asegurar que alguien los gestione cuando terminen.'
        },
        {
            type: 'V/F',
            question: 'El kernel de un sistema operativo moderno no tiene PCB ya que el sistema operativo no necesita contar con la información de ese proceso.',
            answer: 'Falso',
            explanation: 'El PCB (Process Control Block) es esencial y siempre existe en el kernel. Contiene el contexto del proceso (registros, PC, stack pointer), información de I/O, prioridad, etc. Sin el PCB, el cambio de contexto sería imposible porque no habría dónde guardar ni recuperar el estado del proceso.'
        },
        {
            type: 'V/F',
            question: 'Un proceso que se encuentra en estado "Terminated" en un diagrama de 7 estados, se conserva para que pase nuevamente a "Running".',
            answer: 'Falso',
            explanation: 'Un proceso en estado "Terminated" ya finalizó su ejecución. No ejecuta más instrucciones y el SO le retirará los recursos que consume. Se conserva brevemente solo para que el padre pueda leer su código de salida (wait()), no para volver a ejecutar.'
        },
        {
            type: 'Desarrollo',
            question: 'Explique las diferencias y similitudes entre los modelos de planificación de 5 y 7 estados.',
            answer: 'Similitudes: Ambos tienen los estados Nuevo, Listo, Ejecutando, Bloqueado y Terminado. Diferencias: El modelo de 7 estados agrega dos estados "suspendidos": Bloqueado-Suspendido (el proceso esperaba un evento y fue enviado a disco por falta de RAM) y Listo-Suspendido (el proceso ya tiene su evento resuelto pero sigue en disco). La suspensión permite al SO liberar memoria RAM intercambiando procesos a disco (swapping).'
        },
        {
            type: 'Desarrollo',
            question: 'Explique el mecanismo de creación de un nuevo proceso.',
            answer: '1. Asignar un PID al nuevo proceso y crear una entrada en la tabla de procesos. 2. Asignar espacio en Memoria Central para el proceso y para su PCB. 3. Inicializar el PCB con los valores por defecto (registros, PC, prioridad, etc.). 4. Establecer los enlaces con otras estructuras de datos del SO (colas de planificación, tablas de archivos). 5. Insertar el proceso en la cola de Listos para que el planificador de corto plazo lo considere.'
        },
        {
            type: 'V/F',
            question: 'Si en un sistema multicore hay un proceso que tiene 6 threads ejecutando en un único núcleo, entonces el proceso implementa threads KLT.',
            answer: 'Falso',
            explanation: 'Que todos los threads de un proceso ejecuten en un único núcleo es justamente el comportamiento característico de los [[ULT|User Level Threads]], ya que el kernel no conoce los hilos internos y solo planifica al proceso como una única unidad en un núcleo. Además, incluso usando [[KLT|Kernel Level Threads]], el planificador podría ubicarlos en un mismo núcleo por afinidad de CPU o carga del sistema, por lo que no se puede afirmar que necesariamente sean KLT.'
        },
        {
            type: 'V/F',
            question: 'En un sistema con un único procesador, no tiene sentido implementar hilos KLT ya que no puede utilizarse el multiprocesamiento.',
            answer: 'Falso',
            explanation: 'Aunque en un monoprocesador no haya paralelismo físico simultáneo, los [[KLT|Kernel Level Threads]] siguen siendo muy valiosos en procesos con mucha E/S: como el kernel conoce cada hilo de forma individual, si uno se bloquea esperando una syscall bloqueante (disco, red, teclado), el SO puede planificar y ejecutar otro hilo del mismo proceso sin frenar a toda la aplicación (cosa que sí ocurre con ULT puros).'
        },
        {
            type: 'Desarrollo',
            question: '¿Por qué se siguen utilizando los mecanismos de IPC cuando se programa con threads KLT, donde el espacio de memoria es accesible por todos los threads del proceso en forma directa y sin necesidad de un mecanismo de comunicación?',
            answer: 'Compartir el espacio de direcciones resuelve únicamente el intercambio de datos entre hilos de un mismo proceso, pero mantiene vigentes tres escenarios clave donde se sigue usando IPC: (1) Sincronización entre hilos del mismo proceso (semáforos, mutex, variables de condición) para coordinar el acceso a variables compartidas y evitar condiciones de carrera (nota: tanto KLT como ULT necesitan sincronización, no solo KLT); (2) Comunicación con otros procesos externos del sistema, que viven en espacios de memoria aislados y requieren pipes, sockets, colas de mensajes o memoria compartida IPC; y (3) Desde la arquitectura del kernel (Stallings, Cap. 4): en un SO de tipo Microkernel, los servicios/threads del sistema corren aislados entre sí y necesitan IPC (paso de mensajes) para comunicarse, a diferencia de un kernel monolítico donde todo el código del núcleo comparte el mismo espacio privilegiado.'
        },
        {
            type: 'Desarrollo',
            question: 'Alguien le asegura que la única forma de que un proceso pase del estado Running a Finalizado es que el proceso por sí mismo termine su ejecución. ¿Está de acuerdo? Si no lo está, ofrezca al menos tres ejemplos donde pueda generarse esa situación.',
            answer: 'En desacuerdo. Un proceso en ejecución puede pasar a Finalizado sin haber terminado voluntariamente. Tres ejemplos concretos: (1) Excepción fatal de hardware o software (división por cero, violación de segmento / segmentation fault, instrucción inválida), donde el kernel aborta al proceso; (2) Señal externa de terminación enviada por el usuario o por otro proceso con permisos (ej. kill -9 / SIGKILL o Ctrl+C); (3) Intervención del Sistema Operativo por límites de recursos o recuperación (ej. el OOM Killer al agotarse la RAM, vencimiento de cuota máxima de CPU o terminación forzada de un proceso víctima para romper un deadlock).'
        },
        {
            type: 'V/F',
            question: 'Si un proceso genera un hijo a través de la instrucción fork(), entonces el nuevo proceso inicia su ejecución desde la instrucción siguiente al fork() y no desde la primera instrucción del programa.',
            answer: 'Verdadero',
            explanation: 'La syscall [[fork()|Llamada al sistema Unix/Linux que clona el proceso actual creando un proceso hijo]] duplica el espacio de direcciones y el contexto del padre, incluido el Program Counter (PC). Por eso el hijo no vuelve a ejecutar desde main(), sino exactamente a continuación del fork(), diferenciándose del padre por el valor de retorno (0 en el hijo, PID del hijo en el padre).'
        },
        {
            type: 'V/F',
            question: 'La combinación de hilos KLT y ULT en un mismo proceso (modelo híbrido M:N) es posible si el SO soporta KLT y una biblioteca en espacio de usuario administra los ULT sobre esos KLT.',
            answer: 'Verdadero',
            explanation: 'En el modelo híbrido (muchos a muchos), múltiples [[ULT|User Level Threads]] se multiplexan sobre un pool de [[KLT|Kernel Level Threads]] provistos por el SO. El soporte de ULT lo brinda una biblioteca de runtime en espacio de usuario (no el compilador por sí solo), mientras el kernel planifica los KLT en los núcleos físicos.'
        },
        {
            type: 'V/F',
            question: 'Un proceso se mueve a la cola de "Bloqueados" solamente cuando tiene que esperar por una petición de E/S que realice él mismo.',
            answer: 'Falso',
            explanation: 'Existen múltiples motivos para pasar a Bloqueado además de una E/S explícita: esperar un semáforo en 0 con P(), esperar un mensaje con recv() bloqueante, esperar la finalización de un hijo con wait(), ejecutar sleep(), o sufrir un fallo de página (page fault) mientras el SO trae la página desde disco.'
        },
        {
            type: 'Desarrollo',
            question: 'En un sistema multiprocesador se requiere multiplicar matrices de millones de posiciones (o leer 2 vectores grandes de disco, operarlos y grabar el resultado). ¿Conviene 1 proceso pesado, varios procesos pesados con IPC, hilos ULT o hilos KLT? ¿Qué cambia si las matrices son muy chicas (ej. 100×100)?',
            answer: 'Para matrices o vectores grandes conviene usar hilos KLT: aprovechan el multiprocesamiento real en varios núcleos, comparten el espacio de memoria (sin el overhead de IPC ni de cambios de proceso) y, si un hilo se bloquea leyendo de disco, los demás siguen trabajando. 1 proceso pesado y ULT desaprovechan los núcleos (y ULT bloquea todo el proceso en syscalls de E/S). Si las matrices son muy pequeñas (ej. 100×100), el overhead de crear, planificar y sincronizar múltiples KLT puede superar el beneficio del paralelismo, por lo que suele convenir un único proceso o hilos más livianos.'
        },
        {
            type: 'Desarrollo',
            question: 'En un monoprocesador multiprogramado con KLT y planificación Round Robin a nivel de hilos (sin prioridades, quantum pequeño), corren 2 procesos CPU-bound: el Proceso A tiene 1 hilo y el Proceso B tiene 10 hilos. ¿A cuál favorece el planificador?',
            answer: 'Favorece claramente al Proceso B (el de 10 hilos). Como el planificador opera a nivel de hilos KLT con Round Robin equitativo por hilo, el Proceso B coloca 10 unidades planificables en la cola de listos frente a solo 1 del Proceso A. En cada ronda completa, B recibe 10 quantums (≈91% del tiempo de CPU) y A solo 1 quantum (≈9%).'
        },
        {
            type: 'Desarrollo',
            question: 'Un proceso padre crea 3 procesos hijos y hace wait() por ellos. Cada hijo crea 2 threads adicionales y espera a que finalicen. (a) ¿Cuántas unidades planifica el SO si son ULT vs KLT? (b) ¿En qué estado inicial quedan? (c) ¿Pueden generarse zombies o demonios por estos threads?',
            answer: '(a) Con ULT el SO solo ve procesos: planifica 4 unidades (1 padre + 3 hijos). Con KLT el SO planifica cada hilo: 10 unidades en total (1 padre + 3 hijos + 6 threads). (b) Con KLT en monoprocesador: el padre y los 3 hijos están Bloqueados esperando finalización; de los 6 threads, 1 está en Ejecución y 5 en Listos. Con ULT: el padre está Bloqueado en wait(); 1 hijo está en Ejecución (administrando sus ULT internamente) y 2 hijos están en Listos. (c) No: los estados zombie y los procesos demonio son conceptos exclusivos de procesos (con su propio PID y PCB), no de threads.'
        }
    ]
};
