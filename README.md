# Shoefit

Aplicación web académica de una zapatería. Frontend en HTML, CSS y JavaScript, backend en Node.js/TypeScript, base de datos PostgreSQL y autenticación en Supabase.

**Sitio:** https://shoefit-three.vercel.app/

## Estructura

| Carpeta | Contenido |
| --- | --- |
| `frontend/` | Páginas, componentes y recursos de la tienda y del panel administrativo. |
| `api/` | Funciones HTTP de Vercel. |
| `src/` | Configuración y servicios del backend. |
| `supabase/migrations/` | Migraciones versionadas de la base de datos. |
| `database/` | Consultas de comprobación y pruebas del esquema vigente. |
| `scripts/` | Compilación y herramientas de prueba. |
| `tests/` | Pruebas automatizadas. |

## Ejecución

Requisitos: Node.js 22 y npm.

```sh
npm ci
npm run dev
```

El servidor local sirve el frontend compilado en http://127.0.0.1:4173. Las funciones del backend requieren el entorno de Vercel y la configuración de Supabase.

- `npm run build`: generar el frontend.
- `npm run check`: ejecutar TypeScript, pruebas y comprobaciones de compilación.
- `npm run test:browser`: ejecutar pruebas de navegador con Chrome/Chromium.

## Configuración

Consultar `.env.example`. Configurar `SUPABASE_URL` y `SUPABASE_PUBLISHABLE_KEY` en el entorno del servidor. Para avisos de inicio de sesión, configurar un proveedor compatible (Resend o Brevo), su clave y `SHOEFIT_EMAIL_FROM`. No incluir secretos en el repositorio.

## Despliegue

La rama de producción es `main`. Vercel utiliza `vercel.json` para compilar el sitio y resolver las rutas. Las migraciones SQL se gestionan por separado en Supabase.
