# Implementación (estado actual)

Fecha de actualización: 2026-12-04

## Cubierto

1. **Auth real local (backend)**: registro/login por nombre de usuario, contraseña con hash PBKDF2, sesión cookie HttpOnly, CSRF para mutaciones, cambio de contraseña y logout.
2. **Modelo de datos SQLite**: usuarios, sesiones, negocios, categorías/subcategorías, publicaciones, imágenes, conversaciones, mensajes, lecturas y reportes.
3. **Marketplace**: listado público de publicaciones activas, filtros por categoría/subcategoría/ubicación/búsqueda/tipo, detalle de publicación y perfil de negocio.
4. **Cuenta**: creación/edición/pausa/venta/eliminación de publicaciones propias; upsert de negocio propio.
5. **Mensajería interna**: conversaciones y mensajes persistidos en DB; marcado de leído.
6. **Uploads**: subida de imágenes a `/uploads` vía API (requiere sesión).
7. **Reportes/admin base**: creación de reportes y listado/actualización de estado para admin.
8. **Seguridad base**: validación de catálogo/ownership en API, rate limit básico en memoria, bloqueo de archivos sensibles en servidor estático.

## Limitaciones conocidas

- Rate limit en memoria (no distribuido).
- Sin HTTPS/producción (usar reverse proxy).
- Sin moderación completa de usuarios/publicaciones.
- UI admin mínima.
- Fallback localStorage solo demo/offline; no sustituye backend.
