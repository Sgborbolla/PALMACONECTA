# Palma Conecta

**Todo Palma, en un solo lugar.** / *All of Palma, in one place.*

Plataforma comunitaria de anuncios, negocios, servicios y oportunidades para Palma Soriano, Santiago de Cuba.

## Objetivo del proyecto

Crear un espacio sencillo, moderno y accesible donde los habitantes, particulares, emprendedores, comerciantes y negocios de Palma Soriano puedan:

- Publicar anuncios de compra y venta con contacto directo.
- Mostrar negocios con perfiles propios permanentes.
- Promocionar productos y servicios.
- Publicar inmuebles.
- Buscar empleo y publicar ofertas laborales.
- Publicar anuncios de "Busco" (cosas que necesitan encontrar o comprar).
- Encontrar negocios y personas de Palma Soriano.

La plataforma **no** es una tienda con carrito de compra. Su objetivo es conectar directamente a las personas, sin intermediarios, sin pagos en línea y sin comisiones.

## Tecnologías utilizadas

- **HTML5**
- **CSS3** (responsive, sin librerías externas)
- **JavaScript** (vanilla, sin dependencias)
- **MySQL** (preparado para conexión futura)

Sin frameworks innecesarios, sin PHP como requisito de ejecución, sin dependencias pesadas y sin APIs externas.

## Estructura de carpetas

```
PalmaConecta/
├── index.html                 # Punto de entrada principal
├── README.md
├── assets/
│   ├── css/
│   │   └── style.css          # Estilos globales y responsive
│   ├── js/
│   │   └── app.js             # Menú, idioma ES/EN, comportamientos básicos
│   └── images/
│       ├── palma/             # Fotos reales de Palma Soriano (futuro)
│       ├── logo/              # Logo de la plataforma
│       └── categories/        # Recursos de categorías
├── config/
│   └── administrators.php     # Configuración inicial de administradores (sin credenciales)
├── pages/
│   ├── categories.html
│   ├── businesses.html
│   ├── services.html
│   ├── properties.html
│   ├── jobs.html
│   └── wanted.html
├── modules/
│   ├── search/                # Preparado para búsqueda futura
│   ├── listings/              # Preparado para anuncios
│   ├── businesses/            # Preparado para negocios
│   ├── categories/            # Preparado para categorías
│   └── contact/               # Preparado para contacto directo
├── account/
│   ├── login/
│   ├── register/
│   └── profile/
├── admin/
│   └── dashboard/
├── database/                  # Preparado para esquemas/migraciones MySQL
└── docs/                      # Documentación del proyecto
```

## Estado actual del desarrollo

**BLOQUE 01 — Base inicial (rehecha a HTML estático)**

Se ha convertido la interfaz a HTML estático para que funcione sin PHP.

## Funcionalidades implementadas

- Estructura modular de carpetas del proyecto.
- Página principal y páginas internas en HTML estático.
- Diseño responsive para móviles, tablets y escritorio.
- Sistema bilingüe **Español / Inglés**:
  - Idioma predeterminado: español.
  - Selector `ES | EN` en el encabezado.
  - Cambio inmediato de textos de interfaz sin recarga completa.
  - Persistencia de preferencia en `localStorage`.
  - Traducciones centralizadas en `assets/js/app.js`.
- Paleta de colores y estilo visual de Palma Conecta.
- Archivo `config/administrators.php` con configuración inicial de administradores fundadores (Sborbolla y Freeman) **sin contraseñas ni autenticación**.
- Placeholders visuales para futuras fotografías reales de Palma Soriano.

## Funcionalidades pendientes (no implementadas en este bloque)

- Base de datos MySQL funcional y conexión.
- Registro de usuarios funcional.
- Inicio de sesión / autenticación / sesiones seguras.
- Sistema de publicaciones funcional (crear, editar, pausar, reactivar, marcar vendido, eliminar).
- Panel administrativo funcional.
- Búsqueda conectada a datos reales.
- Perfiles de negocios funcionales.
- Sistema de contacto directo operativo (llamada/WhatsApp desde datos reales).
- Carga de imágenes reales.
- Publicidad/patrocinios funcionales.
- Mensajería interna.
- Hosting/despliegue en producción.
- APK / aplicación móvil.

## Cómo abrir el proyecto localmente

1. Desde la carpeta que contiene `PalmaConecta/`, inicia un servidor estático:

   ```bash
   python3 -m http.server 8000
   ```

2. Abre en el navegador:

   ```
   http://localhost:8000/PalmaConecta/
   ```

> Nota: la versión actual es estática (HTML/CSS/JS). Para funcionalidad real de backend/base de datos, habrá que añadir un servidor (Node/Python/PHP) o una API.

## Qué se necesitará posteriormente para conectarlo a MySQL

- Crear una base de datos MySQL y un usuario con permisos.
- Definir el esquema (tablas para usuarios, anuncios, negocios, categorías, ubicaciones, etc.).
- Crear un archivo de configuración de conexión (por ejemplo `config/database.php`) con credenciales fuera del control de versiones.
- Implementar una capa de acceso a datos (PDO recomendado) con consultas preparadas.
- Conectar búsqueda, listados, perfiles y autenticación a la base de datos.
- Añadir validación, sanitización y manejo seguro de sesiones/contraseñas (password_hash/password_verify).

## Sistema bilingüe español/inglés

- Idioma por defecto: **español**.
- Idiomas disponibles: **Español (ES)** e **Inglés (EN)**.
- Selector visible en el encabezado (`ES | EN`).
- La preferencia se guarda en `localStorage` bajo la clave `palma_lang`.
- Las traducciones de la interfaz están centralizadas en `assets/js/app.js` en el objeto `translations`.
- No se traducen contenidos generados por usuarios (títulos, descripciones, nombres de negocios/personas, municipios/localidades).

## Créditos

Plataforma creada por **QBA Diseño y FREEMAN y Diseño**.  
Administradores fundadores previstos: **Sborbolla** y **Freeman** (configuración inicial sin credenciales, pendiente de implementación segura).
