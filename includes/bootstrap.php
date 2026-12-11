<?php
declare(strict_types=1);

const PC_SESSION_COOKIE = 'pc_session';
const PC_SESSION_TTL = 2592000;
const PC_MAX_BODY = 10485760;

function pc_env(string $key, string $default=''): string { $v=getenv($key); return $v===false?$default:$v; }
function pc_now(): string { return gmdate('Y-m-d H:i:s'); }
function pc_id(string $prefix): string { return $prefix.'-'.bin2hex(random_bytes(12)); }
function pc_hash(string $v): string { return hash('sha256',$v); }
function pc_clean($v,int $max=2000): string { $v=is_scalar($v)?trim((string)$v):''; return function_exists('mb_substr')?mb_substr($v,0,$max,'UTF-8'):substr($v,0,$max); }
function pc_fail(int $status,string $error,array $extra=[]): never { http_response_code($status); header('Content-Type: application/json; charset=utf-8'); header('Cache-Control: no-store'); echo json_encode(array_merge(['ok'=>false,'error'=>$error],$extra),JSON_UNESCAPED_UNICODE); exit; }
function pc_json(array $data,int $status=200,array $headers=[]): never { http_response_code($status); header('Content-Type: application/json; charset=utf-8'); header('Cache-Control: no-store'); foreach($headers as $k=>$v) header($k.': '.$v); echo json_encode($data,JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES); exit; }
function pc_input(): array { $raw=file_get_contents('php://input'); if(strlen($raw)>PC_MAX_BODY) pc_fail(413,'body_too_large'); if($raw==='') return []; $data=json_decode($raw,true); if(!is_array($data)) pc_fail(400,'invalid_json'); return $data; }
function pc_pdo(): PDO { static $pdo; if($pdo instanceof PDO) return $pdo; $cfg=[]; $file=__DIR__.'/../config/database.php'; if(is_file($file)){ $loaded=require $file; if(is_array($loaded))$cfg=$loaded; } $dsn=pc_env('PC_DB_DSN',$cfg['dsn']??''); $host=pc_env('PC_DB_HOST',$cfg['host']??''); $db=pc_env('PC_DB_NAME',$cfg['name']??''); $user=pc_env('PC_DB_USER',$cfg['user']??''); $pass=pc_env('PC_DB_PASS',$cfg['pass']??''); if($dsn===''){ if($host===''||$db==='')pc_fail(500,'database_not_configured'); $dsn='mysql:host='.$host.';dbname='.$db.';charset=utf8mb4'; } try { $pdo=new PDO($dsn,$user,$pass,[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC,PDO::ATTR_EMULATE_PREPARES=>false]); return $pdo; } catch(Throwable $e) { error_log('PalmaConecta DB: '.$e->getMessage()); pc_fail(500,'database_unavailable'); } }
function pc_cookie_options(int $expires): array { return ['expires'=>$expires,'path'=>'/','secure'=>(!empty($_SERVER['HTTPS'])&&$_SERVER['HTTPS']!=='off'),'httponly'=>true,'samesite'=>'Lax']; }
function pc_set_session_cookie(string $token): void { setcookie(PC_SESSION_COOKIE,$token,pc_cookie_options(time()+PC_SESSION_TTL)); }
function pc_set_csrf_cookie(string $token): void { setcookie('pc_csrf',$token,pc_cookie_options(time()+PC_SESSION_TTL)); }
function pc_clear_session_cookie(): void { setcookie(PC_SESSION_COOKIE,'',pc_cookie_options(time()-3600)); setcookie('pc_csrf','',pc_cookie_options(time()-3600)); }
function pc_session(): ?array { static $loaded=false,$result=null; if($loaded)return $result; $loaded=true; $token=$_COOKIE[PC_SESSION_COOKIE]??''; if($token==='')return null; $q=pc_pdo()->prepare('SELECT s.*,u.username,u.name,u.email,u.role,u.status,u.phone FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.revoked_at IS NULL AND s.expires_at>UTC_TIMESTAMP() AND u.status=\'active\' LIMIT 1'); $q->execute([pc_hash($token)]); $row=$q->fetch(); if(!$row)return null; pc_pdo()->prepare('UPDATE sessions SET last_seen_at=UTC_TIMESTAMP() WHERE id=?')->execute([$row['id']]); $result=$row; return $result; }
function pc_user(): ?array { $s=pc_session(); if(!$s)return null; return ['id'=>$s['user_id'],'username'=>$s['username'],'name'=>$s['name'],'email'=>$s['email'],'role'=>$s['role'],'status'=>$s['status'],'phone'=>$s['phone']]; }
function pc_require_user(): array { $u=pc_user(); if(!$u)pc_fail(401,'auth_required'); return $u; }
function pc_require_admin(): array { $u=pc_require_user(); if($u['role']!=='admin')pc_fail(403,'forbidden'); return $u; }
function pc_csrf(): ?string { $s=pc_session(); return $s?($s['csrf_plain']??null):null; }
function pc_require_csrf(): void { $s=pc_session(); if(!$s)pc_fail(401,'auth_required'); $provided=$_SERVER['HTTP_X_CSRF_TOKEN']??''; if($provided===''||!hash_equals($s['csrf_token_hash'],pc_hash($provided)))pc_fail(403,'csrf'); }
function pc_login(string $userId): void { $token=bin2hex(random_bytes(32)); $csrf=bin2hex(random_bytes(32)); $id=pc_id('ses'); $ip=pc_hash($_SERVER['REMOTE_ADDR']??''); $ua=pc_hash($_SERVER['HTTP_USER_AGENT']??''); pc_pdo()->prepare('INSERT INTO sessions(id,token_hash,user_id,csrf_token_hash,created_at,expires_at,last_seen_at,ip_hash,user_agent_hash) VALUES(?,?,?, ?,UTC_TIMESTAMP(),DATE_ADD(UTC_TIMESTAMP(),INTERVAL ? SECOND),UTC_TIMESTAMP(),?,?)')->execute([$id,pc_hash($token),$userId,pc_hash($csrf),PC_SESSION_TTL,$ip,$ua]); pc_set_session_cookie($token); pc_set_csrf_cookie($csrf); }
function pc_current_csrf(): ?string { return pc_session()?($_COOKIE['pc_csrf']??null):null; }
function pc_logout(): void { if(!empty($_COOKIE[PC_SESSION_COOKIE])) pc_pdo()->prepare('UPDATE sessions SET revoked_at=UTC_TIMESTAMP() WHERE token_hash=?')->execute([pc_hash($_COOKIE[PC_SESSION_COOKIE])]); pc_clear_session_cookie(); }
function pc_auth_response(?array $user): array { return ['ok'=>true,'user'=>$user,'csrf'=>$user?pc_current_csrf():null]; }
function pc_header_security(): void { header('X-Content-Type-Options: nosniff'); header('Referrer-Policy: strict-origin-when-cross-origin'); header('X-Frame-Options: SAMEORIGIN'); header('Permissions-Policy: camera=(), microphone=(), geolocation=()'); if(!empty($_SERVER['HTTPS'])&&$_SERVER['HTTPS']!=='off') header('Strict-Transport-Security: max-age=31536000'); }
function pc_rate(string $key,int $limit,int $window): void { $dir=sys_get_temp_dir().'/palmaconecta-rate'; if(!is_dir($dir))@mkdir($dir,0700,true); $f=$dir.'/'.pc_hash($key); $now=time(); $data=['start'=>$now,'count'=>0]; if(is_file($f)){$x=json_decode((string)file_get_contents($f),true);if(is_array($x)&&$now-(int)($x['start']??0)<$window)$data=$x;} $data['count']++; file_put_contents($f,json_encode($data),LOCK_EX); if($data['count']>$limit)pc_fail(429,'rate_limited'); }
function pc_valid_id($v): string { $v=pc_clean($v,80); if($v!==''&&!preg_match('/^[A-Za-z0-9_.:-]+$/',$v))pc_fail(400,'invalid_id'); return $v; }
pc_header_security();
