# PalmaConecta — Pendientes

Notas de producto/UX y funcionalidades pendientes acordadas. No implementar sin autorización.

## 1. Registro de negocio y publicación: categorías/subcategorías
- Al registrar un negocio o crear una publicación, permitir elegir **categorías** y **subcategorías**.
- **Categorías**: mínimo 1 obligatoria; permitir varias solo si el negocio/publicación encaja en más de un rubro (recomendado límite 2–3).
- **Subcategorías**: permitir 1 o varias dentro de las categorías elegidas.
- Validar la selección para evitar registros desordenados en el directorio.

## 2. Vista tipo marketplace
- Mostrar publicaciones en formato **marketplace/listado** en inicio, búsqueda y páginas de categoría/subcategoría.
- Mantener también el **perfil del negocio**: al entrar al negocio, mostrar solo sus publicaciones y datos (logo, contacto, descripción).
- El usuario debe poder descubrir por publicación/servicio y también por negocio.

## 3. Experiencia visitante vs. usuario autenticado
- **Visitante (no autenticado)**: acceso público al marketplace, categorías/subcategorías, búsqueda, perfiles y botones de contacto directo. Solo consulta.
- **Usuario en su cuenta**: panel para crear, editar, pausar/eliminar publicaciones, gestionar perfil, elegir categorías/subcategorías y revisar estado de anuncios.
- La interfaz y acciones disponibles deben ser diferentes según el estado de sesión.

## 4. Navegación por categoría
- Al seleccionar una categoría, el visitante ve las publicaciones de esa categoría.
- Permitir filtros dentro de la categoría: **subcategoría**, **ubicación** y **búsqueda**.
- Permitir abrir el detalle de la publicación o el perfil del negocio.

## 5. Detalle de publicación
- Al tocar la imagen o tarjeta, abrir una página de **detalle de publicación**.
- Mostrar: fotos, título, precio, descripción, categoría/subcategoría, ubicación, datos del negocio/vendedor y botones de contacto directo.
- **Sin carrito, sin checkout, sin pasarela de pago ni comisiones**: el contacto debe ser directo.
- Incluir forma de volver al listado (botón “Volver” y compatibilidad con atrás del navegador), idealmente restaurando la posición/filtros del listado.

## 6. Cierre de sesión
- Cerrar sesión mediante botón explícito **“Salir” / “Cerrar sesión”**.
- El botón debe invalidar la sesión real en backend y redirigir (ej. inicio o login).
- No depender del botón atrás del navegador para cerrar sesión.
- Evitar que páginas privadas se muestren por caché/historial tras cerrar sesión (control de caché, protección de rutas, headers adecuados).

## 7. Datos y backend (pendiente técnico)
- Actualmente no hay backend/base de datos funcional; publicaciones, negocios y cuentas son estructura/placeholder.
- Implementar modelo de datos para: usuarios, negocios, publicaciones, categorías, subcategorías, ubicaciones y medios (fotos/logos).
- Conectar búsqueda, filtros y listados a datos reales.
- Definir reglas de estado/moderación de publicación (activa, pausada, eliminada, vendida, etc.).
- Dentro de cada categoría/subcategoría, cuando existan datos, mostrar negocios/publicaciones registrados con foto, logo, nombre, etc.
