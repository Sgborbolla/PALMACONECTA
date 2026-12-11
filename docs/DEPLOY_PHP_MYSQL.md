# Palma Conecta: despliegue PHP 8 + MySQL

## Estado

Esta implementación conserva el frontend existente y reemplaza la autenticación local por una API PHP. No contiene credenciales ni activa administradores automáticamente.

## Requisitos comprobados localmente

- PHP CLI 8.3 para validación de sintaxis.
- Extensiones `pdo_mysql`, `fileinfo` y `gd` instaladas en el entorno de validación.
- JavaScript validado con `node --check`.

La cuenta real de InfinityFree debe comprobar por separado PHP, PDO_MYSQL, límites de memoria, subida, HTTPS y GD/Imagick.

## Instalación

1. Crear una base MySQL/MariaDB vacía.
2. Ejecutar `migrations/001_initial.sql`.
3. Ejecutar `migrations/002_seed_catalogs.sql`.
4. Copiar `config/database.php.example` como `config/database.php` fuera de Git y completar las credenciales de la cuenta.
5. Publicar los archivos del proyecto respetando `.htaccess`.
6. Confirmar que `/api/auth/me` responde JSON y que HTTPS está activo.
7. Eliminar cualquier archivo de diagnóstico PHP después de usarlo.

## Administradores fundadores

No se deben inventar contraseñas ni incluirlas en este repositorio. Activar cada cuenta desde un entorno CLI seguro:

```bash
php tools/bootstrap_admin.php Sborbolla
php tools/bootstrap_admin.php Freeman
```

El script solicita la contraseña por entrada estándar, exige 12 caracteres y asigna exactamente el rol `admin`. Ambos tienen la misma capacidad porque la autorización se basa en ese rol server-side. No existe una ruta pública para asignar roles.

En InfinityFree, si no existe PHP CLI, el propietario debe ejecutar una operación equivalente desde un entorno local seguro o mediante una herramienta de administración de base de datos protegida. No se debe subir el script con contraseñas incluidas.

## Pruebas obligatorias antes de producción

- Registro, login, logout y cambio de contraseña.
- Cookies con `Secure`, `HttpOnly` y `SameSite=Lax` bajo HTTPS.
- Mutaciones sin CSRF devuelven 403.
- Usuario A no puede editar negocio o publicación de B.
- Usuario no participante no puede leer ni marcar una conversación.
- Upload de JPEG/PNG/WebP válido.
- Upload de archivo renombrado a `.jpg` rechazado.
- Upload de PHP, SVG o doble extensión rechazado.
- Publicación con negocio ajeno rechazada.
- Usuario normal en `/api/admin/reports` devuelve 403.
- Búsqueda y paginación con 2.000 anuncios.
- Backup y restauración de la base MySQL.

## Límites de imágenes iniciales

- 2 MB por archivo.
- JPEG, PNG y WebP.
- Dimensiones máximas de 5.000 x 5.000.
- Nombres generados por servidor.
- Directorio de uploads sin ejecución de scripts.

La re-encodeación y generación de miniaturas deben activarse después de confirmar GD en la cuenta real. Imagick no se asume.

## InfinityFree

El proveedor anuncia PHP 8.4, MySQL 8.0/MariaDB 11.4, SSL y 5 GB, pero esos anuncios no sustituyen las pruebas en la cuenta de Palma Conecta. El diseño no depende de cron gratuito: InfinityFree anunció que los cron jobs gratuitos fueron deshabilitados. Tampoco debe usarse como backup general ni como almacenamiento ilimitado.
