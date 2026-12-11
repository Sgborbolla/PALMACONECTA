<?php
declare(strict_types=1);
// Ejecutar fuera del document root con: php tools/bootstrap_admin.php Sborbolla
// La contraseña se solicita por STDIN; nunca se guarda en el repositorio.
require_once __DIR__.'/../includes/bootstrap.php';
if(PHP_SAPI!=='cli') pc_fail(403,'cli_only');
$username=$argv[1]??'';if(!in_array($username,['Sborbolla','Freeman'],true)){fwrite(STDERR,"Usuario permitido: Sborbolla o Freeman\n");exit(1);}
fwrite(STDOUT,"Contraseña inicial para {$username}: ");$password=trim((string)fgets(STDIN));if(strlen($password)<12){fwrite(STDERR,"La contraseña debe tener al menos 12 caracteres.\n");exit(1);}
$norm=mb_strtolower($username);$db=pc_pdo();$q=$db->prepare('SELECT id FROM users WHERE username_norm=?');$q->execute([$norm]);$id=$q->fetchColumn()?:pc_id('user');
$hash=password_hash($password,PASSWORD_DEFAULT);if($id){$db->prepare("UPDATE users SET password_hash=?,role='admin',status='active',updated_at=UTC_TIMESTAMP() WHERE id=?")->execute([$hash,$id]);}else{$db->prepare("INSERT INTO users(id,username,username_norm,name,password_hash,role,status,created_at,updated_at) VALUES(?,?,?,?,?,'admin','active',UTC_TIMESTAMP(),UTC_TIMESTAMP())")->execute([$id,$username,$norm,$username,$hash]);}
echo "Administrador activado: {$username}\n";
