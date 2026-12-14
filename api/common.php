<?php
declare(strict_types=1);
require_once __DIR__ . '/config.php';

const PC_SESSION_COOKIE = 'pc_session';
const PC_SESSION_TTL = 1209600; // 14 days
const PC_MAX_BODY = 2097152;
const PC_MAX_UPLOAD = 5242880;

const PC_CATEGORY_IDS = [
    'comercio-tiendas','gastronomia-alimentacion','agricultura-ganaderia-pesca','industria-fabricacion-produccion',
    'construccion-instalaciones','automotores-transporte','turismo-alojamiento','belleza-cuidado-personal',
    'servicios-domesticos-reparaciones','tecnologia-servicios-digitales','marketing-publicidad-comunicacion',
    'servicios-profesionales-tecnicos','inmobiliarias-alquileres','cultura-arte-entretenimiento','deportes-recreacion',
    'servicios-veterinarios-animales','servicios-ambientales-otros','otras-actividades-autorizadas'
];
const PC_SUBCATEGORY_IDS = [
    'bodegas','ropa-calzado','electrodomesticos','ferreteria','muebles','otros-comercio','restaurantes','panaderias',
    'comida-rapida','elaboracion','agricola','ganaderia','pesca','insumos-agro','alimentaria','confecciones','carpinteria',
    'metalurgia','albanileria','electricidad-plomeria','pintura-techos','climatizacion','mecanica','lavado-neumaticos',
    'transporte-pasajeros','mensajeria','hostales','agencias','excursiones','barberias','unas-maquillaje','bienestar',
    'electrodomesticos-rep','celulares-pc','limpieza','software','diseno-web','soporte-redes','redes-sociales','diseno-grafico',
    'foto-video','contabilidad','arquitectura','traduccion','venta-viviendas','alquiler-viviendas','locales-terrenos','musica',
    'eventos','artesania','gimnasios','academias','recreacion','veterinaria','mascotas','reciclaje','jardineria','renovables','otros'
];
const PC_LOCATION_IDS = ['palma-soriano'];

function pc_json(array $data, int $status = 200): void {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function pc_error(string $error, int $status = 400, array $extra = []): void {
    pc_json(array_merge(['ok' => false, 'error' => $error], $extra), $status);
}

if (!function_exists('str_starts_with')) {
    function str_starts_with(string $haystack, string $needle): bool {
        return $needle === '' || strpos($haystack, $needle) === 0;
    }
}
if (!function_exists('str_ends_with')) {
    function str_ends_with(string $haystack, string $needle): bool {
        return $needle === '' || substr($haystack, -strlen($needle)) === $needle;
    }
}

function pc_db(): PDO {
    static $pdo = null;
    if ($pdo instanceof PDO) return $pdo;
    $dsn = 'mysql:host=' . PC_DB_HOST . ';dbname=' . PC_DB_NAME . ';charset=' . PC_DB_CHARSET;
    $pdo = new PDO($dsn, PC_DB_USER, PC_DB_PASS, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
    return $pdo;
}

function pc_now(): string {
    return gmdate('Y-m-d\TH:i:s\Z');
}

function pc_read_json(): array {
    $raw = file_get_contents('php://input');
    if ($raw === false || $raw === '') return [];
    if (strlen($raw) > PC_MAX_BODY) pc_error('body_too_large', 413);
    $data = json_decode($raw, true);
    if (!is_array($data)) pc_error('invalid_json', 400);
    return $data;
}

function pc_clean($v, int $max = 2000): string {
    $s = trim((string)($v ?? ''));
    if (mb_strlen($s, 'UTF-8') > $max) $s = mb_substr($s, 0, $max, 'UTF-8');
    return $s;
}

function pc_uid(string $prefix): string {
    return $prefix . '-' . bin2hex(random_bytes(8));
}

function pc_normalize_username(string $u): string {
    $u = mb_strtolower(trim($u), 'UTF-8');
    $u = preg_replace('/\s+/u', ' ', $u);
    return trim((string)$u);
}

function pc_hash_password(string $password): string {
    return password_hash($password, PASSWORD_DEFAULT);
}

function pc_verify_password(string $password, string $stored): bool {
    if (str_starts_with($stored, '$2y$') || str_starts_with($stored, '$argon2')) {
        return password_verify($password, $stored);
    }
    // Compat con hashes pbkdf2 del backend Python.
    if (str_starts_with($stored, 'pbkdf2$')) {
        $parts = explode('$', $stored, 4);
        if (count($parts) !== 4) return false;
        [$scheme, $iters, $salt, $hex] = $parts;
        $dk = hash_pbkdf2('sha256', $password, hex2bin($salt), (int)$iters, 64, false);
        return hash_equals($hex, $dk);
    }
    // Legacy plain (muy viejo)
    return hash_equals($stored, $password);
}

function pc_is_legacy_hash(string $stored): bool {
    return !str_starts_with($stored, '$2y$') && !str_starts_with($stored, '$argon2');
}

function pc_user_public(?array $u): ?array {
    if (!$u) return null;
    return [
        'id' => $u['id'],
        'username' => $u['username'],
        'name' => $u['name'],
        'role' => $u['role'],
    ];
}

function pc_set_session_cookie(string $token, bool $clear = false): void {
    $opts = [
        'expires' => $clear ? time() - 3600 : time() + PC_SESSION_TTL,
        'path' => '/',
        'httponly' => true,
        'samesite' => 'Lax',
        'secure' => PC_COOKIE_SECURE,
    ];
    setcookie(PC_SESSION_COOKIE, $clear ? '' : $token, $opts);
}

function pc_current_session(PDO $db): ?array {
    $token = $_COOKIE[PC_SESSION_COOKIE] ?? '';
    if (!$token) return null;
    $stmt = $db->prepare('SELECT * FROM sessions WHERE token = ? AND expires_at > ? LIMIT 1');
    $stmt->execute([$token, pc_now()]);
    $s = $stmt->fetch();
    return $s ?: null;
}

function pc_current_user(PDO $db): array {
    $sess = pc_current_session($db);
    if (!$sess) return [null, null];
    $stmt = $db->prepare('SELECT id,username,name,email,role,status,phone,created_at FROM users WHERE id = ? LIMIT 1');
    $stmt->execute([$sess['user_id']]);
    $u = $stmt->fetch();
    if (!$u || ($u['status'] ?? '') !== 'active') return [null, null];
    return [$u, $sess];
}

function pc_create_session(PDO $db, string $userId): array {
    $token = rtrim(strtr(base64_encode(random_bytes(32)), '+/', '-_'), '=');
    $csrf = rtrim(strtr(base64_encode(random_bytes(24)), '+/', '-_'), '=');
    $now = pc_now();
    $exp = gmdate('Y-m-d\TH:i:s\Z', time() + PC_SESSION_TTL);
    $db->prepare('DELETE FROM sessions WHERE expires_at < ?')->execute([$now]);
    $db->prepare('INSERT INTO sessions(token,user_id,csrf_token,created_at,expires_at) VALUES(?,?,?,?,?)')
       ->execute([$token, $userId, $csrf, $now, $exp]);
    return [$token, $csrf, $exp];
}

function pc_delete_session(PDO $db, ?string $token): void {
    if (!$token) return;
    $db->prepare('DELETE FROM sessions WHERE token = ?')->execute([$token]);
}

function pc_require_csrf(?array $session): void {
    $method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
    if (in_array($method, ['GET','HEAD','OPTIONS'], true)) return;
    $hdr = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    if (!$session || !$hdr || !hash_equals((string)$session['csrf_token'], (string)$hdr)) {
        pc_error('csrf', 403);
    }
}

function pc_require_method(string ...$methods): void {
    $m = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
    foreach ($methods as $ok) if ($m === strtoupper($ok)) return;
    header('Allow: ' . implode(', ', $methods));
    pc_error('method_not_allowed', 405);
}

function pc_rate_limit(PDO $db, string $key, int $limit, int $windowSec): void {
    // Simple DB-less best-effort limiter using APCu if available, else no-op fallback.
    if (function_exists('apcu_fetch')) {
        $now = time();
        $k = 'pc_rl_' . sha1($key);
        $v = apcu_fetch($k);
        if (!is_array($v) || $now > ($v['reset'] ?? 0)) $v = ['count' => 0, 'reset' => $now + $windowSec];
        $v['count']++;
        apcu_store($k, $v, $windowSec);
        if ($v['count'] > $limit) pc_error('rate_limited', 429);
    }
}

function pc_validate_catalog(array $cats, array $subs, string $loc): array {
    if (count($cats) < 1 || count($cats) > 3) pc_error('invalid_categories', 400);
    $cleanCats = [];
    foreach ($cats as $c) {
        $c = pc_clean($c, 60);
        if (!in_array($c, PC_CATEGORY_IDS, true)) pc_error('invalid_category', 400);
        if (!in_array($c, $cleanCats, true)) $cleanCats[] = $c;
    }
    if (count($subs) < 1 || count($subs) > 20) pc_error('invalid_subcategories', 400);
    $cleanSubs = [];
    foreach ($subs as $s) {
        $s = pc_clean($s, 60);
        if (!in_array($s, PC_SUBCATEGORY_IDS, true)) pc_error('invalid_subcategory', 400);
        if (!in_array($s, $cleanSubs, true)) $cleanSubs[] = $s;
    }
    $loc = pc_clean($loc ?: 'palma-soriano', 60);
    if (!in_array($loc, PC_LOCATION_IDS, true)) pc_error('invalid_location', 400);
    return [$cleanCats, $cleanSubs, $loc];
}

function pc_pub_row(PDO $db, array $p): array {
    $cats = $db->prepare('SELECT category_id FROM publication_categories WHERE publication_id=?');
    $cats->execute([$p['id']]);
    $subs = $db->prepare('SELECT subcategory_id FROM publication_subcategories WHERE publication_id=?');
    $subs->execute([$p['id']]);
    $imgs = $db->prepare('SELECT url FROM publication_images WHERE publication_id=? ORDER BY sort_order,id');
    $imgs->execute([$p['id']]);
    $owner = $db->prepare('SELECT id,username,name FROM users WHERE id=? LIMIT 1');
    $owner->execute([$p['owner_user_id']]);
    $o = $owner->fetch();
    $amount = $p['price_amount'];
    return [
        'id' => $p['id'],
        'businessId' => $p['business_id'] ?: '',
        'ownerUserId' => $p['owner_user_id'],
        'ownerName' => $o['name'] ?? '',
        'title' => ['es' => $p['title_es'] ?: '', 'en' => $p['title_en'] ?: ($p['title_es'] ?: '')],
        'description' => ['es' => $p['description_es'] ?: '', 'en' => $p['description_en'] ?: ($p['description_es'] ?: '')],
        'price' => [
            'amount' => $amount !== null ? (float)$amount : null,
            'currency' => $p['price_currency'] ?: 'CUP',
            'label' => (($p['price_label_es'] ?? '') !== '' || ($p['price_label_en'] ?? '') !== '') ? ['es'=>$p['price_label_es'] ?? '', 'en'=>$p['price_label_en'] ?? ''] : null,
        ],
        'categoryIds' => array_map(fn($r)=>$r['category_id'], $cats->fetchAll()),
        'subcategoryIds' => array_map(fn($r)=>$r['subcategory_id'], $subs->fetchAll()),
        'locationId' => $p['location_id'] ?: 'palma-soriano',
        'images' => array_map(fn($r)=>$r['url'], $imgs->fetchAll()),
        'status' => $p['status'],
        'type' => $p['type'],
        'contact' => ['phone' => $p['contact_phone'] ?: '', 'whatsapp' => $p['contact_whatsapp'] ?: ''],
        'createdAt' => $p['created_at'],
        'updatedAt' => $p['updated_at'],
    ];
}

function pc_biz_row(PDO $db, array $b): array {
    $cats = $db->prepare('SELECT category_id FROM business_categories WHERE business_id=?');
    $cats->execute([$b['id']]);
    $subs = $db->prepare('SELECT subcategory_id FROM business_subcategories WHERE business_id=?');
    $subs->execute([$b['id']]);
    $owner = $db->prepare('SELECT id,name,username FROM users WHERE id=? LIMIT 1');
    $owner->execute([$b['owner_user_id']]);
    $o = $owner->fetch();
    return [
        'id' => $b['id'],
        'ownerUserId' => $b['owner_user_id'],
        'ownerName' => $o['name'] ?? '',
        'name' => $b['name'],
        'description' => ['es' => $b['description_es'] ?: '', 'en' => $b['description_en'] ?: ($b['description_es'] ?: '')],
        'logo' => $b['logo'] ?: '',
        'phone' => $b['phone'] ?: '',
        'whatsapp' => $b['whatsapp'] ?: '',
        'locationId' => $b['location_id'] ?: 'palma-soriano',
        'categoryIds' => array_map(fn($r)=>$r['category_id'], $cats->fetchAll()),
        'subcategoryIds' => array_map(fn($r)=>$r['subcategory_id'], $subs->fetchAll()),
        'entityType' => $b['entity_type'] ?: '',
        'verified' => (bool)$b['verified'],
        'status' => $b['status'],
    ];
}
