# Matriz de cumplimiento — rúbrica Shoefit

Fuente: `EVALUACIÓN FINAL – RÚBRICA`, Instituto Tecnológico Superior de Nuevo Casas Grandes, ISC 5.º.

## Estados utilizados

- **COMPLETO:** implementado y probado con evidencia suficiente.
- **IMPLEMENTADO / POR VALIDAR:** el código está presente, pero falta una prueba funcional o de despliegue.
- **PARCIAL:** existe una parte, pero falta una función requerida.
- **PENDIENTE:** todavía no está implementado o depende de una acción externa.

No se asignan porcentajes de calificación escolar. La calificación corresponde a los docentes.

## Programación Web Unidad 4 / Taller de Bases de Datos Unidad 5

| Criterio de la rúbrica | Implementación / evidencia | Estado actual |
|---|---|---|
| Mostrar datos desde la BD en cada apartado, incluido sitio principal (30%) | Inicio y colección usan `frontend/assets/js/products.js` y `home-catalog.js`; catálogo, detalle y disponibilidad usan `/api/products` y `/api/availability`; cuenta y pedidos usan `/api/profile` y `/api/orders`; gestión usa `/api/admin`. El carrito mantiene cantidades localmente, pero presenta productos y precios del catálogo de Supabase. | IMPLEMENTADO / POR VALIDAR en vista previa |
| Eliminar en al menos 2 tablas (20%) | `src/services/admin.js` permite DELETE en módulos autorizados; panel `frontend/assets/js/administracion.js`. Tablas operativas: producto, proveedor, venta y producto_variante. | IMPLEMENTADO / POR VALIDAR con registros de prueba |
| Editar en al menos 2 tablas (30%) | `src/services/admin.js` permite PATCH en módulos autorizados; panel administrativo. Tablas operativas: producto, proveedor, venta y producto_variante. | IMPLEMENTADO / POR VALIDAR con registros de prueba |
| Login funcionando (20%) | `api/login.ts`, `src/services/session.js`, Supabase Auth y cookie HttpOnly. | IMPLEMENTADO / POR VALIDAR en despliegue de la rama |
| Mostrar datos del usuario que inició sesión | `api/profile.ts`, `src/services/profile.js`, `frontend/assets/js/account.js`. | IMPLEMENTADO / POR VALIDAR con cuenta real |
| Proteger pantallas sin sesión | `api/admin-page.ts` protege administración y panel de empleado. `api/admin-page.ts` protege cuenta, carrito y pedido; `scripts/build-static.mjs --protected` omite esas páginas del build público. | IMPLEMENTADO EN RAMA / CI APROBADA / PENDIENTE PRUEBA MANUAL DE VISTA PREVIA (Vercel exige autenticación y no permite el smoke anónimo desde GitHub Actions) |
| INSERT, UPDATE y DELETE sobre registros | Validación de payload y operaciones de backend en `src/services/admin.js`; permisos por rol y RLS en migraciones. | IMPLEMENTADO / POR VALIDAR con dos tablas reales de prueba |
| Disparadores | Migraciones crean `pedido_detalle_validar`, `pedido_detalle_total`, `sincronizar_rol_empleado`, `variante_nombre_producto` y `shoefit_registrar_cliente`. | EXISTENTES EN SUPABASE / COMPROBADOS POR LAS PRUEBAS SQL DE CI |
| Procedimientos almacenados | `shoefit_private.recalcular_total_pedido`. | EXISTENTE EN SUPABASE / EJECUCIÓN COMPROBADA EN database/checks/02_integrity_rls.sql |
| Registros con JOIN | Vistas `v_pedido_detalle`, `v_catalogo_proveedor` y relaciones PostgREST en las consultas administrativas. | IMPLEMENTADO / POR VALIDAR CON CONSULTAS DE DEMOSTRACIÓN |

### Seguridad de roles — corrección incluida en esta rama

La migración `20261129000000_shoefit_employee_data_access_hardening.sql`:

- limita al empleado a su propia ficha;
- revoca la lectura directa de `salario`, correos y UUIDs de Auth para `authenticated`;
- entrega salarios y correos únicamente mediante `shoefit_admin_empleados` y `shoefit_admin_usuarios`, que comprueban el rol de administrador;
- permite al empleado consultar clientes en modo lectura;
- elimina la política de escritura general de empleados sobre clientes;
- conserva las operaciones de empleados en productos, proveedores, ventas e inventario.

La migración está versionada en esta rama y las pruebas de PostgreSQL desechable pasaron en GitHub Actions. **No se considera aplicada a Supabase de producción hasta que se apruebe y ejecute expresamente.**

## Programación Web Unidad 5 / Taller de Bases de Datos Unidad 6

| Criterio de la rúbrica | Implementación / evidencia | Estado actual |
|---|---|---|
| Deployment gratuito correctamente configurado (50%) | Proyecto Shoefit en Vercel Hobby. Producción de `main` ya tenía estado READY; la rama de correcciones requiere su propia vista previa y validación. | PRODUCCIÓN EXISTENTE / VISTA PREVIA DE CORRECCIONES PENDIENTE |
| Envío de email al iniciar sesión | `src/services/login-notification.js` admite Resend y Brevo; `src/services/session.js` registra el estado `sent/skipped/failed`. | CÓDIGO IMPLEMENTADO / BLOQUEADO POR CLAVE DE PROVEEDOR |
| Sitio navegable | Rutas y encabezado compartido en `scripts/frontend-manifest.mjs`; pruebas estáticas y de navegador. | IMPLEMENTADO / POR VALIDAR EN VISTA PREVIA |
| Pantallas de inicio debidamente programadas | Inicio, colección y detalle; productos consultados desde Supabase. | IMPLEMENTADO / POR VALIDAR VISUALMENTE EN VISTA PREVIA |
| Exposición (50%) | Preparar explicación, demostración, presentación semiformal y cierre. | PENDIENTE DE PREPARACIÓN INDIVIDUAL |

## Evidencia automatizada requerida antes de integrar

1. GitHub Actions: `quality.yml`, `database-quality.yml` y `applied-database-quality.yml`.
2. Pruebas de página protegida: `tests/customer-page.test.mjs`.
3. Prueba de idioma: `tests/language.test.mjs` incluida en `npm test`.
4. Prueba de acceso de empleados: `database/checks/06_employee_access_hardening.sql`.
5. Prueba manual en Vercel Preview con una cuenta de cada rol.
6. Prueba real de correo: iniciar sesión y comprobar recepción en la bandeja del usuario. La clave Resend/Brevo aún no está configurada.
7. Comprobación final de que el commit desplegado corresponde al PR aprobado.

## Bloqueos externos

- El propietario debe generar una clave de Resend o Brevo y configurarla directamente en Vercel. No se debe compartir la clave en el chat ni guardarla en Git.
- La migración de seguridad debe pasar primero en PostgreSQL desechable. Después se solicitará confirmación antes de aplicarla a la instancia Supabase de producción.
- La exposición individual se debe ensayar; el código no puede demostrar expresión oral ni corporal.


La preparación de la exposición individual está documentada en [`docs/presentation-guide.md`](presentation-guide.md). Su checklist debe completarse y ensayarse; el documento no equivale a una evaluación aprobada.
