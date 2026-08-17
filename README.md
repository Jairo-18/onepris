# Salchi One Pris

Plataforma de fidelización por puntos y sorteos para el negocio de salchipapas
**Salchi One Pris**. Los clientes acumulan puntos con cada compra y participan
automáticamente en los sorteos mensuales y quincenales.

Astro + React + Tailwind + TypeScript. Sin backend todavía: los datos son mocks
y viven en memoria.

---

## Cómo correrlo

```bash
npm install
npm run dev
```

Abre **http://localhost:4321**.

| Script | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo con recarga en caliente |
| `npm run build` | Build estático en `dist/` |
| `npm run preview` | Sirve el build de producción |
| `npx astro check` | Chequeo de tipos |

Requiere **Node 18+** (probado en Node 24.16).

---

## Las tres áreas

### Landing pública — `/`
Hero, "cómo funciona" en 3 pasos y premios destacados.

### App de usuario — `/app/*`
**Responsive real**: en escritorio (≥1024 px) sidebar fija y contenido en
rejilla; en móvil, barra superior con menú drawer y ancho completo. No hay
marco de teléfono simulado — cada dispositivo ve su propia versión.

| Ruta | Pantalla |
|---|---|
| `/login` | Iniciar sesión / Registrarme (`?registro=1` abre en Registro) |
| `/app` | Mis puntos |
| `/app/sorteos` | Sorteo activo e historial |
| `/app/premios` | Premios del período |
| `/app/ranking` | Puntaje global |
| `/app/historial` | Compras y puntos ganados |
| `/app/perfil` | Datos editables |
| `/app/password` | Cambiar contraseña |

### Panel admin — `/admin/*`
Mismo patrón: sidebar fija en escritorio, drawer en móvil. Las dos áreas
comparten `src/components/Sidebar.astro`.

| Ruta | Pantalla |
|---|---|
| `/admin` | Dashboard: 4 métricas + actividad reciente |
| `/admin/usuarios` | Buscador, tabla y **asignación manual de puntos** |
| `/admin/qr` | **QR real** de registro + cartel imprimible |
| `/admin/premios` | **CRUD** de premios |
| `/admin/sorteos` | **CRUD** de sorteos |
| `/admin/ruleta` | **Ruleta animada** con ganador aleatorio |
| `/admin/resultados` | Ganador, participantes y "Volver a sortear" |

---

## Las dos piezas con más lógica

### La ruleta (`src/components/react/Wheel.tsx`)

SVG, no canvas: se ve nítida en cualquier pantalla y los nombres son texto real.

El ángulo final **se calcula para que el ganador quede exactamente bajo la
flecha**, así que lo que se ve al frenar siempre coincide con el ganador
anunciado — no es una animación decorativa con un resultado aparte.

```
rotación final = rotación previa + 7 vueltas + Δ
Δ = ángulo que lleva el centro del segmento ganador hasta la flecha
```

Al terminar, si hay un sorteo abierto para el período, se cierra con el ganador
y la lista de participantes (`finishRaffle`).

**Elegibilidad automática:** participa todo usuario con `monthPoints > 0`. No hay
inscripción manual.

### El código QR (`src/components/react/QrPoster.tsx`)

Se genera en el cliente con la librería `qrcode` y apunta a
`${window.location.origin}/login?registro=1`. Al usar `window.location.origin`,
**el mismo código funciona en local y en producción sin recompilar**.

Incluye cartel con logo listo para pegar en el local, descarga en PNG e
impresión (`@media print` oculta todo lo que no sea el cartel).

---

## Estructura

```
src/
├─ data/          Mocks: usuarios, premios, sorteos, transacciones, actividad
├─ lib/           ← CAPA DE DATOS: aquí se conecta el backend
│  ├─ store.ts            Estado en memoria + suscripción + persistencia
│  ├─ users.service.ts    Listar, buscar, asignar puntos, ranking
│  ├─ prizes.service.ts   CRUD de premios
│  ├─ raffles.service.ts  CRUD de sorteos, participantes, cierre
│  ├─ useStore.ts         Hook que conecta las islas React al store
│  ├─ format.ts           Fechas, números, iniciales
│  └─ nav.ts              Items de menú (usuario y admin)
├─ types/         Modelo de dominio (User, Prize, Raffle, …)
├─ layouts/       BaseLayout · PublicLayout · AppLayout · AdminLayout
├─ components/
│  ├─ *.astro     Estáticos: Sidebar, PhoneFrame, StatCard, PrizeCard…
│  └─ react/      Islas interactivas: Wheel, QrPoster, UsersTable…
├─ pages/         Rutas (una por pantalla)
└─ styles/        global.css: base Tailwind, keyframes, estilos de impresión
```

**Diseño:** los tokens (colores, fuentes, gradiente de marca) están en
`tailwind.config.mjs`. No hay CSS suelto fuera de `global.css`.

---

## Dónde conectar el backend

Todo el estado pasa por `src/lib/`. **Las páginas y los componentes no importan
`store.ts` directamente**, así que conectar la API real no debería obligar a
tocarlos.

Para migrar:

1. Reemplaza el cuerpo de los métodos en los `*.service.ts` por llamadas `fetch()`.
2. Mantén las firmas y los tipos de retorno.
3. Considera cambiar `useStore` por un cliente con caché (TanStack Query o similar).

Cada método de servicio ya lleva en un comentario el endpoint que le
correspondería:

```ts
/** → POST /api/users/:id/points */
export function assignPoints(userId: string, points: number, product: string) { … }
```

### Lo que falta para producción

- **Autenticación real.** `login` y `registro` sólo validan en cliente y
  navegan; el correo de verificación es una pantalla simulada. El usuario
  "logueado" en `/app` está fijo en `CURRENT_USER_ID` (`src/lib/store.ts`).
- **Base de datos.** Hoy los datos salen de `src/data/*.ts`.
- **Envío de correos** de verificación y recuperación de contraseña.
- **Subida de imágenes.** La foto de un premio se guarda como data URL en
  memoria; con backend habría que subir el archivo y guardar la URL.
- **Escáner de cámara** en `/admin/usuarios` (`getUserMedia` + un decodificador
  como `jsQR`). Hoy es un placeholder; el buscador por nombre/celular sí funciona.

---

## Sobre la persistencia (importante para probar)

El estado vive en memoria y se respalda en **`sessionStorage`**, así que los
cambios (puntos asignados, premios creados, ganador del sorteo) **sobreviven al
navegar entre páginas**. Cerrar la pestaña devuelve todo a los datos de ejemplo.

Dos consecuencias a tener en cuenta al probar:

1. Las pantallas **estáticas** (`/app`, `/app/ranking`, `/admin` …) se generan en
   el build, así que muestran los datos de ejemplo aunque hayas asignado puntos.
   Las pantallas **interactivas** (usuarios, premios, sorteos, ruleta,
   resultados, perfil) sí reflejan los cambios. Con backend real esta diferencia
   desaparece.
2. Para volver al estado inicial sin cerrar la pestaña, llama a `resetStore()`
   desde `src/lib/store.ts` o limpia `sessionStorage`.

---

## Despliegue en producción (Dokploy)

**Dominio:** `https://onepris.somosmandalo.com`

El proyecto es un **sitio estático** (Astro sin adapter). El `Dockerfile` hace un
build multi-etapa:

1. `node:24-alpine` → `npm ci` + `npm run build` → genera `dist/`.
2. `nginx:1.27-alpine` → sirve `dist/` en el **puerto 80**.

### Pasos en Dokploy

1. **Create Application** → tipo **Docker / Dockerfile** (no Nixpacks).
2. Conecta el repositorio y elige la rama `main`.
3. **Build Path:** `/` · **Dockerfile Path:** `Dockerfile` ·
   **Docker Build Stage:** `production` (o déjalo vacío).
   La etapa final del `Dockerfile` se llama `production` justo por esto: si
   Dokploy manda `--target production` y la etapa no existe, el build falla con
   `target stage "production" could not be found`.
4. **Domains** → añade `onepris.somosmandalo.com`, **Container Port: 80**,
   activa **HTTPS** (Let's Encrypt). Traefik termina el TLS; el contenedor
   habla HTTP plano por dentro, que es lo correcto.
5. Apunta el DNS: registro `A` de `onepris` → IP del servidor Dokploy.
6. **Deploy.**

No hacen falta variables de entorno: no hay backend ni secretos todavía.

### Probar la imagen en local

```bash
docker build -t onepris .
docker run --rm -p 8080:80 onepris
# http://localhost:8080
```

### Detalles de la configuración de nginx

- `try_files $uri $uri/ $uri.html $uri/index.html` — Astro genera rutas en
  carpeta (`/login/index.html`), así que `/login` y `/login/` funcionan igual.
- `/_astro/*` (assets con hash) se cachea **1 año como `immutable`**; el HTML va
  con `no-cache` para que cada deploy se vea al instante.
- `absolute_redirect off` — evita que nginx genere redirects a `http://` con el
  puerto interno cuando está detrás del proxy de Dokploy.

### Al conectar el backend

Cuando exista API, este sitio deja de poder ser 100 % estático. Habrá que
instalar `@astrojs/node` (`output: 'server'`) y cambiar la segunda etapa del
`Dockerfile` para correr `node ./dist/server/entry.mjs` en el puerto 4321 en vez
de nginx.
