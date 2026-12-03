# Implementación (frontend estático, base localStorage)

Fecha: 2026-12-03

## Cubierto en esta entrega

1. **Categorías/subcategorías en registro/publicación**: formulario de perfil permite elegir 1-3 categorías y 1+ subcategorías, con validación.
2. **Vista marketplace**: inicio, búsqueda, categorías y páginas de sección muestran publicaciones/negocios en tarjetas; detalle de negocio muestra sus publicaciones.
3. **Visitante vs. autenticado**: navegación y CTAs cambian según sesión (`pc.js` + `data-auth`); panel de perfil solo para usuario autenticado.
4. **Navegación por categoría**: `pages/category.html?cat=...` con filtros por subcategoría, ubicación y búsqueda; enlaces a detalle y perfil de negocio.
5. **Detalle de publicación**: `pages/publication.html?id=...` con fotos/placeholder, título, precio, descripción, categoría/subcategoría, ubicación, vendedor/negocio y contacto directo (tel/WhatsApp). Sin carrito/pagos/comisiones. Botón Volver con `back`.
6. **Cierre de sesión**: botón explícito "Cerrar sesión" en perfil; invalida sesión localStorage y redirige a login; guardas `data-private-page` + `pageshow` evitan mostrar privadas por caché/historial.
7. **Modelo/base de datos frontend**: `assets/js/data.js` define catálogo; `assets/js/store.js` implementa modelo localStorage para usuarios, negocios, publicaciones, ubicaciones y medios (URLs). Estados: activa, pausada, vendida, eliminada.

## Pendiente para backend real

- Sustituir `store.js` por API/DB real (MySQL).
- Autenticación segura con hash, sesiones/cookies HttpOnly, CSRF y control de caché en servidor.
- Moderación/admin real con roles y permisos.
- Subida real de imágenes/medios.
- Búsqueda y filtros en servidor para escala.
