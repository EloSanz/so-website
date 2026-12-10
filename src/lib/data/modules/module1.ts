import { Module } from '../types';

export const module1: Module = {
    id: '1',
    title: 'Arquitectura y el Rol del Kernel',
    unit: 'El Filtro Inicial',
    advancedFocus: 'Acá es donde queda claro que las System Calls tienen un costo. El cambio de contexto impacta fuerte en el rendimiento si no se diseña bien.',
    topics: [
        {
            id: 'historia',
            title: 'Historia y Evolución',
            content: {
                description: 'De computadoras que ocupaban habitaciones enteras a los dispositivos que llevás en el bolsillo: la evolución de los SO fue siempre una búsqueda de mayor eficiencia.',
                items: [
                    'Proceso por Lotes (Batch): Un programa atrás del otro. El SPOOL (buffer en disco) salvó a la CPU de morir esperando a la impresora.',
                    'Multiprogramación: El gran salto. Dividir la RAM para que varios procesos convivan en memoria y el procesador nunca quede ocioso.',
                    'Era de los 8-bits: IBM PC y el nacimiento del DOS. Microsoft entra en escena y la informática llega a las casas.',
                    'Revolución Mobile: iOS y Android (basado en Linux). El SO ahora tiene que cuidar la batería como si fuera oro.'
                ],
                highlight: 'Dato de Color: En los 40 no había SO, eras vos contra los cables. Si te equivocabas en uno, tenías que empezar de cero.'
            }
        },
        {
            id: 'multiprocesamiento',
            title: 'Multiproceso y Memoria',
            content: {
                description: '¿Quién manda acá? El multiprocesamiento define si hay una **jerarquía** entre los procesadores o si son todos iguales. Esto afecta tanto a quién decide qué proceso corre cada uno, como a la forma en que acceden a la memoria RAM.',
                items: [
                    'Simétrico (SMP) vs Asimétrico: En SMP todos los procesadores son "colegas" (iguales); cualquiera puede ejecutar cualquier tarea del SO y todos ven la misma RAM. En Asimétrico (Master-Slave), un procesador jefe reparte el laburo y los demás obedecen, manejando tareas específicas.',
                    'UMA vs NUMA: [[UMA|Uniform Memory Access: arquitectura donde todos los procesadores acceden a toda la RAM con la misma latencia.]] ofrece acceso uniforme para todas las CPU. En [[NUMA|Non-Uniform Memory Access: arquitectura donde cada procesador cuenta con un banco de memoria local más rápido que la memoria remota.]], cada CPU tiene su propio banco de memoria local de acceso más veloz.',
                    'Concurrencia vs Paralelismo: Ojo acá. Concurrencia es alternar rápido (sensación de simultaneidad); Paralelismo es hacer dos cosas al mismo tiempo de verdad.',
                    'Cómputo Distribuido: Clústers (mismo lugar, alta velocidad) vs Grids (lejos, heterogéneos) y la Nube.'
                ],
                highlight: 'Pregunta de Examen: ¿Cuál es el objetivo de NUMA? Mejorar la performance evitando que todos los procesadores compitan por el mismo bus de memoria.'
            }
        },
        {
            id: 'funciones',
            title: 'Funciones del Kernel',
            content: {
                description: 'El kernel es el coordinador y guardián del sistema: administra todos los recursos de forma transparente para los programas.',
                items: [
                    'Máquina Extendida: Vos no ves sectores de disco, ves archivos. El kernel oculta la complejidad del hardware detrás de una interfaz más simple.',
                    'Administrador de Recursos: El SO reparte el micro, la RAM y los periféricos. Si hay conflicto, el kernel decide quién pasa.',
                    'Aislamiento y Seguridad: Evitar que un proceso (como el navegador) acceda a la memoria de otro (como tu home banking) sin autorización.',
                    'Inicialización (Boot): Desde que apretás el botón hasta que ves el desktop, el kernel está inicializando y configurando todo el hardware.'
                ],
                highlight: 'Concepto Clave: El SO existe para que el hardware sea usable. Sin él, cada programa tendría que gestionar los registros y periféricos directamente.'
            }
        },
        {
            id: 'clasificacion',
            title: 'Tiempo Real y Virtuales',
            content: {
                description: 'No todos los SO sirven para lo mismo. Algunos tienen que ser ultra-precisos y otros crean entornos completamente virtualizados.',
                items: [
                    'Tiempo Real Crítico (Hard RT): Si tarda un milisegundo de más, el sistema falla (ej. frenos de un auto o un marcapasos).',
                    'Tiempo Real Blando (Soft RT): Se intenta cumplir el tiempo, pero si falla está "lento", no roto (ej. streaming de video).',
                    'Sistemas Virtuales: Una máquina virtual corriendo sobre hardware virtual que, a su vez, corre sobre hardware real.',
                    'Propósito General vs Específicos: Windows/Linux vs el SO que maneja tu lavarropas o la centralita del motor.'
                ],
                highlight: 'Diferencia de Oro: En un sistema On-Line el retraso es molestia; en Tiempo Real el retraso es mal funcionamiento.'
            }
        },
        {
            id: 'arquitectura',
            title: 'Monolíticos vs Microkernel',
            content: {
                description: '¿Todo en un solo bloque o todo separado por servicios? La pelea eterna de Tanenbaum vs Torvalds.',
                items: [
                    'Monolítico (Linux): Todo el código del kernel vive en el mismo espacio. Es rapidísimo pero un driver roto te tira todo el sistema.',
                    'Microkernel (Minix/QNX): Solo lo básico va en el kernel.Drivers y FS son procesos comunes. Muy robusto y seguro.',
                    'Sistemas Híbridos: Lo que usa Windows y macOS. Tratan de meter lo crítico adentro y lo demás afuera para no perder velocidad.',
                    'Modularidad y Mantenimiento: El microkernel gana en limpieza, pero el monolítico gana en performance bruta.'
                ],
                highlight: 'Pregunta de Final: ¿Por qué el Microkernel es más robusto? Porque si el driver de video explota, el kernel sigue vivo y podés reiniciar el driver.'
            }
        },
        {
            id: 'interrupciones',
            title: 'Manejo de Interrupciones',
            content: {
                description: 'Sin interrupciones, la CPU desperdiciaría ciclos preguntando constantemente a cada dispositivo si ya terminó su tarea.',
                items: [
                    'Polling vs Interrupción: Polling es mirar el celu cada 5 segundos; Interrupción es que te suene una notificación.',
                    '[[ IRQ | Interrupt Request (Solicitud de Interrupción): señal eléctrica o línea de hardware que envía un periférico (teclado, disco, placa de red) al controlador de interrupciones (PIC/APIC) para avisarle a la CPU que necesita atención. Cada dispositivo tiene un número de IRQ asignado que permite identificarlo y priorizarlo. ]]: Es la señal física con la que un dispositivo le avisa a la CPU que ocurrió un evento (ej. presionaste una tecla o terminó una lectura de disco). Su número identifica qué dispositivo la generó y sirve para ubicar su rutina de atención en el Vector de Interrupciones.',
                    'Vector de Interrupciones: Una tabla en memoria que tiene las direcciones de las [[RAI (ES) / ISR (EN) | Rutina de Atención a Interrupción]].',
                    '[[RAI | Rutina de Atención a Interrupción]]: Es el pedazo de código del kernel que sabe qué hacer cuando llega una señal específica del hardware.',
                    'Traps (Excepciones): Cuando el software ejecuta una operación inválida (ej. dividir por cero), el hardware genera un Trap para que el kernel tome el control.',
                    'Salvado de Contexto: Antes de atender la interrupción, el SO guarda qué estaba haciendo para poder volver después sin romper nada.',
                    'Interrupciones Enmascarables: La CPU puede "ignorar" o postergar estas señales si está haciendo algo muy importante (se usa un Bit de Máscara). Típico de E/S común.',
                    'Interrupciones No Enmascarables (NMI): Son señales críticas que no se pueden ignorar. Se reservan para eventos críticos como errores de paridad de memoria o fallos de energía (Power Failure).',
                    'Manejo Secuencial: Las interrupciones se atienden de a una. Si llega una mientras se atiende otra, queda pendiente hasta que la actual termine. Simple, pero rígido.',
                    'Manejo Anidado (Nesting): Una interrupción de mayor prioridad puede interrumpir a la actual. Es vital para sistemas de tiempo real donde el teclado no puede esperar a que termine la impresora.',
                    'Prioridades: El hardware (como el [[ PIC | Programmable Interrupt Controller: Chip encargado de gestionar las interrupciones de hardware y enviarlas a la CPU según su prioridad. ]] o [[ APIC | Advanced Programmable Interrupt Controller: Versión avanzada y multinúcleo del PIC, necesaria para sistemas modernos y SMP. ]]) decide quién pasa primero basándose en niveles de prioridad fijos o configurables.'
                ],
                highlight: 'Dato de Final: ¿Pueden ocurrir a la vez? Sí, pero se atienden según la **Prioridad**. Si son de igual prioridad, suele ganar la que llegó primero o la que tiene el número de IRQ más bajo.'
            }
        },
    ],
    examQuestions: [
        {
            type: 'V/F',
            question: 'La concurrencia y el paralelismo son exactamente el mismo concepto y requieren de múltiples procesadores para funcionar.',
            answer: 'Falso',
            explanation: 'Son distintos. La concurrencia da la ilusión de simultaneidad intercalando tareas muy rápido (puede ocurrir en un solo núcleo mediante multiprogramación). El paralelismo implica que dos o más tareas se ejecutan físicamente al mismo tiempo real, lo cual requiere hardware multi-núcleo o multiprocesador.'
        },
        {
            type: 'V/F',
            question: 'En una arquitectura NUMA, todos los procesadores acceden a todas las partes de la memoria principal exactamente a la misma velocidad.',
            answer: 'Falso',
            explanation: 'Ese es el modelo UMA (Uniform Memory Access). En NUMA (Non-Uniform Memory Access), cada procesador tiene memoria local que es mucho más rápida de acceder que la memoria conectada a los otros procesadores.'
        },
        {
            type: 'V/F',
            question: 'Un fallo en el driver de video en un Sistema Operativo Monolítico puro provocará la caída total (Kernel Panic / Pantalla Azul) del sistema.',
            answer: 'Verdadero',
            explanation: 'En un SO Monolítico, los drivers y el kernel se ejecutan en el mismo espacio vital de memoria (kernel space). Si falla un componente, corrompe toda la estructura y hace caer todo el sistema.'
        },
        {
            type: 'Desarrollo',
            question: '¿Cuál es la principal diferencia entre un Sistema de Tiempo Real Crítico (Hard RT) y uno Blando (Soft RT)?',
            answer: 'En el Tiempo Real Crítico (Hard RT), no cumplir un deadline exacto (tardar de más) implica una falla catastrófica del sistema (ej. un freno ABS o un marcapasos). En el Blando (Soft RT), si se pasa el deadline, se degrada la calidad del servicio pero el sistema no colapsa (ej. un poco de lag en un streaming de video).',
        },
        {
            type: 'Desarrollo',
            question: 'Compará la técnica de Polling (encuesta permanente) contra el uso de Interrupciones.',
            answer: 'En el Polling, el procesador gasta ciclos constantemente preguntando a los periféricos si necesitan atención, perdiendo muchísimo tiempo de trabajo útil. Con el modelo de Interrupciones, la CPU hace lo suyo hasta que un dispositivo le envía una señal física forzándola a detenerse y atender el requerimiento, optimizando radicalmente el uso del tiempo.',
        },
        {
            type: 'Desarrollo',
            question: 'Explicá qué sucede cuando se presiona una tecla o llega una interrupción de hardware, utilizando el concepto de Vector de Interrupciones.',
            answer: 'El hardware envía una señal (IRQ), la CPU interrumpe lo que está haciendo, guarda su contexto para no perder datos, y utiliza esa IRQ para consultar el Vector de Interrupciones. Esta es una tabla en RAM de donde obtiene la dirección exacta en memoria de la Rutina de Atención a Interrupción (RAI o handler) para ese dispositivo. Luego, ejecuta ese código y vuelve a lo que estaba haciendo.',
        },
        {
            type: 'V/F',
            question: '¿Una interrupción de tipo NMI (Non-Maskable Interrupt) puede ser ignorada por el procesador si este se encuentra ejecutando una sección crítica de código?',
            answer: 'Falso',
            explanation: 'Las NMI, por definición, no son enmascarables. El hardware de la CPU garantiza que se atiendan de forma inmediata, ya que suelen estar asociadas a fallos críticos de hardware (como pérdida de energía o errores de memoria) que no permiten postergación.'
        },
        {
            type: 'V/F',
            question: 'En el manejo secuencial de interrupciones, ¿una interrupción de alta prioridad puede detener la ejecución de una RAI de baja prioridad que ya estaba en curso?',
            answer: 'Falso',
            explanation: 'Eso ocurre en el manejo ANIDADO. En el secuencial, las interrupciones se atienden estrictamente de a una; cualquier otra interrupción queda pendiente hasta que la actual finalice, sin importar su prioridad.'
        },
        {
            type: 'Desarrollo',
            question: '¿Cuáles son las dos condiciones principales para que ocurra el anidamiento (nesting) de interrupciones?',
            answer: '1. Que la nueva interrupción tenga un nivel de prioridad MAYOR a la que se está ejecutando. 2. Que el sistema (hardware y SO) soporte y tenga habilitadas las interrupciones anidadas, permitiendo que la CPU sea interrumpida mientras ya está dentro de una RAI.'
        },
        {
            type: 'V/F',
            question: 'Si un proceso está realizando cálculos (CPU Bound), este puede ser interrumpido temporalmente por una interrupción de software proveniente de otro proceso de mayor prioridad.',
            answer: 'Falso',
            explanation: 'Las interrupciones de software (syscalls/traps) son generadas por el programa que está en ejecución. Si el proceso actual es el que realiza cálculos, ningún otro proceso puede generar una interrupción de software; otro proceso podría ser seleccionado por el planificador tras una interrupción de hardware (ej: timer/quantum).'
        },
        {
            type: 'V/F',
            question: 'Postergar la atención de una interrupción por software puede afectar la normal ejecución de otros procesos en el sistema.',
            answer: 'Falso',
            explanation: 'Una interrupción por software (syscall) es un servicio que el SO le brinda al proceso que la invocó. Si se posterga, solo se afecta al proceso que lanzó ese pedido, no a los demás.'
        },
        {
            type: 'V/F',
            question: 'El tratamiento de una interrupción de hardware interna es enmascarable, si la excepción se produjo por "código de instrucción inválido".',
            answer: 'Falso',
            explanation: 'Las interrupciones de hardware internas (excepciones) se producen dentro del procesador y no pueden ser enmascaradas. Una instrucción inválida debe ser atendida de inmediato; caso contrario, el procesador no puede continuar con la ejecución.'
        },
        {
            type: 'V/F',
            question: 'Las interrupciones de hardware externas siempre generan un process switch, un context switch y un cambio de ejecución.',
            answer: 'Falso',
            explanation: 'Puede haber context switch sin process switch. Por ejemplo, si se está ejecutando un proceso "A" y llega una IHE, se carga la RAI. Pero si después de atender la interrupción continúa ejecutando el mismo proceso "A", no se produce un process switch completo.'
        },
        {
            type: 'V/F',
            question: 'En un entorno con 2 procesadores y administrado con un SO sin sustitución de procesos, se pueden producir más de dos interrupciones de hardware externo en forma simultánea.',
            answer: 'Verdadero',
            explanation: 'Las IHE las generan los dispositivos de E/S, no los procesadores. Si hay un disco y una impresora conectados a un canal multiplexor, cada procesador podría estar ejecutando un proceso distinto y ambos dispositivos podrían terminar sus operaciones al mismo tiempo, generando IHEs simultáneas independientemente de la cantidad de procesadores.'
        },
        {
            type: 'V/F',
            question: 'Las interrupciones son posibles gracias a la existencia del modo dual de operaciones.',
            answer: 'Falso',
            explanation: 'El modo dual (usuario/kernel) facilita la atención segura de las interrupciones al permitir ejecutar código privilegiado, pero no es lo que las genera. Las interrupciones existen gracias al hardware (líneas de IRQ, controlador de interrupciones PIC/APIC) que señaliza eventos a la CPU.'
        },
        {
            type: 'V/F',
            question: 'La ejecución de instrucciones en modo Kernel no puede ser interrumpida por la llegada de IRQs.',
            answer: 'Falso',
            explanation: 'Las interrupciones no enmascarables (NMI) pueden interrumpir incluso la ejecución en modo kernel. Ejemplo: el SO está atendiendo una syscall y en ese instante ocurre una IHE de un dispositivo de E/S; se atiende dicha interrupción y luego se retoma la syscall.'
        },
        {
            type: 'V/F',
            question: 'En un sistema monoprocesador multiprogramado, el SO puede atender dos o más interrupciones en forma simultánea.',
            answer: 'Falso',
            explanation: 'En un sistema monoprocesador solo hay un procesador, por lo tanto solo puede ejecutar una instrucción a la vez. Si ocurren dos interrupciones simultáneamente, el SO debe elegir cuál atender primero según la prioridad.'
        },
        {
            type: 'V/F',
            question: 'La interrupción generada por la terminación de un evento de I/O de un dispositivo, generalmente es no enmascarable.',
            answer: 'Verdadero',
            explanation: 'Las interrupciones de E/S son interrupciones de hardware externo que tienen alta prioridad. La terminación de una operación de I/O debe ser atendida para liberar el dispositivo y notificar al proceso que esperaba el resultado.'
        },
        {
            type: 'V/F',
            question: 'En un sistema monoprocesador, podría al mismo tiempo ocurrir que el proceso en ejecución pida la impresión de pantalla y el SO realice la evaluación del próximo proceso a ejecutar.',
            answer: 'Falso',
            explanation: 'En un sistema monoprocesador solo se puede ejecutar una instrucción a la vez. Si el proceso pide una E/S (syscall), el SO debe atender dicha solicitud, y al mismo tiempo no podría estar evaluando cuál es el próximo proceso a ejecutar.'
        },
        {
            type: 'V/F',
            question: 'Las instrucciones en modo privilegiado siempre son atómicas.',
            answer: 'Falso',
            explanation: 'El modo privilegiado (kernel) permite ejecutar instrucciones especiales que no están disponibles en modo usuario, pero eso no las hace atómicas. Una interrupción de hardware puede interrumpir la ejecución incluso en modo kernel. La atomicidad depende de la instrucción específica y del hardware, no del modo de ejecución.'
        },
        {
            type: 'V/F',
            question: 'En un sistema monoprocesador es posible que se generen en un mismo instante dos interrupciones por software.',
            answer: 'Falso',
            explanation: 'Las interrupciones de software (syscalls/traps) son generadas por el programa en ejecución. En un monoprocesador solo se ejecuta un proceso a la vez, por lo tanto solo puede generarse una interrupción de software a la vez. Si hubiera más de una syscall pendiente, se atenderían secuencialmente.'
        },
        {
            type: 'V/F',
            question: 'El procesador se entera de que hay una interrupción de hardware externa ya que se le activa el FLIH.',
            answer: 'Verdadero',
            explanation: 'El [[FLIH|First Level Interrupt Handler]] es un mecanismo del procesador (un bit/flag) que se enciende cuando llega una interrupción de hardware externa. Desde el punto de vista del procesador, una interrupción no es más que un bit que se activa en un sector específico del procesador (el FLIH), señalizando que hay un evento pendiente de atención.'
        },
        {
            type: 'V/F',
            question: 'Cuando se recibe una interrupción de hardware durante la ejecución de un proceso, para que el SO pueda ejecutar la rutina de atención se debe desalojar previamente al proceso.',
            answer: 'Falso',
            explanation: 'No es necesario desalojar al proceso (sacarlo del estado de Ejecución a Listos mediante un process switch). Al llegar una interrupción de hardware, la CPU realiza un context switch liviano: guarda los registros y el PC del proceso actual, salta a la [[RAI|Rutina de Atención a Interrupción]] en modo kernel y, una vez atendida la interrupción, puede restaurar el contexto y continuar ejecutando exactamente el mismo proceso sin haberlo desalojado.'
        },
        {
            type: 'V/F',
            question: 'En un sistema con múltiples procesadores, ¿puede haber tantas interrupciones de software simultáneas como la cantidad de procesadores tenga?',
            answer: 'Verdadero',
            explanation: 'En un sistema multiprocesador, cada núcleo puede estar ejecutando un proceso distinto que invoque una [[Syscall|Llamada al sistema que genera una interrupción por software]] en el mismo instante físico. Como cada CPU atiende su propia interrupción de forma independiente y en paralelo, pueden producirse hasta N interrupciones de software simultáneas en una máquina de N procesadores.'
        },
        {
            type: 'V/F',
            question: 'La única diferencia entre una interrupción y un trap es que la segunda no necesita registrarse en el vector de interrupciones y la primera sí.',
            answer: 'Falso',
            explanation: 'Tanto las interrupciones externas como los [[Trap|Excepción o interrupción sincrónica originada dentro de la CPU por un error o una llamada al sistema]] utilizan el vector de interrupciones (IDT) para localizar su rutina de atención. La diferencia real está en su origen y sincronía: las interrupciones de hardware externas son asincrónicas respecto al programa en ejecución (provienen de dispositivos como disco, reloj o red), mientras que los traps son sincrónicos y se originan por la instrucción actual (división por cero, fallo de página, syscall).'
        },
        {
            type: 'V/F',
            question: 'El modo dual de instrucciones permitió la implementación de algoritmos de planificación "preemptive" (expropiativos).',
            answer: 'Falso',
            explanation: 'El modo dual (Usuario vs. Kernel) protege los recursos y restringe instrucciones privilegiadas, pero el mecanismo de hardware que hace posible la planificación expropiativa (preemptive) son las interrupciones periódicas del reloj (timer / clock interrupt), que permiten al SO recuperar el control de la CPU cuando vence el quantum de un proceso.'
        },
        {
            type: 'V/F',
            question: 'Una interrupción de software solo puede ser interrumpida por una interrupción de hardware interna.',
            answer: 'Falso',
            explanation: 'Mientras se atiende una interrupción de software (en modo kernel), si las interrupciones no están enmascaradas, puede ser interrumpida por cualquier interrupción de mayor prioridad, ya sea de hardware externa (como el reloj o un evento de disco urgente) o de hardware interna (excepción).'
        },
        {
            type: 'Desarrollo',
            question: 'Suponga que un driver detecta un fallo en el dispositivo que controla. ¿Es una situación posible en un sistema operativo moderno y cuál es el rol del driver frente al SO?',
            answer: 'Sí, es completamente posible y esperado. El driver es el software específico que conoce los registros y comandos del dispositivo, por lo que su responsabilidad es monitorear su estado, detectar condiciones de error e intentar recuperarlo o reiniciarlo a un estado utilizable. Si no puede resolverlo localmente, notifica al Sistema Operativo, que se encarga de registrar (loguear) el fallo, reintentar la operación, aislar o deshabilitar el dispositivo e informar al usuario o al proceso solicitante.'
        }
    ],
    lab: {
        language: 'C',
        task: 'Implementá un mini-shell en C usando fork(), execvp() y wait(). Asegurate de hacer wait() correctamente para evitar procesos zombie.',
    },
    conversation: {
        id: 'debate-kernel',
        title: 'La Gran Pelea: Monolítico vs Microkernel',
        topic: 'Tanenbaum vs Torvalds (1992 USENET Archive)',
        messages: [
            {
                role: 'expert',
                name: 'Andrew Tanenbaum',
                message: 'Linus, Linux es un anacronismo. Escribir un kernel monolítico en 1991 es un error de diseño gigante. Es como volver a los 70. El futuro es el Microkernel: modular, elegante y robusto. Linux es obsoleto antes de nacer.',
            },
            {
                role: 'student',
                name: 'Linus Torvalds',
                message: 'Andrew, desde un punto de vista teórico-académico, capaz tenés razón. Pero desde el punto de vista práctico, los microkernels son un desastre de performance. Linux funciona ACÁ Y AHORA, y es rápido. Tus microkernels son un sueño de laboratorio que nadie usa.',
                isRight: true,
            },
            {
                role: 'expert',
                name: 'Andrew Tanenbaum',
                message: '¡La performance no es excusa para un diseño pobre! Si un driver de video falla en Linux, se cae TODO el sistema. En un Microkernel, el driver es un proceso más. La seguridad y la portabilidad valen más que unos milisegundos.',
            },
            {
                role: 'student',
                name: 'Linus Torvalds',
                message: 'Portabilidad es lo que hacés cuando no podés hacer que tu SO corra bien en ningún lado. Mi kernel es monolítico porque es lo que hace que el hardware rinda al máximo. Avísame cuando MINIX sea algo más que un juguete para estudiantes de Sistemas.',
                isRight: true,
            }
        ],
        conclusion: {
            winner: 'Linus Torvalds',
            explanation: 'Aunque Tanenbaum tenía razón técnica sobre la robustez (Microkernel), Linus ganó "en la calle". El enfoque pragmático y performante del kernel monolítico de Linux permitió que escalara y dominara el mundo, mientras que los microkernels puros quedaron relegados a nichos específicos o investigación, demostrando que en Sistemas Operativos, la velocidad y la adopción real mandan sobre la elegancia teórica.'
        }
    },
    challenge: {
        id: 'shell-basico',
        title: 'Desafío Práctico: Mini-Shell en C',
        description: 'Implementar un mini-shell básico en C que use fork(), execvp() y wait().',
        task: 'Tu tarea es escribir un programa en C que lea una línea de comando del usuario, cree un proceso hijo para ejecutar ese comando y espere a que termine antes de pedir el siguiente comando. El shell debe terminar si el usuario escribe "exit".',
        hints: [
            'Usá `fgets` para leer la entrada del usuario.',
            'Recordá limpiar el salto de línea (`\\n`) al final del comando.',
            'Usá `strtok` para separar el comando de sus argumentos.',
            'No te olvides del `wait(NULL)` para evitar procesos zombies.'
        ],
        solutionCode: {
            language: 'c',
            code: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <unistd.h>
#include <sys/wait.h>

int main() {
    char command[100];
    char *args[10];

    while (1) {
        printf("so-shell> ");
        if (fgets(command, sizeof(command), stdin) == NULL) break;
        
        // Limpiar el \\n
        command[strcspn(command, "\\n")] = 0;

        if (strcmp(command, "exit") == 0) break;

        if (fork() == 0) {
            // Proceso Hijo
            char *token = strtok(command, " ");
            int i = 0;
            while (token != NULL) {
                args[i++] = token;
                token = strtok(NULL, " ");
            }
            args[i] = NULL;
            execvp(args[0], args);
            perror("Error en execvp");
            exit(1);
        } else {
            // Proceso Padre
            wait(NULL);
        }
    }
    return 0;
}`
        }
    },
    animations: [
        {
            id: 'interrupt',
            title: 'El Viaje de la Interrupción',
            description: 'Observá cómo el hardware notifica al kernel y el manejador atiende la interrupción sin perder el estado del proceso.',
            instructions: [
                'Hacé clic en "Generar Interrupción" para simular un evento de hardware.',
                'Observá cómo la CPU detiene el proceso actual.',
                'Seguí el flujo de ejecución hacia el manejador de interrupciones (ISR).',
                'Mirá cómo se restaura el contexto del proceso una vez que termina.'
            ],
        }
    ],
};
