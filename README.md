# Shoefit

Aplicación académica Full Stack de una zapatería para las materias de Programación Web y Taller de Bases de Datos (ISC 5.º).

Repositorio: https://github.com/NovaDarkA/novadarka.github.io

## Arquitectura

- **Frontend:** HTML, CSS y JavaScript en `frontend/`; las páginas públicas se generan en `dist/`.
- **Backend:** funciones de Vercel en `api/` y servicios compartidos en `src/services/`.
- **Base de datos y autenticación:** Supabase Auth y PostgreSQL con migraciones versionadas en `supabase/migrations/`.
- **Hosting:** Vercel Hobby. La rama `main` es la rama de producción; las correcciones se validan en ramas de trabajo antes de integrarse.

## Funcionalidad

### Catálogo y tienda
- Inicio, colección y detalle consultan productos desde `GET /api/products`, conectado a Supabase.
- Las tallas y existencias se consultan desde `GET /api/availability`.
- Los filtros, búsqueda, ordenamiento y paginación trabajan sobre los productos recibidos de la base de datos.
- El carrito conserva el borrador y las cantidades en el navegador. Los nombres, imágenes y precios de los productos proceden del catálogo de Supabase.
- La confirmación del pedido valida sesión, precio, variante y existencias en el servidor; el registro y la reserva de inventario se realizan mediante una operación SQL atómica. No se procesan pagos.

### Cuenta y autenticación
- Supabase Auth valida las credenciales.
- La sesión se mantiene en una cookie `HttpOnly; Secure; SameSite=Lax`; los tokens no se exponen al JavaScript del navegador.
- Los roles son `cliente`, `empleado` y `administrador`.
- El perfil y el historial de pedidos se consultan desde Supabase. Los favoritos se guardan en el navegador, pero los datos de cada producto favorito se obtienen del catálogo.
- Las rutas `/cuenta`, `/carrito` y `/pedido` se sirven mediante una función que valida la sesión del lado del servidor y permite únicamente cuentas de cliente.
- `/administracion` y `/panel-empleado` se sirven mediante una función protegida del lado del servidor.

### Panel de gestión
- Módulos: productos, clientes, ventas, empleados, proveedores, inventario y pedidos.
- El panel consulta los registros mediante `GET /api/admin` y las operaciones se validan en el backend antes de llegar a Supabase.
- El administrador conserva la gestión de empleados y sus datos salariales mediante una función SQL protegida.
- Los empleados pueden operar los módulos de productos, proveedores, ventas e inventario; consultan clientes en modo lectura y únicamente su propia ficha de empleado. No pueden leer salarios, correos de otros usuarios ni modificar registros de empleados o clientes.
- Los pedidos se consultan y sus estados se actualizan mediante operaciones autorizadas.

## Base de datos

Las migraciones de `supabase/migrations/` crean las tablas, relaciones, índices, políticas RLS, funciones, vistas y triggers del proyecto.

Elementos relevantes:
- Triggers de validación y actualización del total del pedido.
- Trigger de sincronización del rol de empleado.
- Procedimiento almacenado `shoefit_private.recalcular_total_pedido`.
- Vistas relacionales `v_pedido_detalle` y `v_catalogo_proveedor`.
- Funciones RPC para checkout atómico, actualización de perfil, cambio de estado y eliminación de cuenta.

No se deben ejecutar las migraciones iniciales sobre una base que ya contenga datos. En Supabase se aplican únicamente las migraciones pendientes y revisadas.

## Configuración local

Requisitos: Node.js 22 y npm.

```bash
npm ci
npm run check
npm run test:browser
npm run dev
```

- `npm run check`: TypeScript, pruebas unitarias, build y validación estática.
- `npm run test:browser`: pruebas de navegador en varios tamaños; requiere Chromium/Chrome.
- `npm run dev`: genera el sitio estático y lo sirve en `http://127.0.0.1:4173`. Esta vista previa estática no sustituye las funciones API ni la validación de sesión de Vercel.

## Variables de entorno

Configurar en Vercel o en un archivo local ignorado por Git, tomando `.env.example` como referencia:

- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`
- `SHOEFIT_EMAIL_PROVIDER`: `resend` (predeterminado) o `brevo`.
- `RESEND_API_KEY` o `BREVO_API_KEY`, según el proveedor elegido.
- `SHOEFIT_EMAIL_FROM`: dirección remitente verificada por el proveedor.

El aviso por correo se intenta después de autenticar correctamente al usuario. Sin una clave válida y un remitente autorizado, el inicio de sesión funciona, pero el correo queda como omitido o fallido. La entrega debe comprobarse con una cuenta real y revisando la bandeja de entrada.

**Nunca** guardar claves secretas ni credenciales de servicio en el frontend o en el repositorio.

## Pruebas de base de datos

- `database/checks/` contiene comprobaciones SQL para el esquema aplicado.
- `database/tests/` contiene fixtures y pruebas de concurrencia.
- `.github/workflows/applied-database-quality.yml` aplica las migraciones a un PostgreSQL desechable y ejecuta las comprobaciones.
- Las pruebas de CI usan una base desechable; no sustituyen la verificación de la instancia Supabase de producción.

## Despliegue

Vercel utiliza `vercel.json` y ejecuta:

```bash
node scripts/build-static.mjs --protected
```

El build público omite las páginas privadas de cuenta, carrito, pedido y administración. Vercel las entrega mediante funciones que validan la sesión. Las variables de Supabase y del proveedor de correo se configuran desde el panel de Vercel; nunca se incluyen en el build del frontend.

## Rúbrica escolar

La lista de cumplimiento y su evidencia se mantiene en `docs/rubric-compliance.md`. Un requisito solo se marca **COMPLETO** cuando existe evidencia de implementación y una prueba satisfactoria. La exposición individual (creatividad, expresión oral, expresión corporal, diseño y funcionalidad, cierre y conclusión) se prepara por separado y se evalúa durante la presentación.
