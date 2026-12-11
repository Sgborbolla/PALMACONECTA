# Palma Conecta

**Todo Palma, en un solo lugar.** / *All of Palma, in one place.*

Palma Conecta es una plataforma comunitaria de anuncios, negocios, servicios y oportunidades para Palma Soriano y localidades cercanas. Su objetivo es conectar directamente a personas, emprendedores y negocios, sin carrito de compra, pagos en línea ni comisiones.

## Estado del proyecto

La interfaz visual existente se conserva en HTML, CSS y JavaScript vanilla. El proyecto cuenta ahora con una primera implementación de API PHP 8 + MySQL/MariaDB preparada para despliegue compartido.

La implementación está publicada en la rama `main`, pero el despliegue en InfinityFree todavía requiere configurar la base de datos y ejecutar las pruebas de la cuenta real.

## Tecnologías

- HTML5.
- CSS3 responsive sin librerías externas.
- JavaScript vanilla.
- PHP 8.
- PDO con MySQL/MariaDB y consultas preparadas.
- MySQL/MariaDB con InnoDB, claves foráneas, índices y `utf8mb4`.
- Apache `.htaccess` para protección y enrutamiento.

## Funcionalidades implementadas

- Registro de usuarios mediante API.
- Inicio y cierre de sesión con cookies seguras.
- Cambio de contraseña con `password_hash()` y `password_verify()`.
- Protección CSRF para mutaciones.
- Rate limiting básico para login, registro, mensajes, reportes y uploads.
- Publicaciones con ownership server-side y paginación.
- Negocios asociados a su propietario.
- Mensajería y conversaciones con autorización de participantes.
- Reportes de contenido.
- Moderación administrativa de publicaciones y reportes.
- Auditoría de acciones administrativas.
- Upload de JPEG, PNG y WebP con validación MIME real, tamaño y dimensiones.
- Bloqueo de ejecución de scripts en `storage/uploads`.
- Fallback local sin crear usuarios ni guardar contraseñas en `localStorage`.
- Interfaz bilingüe español/inglés.

## Estructura principal

```text
PalmaConecta/
├── index.html
├── pages/                         # Páginas públicas
├── account/                       # Login, registro y perfil
├── admin/                         # Panel administrativo
├── assets/
│   ├── css/style.css              # Diseño visual existente
│   └── js/
│       ├── api.js                 # Cliente fetch JSON
│       ├── store.js               # Estado y llamadas a la API
│       └── pc.js                  # Comportamiento de la aplicación
├── api/
│   └── index.php                  # Router de la API PHP
├── includes/
│   └── bootstrap.php              # PDO, sesiones, CSRF, respuestas y límites
├── config/
│   ├── administrators.php         # Fundadores, sin contraseñas
│   └── database.php.example       # Plantilla de conexión
├── migrations/
│   ├── 001_initial.sql            # Esquema MySQL completo
│   └── 002_seed_catalogs.sql      # Ubicaciones y catálogos iniciales
├── storage/uploads/               # Imágenes; no contiene archivos subidos en Git
├── tools/
│   └── bootstrap_admin.php         # Activación CLI segura de administradores
├── docs/
│   └── DEPLOY_PHP_MYSQL.md        # Instalación, pruebas y despliegue
└── .htaccess                      # Protección y rewrite de la API
```

## Instalación local

### 1. Crear la base de datos

Crear una base MySQL/MariaDB vacía y ejecutar, en este orden:

```bash
mysql -u USUARIO -p BASE_DE_DATOS < migrations/001_initial.sql
mysql -u USUARIO -p BASE_DE_DATOS < migrations/002_seed_catalogs.sql
```

### 2. Configurar la conexión

Copiar la plantilla y completar las credenciales únicamente en el entorno local:

```bash
cp config/database.php.example config/database.php
```

`config/database.php` está excluido de Git. Nunca debe contener credenciales dentro de commits o pull requests.

También se pueden usar estas variables de entorno:

```text
PC_DB_HOST
PC_DB_NAME
PC_DB_USER
PC_DB_PASS
PC_DB_DSN
```

### 3. Iniciar PHP

Desde la raíz del proyecto:

```bash
php -S 127.0.0.1:8000 -t .
```

Abrir:

```text
http://127.0.0.1:8000/
```

La API utiliza rutas como:

```text
GET  /api/auth/me
POST /api/auth/register
POST /api/auth/login
GET  /api/publications
GET  /api/businesses
```

## Activación de administradores

Los administradores fundadores previstos son `Sborbolla` y `Freeman`. Ambos tienen el mismo rol `admin` y los mismos permisos server-side.

No hay contraseñas en el repositorio ni registro público de administradores. Cuando la base esté configurada, activar cada cuenta desde un entorno CLI seguro:

```bash
php tools/bootstrap_admin.php Sborbolla
php tools/bootstrap_admin.php Freeman
```

El script solicita la contraseña por entrada estándar y exige al menos 12 caracteres. No debe subirse con contraseñas incluidas. Si el hosting no ofrece PHP CLI, la operación debe realizarse desde un entorno local seguro o mediante una herramienta protegida de administración de MySQL.

## Seguridad

La aplicación aplica, entre otros, los siguientes controles:

- Contraseñas con `password_hash()`.
- Cookies `HttpOnly`, `SameSite=Lax` y `Secure` cuando se usa HTTPS.
- Sesiones almacenadas en MySQL con expiración y revocación.
- CSRF en logout, cambio de contraseña, publicaciones, negocios, mensajes, reportes, uploads y administración.
- Consultas PDO preparadas.
- Autorización server-side para ownership y administración.
- Rate limiting básico.
- Cabeceras de seguridad.
- Validación MIME mediante `finfo` y contenido mediante `getimagesize`.
- Nombres aleatorios para archivos subidos.
- Bloqueo de extensiones ejecutables en la carpeta de uploads.
- Sin contraseñas de usuarios en `localStorage`.

## Base de datos

El esquema incluye:

- `users` y `sessions`.
- `locations`, `categories` y `subcategories`.
- `businesses` y sus relaciones de catálogo.
- `publications` y sus relaciones de catálogo.
- `publication_images`.
- `conversations`, `conversation_participants`, `messages` y `message_reads`.
- `reports`.
- `admin_actions`.

Las publicaciones incluyen índices para estado, ubicación, propietario, negocio y actualización. También existe un índice `FULLTEXT` para títulos y descripciones.

## Imágenes

Límites iniciales:

- 2 MB por archivo.
- JPEG, PNG y WebP.
- Dimensiones máximas de 5.000 × 5.000 píxeles.
- Nombres generados por el servidor.
- Carpeta de uploads sin ejecución de PHP, CGI o scripts.

La re-encodeación, WebP automático y miniaturas deben activarse después de confirmar la disponibilidad de GD en la cuenta real de hosting. Imagick no se asume.

## InfinityFree

InfinityFree anuncia PHP 8.4, MySQL 8.0/MariaDB 11.4, SSL y 5 GB, pero cada cuenta debe probarse antes de producción. En particular, hay que verificar:

- `PDO_MYSQL`.
- GD o Imagick.
- Memoria y tiempo de ejecución.
- Límites de upload.
- HTTPS y cookies seguras.
- Permisos de escritura.
- Conexiones y rendimiento con datos de prueba.

La arquitectura no depende de cron gratuito. InfinityFree anunció que los cron jobs gratuitos fueron deshabilitados. El hosting tampoco debe utilizarse como almacenamiento ilimitado o sistema principal de backups.

## Despliegue en InfinityFree

Estas instrucciones describen un primer despliegue controlado. Las características anunciadas por InfinityFree deben confirmarse en la cuenta concreta antes de declarar producción.

### 1. Crear la cuenta y el sitio

1. Crear o seleccionar la cuenta de InfinityFree.
2. Crear el dominio o subdominio que utilizará Palma Conecta.
3. Activar SSL/HTTPS desde el panel del proveedor.
4. Confirmar que el sitio responde por HTTPS antes de iniciar sesión o registrar usuarios.

No se deben publicar contraseñas, tokens ni archivos de diagnóstico dentro de `htdocs`.

### 2. Comprobar las capacidades de PHP

Antes de subir la aplicación, crear temporalmente un archivo de diagnóstico fuera de las rutas públicas de la aplicación con estas comprobaciones:

```php
<?php
echo PHP_VERSION, "\n";
var_dump(extension_loaded('pdo_mysql'));
var_dump(extension_loaded('fileinfo'));
var_dump(extension_loaded('gd'));
echo ini_get('memory_limit'), "\n";
echo ini_get('max_execution_time'), "\n";
echo ini_get('upload_max_filesize'), "\n";
echo ini_get('post_max_size'), "\n";
```

Eliminar el diagnóstico inmediatamente después de leerlo. PDO_MYSQL, `fileinfo`, memoria, límites de upload y GD deben quedar registrados como pruebas de la cuenta real. Imagick no se debe asumir.

### 3. Crear la base de datos

1. Crear una base de datos MySQL desde el panel de InfinityFree.
2. Abrir phpMyAdmin.
3. Seleccionar la base de datos creada.
4. Importar `migrations/001_initial.sql`.
5. Importar `migrations/002_seed_catalogs.sql`.
6. Confirmar que aparecen las tablas `users`, `sessions`, `publications`, `businesses`, `messages`, `reports` y `admin_actions`.

Si phpMyAdmin rechaza el archivo completo por tamaño o tiempo, dividir la importación únicamente por migraciones; no ejecutar las sentencias en un orden diferente.

### 4. Subir los archivos

Subir el contenido del repositorio al directorio `htdocs` mediante el administrador de archivos o FTP/SFTP disponible en la cuenta. Deben quedar accesibles en la raíz del sitio:

```text
htdocs/index.html
htdocs/api/index.php
htdocs/includes/bootstrap.php
htdocs/.htaccess
htdocs/storage/uploads/.htaccess
```

No subir:

- `.git/`.
- `config/database.php` local.
- Backups SQL con datos reales.
- Contraseñas o tokens.
- Archivos de diagnóstico.
- Archivos de prueba innecesarios.

Crear la carpeta `storage/uploads` si no existe y comprobar que PHP puede escribir en ella. No cambiar permisos mediante `chmod` si el proveedor no lo permite; usar la configuración predeterminada y probar la escritura desde la aplicación.

### 5. Configurar la base de datos

Copiar `config/database.php.example` como `config/database.php` únicamente en el hosting y completar los datos proporcionados por InfinityFree:

```php
<?php
return [
    'host' => 'HOST_MYSQL_DE_INFINITYFREE',
    'name' => 'NOMBRE_DE_BASE_DE_DATOS',
    'user' => 'USUARIO_MYSQL',
    'pass' => 'CONTRASEÑA_MYSQL',
];
```

El archivo `config/database.php` está excluido por `.gitignore` y no debe volver a subirse al repositorio. Aunque `.htaccess` bloquea el directorio `config`, las credenciales deben mantenerse fuera de Git de todas formas.

### 6. Verificar el rewrite de la API

Abrir:

```text
https://TU_DOMINIO/api/auth/me
```

La respuesta esperada es JSON similar a:

```json
{"ok":true,"user":null,"csrf":null}
```

Si aparece el contenido PHP, un error 500 o una página HTML, revisar `.htaccess`, la versión de PHP seleccionada y la ubicación de `api/index.php`. No continuar con usuarios reales hasta que la respuesta sea JSON.

### 7. Crear los administradores

InfinityFree puede no ofrecer PHP CLI. En ese caso, no subir contraseñas dentro de un script público. Ejecutar `tools/bootstrap_admin.php` desde un entorno local seguro con acceso controlado a la base de datos, o utilizar una operación protegida de phpMyAdmin que genere previamente un hash con `password_hash()`.

Para un entorno con PHP CLI disponible:

```bash
php tools/bootstrap_admin.php Sborbolla
php tools/bootstrap_admin.php Freeman
```

Activar ambos usuarios por separado. Nunca convertir un usuario en administrador modificando el navegador, `localStorage` o JavaScript.

### 8. Ejecutar las pruebas de staging

Antes de compartir el sitio:

1. Registrar un usuario de prueba.
2. Iniciar sesión por HTTPS.
3. Confirmar que la cookie contiene `HttpOnly`, `SameSite=Lax` y `Secure`.
4. Crear un negocio propio.
5. Intentar crear una publicación usando un negocio ajeno y confirmar el rechazo.
6. Subir una imagen JPEG, PNG o WebP válida.
7. Intentar subir un archivo PHP renombrado como `.jpg` y confirmar el rechazo.
8. Crear una conversación y confirmar que un tercero no puede marcarla como leída.
9. Crear un reporte y resolverlo como administrador.
10. Moderar una publicación como `Sborbolla` y como `Freeman`.
11. Confirmar que un usuario normal recibe 403 al acceder a `/api/admin/reports`.
12. Probar listados paginados con datos de prueba.
13. Eliminar el usuario y contenido de prueba antes de producción.

### 9. Operación y límites

No depender de cron gratuito para limpieza, backups, procesamiento de imágenes o expiración de anuncios. Ejecutar esas tareas manualmente o desde un servicio externo permitido. Mantener copias de la base de datos y de los originales de imágenes fuera de InfinityFree, por ejemplo en una PC personal cifrada o en otro almacenamiento controlado.

Si aparecen errores 500, límites de memoria, fallos de conexión, problemas de escritura o lentitud con datos reales, detener el despliegue y registrar el resultado como `PENDIENTE DE PRUEBA`; no afirmar compatibilidad de producción sin resolverlo.

## Validación realizada

Antes de publicar la implementación se validó:

```bash
php -l api/index.php
php -l includes/bootstrap.php
php -l tools/bootstrap_admin.php
node --check assets/js/api.js
node --check assets/js/store.js
node --check assets/js/pc.js
git diff --check
```

La conexión a MySQL, la ejecución de migraciones y las capacidades concretas de InfinityFree deben probarse en una cuenta real antes de declarar producción.

## Documentación relacionada

- [`docs/DEPLOY_PHP_MYSQL.md`](docs/DEPLOY_PHP_MYSQL.md)
- [`migrations/001_initial.sql`](migrations/001_initial.sql)
- [`migrations/002_seed_catalogs.sql`](migrations/002_seed_catalogs.sql)
- [`config/administrators.php`](config/administrators.php)

## Créditos

Plataforma creada por **QBA Diseño y FREEMAN y Diseño**.

Administradores fundadores previstos: **Sborbolla** y **Freeman**.
