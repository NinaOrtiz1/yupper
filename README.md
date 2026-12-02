# YUPPER Web

Sitio oficial y plataforma web de YUPPER. Incluye páginas públicas, autenticación real y paneles para clientes, conductores, comercios y administradores.

## Stack

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS 3.4, React Router 7, TanStack Query 5, React Hook Form + Zod, lucide-react.
- **Backend:** Node.js, Express 4, TypeScript, MongoDB Node.js Driver (runtime actual), Mongoose (preparación de migración aislada), JWT en cookie httpOnly, bcryptjs, Zod, Helmet, rate limiting y multer.
- **Pruebas:** Vitest + Supertest en API; Vitest + Testing Library en cliente.

## Requisitos

- Node.js 20 o superior.
- npm 10 o superior.
- Docker Desktop con Docker Compose para MongoDB local.
- Docker Compose con MongoDB local en modo replica set. Producción utiliza Atlas por separado.

## Instalación

```bash
npm install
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
| `MONGODB_URI` | En desarrollo, URI local `mongodb://127.0.0.1:27017/yupper_dev?replicaSet=rs0`. No se acepta Atlas ni otro host externo. |
| `MONGODB_DATABASE` | Obligatoria y fijada por entorno: `yupper_dev` en development, `yupper` en production y `yupper_test` en test. |
| `MONGODB_USERNAME`, `MONGODB_PASSWORD`, `MONGODB_CLUSTER` | Solo production: credenciales inyectadas por el entorno o gestor de secretos. No se combinan con `MONGODB_URI`. El cluster permitido es `yuppermcv.qsmzahg.mongodb.net`; no imprimir ni guardar credenciales en archivos rastreados. |
| `JWT_SECRET` | Secreto largo y aleatorio. **Obligatorio cambiarlo en producción.** |
| `JWT_EXPIRES_IN` | Duración de la sesión. Por defecto `8h`. |
| `COOKIE_NAME` | Nombre de la cookie de sesión. |
| `GOOGLE_CLIENT_ID` | ID de cliente OAuth de Google; requerido para habilitar el inicio de sesión con Google. |
| `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` | Credenciales explícitas para crear el primer administrador; nunca hay valores predeterminados. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` | Configuración del envío de recuperación de contraseña. |

### Frontend (`client/.env`)

| Variable | Descripción |
| --- | --- |
| `VITE_API_URL` | Ruta base de la API. Por defecto `/api`. |
| `VITE_DEMO_MODE` | Modo de demostración local opcional. Solo se habilita en desarrollo; las compilaciones de producción siempre consumen la API. |
| `VITE_GOOGLE_CLIENT_ID` | El mismo ID de cliente OAuth configurado en `GOOGLE_CLIENT_ID`; habilita el botón oficial de Google Identity Services. |
| `VITE_SITE_URL` | URL pública del sitio. |
| `VITE_GOOGLE_PLAY_URL` | Enlace real a Google Play. Si está vacío, la app se muestra como “próximamente” y no se genera QR. |
| `VITE_SUPPORT_EMAIL` / `VITE_CONTACT_EMAIL` | Correos de soporte y contacto. |
| `VITE_INSTAGRAM_URL`, `VITE_FACEBOOK_URL`, `VITE_X_URL` | Redes sociales. Solo se muestran si tienen una URL válida. |

## Base de datos MongoDB

### MongoDB local con Docker

Inicia el replica set local requerido por las transacciones:

```powershell
docker compose up -d mongo
```

La instancia publica MongoDB solo en `127.0.0.1:27017` y conserva los datos en el volumen `yupper-mongo-data`. Development acepta únicamente loopback:27017 y la base `yupper_dev`; rechaza `mongodb+srv` y hosts externos. Producción acepta únicamente Atlas mediante `mongodb+srv`, el host autorizado y la base `yupper`.

Para detener el contenedor sin borrar datos:

```powershell
docker compose down
```

```bash
npm run db:setup
npm run db:seed
```

Ejecuta estos comandos solo en development después de iniciar el contenedor. `db:setup` es la operación explícita que crea o actualiza las doce colecciones, validadores JSON Schema e índices; el arranque normal de la API solo conecta y comprueba el replica set. `db:seed` crea únicamente el administrador inicial y está bloqueado fuera de development. La API y las pruebas no inicializan Atlas automáticamente.

El aprovisionamiento de production requiere aprobación adicional mediante la variable de entorno `YUPPER_ALLOW_PRODUCTION_DB_PROVISIONING=true` y el argumento `--confirm-production-yupper-ddl`. No habilites estas opciones ni ejecutes `db:setup` contra production sin autorización, respaldo y ventana de mantenimiento.

### Transición preparada a Mongoose

La API en ejecución todavía usa el driver nativo y conserva IDs UUID de texto. Se añadieron esquemas de preparación con `ObjectId` y una conversión que mantiene el ID anterior en `legacyId`, lista para ensayarse contra una copia aislada. No se conectan las rutas a estos modelos, no se escriben colecciones de staging y no se cambia Atlas. La conversión de producción queda bloqueada hasta implementar y probar el flujo completo de respaldo, comparación de relaciones, reversión y aprobación del corte.

El seed crea únicamente el administrador inicial y requiere `SEED_ADMIN_EMAIL` y `SEED_ADMIN_PASSWORD`; no genera usuarios o comercios de demostración. No hay un comando para borrar la base remota.

### Migrar datos SQLite existentes

Si hay datos locales previos, la migración crea primero un respaldo SQLite, valida la integridad de origen y respaldo, conserva IDs, hashes y relaciones, importa en MongoDB dentro de una transacción y compara los conteos de las doce colecciones. El destino debe estar vacío. El archivo de origen nunca se elimina. El comando está restringido a development y no se puede usar contra Atlas.

```powershell
npm run db:migrate:sqlite
```

Se toma `server/prisma/dev.db` como fuente por defecto; se puede proporcionar otra ruta. Los respaldos se guardan en `server/backups/`.

### Inicio con Google

Configura un cliente OAuth para aplicación web en Google Cloud Console. Autoriza los orígenes web del frontend y coloca el mismo Client ID en `GOOGLE_CLIENT_ID` en el backend y `VITE_GOOGLE_CLIENT_ID` en el frontend. El backend verifica la firma, audiencia y correo verificado del ID token; crea las cuentas nuevas como `CUSTOMER`, conserva el rol de una cuenta existente y nunca eleva permisos a partir del perfil de Google. Sin esas credenciales el botón queda inactivo y el servidor responde explícitamente que falta configuración.

## Desarrollo y pruebas MongoDB

```bash
npm run dev
npm test
```

Las pruebas API levantan un replica set de MongoDB temporal y aislado; MongoMemoryServer descarga los binarios oficiales si aún no están disponibles en caché.

```bash
npm run dev
```

- Web: `http://localhost:5173`
- API: `http://localhost:4000`
- Health checks: `http://localhost:4000/health` y `http://localhost:4000/api/public/health`

También puedes iniciar cada parte por separado:

```bash
npm run dev:server
npm run dev:client
```

## Administrador inicial

Para habilitar la administración en una base de datos nueva, copia `server/.env.example`, define en `server/.env` el correo del administrador que tú controlas y una contraseña única de al menos 12 caracteres, luego ejecuta:

```bash
npm run db:seed
```

El seed no cambia cuentas existentes ni genera usuarios o comercios de demostración. Las cuentas de cliente, conductor y comercio se crean mediante el formulario de registro; el rol de editor o administrador solo lo asigna un administrador autorizado.

En desarrollo, la recuperación muestra el token únicamente para pruebas locales. En producción, configura SMTP para que el enlace de recuperación se envíe por correo; si SMTP no está configurado, la API responde con un error explícito.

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
VITE_GOOGLE_CLIENT_ID=
VITE_GOOGLE_PLAY_URL=
VITE_SUPPORT_EMAIL=
VITE_CONTACT_EMAIL=
VITE_INSTAGRAM_URL=
VITE_FACEBOOK_URL=
VITE_X_URL=
```

> `VITE_API_URL` debe apuntar al backend real; no se usa un valor relativo en producción si la API vive en otro dominio.

### Backend y base de datos en producción

1. Desplegar el backend en un servicio independiente con `NODE_ENV=production`.
2. Inyectar desde el entorno de despliegue o gestor de secretos las variables `MONGODB_USERNAME`, `MONGODB_PASSWORD`, `MONGODB_CLUSTER=yuppermcv.qsmzahg.mongodb.net` y `MONGODB_DATABASE=yupper` (o una `MONGODB_URI` SRV equivalente). Production no carga `server/.env`.
3. La configuración rechaza otros hosts, bases de datos, conexiones `mongodb://` y opciones que deshabiliten TLS. Mantener `JWT_SECRET`, `COOKIE_NAME`, `CLIENT_URL`, `SMTP_*` y demás secretos fuera del repositorio y de los logs.
4. El arranque normal no crea colecciones, cambia validadores ni crea índices. Aprovisiona explícitamente con el comando protegido solo después de aprobarlo y preparar respaldo/recuperación.
5. El seed y la migración SQLite están bloqueados en production.
5. Para frontend y backend en dominios distintos, las cookies requieren `SameSite=None; Secure` y CORS con credenciales.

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
- base de datos: MongoDB persistente configurada para el entorno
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

Las pruebas de cliente se ejecutan con Vitest y Testing Library.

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
├─ server/                 # API Express + MongoDB
│  ├─ scripts/             # Preparación, migración SQLite y seed
│  ├─ src/
│  │  ├─ lib/              # Auth, HTTP, auditoría y utilidades
│  │  ├─ middleware/       # Seguridad y autorización
│  │  └─ routes/           # Endpoints por dominio y rol
│  └─ tests/               # Pruebas de API
└─ package.json            # Workspaces y scripts raíz
```

## Notas de producción

- Generar un `JWT_SECRET` aleatorio y definir credenciales propias para el administrador inicial.
- Configurar SMTP para la recuperación de contraseñas.
- Configurar `VITE_SITE_URL`, `VITE_GOOGLE_PLAY_URL` y correos/redes reales.
- Usar HTTPS y una base de datos administrada si corresponde.
- Actualizar el placeholder de dominio en `client/public/robots.txt` y `client/public/sitemap.xml`.
- Revisar y aprobar los textos marcados como propuestos antes de publicarlos.
- No se incluyen direcciones, redes, estadísticas ni certificaciones inventadas.
