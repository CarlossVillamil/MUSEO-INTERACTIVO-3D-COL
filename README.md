# Museo Interactivo 3D de Colombia

Museo virtual en 3D que se recorre en primera persona desde el navegador: cuatro salas alrededor de un patio colonial, de la orfebrería precolombina a la República, con 28 piezas en 3D, fichas técnicas, audioguía con subtítulos, paneles con imagen y video, y un modo de inspección para girar cada pieza.

**Demo pública:** [museo-interactivo-3-d-col.vercel.app](https://museo-interactivo-3-d-col.vercel.app). Para navegadores de escritorio (Chrome, Edge, Firefox) con mouse y teclado.

## Instalación

Requisitos: Node.js 20.19 o superior (lo exige Vite 8) y pnpm.

```bash
git clone https://github.com/CarlossVillamil/MUSEO-INTERACTIVO-3D-COL.git
cd MUSEO-INTERACTIVO-3D-COL
pnpm install
pnpm dev
```

Abre la dirección que muestra la terminal (por defecto http://localhost:5173). Cada push a `main` se despliega solo en Vercel.

## Tecnologías

| Tecnología                                  | Para qué se usa                                                                      |
| ------------------------------------------- | ------------------------------------------------------------------------------------ |
| Vite 8 + React 19                           | Empaquetado, servidor de desarrollo e interfaz                                       |
| three.js + React Three Fiber + drei         | Escena 3D como componentes de React; controles, texto 3D, paneles HTML 3D, contornos |
| Zustand                                     | Estado global: el único puente entre la interfaz 2D y la escena 3D                   |
| @react-three/rapier                         | Física: colisiones y controlador de personaje                                        |
| @react-three/postprocessing                 | Oclusión ambiental y mapeo de tonos                                                  |
| gltf-transform, meshoptimizer, sharp, Draco | Optimización de modelos: LOD, texturas WebP, geometría comprimida                    |
| System.Speech (Windows) + ffmpeg            | Generación de las audioguías en español                                              |
| Vitest, ESLint, Prettier                    | Pruebas, calidad y formato del código                                                |
| r3f-perf                                    | Panel de rendimiento en desarrollo (`?debug`)                                        |
| Vercel                                      | Despliegue continuo desde GitHub                                                     |

## Scripts

| Comando                     | Descripción                                               |
| --------------------------- | --------------------------------------------------------- |
| `pnpm dev`                  | Servidor de desarrollo                                    |
| `pnpm build`                | Build de producción                                       |
| `pnpm lint`                 | ESLint                                                    |
| `pnpm test`                 | Pruebas unitarias (Vitest)                                |
| `pnpm format`               | Formatea `src/` con Prettier                              |
| `pnpm optimize:models`      | Optimiza los modelos 3D (ver abajo)                       |
| `pnpm generate:audioguides` | Genera las audioguías y sus subtítulos (Windows y ffmpeg) |
| `pnpm analyze:usability`    | Resume las sesiones de la prueba de usabilidad            |

## Pipeline de modelos 3D

Los modelos exportados desde Blender (`.glb`) se guardan en `models/source/`, en una subcarpeta por sala (`pre-colombina/`, `colonial/`, `independencia/`, `republica/`), y se optimizan con:

```bash
pnpm optimize:models
```

El script (`scripts/optimize-models.js`, con [gltf-transform](https://gltf-transform.dev)) escribe en `public/models/`, con la misma estructura de carpetas, por cada modelo:

| Archivo           | Contenido                  |
| ----------------- | -------------------------- |
| `nombre.glb`      | LOD0: geometría completa   |
| `nombre.lod1.glb` | LOD1: ~50% de los vértices |
| `nombre.lod2.glb` | LOD2: ~20% de los vértices |

Pasos aplicados: conversión de materiales _spec/gloss_ a _metal/rough_ (three.js ya no soporta `KHR_materials_pbrSpecularGlossiness`), limpieza (`dedup`, `prune`, `weld`), simplificación con meshoptimizer (LOD1/LOD2), texturas a **WebP** (máx. 2048 px, calidad 85) y geometría comprimida con **Draco**. Informa la reducción de peso de cada archivo y termina con error si alguno supera los 5 MB de la Definición de Hecho.

> Los originales de `models/source/` no se versionan (están en `.gitignore` por su peso); solo se suben los optimizados de `public/models/`, que son los que publica Vercel.

> Los GLB optimizados usan las extensiones `KHR_draco_mesh_compression` y `EXT_texture_webp`. El decodificador Draco se sirve localmente desde `public/draco/` (copiado de `three/examples/jsm/libs/draco/gltf/`; actualizarlo si se actualiza three).

## Controles

| Acción             | Control                                     |
| ------------------ | ------------------------------------------- |
| Entrar al museo    | Botón «Entrar al museo» (captura el cursor) |
| Capturar el cursor | Clic sobre la escena                        |
| Moverse            | `W` `A` `S` `D`                             |
| Correr             | `Shift` mientras te mueves                  |
| Mirar alrededor    | Mouse                                       |
| Ver ficha técnica  | Apuntar a una vitrina con la mira y clic    |
| Cerrar ficha       | `Esc` o botón «Cerrar»                      |
| Pausar / liberar   | `Esc`                                       |
| Opciones           | `Esc` y luego «Opciones»                    |
| Mostrar mapa       | `M`                                         |

## Arquitectura

```
src/
├── data/              # Catálogos puros: salas y vanos, artefactos, paneles, audioguías, tareas de la prueba
├── store/             # Estado global con Zustand: museo, preferencias, sesión y prueba de usabilidad
├── scene/             # Canvas, visitante (Player), física, luces, audio, posprocesado y distribución (layout)
├── lib/               # Utilidades sin estado: filtro de consola de three.js, depuración, reglas de la prueba
├── rooms/             # Una carpeta por sala + registro (rooms/index.js)
└── components/
    ├── three/         # Componentes 3D: recinto, salas, vitrinas, piezas, paneles, colliders
    └── ui/            # Interfaz 2D: bienvenida, ficha, inspección, plano, pausa, opciones, prueba
scripts/               # Pipeline de modelos, audioguías y análisis de la prueba de usabilidad
docs/usabilidad/       # Guion de la prueba, sesiones exportadas y resultados
```

### Comunicación 2D ↔ 3D

La escena 3D y la interfaz 2D **no se importan entre sí**: ambas se comunican únicamente a través de `store/useMuseumStore.js`.

```
Clic en artefacto (components/three/Artifact)
        │  selectArtifact(id)
        ▼
useMuseumStore  ── selectedArtifactId
        │  selectSelectedArtifact
        ▼
Ficha 2D (components/ui/ArtifactCard)
```

| Estado               | Acciones                                 |
| -------------------- | ---------------------------------------- |
| `loadProgress`       | `setLoadProgress(p)`                     |
| `isSceneReady`       | `markSceneReady()`                       |
| `hasEntered`         | `enterMuseum()`                          |
| `currentRoomId`      | `enterRoom(id)` (null = fuera de salas)  |
| `playerPosition`     | `setPlayerPosition(x, z)`                |
| `isMapOpen`          | `toggleMap()`                            |
| `selectedArtifactId` | `selectArtifact(id)`, `clearSelection()` |
| `isPaused`           | `pause()`, `resume()`                    |
| `isInspecting`       | `startInspection()`, `stopInspection()`  |
| `audioStatus`        | `playAudioGuide()`, `pauseAudioGuide()`  |
| `aimedArtifactId`    | `aimArtifact(id)`, `clearAim(id)`        |

Reglas:

- `components/ui` nunca importa de `scene`, `rooms` ni `components/three` (y viceversa).
- Los datos de `data/` no dependen de React ni de Three.js.

### Pantalla de bienvenida y carga

- La escena se envuelve en `<Suspense>`: `SceneReady` solo se monta cuando todos los recursos (fuente de la señalética, modelos…) terminaron de cargar, y entonces marca `isSceneReady`.
- `LoadingTracker` publica el porcentaje de `useProgress` (loaders de three.js) en `loadProgress`.
- `WelcomeScreen` presenta el museo, el recorrido y los controles con una línea de progreso mientras carga; al terminar, el fondo se abre y deja ver el claustro, y aparece «Entrar al museo». Ese clic también captura el cursor: `Player` gestiona la captura y solo la permite después de entrar.

### Distribución del museo: un claustro

Las salas rodean un patio abierto con una fuente, como las casas coloniales donde funcionan muchos museos colombianos. El recorrido es cronológico y gira alrededor del patio:

```
        ┌──────────────┬──────────────┐
        │ 2 Colonia    ▯ 3 Independ.  │
        ├──────▯───────┼──────▯───────┼──────────────┐
        │ 1 Precolomb. ▯    Patio     ▯ 4 República  │
        └──────────────┼─────    ─────┼──────────────┘
                       │  Vestíbulo ● │  ● inicio
                       └──────────────┘
```

- `data/rooms.js` define los espacios (`COMMON_AREAS`: vestíbulo y patio; `ROOMS`: las salas, cada una con el color de sus muros) y los vanos (`DOORS`). `entrance` marca la puerta por la que se entra a cada sala siguiendo el recorrido.
- `scene/layout.js` genera los muros a partir de los espacios: cada tramo sabe qué espacio tiene a cada lado para pintar cada cara con su color, y los vanos lo cortan dejando un dintel. También ubica las vitrinas contra los muros sin tapar las puertas (primero el muro frente a la entrada) y las 12 columnas de la galería del patio.
- `MuseumShell` construye pisos, techos, muros (cal con zócalo verde en la circulación; color de periodo en las salas), la galería con columnas y la fuente. Las texturas de baldosa, piedra, concreto y cal se dibujan en un canvas al cargar (`scene/textures.js`).
- Cada sala tiene su rótulo (`RoomSign`) pintado sobre el muro, encima de su puerta de entrada y del lado de afuera: número del recorrido, nombre y periodo, en Newsreader (archivo .woff local, compatible con troika-three-text).
- Al cruzar una puerta, `Player` publica la sala en el store y `RoomBanner` muestra su número, nombre y periodo durante unos segundos. La tecla `M` abre el plano con la posición actual.

### Sistema visual

- **Color** (`src/index.css`): índigo profundo para los paneles, cal para el texto y tumbaga (la aleación de oro y cobre de los orfebres) solo para lo que se puede accionar. Cada sala aporta su color (`data/rooms.js`), que se repite en el recorrido de la bienvenida, el plano y el filo de la ficha.
- **Tipografía**: Newsreader (variable, con tamaño óptico) para títulos y textos de lectura; Archivo para botones, controles e indicaciones. Escala de tercera mayor.
- **Escena**: mapeo de tonos neutro y oclusión ambiental (`scene/PostEffects.jsx`, N8AO), cámara de 60° y luz de día sobre el patio (`PatioLight`).
- **Cielo** (`scene/SkyDome.jsx`): cielo físico de drei (`Sky`, dispersión de la luz según el sol) y nubes (`Clouds`) cuya textura se dibuja en un canvas (`getCloudTextureUrl`), sin descargarla de un CDN.
- La interfaz respeta `prefers-reduced-motion`, muestra el foco del teclado y se adapta a pantallas angostas.

### Física y movimiento (Rapier)

- La escena está dentro de `<Physics>` (`@react-three/rapier`). El visitante (`Player`) es un cuerpo cinemático con una cápsula de 0,3 m de radio; en cada cuadro el controlador de personaje de Rapier corrige el paso para que no atraviese ningún collider y lo desliza a lo largo de lo que toca. La cámara sigue al cuerpo a 1,6 m.
- `scene/colliders.js` genera los colliders estáticos de los muros a partir de los mismos tramos que se dibujan (`getWallSegments`), así que la física coincide con lo que se ve y los vanos de las puertas quedan libres. `getObjectColliders` agrega el pedestal de cada vitrina (girado como ella), las 12 columnas de la galería y el brocal de la fuente. `MuseumColliders` los monta todos como un cuerpo fijo.

### Paneles informativos

- `data/panels.js` define los paneles de cada sala: título, texto y una imagen o un video de `public/media/`, con su autor y licencia de Wikimedia Commons (se muestran al pie del panel). `getPanelPlacements` (`scene/layout.js`) los ubica en el muro frente a la entrada, entre las vitrinas.
- `InfoPanel` es una placa sobre el muro con el título, legible de lejos. A menos de 2 m se abre encima el panel HTML 3D (`Html` de drei en modo `transform`, 480 px = 1,2 m) con el texto y la imagen o el video; al alejarse se cierra.
- Con el cursor capturado los clics llegan a la escena, no al HTML: el video se reproduce o pausa apuntando a la placa con la mira y haciendo clic. Se descarga solo al reproducirlo (`preload="none"`) y se detiene al alejarse.

### Vestíbulo: presentación del proyecto

- El visitante empieza al fondo del vestíbulo, mirando al patio por la arcada (`SPAWN_POINT` en `data/rooms.js`).
- El vestíbulo funciona como sala de presentación y portafolio (`PortfolioHall`, datos en `data/portfolio.js`): a la izquierda, una placa con el proyecto, su autor, el programa y el escudo de la Universidad del Valle (dominio público, de Wikimedia Commons, en `public/media/portafolio/`); a la derecha, las habilidades usadas en el proyecto.
- GitHub y LinkedIn se exhiben como piezas: su logo flota y se mece sobre un pedestal (`ContactIcon`, que extruye el trazado SVG de Simple Icons, CC0). Con la mira encima crece y su cartela dice «Clic para abrir»; un clic abre el perfil en una pestaña nueva.

### Patio

- `Plants` dibuja palmas en las esquinas del jardín, arbustos junto a la fuente y dos palmas a lado y lado de la arcada, en macetas de barro con collider (`getPlantPlacements`).
- Sobre el patio hay 12 nubes (`SkyDome`).

### Cuadros

- `data/paintings.js` define 14 cuadros de Wikimedia Commons, con título, autor, fecha y licencia: obras de Theodor de Bry, Gregorio Vásquez de Arce y Ceballos, José Gil de Castro, Epifanio Garay, Ricardo Acevedo Bernal, Joaquín Gutiérrez, José María Espinosa y Frederic Edwin Church, fotografías de Bogotá hacia 1900 (una de Henri Louis Duperly) y fotografías actuales de la Laguna de Guatavita y de Ciudad Perdida. Las imágenes, comprimidas a JPEG de hasta 1024 px, están en `public/media/cuadros/`.
- `getPaintingPlacements` los cuelga en los muros sin puertas que no son el del fondo, entre las vitrinas. `Painting` dibuja el marco dorado, el lienzo (que se carga aparte) y la cartela. Los marcados con `wall: 'central'` van en la cara posterior del muro exento.

### Diseño de exposición

- Cada sala tiene al centro un muro exento (`CentralWall`) de frente a la entrada, con el número y nombre de la sala, su periodo y el texto de sala (`intro` en `data/rooms.js`); por detrás cuelga un cuadro.
- Cada pieza está dentro de una vitrina de vidrio (`ExhibitCase`) y tiene encima su luminaria de riel (`CeilingSpots`), en el mismo punto de donde sale la luz de `ExhibitLights`.
- Una banca de madera (`Bench`) mira a los cuadros de los muros libres.
- `getCentralWall` y `getBenchPlacement` (`scene/layout.js`) ubican el muro y la banca; `getObjectColliders` les agrega collider para que el visitante no los atraviese.

### Ficha técnica

- Con el cursor capturado no hay puntero en pantalla: el visitante apunta con la mira del centro (`Crosshair`). `MuseumScene` lanza los rayos de los clics desde el centro de la vista, con un alcance de 4 m, y `Artifact` solo responde si la pieza está en la sala actual (los rayos no se detienen en los muros).
- Al seleccionar una pieza, `Player` libera el cursor: la navegación queda en pausa (sin mostrar el menú de pausa) y `ArtifactCard` muestra nombre, época, cultura y descripción (`period` y `culture` del catálogo).
- `Esc` o «Cerrar» limpian la selección y `Player` vuelve a capturar el cursor: el recorrido sigue desde la misma posición. Si el navegador rechaza la captura, aparece la pausa y un clic la retoma.

### Resaltado de objetos interactivos

- Cada `Artifact` avisa al store cuando la mira entra o sale de él (`aimArtifact` / `clearAim`). Mientras se navega, la pieza apuntada muestra un contorno dorado (`Outlines` de drei en cada malla, 3 px) y la mira se agranda con la indicación «Clic para ver más».
- `Player` reevalúa en cada cuadro qué hay bajo la mira (`events.update()`), para que el resaltado siga al visitante aunque camine sin mover el mouse.
- Paredes, piso y bases no tienen eventos: un clic sobre ellos no hace nada.
- `prepareModel` calcula las normales de los escaneos que no las traen, porque el contorno las necesita.

### Audioguía

- `pnpm generate:audioguides` (Windows, con ffmpeg en el PATH) arma el guion de cada pieza (nombre, cultura y época, descripción), locuta cada frase con la voz en español de Windows y genera `public/audio/<id>.mp3` y `src/data/audioguides.json` con el tiempo de cada frase. `scripts/lib/audioguide.js` adapta el texto para la voz («d.C.» → «después de Cristo», siglos en números, rangos con «a»).
- En la ficha, «Escuchar audioguía» pide al store reproducir; `scene/AudioGuide` lo hace con audio posicional (`PositionalAudio` de three) que sale de la vitrina, y en cada cuadro informa la frase que suena. La ficha la muestra como subtítulo.
- Cerrar la ficha (Esc o «Cerrar») detiene la audioguía.

### Menú de opciones

- En la pausa (`Esc`), «Opciones» permite ajustar el volumen de la audioguía y los videos, la sensibilidad del mouse (0,3× a 2,5×) y activar o desactivar los subtítulos de la audioguía. `store/useSettingsStore.js` guarda las preferencias en el navegador (`localStorage`), así que se recuerdan entre visitas; si el navegador no lo permite, funcionan igual durante la visita.

### Modo de inspección

- Desde la ficha, «Inspeccionar en 3D» activa `isInspecting` en el store. `scene/InspectionScene` abre un lienzo propio sobre el museo con la pieza aislada y centrada (`InspectedArtifact`, normalizada a 1 m).
- `OrbitControls`: arrastrar rota la pieza y la rueda acerca o aleja entre 1 m y 3,4 m (sin desplazamiento lateral). «Restablecer vista» incrementa `inspectionResetCount` y los controles vuelven a la vista inicial.
- «Volver a la ficha» o `Esc` terminan la inspección. Al cerrar la ficha también termina.

### Luces de las vitrinas

- `ExhibitLights` mantiene siempre montados 9 spots (uno por vitrina posible) y los reubica en la sala actual. Si la cantidad de luces cambiara al cruzar una puerta, three.js recompilaría todos los shaders y la escena se congelaría un momento (antes: hasta 433 ms; ahora ningún cuadro pasa de ~17 ms).
- Las sombras se calculan una sola vez cada vez que un spot cambia de vitrina (`shadow.autoUpdate = false`), y `<Preload all />` compila shaders y sube texturas durante la carga.

### Artefactos en las vitrinas

- El catálogo `src/data/artifacts.js` define cada pieza: sala, ficha, modelo GLB, preset de material, tamaño de exhibición y crédito del modelo. El orden dentro de cada sala define su vitrina (`getExhibitSlots` en `scene/layout.js`: contra los muros, orientadas hacia el centro de la sala).
- `Artifact` carga el modelo con `useGLTF`, lo ajusta al tamaño de exhibición y aplica su material (`scene/materials.js`):

| Preset     | Uso                                                |
| ---------- | -------------------------------------------------- |
| `oro`      | Orfebrería: totalmente metálico, reflejos marcados |
| `metal`    | Armas y cascos                                     |
| `ceramica` | Vasijas e instrumentos de barro                    |
| `piedra`   | Bustos y esculturas                                |
| `original` | Respeta el material del modelo                     |

Campos opcionales: `tint` (color uniforme que reemplaza la textura), `rotation` (corrige la orientación del modelo) y `hiddenMeshes` (quita soportes o fotos que traen algunos escaneos).

- Todos los materiales se normalizan a `MeshStandardMaterial`: los _unlit_ no reciben luz y los _physical_ suman mapas que, con las sombras de 9 spots, superan las 16 unidades de textura de la GPU.
- `MuseumEnvironment` genera un mapa de entorno en la escena (paneles de luz, sin HDRI externos) para que los metales tengan qué reflejar.
- Solo se encienden los spots de la sala donde está el visitante (máximo 9 luces con sombra).
- Los créditos de cada modelo (autor, licencia CC y enlace) están en el campo `source` del catálogo.

### Iluminación de vitrinas

Cada vitrina de la sala actual recibe un spotlight (`ExhibitLights`) que proyecta la sombra del artefacto sobre su base. Su intensidad sube de forma gradual cuando el visitante está a menos de 3 m (`scene/proximity.js`).

### Rendimiento y carga diferida

- **Carga diferida de salas:** cada pieza tiene su propio `<Suspense>` (`Exhibit`), así que entrar al museo solo espera el edificio, las fuentes y el código (unos 2 MB comprimidos, menos de 2 s con 10 Mbps); las piezas aparecen sobre sus pedestales a medida que se descargan.
- **Detalle progresivo:** todas las piezas se muestran primero en su versión liviana (LOD2 de `pnpm optimize:models`, 7,4 MB en total frente a 12,5 MB) y pasan al modelo completo solo en la sala donde está el visitante (`getModelPath`, `Artifact`). En el patio se dibujan unos 234 mil triángulos en lugar de 1,13 millones.
- **Calidad adaptable** (`scene/quality.js`): la densidad de píxeles se limita a 1,5 y, si durante el recorrido el promedio cae por debajo de 30 FPS (`PerformanceMonitor`), la escena pasa a 1× y sin oclusión ambiental.

### Registro de sesión para pruebas de usabilidad

- Con `?prueba` en la URL (`https://…/?prueba`) el museo registra la sesión (`store/useSessionStore.js`, `store/sessionRecorder.js`): entrada, llegada y salida de cada sala, fichas abiertas y cerradas, inspección, audioguía, plano, paneles leídos, videos reproducidos y cada clic (en la escena, con la pieza apuntada, o en un botón).
- La barra del facilitador (arriba a la izquierda) pide el código del participante y con «Exportar sesión» descarga `sesion-museo-<participante>-<fecha>.json` con los eventos (`t` en ms desde el inicio) y un resumen: tiempo por sala, clics y piezas abiertas.

### Prueba de usabilidad guiada

- En el modo `?prueba`, «Iniciar prueba» guía al participante por las 6 tareas de `data/usabilityTasks.js` (la tarea en curso se muestra arriba). Cada una se da por lograda sola cuando el museo cumple su objetivo (`lib/usability.js`); el facilitador puede marcar errores o dar la tarea por no lograda. Por tarea quedan el tiempo, el éxito y los errores.
- Al final, el participante responde el cuestionario SUS (10 ítems, 1 a 5) y su puntaje queda en la sesión exportada.
- El protocolo para el facilitador está en [docs/usabilidad/guion-de-prueba.md](docs/usabilidad/guion-de-prueba.md). `pnpm analyze:usability` junta las sesiones de `docs/usabilidad/sesiones/` en `docs/usabilidad/resultados.md`.

### Panel de rendimiento

En desarrollo, agregar `?debug` a la URL (`http://localhost:5173/?debug`) muestra el panel de `r3f-perf`: tiempo de GPU y CPU por cuadro, FPS, draw calls, triángulos y la memoria de GPU en uso (geometrías, texturas y shaders). `scene/DebugPanel.jsx` lo carga de forma diferida y solo en desarrollo: no forma parte del build de producción.

### Advertencias de dependencias

`src/lib/threeConsole.js` filtra, mediante la API oficial `setConsoleFunction` de three.js, solo las advertencias causadas por dependencias que no podemos corregir:

- `THREE.Clock` deprecado: lo crea internamente `@react-three/fiber` 9.x. Eliminar el filtro al actualizar a la v10.
- La advertencia de Rapier «using deprecated parameters for the initialization function» al iniciar su WebAssembly (`src/lib/dependencyWarnings.js`, con `console.warn`): la emite @dimforge/rapier3d-compat 0.19 por su cuenta.
- Advertencias del compilador de shaders en Windows (`Program Info Log`) sobre shaders de terceros, como el de N8AO. Los errores de compilación no se filtran.

### Agregar una sala

1. Registrar la sala (límites, color y vanos) en `src/data/rooms.js` y sus artefactos en `src/data/artifacts.js`.
2. Crear `src/rooms/NombreSala/NombreSala.jsx` usando el contenedor `Room` (aporta el rótulo y posiciona las vitrinas contra los muros).
3. Registrar el componente en `src/rooms/index.js`.

## Resultados de usabilidad

La prueba se aplica con el modo `?prueba` y el protocolo de [docs/usabilidad/guion-de-prueba.md](docs/usabilidad/guion-de-prueba.md): 6 tareas guiadas y el cuestionario SUS, con al menos 5 participantes. Los resultados (éxito, tiempo y errores por tarea, y SUS por participante y promedio) se generan con `pnpm analyze:usability` en [docs/usabilidad/resultados.md](docs/usabilidad/resultados.md).

> Pendiente: la prueba con participantes aún no se ha aplicado; esta sección se completa con sus resultados y los ajustes que de ellos salgan.
