<?php
declare(strict_types=1);
require_once __DIR__ . '/common.php';

function pc_save_publication(PDO $db, array $user, array $body, ?string $pid): array {
    $titleObj = (array)($body['title'] ?? []);
    $descObj = (array)($body['description'] ?? []);
    $title_es = pc_clean($titleObj['es'] ?? ($body['title_es'] ?? ''), 120);
    $desc_es = pc_clean($descObj['es'] ?? ($body['description_es'] ?? ''), 2000);
    $title_en = pc_clean($titleObj['en'] ?? $title_es, 120);
    $desc_en = pc_clean($descObj['en'] ?? $desc_es, 2000);
    $cats = (array)($body['categoryIds'] ?? []);
    $subs = (array)($body['subcategoryIds'] ?? []);
    $loc = pc_clean($body['locationId'] ?? 'palma-soriano', 60);
    if ($title_es === '' || $desc_es === '') pc_error('missing_fields', 400);
    [$cats,$subs,$loc] = pc_validate_catalog($cats,$subs,$loc);
    $status = pc_clean($body['status'] ?? 'active', 20);
    if (!in_array($status, ['active','paused','sold','deleted'], true)) $status = 'active';
    $type = pc_clean($body['type'] ?? 'product', 30);
    if (!in_array($type, ['product','service','wanted','job','property'], true)) $type = 'product';
    $price = (array)($body['price'] ?? []);
    $amount = $price['amount'] ?? null;
    if ($amount === '' || $amount === false) $amount = null;
    if ($amount !== null) {
        if (!is_numeric($amount)) pc_error('invalid_price', 400);
        $amount = round((float)$amount, 2);
        if ($amount < 0 || $amount > 999999999) pc_error('invalid_price', 400);
    }
    $currency = pc_clean($price['currency'] ?? 'CUP', 10) ?: 'CUP';
    if (!in_array($currency, ['CUP','USD'], true)) pc_error('invalid_currency', 400);
    $pl = (array)($price['label'] ?? []);
    $contact = (array)($body['contact'] ?? []);
    $now = pc_now();

    $requested_biz = pc_clean($body['businessId'] ?? '', 80);
    if ($pid) {
        $st=$db->prepare('SELECT * FROM publications WHERE id=? LIMIT 1'); $st->execute([$pid]); $ex=$st->fetch();
        if (!$ex || $ex['owner_user_id'] !== $user['id']) pc_error('not_found', 404);
        $biz_id = $requested_biz ?: ($ex['business_id'] ?: '');
        if ($biz_id !== '') {
            $own=$db->prepare('SELECT id FROM businesses WHERE id=? AND owner_user_id=? LIMIT 1'); $own->execute([$biz_id,$user['id']]);
            if(!$own->fetch()) pc_error('invalid_business',403);
        }
        $db->prepare('UPDATE publications SET business_id=?,title_es=?,title_en=?,description_es=?,description_en=?,price_amount=?,price_currency=?,price_label_es=?,price_label_en=?,location_id=?,status=?,type=?,contact_phone=?,contact_whatsapp=?,updated_at=? WHERE id=?')
           ->execute([$biz_id,$title_es,$title_en,$desc_es,$desc_en,$amount,$currency,pc_clean($pl['es'] ?? '',40),pc_clean($pl['en'] ?? '',40),$loc,$status,$type,pc_clean($contact['phone'] ?? '',40),pc_clean($contact['whatsapp'] ?? '',40),$now,$pid]);
        $pub_id = $pid;
        $db->prepare('DELETE FROM publication_categories WHERE publication_id=?')->execute([$pid]);
        $db->prepare('DELETE FROM publication_subcategories WHERE publication_id=?')->execute([$pid]);
    } else {
        $pub_id = pc_uid('pub');
        $biz_id = $requested_biz;
        if ($biz_id === '') {
            $st=$db->prepare('SELECT id FROM businesses WHERE owner_user_id=? ORDER BY updated_at DESC LIMIT 1'); $st->execute([$user['id']]); $b=$st->fetch();
            $biz_id = $b['id'] ?? '';
        } else {
            $own=$db->prepare('SELECT id FROM businesses WHERE id=? AND owner_user_id=? LIMIT 1'); $own->execute([$biz_id,$user['id']]);
            if(!$own->fetch()) pc_error('invalid_business',403);
        }
        $db->prepare('INSERT INTO publications(id,business_id,owner_user_id,title_es,title_en,description_es,description_en,price_amount,price_currency,price_label_es,price_label_en,location_id,status,type,contact_phone,contact_whatsapp,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
           ->execute([$pub_id,$biz_id,$user['id'],$title_es,$title_en,$desc_es,$desc_en,$amount,$currency,pc_clean($pl['es'] ?? '',40),pc_clean($pl['en'] ?? '',40),$loc,$status,$type,pc_clean($contact['phone'] ?? '',40),pc_clean($contact['whatsapp'] ?? '',40),$now,$now]);
    }
    $insC=$db->prepare('INSERT IGNORE INTO publication_categories(publication_id,category_id) VALUES(?,?)'); foreach($cats as $c) $insC->execute([$pub_id,$c]);
    $insS=$db->prepare('INSERT IGNORE INTO publication_subcategories(publication_id,subcategory_id) VALUES(?,?)'); foreach($subs as $s) $insS->execute([$pub_id,$s]);

    $imgs = $body['images'] ?? [];
    if (is_array($imgs)) {
        $db->prepare('DELETE FROM publication_images WHERE publication_id=?')->execute([$pub_id]);
        $insI=$db->prepare('INSERT INTO publication_images(publication_id,url,sort_order) VALUES(?,?,?)');
        $i=0;
        foreach($imgs as $url){
            if($i>=8) break;
            $url=pc_clean($url,500);
            if(str_starts_with($url,'/uploads/') || str_starts_with($url,'https://') || str_starts_with($url,'http://')){
                $insI->execute([$pub_id,$url,$i]); $i++;
            }
        }
    }
    $st=$db->prepare('SELECT * FROM publications WHERE id=? LIMIT 1'); $st->execute([$pub_id]);
    return pc_pub_row($db,$st->fetch());
}

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
$uri = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$path = preg_replace('#^/PalmaConecta#', '', $uri);
$path = preg_replace('#^/api#', '', (string)$path);
if ($path === '' || $path === false) $path = '/';

try {
    $db = pc_db();
    [$user, $sess] = pc_current_user($db);

    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if (str_starts_with($origin, 'http://127.0.0.1') || str_starts_with($origin, 'http://localhost')) {
        header('Access-Control-Allow-Origin: ' . $origin);
        header('Vary: Origin');
        header('Access-Control-Allow-Credentials: true');
    }
    if ($method === 'OPTIONS') {
        header('Access-Control-Allow-Methods: GET,POST,PATCH,DELETE,OPTIONS');
        header('Access-Control-Allow-Headers: Content-Type, X-CSRF-Token');
        header('Access-Control-Max-Age: 86400');
        http_response_code(204); exit;
    }

    if ($path === '/auth/me' && $method === 'GET') {
        pc_json(['ok'=>true,'user'=>pc_user_public($user),'csrf'=>$sess['csrf_token'] ?? null]);
    }
    if ($path === '/auth/register' && $method === 'POST') {
        pc_rate_limit($db, 'register:' . ($_SERVER['REMOTE_ADDR'] ?? 'ip'), 10, 600);
        $body = pc_read_json();
        $username = pc_clean($body['username'] ?? '', 60);
        $norm = pc_normalize_username($username);
        $password = (string)($body['password'] ?? '');
        if ($norm === '' || $password === '') pc_error('missing_fields', 400);
        if (mb_strlen($norm,'UTF-8') < 3) pc_error('invalid_username', 400);
        if (strlen($password) < 6) pc_error('weak_password', 400);
        $st = $db->prepare('SELECT id FROM users WHERE username_norm=? LIMIT 1'); $st->execute([$norm]);
        if ($st->fetch()) pc_error('username_exists', 409);
        $id = pc_uid('user'); $now = pc_now();
        $db->prepare('INSERT INTO users(id,username,username_norm,name,email,password_hash,role,status,phone,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)')
           ->execute([$id,$username,$norm,$username,'',pc_hash_password($password),'user','active',pc_clean($body['phone'] ?? '',30),$now,$now]);
        [$token,$csrf,$exp] = pc_create_session($db, $id);
        pc_set_session_cookie($token);
        $u = $db->prepare('SELECT id,username,name,role,status FROM users WHERE id=?'); $u->execute([$id]);
        pc_json(['ok'=>true,'user'=>pc_user_public($u->fetch()),'csrf'=>$csrf]);
    }
    if ($path === '/auth/login' && $method === 'POST') {
        pc_rate_limit($db, 'login:' . ($_SERVER['REMOTE_ADDR'] ?? 'ip'), 20, 600);
        $body = pc_read_json();
        $norm = pc_normalize_username(pc_clean($body['username'] ?? '', 60));
        $password = (string)($body['password'] ?? '');
        $st = $db->prepare('SELECT * FROM users WHERE username_norm=? LIMIT 1'); $st->execute([$norm]);
        $u = $st->fetch();
        if (!$u || !pc_verify_password($password, $u['password_hash'])) pc_error('invalid_credentials', 401);
        if (($u['status'] ?? '') !== 'active') pc_error('invalid_credentials', 401);
        if (pc_is_legacy_hash($u['password_hash'])) {
            $up = $db->prepare('UPDATE users SET password_hash=?, updated_at=? WHERE id=?');
            $up->execute([pc_hash_password($password), pc_now(), $u['id']]);
        }
        [$token,$csrf,$exp] = pc_create_session($db, $u['id']);
        pc_set_session_cookie($token);
        pc_json(['ok'=>true,'user'=>pc_user_public($u),'csrf'=>$csrf]);
    }
    if ($path === '/auth/logout' && $method === 'POST') {
        pc_require_csrf($sess);
        pc_delete_session($db, $_COOKIE[PC_SESSION_COOKIE] ?? null);
        pc_set_session_cookie('', true);
        pc_json(['ok'=>true]);
    }
    if ($path === '/auth/change-password' && $method === 'POST') {
        pc_require_csrf($sess);
        if (!$user) pc_error('auth_required', 401);
        $body = pc_read_json();
        $current = (string)($body['currentPassword'] ?? '');
        $newpw = (string)($body['newPassword'] ?? '');
        if ($current === '' || $newpw === '') pc_error('missing_fields', 400);
        if (strlen($newpw) < 6) pc_error('weak_password', 400);
        $st = $db->prepare('SELECT * FROM users WHERE id=? LIMIT 1'); $st->execute([$user['id']]);
        $u = $st->fetch();
        if (!$u || !pc_verify_password($current, $u['password_hash'])) pc_error('invalid_credentials', 401);
        $db->prepare('UPDATE users SET password_hash=?, updated_at=? WHERE id=?')->execute([pc_hash_password($newpw), pc_now(), $user['id']]);
        pc_json(['ok'=>true]);
    }

    if (in_array($method, ['POST','PATCH','DELETE'], true)) pc_require_csrf($sess);

    if ($path === '/publications' && $method === 'GET') {
        $status = pc_clean($_GET['status'] ?? '', 20) ?: null;
        $owner = pc_clean($_GET['ownerUserId'] ?? '', 80) ?: null;
        $business = pc_clean($_GET['businessId'] ?? '', 80) ?: null;
        $cat = pc_clean($_GET['categoryId'] ?? '', 60) ?: null;
        $sub = pc_clean($_GET['subcategoryId'] ?? '', 60) ?: null;
        $loc = pc_clean($_GET['locationId'] ?? '', 60) ?: null;
        $typ = pc_clean($_GET['type'] ?? '', 30) ?: null;
        $qq = mb_strtolower(pc_clean($_GET['q'] ?? '', 120), 'UTF-8');
        $where = ["p.status != 'deleted'"];
        $args = [];
        if ($owner) {
            if (!$user || ($user['id'] !== $owner && ($user['role'] ?? '') !== 'admin')) pc_error('forbidden', 403);
            $where[] = 'p.owner_user_id=?'; $args[] = $owner;
            if ($status) { $where[] = 'p.status=?'; $args[] = $status; }
        } else {
            if ($status && $status !== 'active' && $user && ($user['role'] ?? '') === 'admin') { $where[]='p.status=?'; $args[]=$status; }
            else { $where[] = "p.status='active'"; }
        }
        if ($business) { $where[]='p.business_id=?'; $args[]=$business; }
        if ($loc) { if (!in_array($loc, PC_LOCATION_IDS, true)) pc_error('invalid_location',400); $where[]='p.location_id=?'; $args[]=$loc; }
        if ($typ) { $where[]='p.type=?'; $args[]=$typ; }
        if ($cat) { if (!in_array($cat, PC_CATEGORY_IDS, true)) pc_error('invalid_category',400); $where[]='EXISTS(SELECT 1 FROM publication_categories pc WHERE pc.publication_id=p.id AND pc.category_id=?)'; $args[]=$cat; }
        if ($sub) { if (!in_array($sub, PC_SUBCATEGORY_IDS, true)) pc_error('invalid_subcategory',400); $where[]='EXISTS(SELECT 1 FROM publication_subcategories ps WHERE ps.publication_id=p.id AND ps.subcategory_id=?)'; $args[]=$sub; }
        if ($qq !== '') { $like = '%' . $qq . '%'; $where[]='(LOWER(p.title_es) LIKE ? OR LOWER(p.title_en) LIKE ? OR LOWER(p.description_es) LIKE ? OR LOWER(p.description_en) LIKE ?)'; array_push($args,$like,$like,$like,$like); }
        $sql = 'SELECT * FROM publications p WHERE ' . implode(' AND ', $where) . ' ORDER BY p.updated_at DESC LIMIT 200';
        $st = $db->prepare($sql); $st->execute($args);
        $items = array_map(fn($r)=>pc_pub_row($db,$r), $st->fetchAll());
        pc_json(['ok'=>true,'items'=>$items]);
    }
    if ($path === '/publications' && $method === 'POST') {
        if (!$user) pc_error('auth_required', 401);
        pc_rate_limit($db, 'pub-create:'.$user['id'], 30, 3600);
        $item = pc_save_publication($db, $user, pc_read_json(), null);
        pc_json(['ok'=>true,'item'=>$item]);
    }
    if (preg_match('#^/publications/([^/]+)$#', $path, $m)) {
        $pid = $m[1];
        if ($method === 'GET') {
            $st=$db->prepare("SELECT * FROM publications WHERE id=? AND status!='deleted' LIMIT 1"); $st->execute([$pid]);
            $r=$st->fetch(); if(!$r) pc_error('not_found',404);
            pc_json(['ok'=>true,'item'=>pc_pub_row($db,$r)]);
        }
        if ($method === 'PATCH') {
            if (!$user) pc_error('auth_required',401);
            $item=pc_save_publication($db,$user,pc_read_json(),$pid);
            pc_json(['ok'=>true,'item'=>$item]);
        }
        if ($method === 'DELETE') {
            if (!$user) pc_error('auth_required',401);
            $st=$db->prepare('SELECT id,owner_user_id FROM publications WHERE id=? LIMIT 1'); $st->execute([$pid]); $ex=$st->fetch();
            if(!$ex || ($ex['owner_user_id']!==$user['id'] && ($user['role'] ?? '')!=='admin')) pc_error('not_found',404);
            $db->prepare("UPDATE publications SET status='deleted', updated_at=? WHERE id=?")->execute([pc_now(),$pid]);
            pc_json(['ok'=>true]);
        }
    }

    if ($path === '/businesses' && $method === 'GET') {
        $cat=pc_clean($_GET['categoryId'] ?? '',60) ?: null;
        $sub=pc_clean($_GET['subcategoryId'] ?? '',60) ?: null;
        $loc=pc_clean($_GET['locationId'] ?? '',60) ?: null;
        $qq=mb_strtolower(pc_clean($_GET['q'] ?? '',120),'UTF-8');
        $where=["b.status!='deleted'"]; $args=[];
        if ($loc){ if(!in_array($loc,PC_LOCATION_IDS,true)) pc_error('invalid_location',400); $where[]='b.location_id=?'; $args[]=$loc; }
        if ($cat){ if(!in_array($cat,PC_CATEGORY_IDS,true)) pc_error('invalid_category',400); $where[]='EXISTS(SELECT 1 FROM business_categories bc WHERE bc.business_id=b.id AND bc.category_id=?)'; $args[]=$cat; }
        if ($sub){ if(!in_array($sub,PC_SUBCATEGORY_IDS,true)) pc_error('invalid_subcategory',400); $where[]='EXISTS(SELECT 1 FROM business_subcategories bs WHERE bs.business_id=b.id AND bs.subcategory_id=?)'; $args[]=$sub; }
        if ($qq!==''){ $like='%'.$qq.'%'; $where[]='(LOWER(b.name) LIKE ? OR LOWER(b.description_es) LIKE ? OR LOWER(b.description_en) LIKE ?)'; array_push($args,$like,$like,$like); }
        $st=$db->prepare('SELECT * FROM businesses b WHERE '.implode(' AND ',$where).' ORDER BY b.updated_at DESC LIMIT 200'); $st->execute($args);
        pc_json(['ok'=>true,'items'=>array_map(fn($r)=>pc_biz_row($db,$r), $st->fetchAll())]);
    }
    if ($path === '/businesses/mine' && $method === 'POST') {
        if(!$user) pc_error('auth_required',401);
        pc_rate_limit($db,'biz-upsert:'.$user['id'],30,3600);
        $body=pc_read_json();
        $name=pc_clean($body['name'] ?? '',120);
        if($name==='') pc_error('missing_fields',400);
        [$cats,$subs,$loc] = pc_validate_catalog((array)($body['categoryIds'] ?? []), (array)($body['subcategoryIds'] ?? []), (string)($body['locationId'] ?? 'palma-soriano'));
        $desc=(array)($body['description'] ?? []);
        $now=pc_now();
        $st=$db->prepare('SELECT id FROM businesses WHERE owner_user_id=? ORDER BY updated_at DESC LIMIT 1'); $st->execute([$user['id']]); $ex=$st->fetch();
        $bid = $ex ? $ex['id'] : pc_uid('biz');
        if($ex){
            $db->prepare('UPDATE businesses SET name=?,description_es=?,description_en=?,phone=?,whatsapp=?,location_id=?,entity_type=?,updated_at=? WHERE id=?')
               ->execute([$name,pc_clean($desc['es'] ?? '',2000),pc_clean($desc['en'] ?? '',2000),pc_clean($body['phone'] ?? '',40),pc_clean($body['whatsapp'] ?? '',40),$loc,pc_clean($body['entityType'] ?? '',60),$now,$bid]);
            $db->prepare('DELETE FROM business_categories WHERE business_id=?')->execute([$bid]);
            $db->prepare('DELETE FROM business_subcategories WHERE business_id=?')->execute([$bid]);
        } else {
            $db->prepare('INSERT INTO businesses(id,owner_user_id,name,description_es,description_en,logo,phone,whatsapp,location_id,entity_type,verified,status,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
               ->execute([$bid,$user['id'],$name,pc_clean($desc['es'] ?? '',2000),pc_clean($desc['en'] ?? '',2000),pc_clean($body['logo'] ?? '',500),pc_clean($body['phone'] ?? '',40),pc_clean($body['whatsapp'] ?? '',40),$loc,pc_clean($body['entityType'] ?? '',60),0,'active',$now,$now]);
        }
        $insC=$db->prepare('INSERT IGNORE INTO business_categories(business_id,category_id) VALUES(?,?)'); foreach($cats as $c) $insC->execute([$bid,$c]);
        $insS=$db->prepare('INSERT IGNORE INTO business_subcategories(business_id,subcategory_id) VALUES(?,?)'); foreach($subs as $s) $insS->execute([$bid,$s]);
        $st=$db->prepare('SELECT * FROM businesses WHERE id=?'); $st->execute([$bid]);
        pc_json(['ok'=>true,'item'=>pc_biz_row($db,$st->fetch())]);
    }
    if (preg_match('#^/businesses/([^/]+)$#', $path, $m) && $method==='GET') {
        $st=$db->prepare("SELECT * FROM businesses WHERE id=? AND status!='deleted' LIMIT 1"); $st->execute([$m[1]]); $r=$st->fetch();
        if(!$r) pc_error('not_found',404);
        pc_json(['ok'=>true,'item'=>pc_biz_row($db,$r)]);
    }

    // Conversations / messages
    if ($path === '/conversations' && $method === 'GET') {
        if(!$user) pc_error('auth_required',401);
        $st=$db->prepare('SELECT c.* FROM conversations c JOIN conversation_participants cp ON cp.conversation_id=c.id WHERE cp.user_id=? ORDER BY c.updated_at DESC LIMIT 100');
        $st->execute([$user['id']]);
        $items=[]; $userIds=[];
        foreach($st->fetchAll() as $c){
            $p=$db->prepare('SELECT user_id FROM conversation_participants WHERE conversation_id=?'); $p->execute([$c['id']]);
            $parts=array_map(fn($r)=>$r['user_id'], $p->fetchAll());
            foreach($parts as $pid) $userIds[$pid]=true;
            $m=$db->prepare('SELECT * FROM messages WHERE conversation_id=? ORDER BY created_at ASC LIMIT 200'); $m->execute([$c['id']]);
            $msgs=[];
            foreach($m->fetchAll() as $msg){
                $rds=$db->prepare('SELECT user_id FROM message_reads WHERE message_id=?'); $rds->execute([$msg['id']]);
                $msgs[]=['id'=>$msg['id'],'fromUserId'=>$msg['from_user_id'],'toUserId'=>$msg['to_user_id'],'body'=>$msg['body'],'createdAt'=>$msg['created_at'],'readBy'=>array_map(fn($x)=>$x['user_id'],$rds->fetchAll())];
            }
            $items[]=['id'=>$c['id'],'participantIds'=>$parts,'publicationId'=>$c['publication_id'],'businessId'=>$c['business_id'],'createdAt'=>$c['created_at'],'updatedAt'=>$c['updated_at'],'lastMessage'=>$c['last_message'],'messages'=>$msgs];
        }
        $usersMap=[];
        if(!empty($userIds)){
            $ids=array_keys($userIds);
            $ph=implode(',', array_fill(0,count($ids),'?'));
            $us=$db->prepare("SELECT id,username,name,role FROM users WHERE id IN ($ph)"); $us->execute($ids);
            foreach($us->fetchAll() as $u) $usersMap[$u['id']]=pc_user_public($u);
        }
        pc_json(['ok'=>true,'items'=>$items,'users'=>$usersMap]);
    }
    if ($path === '/messages' && $method === 'POST') {
        if(!$user) pc_error('auth_required',401);
        pc_rate_limit($db,'msg:'.$user['id'],60,600);
        $body=pc_read_json();
        $to=pc_clean($body['toUserId'] ?? '',80);
        $text=pc_clean($body['body'] ?? '',2000);
        $pub_id=pc_clean($body['publicationId'] ?? '',80);
        $biz_id=pc_clean($body['businessId'] ?? '',80);
        if($to===''||$text==='') pc_error('missing_fields',400);
        if($to===$user['id']) pc_error('invalid_target',400);
        $st=$db->prepare("SELECT id FROM users WHERE id=? AND status='active' LIMIT 1"); $st->execute([$to]); if(!$st->fetch()) pc_error('user_not_found',404);
        if($pub_id!==''){ $s=$db->prepare("SELECT id FROM publications WHERE id=? AND status!='deleted' LIMIT 1"); $s->execute([$pub_id]); if(!$s->fetch()) pc_error('publication_not_found',404); }
        if($biz_id!==''){ $s=$db->prepare("SELECT id FROM businesses WHERE id=? AND status!='deleted' LIMIT 1"); $s->execute([$biz_id]); if(!$s->fetch()) pc_error('business_not_found',404); }
        $conv_key = implode('__', [min($user['id'],$to), max($user['id'],$to)]) . '__' . ($pub_id ?: 'general');
        $now=pc_now();
        $ex=$db->prepare('SELECT id FROM conversations WHERE id=? LIMIT 1'); $ex->execute([$conv_key]);
        if(!$ex->fetch()){
            $db->prepare('INSERT INTO conversations(id,publication_id,business_id,created_at,updated_at,last_message) VALUES(?,?,?,?,?,?)')
               ->execute([$conv_key,$pub_id,$biz_id,$now,$now,mb_substr($text,0,140,'UTF-8')]);
            $ins=$db->prepare('INSERT IGNORE INTO conversation_participants(conversation_id,user_id) VALUES(?,?)');
            $ins->execute([$conv_key,$user['id']]); $ins->execute([$conv_key,$to]);
        }
        $mid=pc_uid('msg');
        $db->prepare('INSERT INTO messages(id,conversation_id,from_user_id,to_user_id,body,created_at) VALUES(?,?,?,?,?,?)')
           ->execute([$mid,$conv_key,$user['id'],$to,$text,$now]);
        $db->prepare('INSERT IGNORE INTO message_reads(message_id,user_id) VALUES(?,?)')->execute([$mid,$user['id']]);
        $db->prepare('UPDATE conversations SET updated_at=?, last_message=? WHERE id=?')->execute([$now,mb_substr($text,0,140,'UTF-8'),$conv_key]);
        pc_json(['ok'=>true]);
    }
    if (preg_match('#^/conversations/([^/]+)/read$#',$path,$m) && $method==='POST') {
        if(!$user) pc_error('auth_required',401);
        $cid=$m[1];
        $p=$db->prepare('SELECT 1 FROM conversation_participants WHERE conversation_id=? AND user_id=? LIMIT 1'); $p->execute([$cid,$user['id']]);
        if(!$p->fetch()) pc_error('not_found',404);
        $msgs=$db->prepare('SELECT id FROM messages WHERE conversation_id=?'); $msgs->execute([$cid]);
        $ins=$db->prepare('INSERT IGNORE INTO message_reads(message_id,user_id) VALUES(?,?)');
        foreach($msgs->fetchAll() as $msg) $ins->execute([$msg['id'],$user['id']]);
        pc_json(['ok'=>true]);
    }

    // Uploads
    if ($path === '/uploads' && $method === 'POST') {
        if(!$user) pc_error('auth_required',401);
        pc_rate_limit($db,'upload:'.$user['id'],30,3600);
        if(empty($_FILES['file'])) pc_error('missing_file',400);
        $f=$_FILES['file'];
        if(($f['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) pc_error('upload_error',400);
        if(($f['size'] ?? 0) > PC_MAX_UPLOAD) pc_error('file_too_large',413);
        $orig = basename((string)$f['name']);
        $ext = strtolower(pathinfo($orig, PATHINFO_EXTENSION));
        $allowed = ['jpg','jpeg','png','webp','gif'];
        if(!in_array($ext,$allowed,true)) pc_error('invalid_file_type',400);
        $tmp = $f['tmp_name'];
        $info = @getimagesize($tmp);
        if(!$info) pc_error('invalid_file_type',400);
        $mimeOk = ['image/jpeg','image/png','image/webp','image/gif'];
        if(!in_array($info['mime'] ?? '', $mimeOk, true)) pc_error('invalid_file_type',400);
        $dir = realpath(__DIR__ . '/../uploads');
        if($dir === false) { mkdir(__DIR__ . '/../uploads', 0755, true); $dir = realpath(__DIR__ . '/../uploads'); }
        $name = pc_uid('img') . '.' . $ext;
        $dest = $dir . DIRECTORY_SEPARATOR . $name;
        if(!move_uploaded_file($tmp, $dest)) pc_error('upload_error',500);
        @chmod($dest, 0644);
        pc_json(['ok'=>true,'url'=>'/uploads/'.$name]);
    }

    // Reports
    if ($path === '/reports' && $method === 'POST') {
        if(!$user) pc_error('auth_required',401);
        pc_rate_limit($db,'report:'.$user['id'],20,3600);
        $body=pc_read_json();
        $targetType=pc_clean($body['targetType'] ?? '',40);
        $targetId=pc_clean($body['targetId'] ?? '',80);
        $reason=pc_clean($body['reason'] ?? '',200);
        $details=pc_clean($body['details'] ?? '',2000);
        if(!in_array($targetType,['publication','business','user','message'],true)) pc_error('invalid_target_type',400);
        if($targetId===''||$reason==='') pc_error('missing_fields',400);
        $rid=pc_uid('rep');
        $db->prepare('INSERT INTO reports(id,reporter_user_id,target_type,target_id,reason,details,status,created_at) VALUES(?,?,?,?,?,?,?,?)')
           ->execute([$rid,$user['id'],$targetType,$targetId,$reason,$details,'open',pc_now()]);
        pc_json(['ok'=>true,'id'=>$rid]);
    }
    if ($path === '/admin/reports' && $method === 'GET') {
        if(!$user || ($user['role'] ?? '')!=='admin') pc_error('forbidden',403);
        $st=$db->query("SELECT r.*, u.username AS reporter_username FROM reports r LEFT JOIN users u ON u.id=r.reporter_user_id ORDER BY r.created_at DESC LIMIT 200");
        pc_json(['ok'=>true,'items'=>$st->fetchAll()]);
    }
    if (preg_match('#^/admin/reports/([^/]+)$#',$path,$m) && $method==='PATCH') {
        if(!$user || ($user['role'] ?? '')!=='admin') pc_error('forbidden',403);
        $body=pc_read_json();
        $status=pc_clean($body['status'] ?? '',30);
        if(!in_array($status,['open','reviewing','closed','dismissed'],true)) pc_error('invalid_status',400);
        $rid=$m[1];
        $ex=$db->prepare('SELECT id FROM reports WHERE id=? LIMIT 1'); $ex->execute([$rid]); if(!$ex->fetch()) pc_error('not_found',404);
        $db->prepare('UPDATE reports SET status=? WHERE id=?')->execute([$status,$rid]);
        pc_json(['ok'=>true]);
    }

    if ($path === '/users/basic' && $method === 'GET') {
        if(!$user) pc_error('auth_required',401);
        $ids = array_filter(array_slice(explode(',', (string)($_GET['ids'] ?? '')), 0, 50));
        if(empty($ids)) pc_json(['ok'=>true,'items'=>[]]);
        $ph=implode(',', array_fill(0,count($ids),'?'));
        $st=$db->prepare("SELECT id,username,name,role FROM users WHERE id IN ($ph)"); $st->execute(array_values($ids));
        pc_json(['ok'=>true,'items'=>array_map(fn($r)=>pc_user_public($r), $st->fetchAll())]);
    }

    pc_error('not_found', 404);
} catch (Throwable $e) {
    // Don't leak internals.
    pc_error('server_error', 500);
}
