# Despliegue en 10xhosting (PHP + MySQL)

## 1) Subir archivos
- Sube todo el contenido de `PalmaConecta/` al directorio público (`public_html` o el que use tu dominio).
- No subas: `data/palmaconecta.db`, `__pycache__/`, logs, `.git/`.

## 2) Crear base de datos MySQL
1. En el panel de 10xhosting crea una base de datos y usuario MySQL.
2. En phpMyAdmin importa `database/mysql_schema.sql`.

## 3) Configurar conexión
Edita `api/config.php`:
- `PC_DB_HOST` (normalmente `localhost`)
- `PC_DB_NAME`
- `PC_DB_USER`
- `PC_DB_PASS`
- `PC_COOKIE_SECURE` = `true` cuando tengas HTTPS activo.

## 4) Permisos
- `uploads/` debe tener permiso de escritura (755/775 según hosting).

## 5) Probar
- Abre `https://tu-dominio/`
- API: `https://tu-dominio/api/auth/me` debe responder JSON.
- Prueba registro, login, publicar, imagen y mensaje.

## Notas
- El backend para hosting está en `api/index.php` (PHP). El backend Python (`api/server.py`) queda solo para uso local/Termux.
- Si instalas en subcarpeta, ajusta enlaces/rutas base (esta versión está preparada para raíz del dominio).
