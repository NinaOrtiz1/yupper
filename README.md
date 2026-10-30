# YUPPER Web

Sitio oficial y plataforma web de YUPPER. Incluye páginas públicas, autenticación real y paneles para clientes, conductores, comercios y administradores.

## Stack

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS 3.4, React Router 7, TanStack Query 5, React Hook Form + Zod, lucide-react.
- **Backend:** Node.js, Express 4, TypeScript, Prisma 6, SQLite, JWT en cookie httpOnly, bcryptjs, Zod, Helmet, rate limiting y multer.
- **Pruebas:** Vitest + Supertest en API; Vitest + Testing Library en cliente.

## Requisitos

- Node.js 20 o superior.
- npm 10 o superior.

## Instalación

```bash
npm install
```

Si Prisma no generó el cliente durante la instalación:

```bash
npm run db:generate
```

## Variables de entorno

Copia los archivos de ejemplo si no existen:

```bash
copy server\.env.example server\.env
copy client\.env.example client\.env
```

En PowerShell también puedes usar:

```powershell
Copy-Item server\.env.example server\.env
Copy-Item client\.env.example client\.env
```

### Backend (`server/.env`)

| Variable | Descripción |
| --- | --- |
| `NODE_ENV` | `development`, `test` o `production`. |
| `PORT` | Puerto de la API. Por defecto `4000`. |
| `CLIENT_URL` | Origen permitido del frontend. |
| `DATABASE_URL` | Cadena de SQLite. Por defecto `file:./dev.db`. |
| `JWT_SECRET` | Secreto largo y aleatorio. **Obligatorio cambiarlo en producción.** |
| `JWT_EXPIRES_IN` | Duración de la sesión. Por defecto `8h`. |
| `COOKIE_NAME` | Nombre de la cookie de sesión. |
| `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` | Correo y contraseña temporal del administrador de desarrollo. |
| `SEED_EDITOR_EMAIL` / `SEED_EDITOR_PASSWORD` | Correo y contraseña temporal del editor de desarrollo. |
| `SEED_CUSTOMER_EMAIL` / `SEED_CUSTOMER_PASSWORD` | Correo y contraseña temporal del cliente de desarrollo. |
| `SEED_DRIVER_EMAIL` / `SEED_DRIVER_PASSWORD` | Correo y contraseña temporal del conductor de desarrollo. |
| `SEED_MERCHANT_EMAIL` / `SEED_MERCHANT_PASSWORD` | Correo y contraseña temporal del comercio de desarrollo. |
| `SMTP_*`, `MAIL_FROM` | Configuración de correo saliente. Opcional en desarrollo. |

### Frontend (`client/.env`)

| Variable | Descripción |
| --- | --- |
| `VITE_API_URL` | Ruta base de la API. Por defecto `/api`. |
| `VITE_DEMO_MODE` | Activa el modo visual de demostración para Vercel sin backend. Vale `true` para una demo pública. |
| `VITE_SITE_URL` | URL pública del sitio. |
| `VITE_GOOGLE_PLAY_URL` | Enlace real a Google Play. Si está vacío, la app se muestra como “próximamente” y no se genera QR. |
| `VITE_SUPPORT_EMAIL` / `VITE_CONTACT_EMAIL` | Correos de soporte y contacto. |
| `VITE_INSTAGRAM_URL`, `VITE_FACEBOOK_URL`, `VITE_X_URL` | Redes sociales. Solo se muestran si tienen una URL válida. |

## Base de datos

```bash
npm run db:migrate
npm run db:seed
```

Esto crea `server/prisma/dev.db` y carga datos de demostración.

Para reiniciar la base de datos:

```bash
npm run db:reset
```

Abrir Prisma Studio:

```bash
npm run db:studio
```

## Desarrollo

```bash
npm run dev
```

- Web: `http://localhost:5173`
- API: `http://localhost:4000`
- Health check: `http://localhost:4000/api/public/health`

También puedes iniciar cada parte por separado:

```bash
npm run dev:server
npm run dev:client
```

## Cuentas de demostración

Solo existen en desarrollo y después de ejecutar `npm run db:seed`.

Las contraseñas se definen en `server/.env` con variables temporales y seguras. No se almacenan ni se exponen en el repositorio, la interfaz ni los logs.

| Rol | Correo |
| --- | --- |
| Administrador | `admin123@gmail.com` |
| Editor | `editor@yupper.local` |
| Cliente | `customer@yupper.local` |
| Conductor | `driver@yupper.local` |
| Comercio | `merchant@yupper.local` |

### Configuración local de contraseñas temporales

```bash
copy server\.env.example server\.env
```

Luego edita `server/.env` y define valores seguros para:

```env
SEED_ADMIN_PASSWORD=CAMBIAR_PASSWORD_ADMIN_LOCAL
SEED_EDITOR_PASSWORD=CAMBIAR_PASSWORD_EDITOR_LOCAL
SEED_CUSTOMER_PASSWORD=CAMBIAR_PASSWORD_CLIENTE_LOCAL
SEED_DRIVER_PASSWORD=CAMBIAR_PASSWORD_CONDUCTOR_LOCAL
SEED_MERCHANT_PASSWORD=CAMBIAR_PASSWORD_COMERCIO_LOCAL
```

El seed valida que esas variables existan y no se ejecuta en `NODE_ENV=production`.

## Rutas principales

### Públicas

- `/` — Inicio
- `/servicios` y `/servicios/:slug`
- `/nosotros`
- `/novedades` y `/novedades/:slug`
- `/descargar`
- `/contacto`
- `/preguntas-frecuentes`
- `/ayuda`
- `/privacidad`, `/terminos`, `/legal`

### Autenticación

- `/iniciar-sesion`
- `/crear-cuenta`
- `/recuperar-contrasena`
- `/restablecer-contrasena`

### Cliente

- `/app`
- `/app/comercios` y `/app/comercios/:slug`
- `/app/solicitudes`
- `/app/actividad`
- `/app/cuenta`
- `/app/notificaciones`

### Conductor

- `/app/conductor`
- `/app/conductor/solicitudes`
- `/app/conductor/historial`

### Comercio

- `/app/negocio`
- `/app/negocio/productos`
- `/app/negocio/solicitudes`
- `/app/negocio/perfil`

### Administración

- `/admin`
- `/admin/usuarios`
- `/admin/comercios`
- `/admin/solicitudes`
- `/admin/contenido`
- `/admin/categorias`
- `/admin/novedades`
- `/admin/contactos`
- `/admin/registros`
- `/admin/notificaciones`

## API

La API está bajo `/api` y usa cookie httpOnly para la sesión.

| Prefijo | Descripción |
| --- | --- |
| `/api/auth` | Registro, login, logout, sesión, recuperación y perfil. |
| `/api/public` | Servicios, contenido, novedades, comercios, categorías, contacto y health. |
| `/api/account` | Perfil, contraseña, notificaciones y actividad. |
| `/api/customer` | Solicitudes y comercios para clientes. |
| `/api/driver` | Disponibilidad, pool, solicitudes e historial. |
| `/api/merchant` | Productos, solicitudes, perfil y estadísticas. |
| `/api/admin` | Usuarios, comercios, solicitudes, contenido, categorías, novedades, contactos, registros y notificaciones. |
| `/api/uploads` | Subida de imágenes autenticada. |

## Despliegue en Vercel

Para publicar el frontend en Vercel, la configuración recomendada es:

- **Root Directory:** `client`
- **Install Command:** `npm install`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`

### Archivos importantes para Vercel

- [client/vercel.json](./client/vercel.json)
- [client/.env.example](./client/.env.example)

El archivo `client/vercel.json` deja la app en modo SPA y evita que rutas internas de React fallen al recargar la página. No se reescribe `/api` ni ninguna ruta del backend, porque la API debe apuntar a un dominio propio o a una función de backend separada.

### Variables de entorno en Vercel (frontend)

En el proyecto de Vercel para la web:

```env
VITE_API_URL=https://api-tu-dominio.com
VITE_SITE_URL=https://tu-dominio.vercel.app
VITE_GOOGLE_PLAY_URL=
VITE_SUPPORT_EMAIL=
VITE_CONTACT_EMAIL=
VITE_INSTAGRAM_URL=
VITE_FACEBOOK_URL=
VITE_X_URL=
```

> `VITE_API_URL` debe apuntar al backend real; no se usa un valor relativo en producción si la API vive en otro dominio.

### Backend y base de datos en producción

La API Express actual no debe desplegarse en SQLite local ni usar almacenamiento temporal. Para producción se recomienda:

1. Desplegar el backend en un servicio independiente (por ejemplo, Render, Railway, VPS, Azure, Neon/Postgres, Supabase o Vercel Functions/Serverless si lo adaptas).
2. Mantener Prisma con una base de datos persistente, preferentemente PostgreSQL o MySQL.
3. Configurar `DATABASE_URL` con la base de datos del entorno productivo.
4. Ejecutar migraciones con cuidado y solo en el backend de producción, nunca con `db:reset` ni en entornos no controlados.
5. Mantener `JWT_SECRET`, `COOKIE_NAME`, `CLIENT_URL`, `SMTP_*` y demás secretos fuera del repositorio.
6. Para frontends en Vercel y backend en otro dominio, las cookies deben operarse con `SameSite=None; Secure` en producción. El código ya está preparado para ello al detectar `NODE_ENV=production`.

### Conectar GitHub con Vercel

1. Entra a Vercel y crea un proyecto nuevo.
2. Importa el repositorio de GitHub.
3. En el paso de configuración, selecciona **Root Directory** = `client`.
4. Ajusta **Build Command** = `npm run build`.
5. Ajusta **Output Directory** = `dist`.
6. Agrega las variables `VITE_*` del frontend.
7. Publica el proyecto.

### Backend separado

Si el backend se despliega por separado:

- frontend: Vercel
- backend: servicio externo con Node.js + Express
- base de datos: PostgreSQL/MySQL persistente
- conexión: `VITE_API_URL` apuntando al dominio del backend
- cookies: `credentials: 'include'` funciona solo si backend y frontend comparten dominio o se configuran CORS/`SameSite`/`Secure` correctamente para producción

## Seguridad

- Contraseñas con bcrypt.
- JWT firmado con emisor/audiencia y cookie `httpOnly`, `sameSite=lax` y `secure` en producción.
- Invalidación de sesiones mediante `tokenVersion`.
- Rate limiting en autenticación y API.
- Verificación de `Origin` en métodos mutables.
- Validación de entrada con Zod.
- Cabeceras de seguridad con Helmet.
- Uploads con límite de tamaño, tipos permitidos y nombres aleatorios.
- Rutas privadas con `noindex`.
- El registro público como conductor crea la cuenta en estado `PENDING`; un administrador debe aprobarla desde **Administración → Usuarios** antes de habilitar sus rutas de conductor. El pool de solicitudes no incluye datos de contacto, dirección ni notas del cliente.

## Pruebas y verificación

```bash
npm run typecheck
npm test
npm run build
```

Las pruebas del servidor usan una base SQLite separada (`server/prisma/test.db`).

## Estructura

```text
yupper/
├─ client/                 # Frontend React + Vite
│  ├─ public/assets/       # Recursos originales de marca e imágenes
│  └─ src/
│     ├─ components/       # Públicos, dashboard, auth y UI
│     ├─ context/          # Tema, sesión y notificaciones
│     ├─ hooks/            # Consultas públicas
│     ├─ lib/              # API, tipos, formato y navegación
│     ├─ pages/            # Públicas, auth y paneles por rol
│     └─ test/             # Configuración y pruebas
├─ server/                 # API Express + Prisma
│  ├─ prisma/              # Schema, migraciones y seed
│  ├─ src/
│  │  ├─ lib/              # Auth, HTTP, auditoría y utilidades
│  │  ├─ middleware/       # Seguridad y autorización
│  │  └─ routes/           # Endpoints por dominio y rol
│  └─ tests/               # Pruebas de API
└─ package.json            # Workspaces y scripts raíz
```

## Notas de producción

- Cambiar `JWT_SECRET`, credenciales de seed y base de datos.
- Configurar SMTP para recuperación de contraseña real.
- Configurar `VITE_SITE_URL`, `VITE_GOOGLE_PLAY_URL` y correos/redes reales.
- Usar HTTPS y una base de datos administrada si corresponde.
- Actualizar el placeholder de dominio en `client/public/robots.txt` y `client/public/sitemap.xml`.
- Revisar y aprobar los textos marcados como propuestos antes de publicarlos.
- No se incluyen direcciones, redes, estadísticas ni certificaciones inventadas.
