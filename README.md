# Palma Conecta

**Todo Palma, en un solo lugar.** / *All of Palma, in one place.*

Plataforma comunitaria de anuncios, negocios, servicios y oportunidades para Palma Soriano, Santiago de Cuba.

## Objetivo

Conectar personas de forma directa (sin carrito, sin pagos en línea, sin comisiones) para:
- Comprar/vender y publicar servicios.
- Mostrar negocios con perfil propio.
- Publicar inmuebles, empleos y avisos "Busco".
- Contactar por teléfono/WhatsApp o mensajes internos.

## Stack actual

- **Frontend:** HTML5, CSS3, JavaScript vanilla.
- **Backend local:** Python (`api/server.py`) con API JSON.
- **Base de datos local:** SQLite (`data/palmaconecta.db`).
- **Auth:** usuarios por nombre de usuario + contraseña (hash PBKDF2), sesión por cookie HttpOnly, CSRF en mutaciones.

## Ejecutar localmente

```bash
cd /data/data/com.termux/files/home/PalmaConecta
python3 api/server.py
```

Abrir: `http://127.0.0.1:8765/PalmaConecta/`

> El servidor sirve frontend y API en el mismo origen. La DB y archivos sensibles no se exponen por rutas estáticas.

## Estructura

```text
PalmaConecta/
├── index.html
├── api/                 # server.py, db.py, auth.py, util.py
├── assets/              # css/js/images
├── pages/               # categorías, detalle, búsqueda, publicar, mensajes
├── account/             # login, registro, perfil
├── admin/               # panel admin (base)
├── config/              # configuración interna (no servida por web)
├── data/                # SQLite local (ignorada/no servida)
├── uploads/             # imágenes subidas (ignoradas)
└── docs/                # documentación
```

## Funcionalidades implementadas

- Registro/login por nombre de usuario y contraseña.
- Sesión persistente + cierre de sesión real.
- Marketplace con categorías/subcategorías, filtros y búsqueda.
- Detalle de publicación y perfil de negocio.
- Panel de cuenta: crear/editar/pausar/vender/eliminar publicaciones.
- Negocio por usuario (base) y asociación a publicaciones.
- Mensajería interna entre usuarios.
- Subida de imágenes (API).
- Reportes de contenido y vista admin base.
- Fallback localStorage solo para modo demo/offline (sin backend).

## Seguridad / notas

- No exponer `api/server.py` públicamente sin hardening adicional (HTTPS, reverse proxy, rate limit robusto, backups, monitoreo).
- `data/`, `uploads/`, `__pycache__/` están ignorados por git.
- Los administradores deben gestionarse en backend/DB; no usar credenciales en frontend.

## Pendientes principales

- Moderación admin completa (usuarios/publicaciones/reportes).
- Edición de imágenes existentes y galería múltiple en detalle.
- Notificaciones en tiempo real.
- Búsqueda/escala server-side más avanzada.
- Pruebas automatizadas y despliegue productivo.
