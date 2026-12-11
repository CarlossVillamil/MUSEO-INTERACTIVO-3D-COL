# Guion de la prueba de usabilidad

Prueba moderada, presencial, con al menos 5 participantes. Cada sesión dura unos 20 minutos: 15 de tareas y 5 del cuestionario SUS.

## Antes de la sesión

- Computador con Chrome, Edge o Firefox, mouse y audífonos o parlantes.
- Abrir la demo con `?prueba` al final de la URL (por ejemplo `https://<demo>/?prueba`). Arriba a la izquierda aparece la barra del facilitador.
- Escribir el código del participante (P1, P2…) en la barra. No se registran nombres ni datos personales.
- Tener a mano esta hoja para anotar observaciones.

## Introducción para el participante (leer en voz alta)

> Gracias por ayudarnos. Vamos a probar un museo virtual, no a ti: si algo es difícil, es un problema del museo. Te voy a pedir que hagas unas tareas cortas y que pienses en voz alta mientras las haces. No puedo ayudarte durante las tareas, pero al final podemos conversar. ¿Empezamos?

Pulsar **Iniciar prueba** en la barra. La tarea en curso aparece arriba, al centro de la pantalla.

## Tareas

Cada tarea se da por lograda sola cuando el museo detecta que se cumplió. Si el participante se rinde o pasan 3 minutos, pulsar **No la logró**. Si comete un error que el registro no detecta (por ejemplo, se pierde o entra a una sala equivocada), pulsar **Marcar error**.

| # | Tarea | Se logra cuando… | Qué observar |
| --- | --- | --- | --- |
| 1 | Entra a la Sala Precolombina. | Está dentro de la sala 1. | ¿Entiende cómo caminar y capturar el cursor? |
| 2 | Abre la ficha del Poporo de oro. | Tiene abierta la ficha del poporo. | ¿Descubre la mira y el clic sobre la pieza? |
| 3 | Escucha la audioguía de una pieza. | Suena una audioguía. | ¿Encuentra el botón en la ficha? ¿Lee los subtítulos? |
| 4 | Mira una pieza en 3D desde todos sus ángulos. | Está en el modo de inspección. | ¿Gira y acerca la pieza sin ayuda? ¿Sabe volver? |
| 5 | Usa el plano para ubicar la Sala de la Independencia y llega hasta ella. | Está dentro de la sala 3. | ¿Recuerda la tecla M? ¿Se orienta con el plano? |
| 6 | En la Sala de la República, reproduce el video sobre el café. | El video se reproduce. | ¿Se acerca al panel? ¿Entiende cómo reproducirlo? |

El registro guarda por cada tarea su **tiempo**, si se **logró** y sus **errores**: los clics en la escena que no tocaron nada más los que marque el facilitador.

## Cuestionario SUS

Al terminar la última tarea aparece el cuestionario SUS (10 frases, escala de 1 a 5). El participante lo responde solo y pulsa **Enviar respuestas**. El puntaje (0 a 100) queda registrado; la barra lo muestra al facilitador.

## Al terminar

1. Pulsar **Exportar sesión**: se descarga `sesion-museo-<código>-<fecha>.json`.
2. Guardar el archivo en `docs/usabilidad/sesiones/`.
3. Preguntar al participante: ¿qué fue lo más difícil? ¿Qué cambiarías?
4. Recargar la página antes del siguiente participante.

Con todas las sesiones guardadas, `pnpm analyze:usability` escribe en `docs/usabilidad/resultados.md` el éxito, el tiempo y los errores por tarea, y el SUS de cada participante y su promedio.

## Hoja de observación

| Participante | Tarea | Observación | Severidad (alta, media, baja) |
| --- | --- | --- | --- |
| | | | |

Severidad: **alta** si impide completar la tarea, **media** si la retrasa o confunde, **baja** si es una molestia menor.
