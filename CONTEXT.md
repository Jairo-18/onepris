# Salchi One Pris — Contexto del proyecto

> Documento de contexto persistente. Fuente de verdad para decisiones de diseño,
> alcance y arquitectura. Actualizar cuando cambien requisitos.

**Última actualización:** 2026-08-17

---

## 1. Qué es

Plataforma web de **fidelización por puntos y sorteos** para un negocio de
salchipapas. Los clientes acumulan puntos con cada compra (el dueño se los
asigna **manualmente** desde el panel admin) y participan en un **sorteo mensual
o quincenal**.

Existe un mockup de diseño aprobado. El trabajo es convertirlo en una aplicación
real, navegable y funcional.

## 2. Stack técnico (obligatorio)

| Pieza | Decisión |
|---|---|
| Framework | **Astro** + `@astrojs/react` (islas interactivas: ruleta, formularios, dashboards) |
| Estilos | **Tailwind CSS** vía `@astrojs/tailwind`. Sin CSS suelto salvo `@font-face` y keyframes |
| Lenguaje | **TypeScript** |
| Datos | Mocks en `src/data/*.ts`. **Sin backend real todavía** |
| Capa de datos | Servicios aislados en `src/lib/` para poder enchufar API/DB después |
| Navegación | Rutas reales de Astro en `src/pages/` — todo debe ser clickeable |
| QR | Librería `qrcode` (u similar), generación **en cliente** |

## 3. Identidad visual

Tema **oscuro**, estilo "street food nocturno".

### Paleta

| Token | Hex | Uso |
|---|---|---|
| `bg` | `#0b0a09` | Fondo base |
| `surface` | `#141210` | Cards / superficies |
| `border` | `#2a2420` | Bordes |
| `primary` | `#e0392c` | Rojo — acción / CTA |
| `accent` | `#f2941f` | Naranja — puntos, destacados |
| `text` | `#f5f1ea` | Texto principal |
| `text-muted` | `#b9ada0` | Texto secundario |
| `text-dim` | `#8a7d6f` | Texto tenue |

**Gradiente de marca:** `linear-gradient(135deg, #e0392c, #f2941f)`
→ tarjetas de puntos y de ganador.

### Tipografía (Google Fonts)

- **Bebas Neue** — títulos y números grandes.
- **Inter** — todo lo demás.

### Reglas

- Colores y fuentes definidos como **tokens en `tailwind.config`**.
- Logo en `/public/logo.png` (fondo negro, texto rojo/naranja fuego).
  Se usa en: navbar, login y centro de la ruleta.
- **Evitar:** gradientes exagerados de fondo, emojis decorativos (solo iconos
  funcionales), esquinas redondeadas con borde-acento a la izquierda.

## 4. Arquitectura — tres áreas, tres layouts

### 4.1 Landing pública (`/`)

- **Hero** — navbar (logo, "Cómo funciona", "Premios", botón "Regístrate"),
  titular grande Bebas, subtítulo, dos CTAs, imagen de salchipapa.
- **Cómo funciona** — 3 pasos numerados:
  `01` compra y regístrate · `02` acumula puntos · `03` participa en el sorteo.
- **Premios destacados** — grid de 4 tarjetas (imagen, título, descripción).

### 4.2 App de usuario (`/app`, **responsive real**)

> **Cambio del 2026-08-15 pedido por el cliente.** El brief original pedía un
> layout móvil de ~375px centrado dentro de un marco de teléfono (`PhoneFrame`).
> Al probarlo, ver un celular dibujado en pantalla de escritorio se sintió mal.
> Ahora la app **se adapta al dispositivo**: escritorio en escritorio, móvil en
> móvil. `PhoneFrame.astro` fue eliminado.
>
> - `< 1024px` → barra superior con hamburguesa + menú drawer, ancho completo.
> - `≥ 1024px` → sidebar fija de 288px + contenido en rejilla.


Menú de usuario: Mis puntos · Sorteos · Ver premios · Puntaje global ·
Historial · Mi perfil · Cambiar contraseña.

| Ruta | Contenido |
|---|---|
| `/login` | Pestañas **Iniciar sesión** / **Registrarme**. **Modo demo (2026-08-17): se entra sin contraseña ni registro** — cualquier submit, incluso vacío, lleva a `/app`. Los formularios siguen visibles. El registro sólo muestra "Verifica tu correo" (simulada) si se escribió un correo |
| `/app` | **Mis puntos** — tarjeta con puntos del mes (gradiente), barra de progreso al próximo sorteo, lista de premios en juego |
| `/app/sorteos` | Sorteo activo destacado + lista de anteriores con estado |
| `/app/premios` | Premios del período con imagen y descripción |
| `/app/ranking` | **Puntaje global** — ranking por puntos del mes, posición del usuario resaltada, medallas oro/plata/bronce top 3 |
| `/app/historial` | Compras con producto, fecha y puntos ganados |
| `/app/perfil` | Avatar con iniciales + campos editables (nombre, correo, celular, dirección) |
| `/app/password` | Contraseña actual, nueva, confirmar |

### 4.3 Panel admin (`/admin`, escritorio + responsive móvil)

Sidebar: Dashboard · Ver usuarios / asignar puntos · Código QR · Gestión de
premios · Gestión de sorteos · Ruleta · Resultados.

| Ruta | Contenido |
|---|---|
| `/admin` | **Dashboard** — 4 métricas (usuarios activos, puntos otorgados del mes, próximo sorteo, premios activos) + feed de actividad reciente |
| `/admin/usuarios` | Buscador, botón "Escanear código", botón "Asignar puntos", tabla (nombre, contacto, puntos del mes, puntos totales, acción). El admin **suma puntos manualmente** |
| `/admin/qr` | **QR real** apuntando a `/login?registro=1`. Instrucciones paso a paso, enlace visible, botones Descargar / Imprimir, tarjeta con logo lista para pegar en el local |
| `/admin/premios` | Formulario crear premio (foto, nombre, descripción, fecha de sorteo) + grid con Editar / Eliminar. **CRUD completo sobre mocks** |
| `/admin/sorteos` | Formulario nuevo sorteo (nombre, premio, fecha, elegibilidad automática) + lista con estado Programado / Activo / Finalizado |
| `/admin/ruleta` | **Componente React interactivo**: ruleta circular, participantes del período en segmentos rojo/naranja alternados, flecha arriba, logo al centro. Selector Mensual / Quincenal. Botón "GIRAR RULETA" que **anima de verdad** (rotación con easing, se detiene en ganador aleatorio) y muestra el ganador |
| `/admin/resultados` | Sorteo finalizado, ganador destacado (tarjeta gradiente), datos del ganador, lista de participantes, botón "Volver a sortear" |

**Regla de elegibilidad:** automática — todos los usuarios que acumularon puntos
en el período entran al sorteo.

## 5. Datos mock (`src/data/`)

- **Usuarios** — nombre, correo/celular, puntos del mes, puntos totales.
- **Premios** — título, descripción, imagen, período/fecha de sorteo.
- **Sorteos** — nombre, fecha, premio, estado.
- **Transacciones / historial** — producto, fecha, puntos.
- **Actividad reciente** del admin.

Imágenes placeholder: `https://picsum.photos/seed/<seed>/<w>/<h>`.

## 6. Componentes reutilizables

`Sidebar` (genérica: sirve al admin y al cliente vía props + slot) · `StatCard` ·
`PrizeCard` · `Wheel` · `AuthTabs` · `ProgressBar` · `StatusBadge` · `Icon`.

`PhoneFrame` existió y se eliminó — ver la nota en §4.2.

## 7. Requisitos de calidad

- **Navegable de verdad** — todos los enlaces del menú, botones de navegación y
  CTAs llevan a su pantalla. El cliente probará haciendo clic por todo.
- **Responsive** — app de usuario móvil; admin escritorio con colapso limpio en
  móvil.
- Texto mínimo legible, buen contraste, jerarquía clara con Bebas para números
  grandes.
- Listo para `npm install && npm run dev`, con README breve: cómo correrlo y
  dónde conectar el backend después.

## 8. Entregables

1. Estructura de carpetas Astro completa y funcional.
2. Todas las rutas de §4 implementadas.
3. Ruleta animada funcional.
4. QR funcional que apunta al registro.
5. CRUD de premios y asignación de puntos operando sobre mocks (estado en memoria).
6. README con instrucciones.

## 9. Orden de construcción acordado

1. Proyecto Astro + Tailwind + React, tokens de diseño.
2. Landing pública.
3. App de usuario.
4. Panel admin.

## 10. Decisiones de implementación tomadas

Cosas que no estaban en el brief y se resolvieron al construir:

- **Ruleta en SVG, no canvas** — nítida en cualquier pantalla y los nombres
  quedan como texto real. El ángulo final se calcula para que el ganador quede
  bajo la flecha, así que lo visible coincide siempre con el ganador anunciado
  (verificado con 2.100 comprobaciones de la fórmula).
- **QR con `window.location.origin`** — el mismo código funciona en local y en
  producción sin recompilar.
- **Persistencia en `sessionStorage`** — sin ella, asignar puntos y navegar
  borraba el cambio y la demo parecía rota. Cerrar la pestaña resetea.
- **Islas que leen el store van con `client:only`** — evita el desajuste de
  hidratación entre el HTML del build (seeds) y el estado rehidratado.
- **`@astrojs/tailwind` + Tailwind v3** — el brief lo pedía explícitamente. Es la
  ruta deprecada en Astro 5 (lo actual es `@tailwindcss/vite` + Tailwind v4),
  pero funciona y mantiene los tokens en `tailwind.config.mjs`.
- **Astro 5.18** — hay 7.x disponible; no se sube para no romper
  `@astrojs/tailwind`.
- **Iconos en `src/components/icons.ts`**, no en el frontmatter de `Icon.astro`:
  los tipos no se pueden importar desde un `.astro`.
- **`Sidebar.astro` es genérica** (props `items` / `sectionLabel` / `footer` +
  slot `header`). La usan `AdminLayout` y `AppLayout`, así que el patrón de
  drawer-en-móvil / fija-en-escritorio vive en un solo sitio.

## 10.1 Pasada de responsive en el admin (2026-08-17)

El cliente probó `/admin` desde el celular y el resultado era malo. Arreglado:

- **`.input` a 16px en móvil** (`text-base sm:text-sm`). Era la causa raíz del
  peor síntoma: por debajo de 16px iOS hace **zoom automático** al enfocar un
  campo y descuadra la pantalla entera.
- **`.btn` con `min-h-11`** (44px) hasta `sm` — objetivo táctil. Igual en los
  botones sueltos de premios y sorteos.
- **Breakpoint `xs: 420px`** añadido: el salto de 0 a `sm` (640px) dejaba sin
  cubrir el rango de 360–420px, que es donde vive el problema.
- **Drawer:** bloquea el scroll del body al abrirse (antes el fondo se movía por
  debajo) y se libera al pasar a escritorio. `max-w-[85vw]` para que siempre se
  vea el backdrop.
- **Títulos `h1`:** `text-3xl` en móvil en vez de `text-4xl`, con
  `overflow-wrap:anywhere` — "USUARIOS Y PUNTOS" desbordaba.
- **Dashboard:** métricas en 2 columnas desde móvil (apiladas eran una tira de
  scroll) y el feed pone la hora debajo del mensaje en vez de al lado.
- **Modales:** anclados abajo tipo hoja, scrollables y con `safe-area-inset` —
  centrados y sin scroll, el teclado tapaba el botón de guardar.
- **Ruleta:** tipografía de los segmentos de 12/14 a 16/19. El SVG de 460px se
  escala a ~320px en móvil, así que los nombres quedaban a ~8px reales.
- **Resultados:** nombre del ganador `text-4xl` en móvil y sin `truncate` en el
  celular (se leía "+57 300…").
- **Fecha + período** apilados por debajo de `xs`: un `input[type=date]` no cabe
  en media columna de 360px.

**No verificado en un navegador real** — no había herramientas de browser en la
sesión. Confirmado sólo a nivel de CSS compilado (que `min-h-11`, el media query
de `xs` y el override de `.input` existen en el bundle) y con `astro check` +
build limpios.

## 11. Pendientes / decisiones abiertas

- [x] ~~`/public/logo.png`~~ — entregado por el cliente el 2026-08-15.
- [ ] Backend real (auth, DB, envío de correos) — fuera de alcance en esta fase;
      la capa `src/lib/` queda preparada con el endpoint anotado en cada método.
- [ ] Escáner de cámara en `/admin/usuarios` — hoy es un placeholder; falta
      `getUserMedia` + decodificador (`jsQR`).
- [ ] Subida de imágenes de premios — hoy se guardan como data URL en memoria.
- [ ] Las pantallas estáticas (`/app`, `/admin` …) muestran los seeds del build,
      no el estado de sesión. Se resuelve solo al conectar el backend.

## 12. Estado actual

**Entregado el 2026-08-15.** 16 rutas, build limpio, `astro check` con 0 errores
y 0 warnings. Verificado: las 16 rutas responden 200, las islas React llegan al
bundle cliente, `qrcode` genera el data URL, y la fórmula de la ruleta acierta
en 2.100/2.100 casos.

No verificado visualmente en navegador (sin herramientas de browser en la
sesión) — queda pendiente que el cliente lo revise con `npm run dev`.

## 13. Entorno

- Directorio: `C:\Trabajo\onepris`
- Node **24.16.0** · npm **11.16.0** · git **2.54.0**
- Windows 11 · PowerShell
- Repo git inicializado el 2026-08-17, rama `main`. Falta añadir el remoto.

## 14. Despliegue (2026-08-17)

- **Dominio de producción:** `onepris.somosmandalo.com` (declarado en
  `astro.config.mjs` como `site`).
- **Plataforma:** Dokploy, tipo *Dockerfile* (no Nixpacks).
- **Estrategia:** el sitio es estático, así que el `Dockerfile` es multi-etapa:
  `node:24-alpine` compila → `nginx:1.27-alpine` sirve `dist/` en el puerto 80.
  Traefik (Dokploy) termina el TLS por delante.
- **La etapa final se llama `production`**, no `runtime`: Dokploy construye con
  `--target production` y el primer deploy falló con
  `target stage "production" could not be found`. Si se renombra la etapa, hay
  que vaciar o ajustar el campo *Docker Build Stage* en la UI de Dokploy.
- **`nginx.conf`:** `try_files` con fallback a `$uri/index.html` porque Astro
  genera rutas en carpeta; `/_astro/*` cacheado 1 año como `immutable` y el HTML
  con `no-cache`; `absolute_redirect off` para no filtrar el puerto interno en
  los redirects detrás del proxy. Las cabeceras de seguridad se repiten en cada
  `location` porque nginx **no** hereda `add_header` en bloques que declaran los
  suyos.
- **Acceso abierto (decisión del cliente, 2026-08-17):** el login no pide
  credenciales y `/admin` tampoco está protegido. Es una demo pública en un
  dominio real: **cualquiera que llegue a la URL puede asignar puntos y girar la
  ruleta.** Aceptable mientras los datos sean mocks; hay que cerrarlo antes de
  meter usuarios reales (ver `AuthTabs.tsx`, la validación está anotada).
- **Cuando llegue el backend:** habrá que pasar a `@astrojs/node`
  (`output: 'server'`) y cambiar la etapa de runtime por
  `node ./dist/server/entry.mjs`. Anotado también en el README.
