<?php
declare(strict_types=1);

// 1) Edita estos datos con los de tu panel MySQL en 10xhosting.
const PC_DB_HOST = 'localhost';
const PC_DB_NAME = 'TU_DB_NAME';
const PC_DB_USER = 'TU_DB_USER';
const PC_DB_PASS = 'TU_DB_PASS';
const PC_DB_CHARSET = 'utf8mb4';

// En producción ponlo en true si tu sitio usa HTTPS.
const PC_COOKIE_SECURE = false;

// Opcional: ajusta zona horaria.
date_default_timezone_set('UTC');
