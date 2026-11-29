# Guía de exposición — Shoefit

Basada en la página 2 de `EVALUACIÓN FINAL – RÚBRICA`: creatividad de la página web, expresión oral, expresión corporal, diseño y funcionalidad, y cierre y conclusión. La primera página también indica presentarse en forma semiformal.

Este documento prepara la exposición; la evaluación individual depende de la presentación real del alumno y de los docentes.

## 1. Guion de apertura

> Buenos días. Nuestro proyecto se llama Shoefit y consiste en una tienda web de calzado. El objetivo es permitir que los clientes consulten productos y realicen pedidos, mientras que el personal autorizado administra el catálogo, el inventario, las ventas y los pedidos.
>
> El sistema está dividido en frontend, backend y base de datos. El frontend presenta la tienda; el backend valida las solicitudes y los permisos; y Supabase administra la autenticación y los datos PostgreSQL.

## 2. Demostración recomendada

### A. Sitio principal y catálogo
1. Abrir la página de inicio.
2. Mostrar que las tarjetas de productos se cargan desde Supabase.
3. Abrir la colección y probar búsqueda, filtros, ordenamiento y tallas disponibles.
4. Abrir un producto y mostrar sus datos, imágenes, precio y variantes.

Explicación: el catálogo no depende de una lista de productos fija en el navegador. El frontend consulta la API y esta obtiene los datos del catálogo en Supabase.

### B. Inicio de sesión y cuenta
1. Iniciar sesión con una cuenta de cliente de demostración.
2. Mostrar nombre y correo del usuario autenticado.
3. Abrir Mi cuenta y mostrar los datos del perfil.
4. Mostrar el historial de pedidos.

Explicación: Supabase Auth valida las credenciales. El backend mantiene la sesión en una cookie HttpOnly y consulta el perfil asociado al usuario autenticado.

### C. Administración y operaciones CRUD
Usar registros de demostración preparados para la exposición. No borrar ni modificar registros reales de la tienda.

1. Abrir el panel administrativo.
2. Mostrar registros de productos y proveedores.
3. Crear un producto temporal (INSERT).
4. Modificar su precio o descripción (UPDATE).
5. Eliminar el producto temporal (DELETE).
6. Repetir una operación de edición o eliminación en otra tabla, por ejemplo proveedores.
7. Abrir Pedidos y mostrar el nombre del cliente asociado, no solamente su identificador.

Explicación: el panel envía las operaciones al backend. El backend valida el rol, los campos y el registro; después Supabase aplica las políticas de seguridad y restricciones de integridad.

### D. Roles y protección
1. Mostrar que un cliente no puede entrar al panel administrativo.
2. Mostrar que un empleado entra a su panel operativo.
3. Mostrar que el empleado puede consultar clientes para operaciones, pero no modificarlos ni gestionar empleados.
4. Mostrar que la ficha de empleado no expone el salario a otros empleados.
5. Abrir una ruta privada sin sesión y mostrar que redirige al login.

Explicación: los permisos se validan en el servidor y en PostgreSQL mediante RLS. Ocultar botones en la interfaz no sustituye los controles del backend ni de la base de datos.

### E. Base de datos: triggers, procedimiento y JOIN

Mostrar desde el panel SQL de Supabase o desde los archivos de migración:

**Triggers del proyecto**
- `shoefit_registrar_cliente`: crea el perfil de cliente al registrarse un usuario en Supabase Auth.
- `sincronizar_rol_empleado`: sincroniza el rol del usuario al insertar, actualizar o eliminar su registro de empleado.
- `pedido_detalle_validar`: valida las operaciones sobre los detalles de un pedido.
- `pedido_detalle_total`: recalcula el total del pedido cuando se insertan, actualizan o eliminan sus detalles.
- `variante_nombre_producto`: mantiene sincronizado el nombre asociado a la variante del producto.

**Procedimiento almacenado**
- `shoefit_private.recalcular_total_pedido`: vuelve a calcular el total de un pedido a partir de sus detalles. Su ejecución está cubierta por la comprobación SQL `database/checks/02_integrity_rls.sql`.

**Vistas con JOIN**
- `v_pedido_detalle`: reúne datos relacionados de pedidos y sus detalles para consultar el registro de forma conjunta.
- `v_catalogo_proveedor`: relaciona productos y proveedores.

Explicación: los triggers automatizan validaciones y actualizaciones; el procedimiento permite recalcular un pedido de forma explícita; y las vistas JOIN muestran información relacionada sin tener que consultar cada tabla por separado.

## 3. Guion de cierre

> En conclusión, Shoefit integra una tienda web con autenticación, administración por roles y una base de datos relacional. El proyecto permite consultar el catálogo, administrar registros, controlar el inventario y gestionar pedidos. También utiliza triggers, un procedimiento almacenado y consultas JOIN para mantener la integridad y relacionar la información.
>
> Con esto concluimos la presentación. Muchas gracias.

## 4. Preparación para los criterios individuales

### Creatividad de la página web
- Explicar la identidad visual y por qué se eligió.
- Señalar la organización de inicio, catálogo, detalle y administración.
- No limitarse a decir que “se ve bonita”; explicar cómo ayuda al usuario a encontrar y comprar calzado.

### Expresión oral
- Hablar con volumen suficiente y ritmo moderado.
- Explicar cada acción antes de ejecutarla.
- Utilizar términos técnicos y después explicarlos con palabras sencillas.
- Evitar leer todo el contenido de la pantalla.

### Expresión corporal
- Mantener postura recta y estable.
- Mirar a los revisores al explicar; mirar la pantalla solo cuando se demuestre una función.
- Utilizar gestos naturales y evitar balancearse o esconder las manos.

### Diseño y funcionalidad
- Demostrar navegación real y no solo capturas.
- Mostrar el comportamiento en una ventana de escritorio y, si es posible, en una pantalla móvil.
- Explicar la relación entre frontend, backend, Supabase y Vercel.

### Cierre y conclusión
- Resumir qué problema resuelve Shoefit.
- Mencionar las tecnologías principales y las funciones más importantes.
- Terminar agradeciendo y ofreciendo responder preguntas.

## 5. Lista previa a la exposición

- [ ] Presentarse en forma semiformal.
- [ ] Confirmar que el enlace publicado abre.
- [ ] Tener listas las cuentas de demostración de cliente, empleado y administrador.
- [ ] Preparar registros temporales para las operaciones CRUD.
- [ ] No usar registros reales para demostrar DELETE.
- [ ] Comprobar que el correo de inicio de sesión está configurado y que llega.
- [ ] Tener abierto Supabase para mostrar triggers, procedimiento y vistas JOIN.
- [ ] Tener una alternativa con capturas por si falla la conexión durante la exposición.
- [ ] Ensayar la apertura, demostración y cierre.
