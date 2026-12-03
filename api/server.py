#!/usr/bin/env python3
import os, sys, json, re, time, secrets, io
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import unquote

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, BASE_DIR)

from api.db import get_db, init_db, now_iso, row_to_dict
from api.auth import (normalize_username, hash_password, verify_password, is_legacy_password,
                      new_id, create_session, delete_session, current_user_from_request,
                      cookie_header, require_csrf, SESSION_COOKIE)
from api.util import read_json, send_json, parse_query, clean_text, ApiError, sanitize_filename, ALLOWED_IMAGE_EXT, MAX_UPLOAD

UPLOAD_DIR = os.path.join(BASE_DIR, 'uploads')
os.makedirs(UPLOAD_DIR, exist_ok=True)

def uid(prefix): return new_id(prefix)

def pub_row_to_obj(db, r):
    if not r: return None
    p = dict(r)
    cats = [x['category_id'] for x in db.execute("SELECT category_id FROM publication_categories WHERE publication_id=?", (p['id'],)).fetchall()]
    subs = [x['subcategory_id'] for x in db.execute("SELECT subcategory_id FROM publication_subcategories WHERE publication_id=?", (p['id'],)).fetchall()]
    imgs = [x['url'] for x in db.execute("SELECT url FROM publication_images WHERE publication_id=? ORDER BY sort_order,id", (p['id'],)).fetchall()]
    amount = p['price_amount']
    return {
        'id': p['id'], 'businessId': p['business_id'] or '', 'ownerUserId': p['owner_user_id'],
        'title': {'es': p['title_es'] or '', 'en': p['title_en'] or p['title_es'] or ''},
        'description': {'es': p['description_es'] or '', 'en': p['description_en'] or p['description_es'] or ''},
        'price': {'amount': amount, 'currency': p['price_currency'] or 'CUP',
                  'label': ({'es': p['price_label_es'], 'en': p['price_label_en']} if p['price_label_es'] or p['price_label_en'] else None)},
        'categoryIds': cats, 'subcategoryIds': subs, 'locationId': p['location_id'] or 'palma-soriano',
        'images': imgs, 'status': p['status'], 'type': p['type'],
        'contact': {'phone': p['contact_phone'] or '', 'whatsapp': p['contact_whatsapp'] or ''},
        'createdAt': p['created_at'], 'updatedAt': p['updated_at']
    }

def biz_row_to_obj(db, r):
    if not r: return None
    b = dict(r)
    cats = [x['category_id'] for x in db.execute("SELECT category_id FROM business_categories WHERE business_id=?", (b['id'],)).fetchall()]
    subs = [x['subcategory_id'] for x in db.execute("SELECT subcategory_id FROM business_subcategories WHERE business_id=?", (b['id'],)).fetchall()]
    return {
        'id': b['id'], 'ownerUserId': b['owner_user_id'], 'name': b['name'],
        'description': {'es': b['description_es'] or '', 'en': b['description_en'] or b['description_es'] or ''},
        'logo': b['logo'] or '', 'phone': b['phone'] or '', 'whatsapp': b['whatsapp'] or '',
        'locationId': b['location_id'] or 'palma-soriano', 'categoryIds': cats, 'subcategoryIds': subs,
        'entityType': b['entity_type'] or '', 'verified': bool(b['verified']), 'status': b['status']
    }

def user_public(u):
    return {'id':u['id'],'username':u['username'],'name':u['name'],'email':u.get('email',''),'role':u['role']}

def parse_multipart(handler):
    ctype = handler.headers.get('Content-Type', '')
    if 'multipart/form-data' not in ctype: raise ApiError(400, 'expected_multipart')
    m = re.search(r'boundary=(?:"([^"]+)"|([^;]+))', ctype)
    if not m: raise ApiError(400, 'bad_multipart')
    boundary = (m.group(1) or m.group(2) or '').strip()
    length = int(handler.headers.get('Content-Length','0') or 0)
    if length > MAX_UPLOAD: raise ApiError(413, 'file_too_large')
    raw = handler.rfile.read(length)
    sep = ('--' + boundary).encode()
    parts = raw.split(sep)
    fields = {}
    for part in parts:
        if not part or part in (b'--\r\n', b'--'): continue
        if part.startswith(b'\r\n'): part = part[2:]
        if part.endswith(b'\r\n'): part = part[:-2]
        if b'\r\n\r\n' not in part: continue
        hdr_raw, body = part.split(b'\r\n\r\n', 1)
        hdrs = hdr_raw.decode('utf-8','ignore')
        disp = re.search(r'name="([^"]+)"', hdrs)
        if not disp: continue
        name = disp.group(1)
        fn = re.search(r'filename="([^"]*)"', hdrs)
        if fn:
            fields[name] = {'filename': fn.group(1), 'data': body}
        else:
            fields[name] = {'value': body.decode('utf-8','ignore')}
    return fields

class Handler(BaseHTTPRequestHandler):
    server_version = 'PalmaConecta/1.0'

    def log_message(self, fmt, *args):
        sys.stderr.write(f"[api] {self.address_string()} {fmt%args}\n")

    def _send_cors(self):
        origin = self.headers.get('Origin', '')
        # same-origin preferred; allow localhost for dev
        if origin.startswith('http://127.0.0.1') or origin.startswith('http://localhost'):
            self.send_header('Access-Control-Allow-Origin', origin)
            self.send_header('Vary', 'Origin')
            self.send_header('Access-Control-Allow-Credentials', 'true')

    def end_headers(self):
        self._send_cors()
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, X-CSRF-Token')
        self.send_header('Access-Control-Max-Age', '86400')
        self.end_headers()

    def do_GET(self): self._dispatch()
    def do_POST(self): self._dispatch()
    def do_PATCH(self): self._dispatch()
    def do_DELETE(self): self._dispatch()

    def _dispatch(self):
        path, q = parse_query(self)
        try:
            if path.startswith('/api/'):
                return self.handle_api(path, q)
            return self.serve_static(path)
        except ApiError as e:
            send_json(self, e.status, {'ok': False, 'error': e.error, 'message': e.message, **e.extra})
        except Exception as e:
            sys.stderr.write(f"[api] error {e}\n")
            send_json(self, 500, {'ok': False, 'error': 'server_error'})

    def handle_api(self, path, q):
        user, sess = current_user_from_request(self)
        # Auth endpoints
        if path == '/api/auth/me' and self.command == 'GET':
            return send_json(self, 200, {'ok': True, 'user': user_public(user) if user else None, 'csrf': (sess['csrf_token'] if sess else None)})
        if path == '/api/auth/register' and self.command == 'POST':
            return self.auth_register()
        if path == '/api/auth/login' and self.command == 'POST':
            return self.auth_login()
        if path == '/api/auth/logout' and self.command == 'POST':
            if not require_csrf(self, sess): raise ApiError(403, 'csrf')
            token = self._cookie_token()
            delete_session(token)
            return send_json(self, 200, {'ok': True}, headers={'Set-Cookie': cookie_header('', clear=True)})
        if path == '/api/auth/change-password' and self.command == 'POST':
            if not require_csrf(self, sess): raise ApiError(403, 'csrf')
            return self.auth_change_password(user)

        # CSRF required for mutating endpoints below
        if self.command in ('POST','PATCH','DELETE') and not require_csrf(self, sess):
            raise ApiError(403, 'csrf')

        if path == '/api/publications' and self.command == 'GET':
            return self.list_publications(q)
        if path == '/api/publications' and self.command == 'POST':
            return self.create_publication(user)
        m = re.match(r'^/api/publications/([^/]+)$', path)
        if m:
            pid = m.group(1)
            if self.command == 'GET': return self.get_publication(pid)
            if self.command == 'PATCH': return self.update_publication(user, pid)
            if self.command == 'DELETE': return self.delete_publication(user, pid)

        if path == '/api/businesses' and self.command == 'GET':
            return self.list_businesses(q)
        m = re.match(r'^/api/businesses/([^/]+)$', path)
        if m and self.command == 'GET': return self.get_business(m.group(1))
        if path == '/api/businesses/mine' and self.command == 'POST':
            return self.upsert_my_business(user)

        if path == '/api/conversations' and self.command == 'GET':
            return self.list_conversations(user)
        if path == '/api/messages' and self.command == 'POST':
            return self.send_message(user)
        m = re.match(r'^/api/conversations/([^/]+)/read$', path)
        if m and self.command == 'POST': return self.mark_read(user, m.group(1))

        if path == '/api/uploads' and self.command == 'POST':
            return self.upload_file(user)

        if path == '/api/reports' and self.command == 'POST':
            return self.create_report(user)

        if path == '/api/admin/reports' and self.command == 'GET':
            return self.admin_reports(user)

        raise ApiError(404, 'not_found')

    def _cookie_token(self):
        from api.auth import parse_cookie
        return parse_cookie(self.headers.get('Cookie','')).get(SESSION_COOKIE)

    # --- auth ---
    def auth_register(self):
        body = read_json(self)
        username = clean_text(body.get('username',''), 60)
        norm = normalize_username(username)
        password = str(body.get('password','') or '')
        if not norm or not password: raise ApiError(400, 'missing_fields')
        if len(norm) < 3: raise ApiError(400, 'invalid_username')
        if len(password) < 6: raise ApiError(400, 'weak_password')
        with get_db() as db:
            exists = db.execute("SELECT id FROM users WHERE username_norm=?", (norm,)).fetchone()
            if exists: raise ApiError(409, 'username_exists')
            uid_ = uid('user')
            now = now_iso()
            db.execute("INSERT INTO users(id,username,username_norm,name,email,password_hash,role,status,phone,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)",
                       (uid_, username, norm, username, '', hash_password(password), 'user', 'active', clean_text(body.get('phone',''),30), now, now))
            token, csrf, exp = create_session(db, uid_)
            u = db.execute("SELECT id,username,name,email,role,status,phone,created_at FROM users WHERE id=?", (uid_,)).fetchone()
        send_json(self, 200, {'ok':True,'user':user_public(dict(u)),'csrf':csrf}, headers={'Set-Cookie': cookie_header(token)})

    def auth_login(self):
        body = read_json(self)
        username = clean_text(body.get('username',''), 60)
        norm = normalize_username(username)
        password = str(body.get('password','') or '')
        with get_db() as db:
            u = db.execute("SELECT * FROM users WHERE username_norm=?", (norm,)).fetchone()
            if not u or not verify_password(password, u['password_hash']):
                raise ApiError(401, 'invalid_credentials')
            if is_legacy_password(u['password_hash']):
                db.execute("UPDATE users SET password_hash=?,updated_at=? WHERE id=?", (hash_password(password), now_iso(), u['id']))
            token, csrf, exp = create_session(db, u['id'])
            user = db.execute("SELECT id,username,name,email,role,status,phone,created_at FROM users WHERE id=?", (u['id'],)).fetchone()
        send_json(self, 200, {'ok':True,'user':user_public(dict(user)),'csrf':csrf}, headers={'Set-Cookie': cookie_header(token)})

    def auth_change_password(self, user):
        if not user: raise ApiError(401, 'auth_required')
        body = read_json(self)
        current = str(body.get('currentPassword','') or '')
        newpw = str(body.get('newPassword','') or '')
        if not current or not newpw: raise ApiError(400, 'missing_fields')
        if len(newpw) < 6: raise ApiError(400, 'weak_password')
        with get_db() as db:
            u = db.execute("SELECT * FROM users WHERE id=?", (user['id'],)).fetchone()
            if not u or not verify_password(current, u['password_hash']):
                raise ApiError(401, 'invalid_credentials')
            db.execute("UPDATE users SET password_hash=?, updated_at=? WHERE id=?", (hash_password(newpw), now_iso(), user['id']))
        send_json(self, 200, {'ok':True})

    # --- publications ---
    def list_publications(self, q):
        status = q.get('status')
        owner = q.get('ownerUserId')
        business = q.get('businessId')
        cat = q.get('categoryId')
        sub = q.get('subcategoryId')
        loc = q.get('locationId')
        typ = q.get('type')
        qq = clean_text(q.get('q',''), 120).lower()
        where = ["p.status != 'deleted'"]
        args = []
        if status: where.append("p.status=?"); args.append(status)
        if owner: where.append("p.owner_user_id=?"); args.append(owner)
        if business: where.append("p.business_id=?"); args.append(business)
        if loc: where.append("p.location_id=?"); args.append(loc)
        if typ: where.append("p.type=?"); args.append(typ)
        if cat: where.append("EXISTS(SELECT 1 FROM publication_categories pc WHERE pc.publication_id=p.id AND pc.category_id=?)"); args.append(cat)
        if sub: where.append("EXISTS(SELECT 1 FROM publication_subcategories ps WHERE ps.publication_id=p.id AND ps.subcategory_id=?)"); args.append(sub)
        if qq:
            like = f"%{qq}%"
            where.append("(lower(p.title_es) LIKE ? OR lower(p.title_en) LIKE ? OR lower(p.description_es) LIKE ? OR lower(p.description_en) LIKE ?)")
            args += [like,like,like,like]
        sql = "SELECT * FROM publications p WHERE " + " AND ".join(where) + " ORDER BY p.updated_at DESC LIMIT 200"
        with get_db() as db:
            rows = db.execute(sql, args).fetchall()
            items = [pub_row_to_obj(db, r) for r in rows]
        send_json(self, 200, {'ok':True,'items':items})

    def get_publication(self, pid):
        with get_db() as db:
            r = db.execute("SELECT * FROM publications WHERE id=? AND status!='deleted'", (pid,)).fetchone()
            if not r: raise ApiError(404,'not_found')
            send_json(self, 200, {'ok':True,'item':pub_row_to_obj(db,r)})

    def create_publication(self, user):
        if not user: raise ApiError(401,'auth_required')
        body = read_json(self)
        self._save_publication(user, body, None)

    def update_publication(self, user, pid):
        if not user: raise ApiError(401,'auth_required')
        body = read_json(self)
        self._save_publication(user, body, pid)

    def _save_publication(self, user, body, pid):
        title_es = clean_text(((body.get('title') or {}).get('es')) or body.get('title_es') or '', 120)
        desc_es = clean_text(((body.get('description') or {}).get('es')) or body.get('description_es') or '', 2000)
        cats = body.get('categoryIds') or []
        subs = body.get('subcategoryIds') or []
        if not title_es or not desc_es: raise ApiError(400,'missing_fields')
        if not isinstance(cats,list) or len(cats)<1 or len(cats)>3: raise ApiError(400,'invalid_categories')
        if not isinstance(subs,list) or len(subs)<1: raise ApiError(400,'invalid_subcategories')
        status = clean_text(body.get('status','active'),20)
        if status not in ('active','paused','sold','deleted'): status='active'
        typ = clean_text(body.get('type','product'),30)
        loc = clean_text(body.get('locationId','palma-soriano'),60)
        price = body.get('price') or {}
        amount = price.get('amount', None)
        try: amount = float(amount) if amount not in (None,'') else None
        except: amount = None
        currency = clean_text(price.get('currency','CUP'),10) or 'CUP'
        pl = price.get('label') or {}
        contact = body.get('contact') or {}
        now = now_iso()
        with get_db() as db:
            if pid:
                ex = db.execute("SELECT * FROM publications WHERE id=? AND owner_user_id=?", (pid,user['id'])).fetchone()
                if not ex: raise ApiError(404,'not_found')
                db.execute("""UPDATE publications SET title_es=?,title_en=?,description_es=?,description_en=?,price_amount=?,price_currency=?,price_label_es=?,price_label_en=?,location_id=?,status=?,type=?,contact_phone=?,contact_whatsapp=?,updated_at=?,business_id=? WHERE id=?""",
                           (title_es, clean_text(((body.get('title') or {}).get('en')) or title_es,120), desc_es, clean_text(((body.get('description') or {}).get('en')) or desc_es,2000),
                            amount, currency, clean_text(pl.get('es',''),40), clean_text(pl.get('en',''),40), loc, status, typ,
                            clean_text(contact.get('phone',''),40), clean_text(contact.get('whatsapp',''),40), now,
                            clean_text(body.get('businessId','') or (ex['business_id'] or ''),80), pid))
                pub_id = pid
                db.execute("DELETE FROM publication_categories WHERE publication_id=?", (pid,))
                db.execute("DELETE FROM publication_subcategories WHERE publication_id=?", (pid,))
            else:
                pub_id = clean_text(body.get('id',''),80) or uid('pub')
                biz = db.execute("SELECT id FROM businesses WHERE owner_user_id=? ORDER BY updated_at DESC LIMIT 1", (user['id'],)).fetchone()
                biz_id = clean_text(body.get('businessId','') or (biz['id'] if biz else ''),80)
                db.execute("""INSERT INTO publications(id,business_id,owner_user_id,title_es,title_en,description_es,description_en,price_amount,price_currency,price_label_es,price_label_en,location_id,status,type,contact_phone,contact_whatsapp,created_at,updated_at)
                              VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)""",
                           (pub_id,biz_id,user['id'],title_es,clean_text(((body.get('title') or {}).get('en')) or title_es,120),desc_es,clean_text(((body.get('description') or {}).get('en')) or desc_es,2000),
                            amount,currency,clean_text(pl.get('es',''),40),clean_text(pl.get('en',''),40),loc,status,typ,clean_text(contact.get('phone',''),40),clean_text(contact.get('whatsapp',''),40),now,now))
            for c in cats[:3]: db.execute("INSERT OR IGNORE INTO publication_categories(publication_id,category_id) VALUES(?,?)", (pub_id, clean_text(c,60)))
            for s in subs[:20]: db.execute("INSERT OR IGNORE INTO publication_subcategories(publication_id,subcategory_id) VALUES(?,?)", (pub_id, clean_text(s,60)))
            # images: accept URLs in body.images
            imgs = body.get('images') or []
            if isinstance(imgs, list):
                db.execute("DELETE FROM publication_images WHERE publication_id=?", (pub_id,))
                for i,url in enumerate(imgs[:8]):
                    url=clean_text(url,500)
                    if url.startswith('/uploads/') or url.startswith('http://') or url.startswith('https://'):
                        db.execute("INSERT INTO publication_images(publication_id,url,sort_order) VALUES(?,?,?)",(pub_id,url,i))
            r = db.execute("SELECT * FROM publications WHERE id=?", (pub_id,)).fetchone()
            item = pub_row_to_obj(db,r)
        send_json(self, 200, {'ok':True,'item':item})

    def delete_publication(self, user, pid):
        if not user: raise ApiError(401,'auth_required')
        with get_db() as db:
            ex = db.execute("SELECT id FROM publications WHERE id=? AND owner_user_id=?", (pid,user['id'])).fetchone()
            if not ex: raise ApiError(404,'not_found')
            db.execute("UPDATE publications SET status='deleted', updated_at=? WHERE id=?", (now_iso(), pid))
        send_json(self, 200, {'ok':True})

    # --- businesses ---
    def list_businesses(self, q):
        cat=q.get('categoryId'); sub=q.get('subcategoryId'); loc=q.get('locationId'); qq=clean_text(q.get('q',''),120).lower()
        where=["b.status!='deleted'"]; args=[]
        if loc: where.append("b.location_id=?"); args.append(loc)
        if cat: where.append("EXISTS(SELECT 1 FROM business_categories bc WHERE bc.business_id=b.id AND bc.category_id=?)"); args.append(cat)
        if sub: where.append("EXISTS(SELECT 1 FROM business_subcategories bs WHERE bs.business_id=b.id AND bs.subcategory_id=?)"); args.append(sub)
        if qq:
            like=f"%{qq}%"; where.append("(lower(b.name) LIKE ? OR lower(b.description_es) LIKE ? OR lower(b.description_en) LIKE ?)"); args+=[like,like,like]
        sql="SELECT * FROM businesses b WHERE "+" AND ".join(where)+" ORDER BY b.updated_at DESC LIMIT 200"
        with get_db() as db:
            rows=db.execute(sql,args).fetchall()
            items=[biz_row_to_obj(db,r) for r in rows]
        send_json(self,200,{'ok':True,'items':items})

    def get_business(self, bid):
        with get_db() as db:
            r=db.execute("SELECT * FROM businesses WHERE id=? AND status!='deleted'",(bid,)).fetchone()
            if not r: raise ApiError(404,'not_found')
            send_json(self,200,{'ok':True,'item':biz_row_to_obj(db,r)})

    def upsert_my_business(self, user):
        if not user: raise ApiError(401,'auth_required')
        body=read_json(self)
        name=clean_text(body.get('name',''),120)
        if not name: raise ApiError(400,'missing_fields')
        cats=body.get('categoryIds') or []
        if not isinstance(cats,list) or len(cats)<1: raise ApiError(400,'invalid_categories')
        now=now_iso()
        with get_db() as db:
            ex=db.execute("SELECT id FROM businesses WHERE owner_user_id=? ORDER BY updated_at DESC LIMIT 1",(user['id'],)).fetchone()
            bid = ex['id'] if ex else (clean_text(body.get('id',''),80) or uid('biz'))
            desc=body.get('description') or {}
            if ex:
                db.execute("""UPDATE businesses SET name=?,description_es=?,description_en=?,phone=?,whatsapp=?,location_id=?,entity_type=?,updated_at=? WHERE id=?""",
                           (name,clean_text(desc.get('es',''),2000),clean_text(desc.get('en',''),2000),clean_text(body.get('phone',''),40),clean_text(body.get('whatsapp',''),40),clean_text(body.get('locationId','palma-soriano'),60),clean_text(body.get('entityType',''),60),now,bid))
                db.execute("DELETE FROM business_categories WHERE business_id=?",(bid,))
                db.execute("DELETE FROM business_subcategories WHERE business_id=?",(bid,))
            else:
                db.execute("""INSERT INTO businesses(id,owner_user_id,name,description_es,description_en,logo,phone,whatsapp,location_id,entity_type,verified,status,created_at,updated_at)
                              VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)""",
                           (bid,user['id'],name,clean_text(desc.get('es',''),2000),clean_text(desc.get('en',''),2000),clean_text(body.get('logo',''),500),clean_text(body.get('phone',''),40),clean_text(body.get('whatsapp',''),40),clean_text(body.get('locationId','palma-soriano'),60),clean_text(body.get('entityType',''),60),0,'active',now,now))
            for c in cats[:3]: db.execute("INSERT OR IGNORE INTO business_categories(business_id,category_id) VALUES(?,?)",(bid,clean_text(c,60)))
            for s in (body.get('subcategoryIds') or [])[:20]: db.execute("INSERT OR IGNORE INTO business_subcategories(business_id,subcategory_id) VALUES(?,?)",(bid,clean_text(s,60)))
            r=db.execute("SELECT * FROM businesses WHERE id=?",(bid,)).fetchone()
            item=biz_row_to_obj(db,r)
        send_json(self,200,{'ok':True,'item':item})

    # --- messages ---
    def list_conversations(self, user):
        if not user: raise ApiError(401,'auth_required')
        with get_db() as db:
            rows=db.execute("""SELECT c.* FROM conversations c
                JOIN conversation_participants cp ON cp.conversation_id=c.id
                WHERE cp.user_id=? ORDER BY c.updated_at DESC LIMIT 100""", (user['id'],)).fetchall()
            items=[]
            for r in rows:
                c=dict(r)
                parts=[x['user_id'] for x in db.execute("SELECT user_id FROM conversation_participants WHERE conversation_id=?", (c['id'],)).fetchall()]
                msgs=db.execute("SELECT * FROM messages WHERE conversation_id=? ORDER BY created_at ASC LIMIT 200", (c['id'],)).fetchall()
                msg_objs=[]
                for m in msgs:
                    reads=[x['user_id'] for x in db.execute("SELECT user_id FROM message_reads WHERE message_id=?", (m['id'],)).fetchall()]
                    msg_objs.append({'id':m['id'],'fromUserId':m['from_user_id'],'toUserId':m['to_user_id'],'body':m['body'],'createdAt':m['created_at'],'readBy':reads})
                items.append({'id':c['id'],'participantIds':parts,'publicationId':c['publication_id'],'businessId':c['business_id'],'createdAt':c['created_at'],'updatedAt':c['updated_at'],'lastMessage':c['last_message'],'messages':msg_objs})
        send_json(self,200,{'ok':True,'items':items})

    def send_message(self, user):
        if not user: raise ApiError(401,'auth_required')
        body=read_json(self)
        to=clean_text(body.get('toUserId',''),80)
        text=clean_text(body.get('body',''),2000)
        pub_id=clean_text(body.get('publicationId',''),80)
        biz_id=clean_text(body.get('businessId',''),80)
        if not to or not text: raise ApiError(400,'missing_fields')
        if to==user['id']: raise ApiError(400,'invalid_target')
        conv_key= '__'.join(sorted([user['id'],to])) + '__' + (pub_id or 'general')
        now=now_iso()
        with get_db() as db:
            to_u=db.execute("SELECT id FROM users WHERE id=?",(to,)).fetchone()
            if not to_u: raise ApiError(404,'user_not_found')
            c=db.execute("SELECT id FROM conversations WHERE id=?",(conv_key,)).fetchone()
            if not c:
                db.execute("INSERT INTO conversations(id,publication_id,business_id,created_at,updated_at,last_message) VALUES(?,?,?,?,?,?)",
                           (conv_key,pub_id,biz_id,now,now,text[:140]))
                db.execute("INSERT OR IGNORE INTO conversation_participants(conversation_id,user_id) VALUES(?,?)",(conv_key,user['id']))
                db.execute("INSERT OR IGNORE INTO conversation_participants(conversation_id,user_id) VALUES(?,?)",(conv_key,to))
            mid=uid('msg')
            db.execute("INSERT INTO messages(id,conversation_id,from_user_id,to_user_id,body,created_at) VALUES(?,?,?,?,?,?)",(mid,conv_key,user['id'],to,text,now))
            db.execute("INSERT OR IGNORE INTO message_reads(message_id,user_id) VALUES(?,?)",(mid,user['id']))
            db.execute("UPDATE conversations SET updated_at=?, last_message=? WHERE id=?",(now,text[:140],conv_key))
        send_json(self,200,{'ok':True})

    def mark_read(self, user, cid):
        if not user: raise ApiError(401,'auth_required')
        with get_db() as db:
            db.execute("""INSERT OR IGNORE INTO message_reads(message_id,user_id)
                          SELECT m.id, ? FROM messages m WHERE m.conversation_id=?""", (user['id'], cid))
        send_json(self,200,{'ok':True})

    # --- uploads ---
    def upload_file(self, user):
        if not user: raise ApiError(401,'auth_required')
        fs = parse_multipart(self)
        if 'file' not in fs: raise ApiError(400,'missing_file')
        item = fs['file']
        filename = sanitize_filename(item.get('filename',''))
        if not filename: raise ApiError(400,'missing_file')
        ext = os.path.splitext(filename)[1].lower()
        if ext not in ALLOWED_IMAGE_EXT: raise ApiError(400,'invalid_file_type')
        data = item.get('data', b'')
        if len(data) > MAX_UPLOAD: raise ApiError(413,'file_too_large')
        stored = uid('img') + ext
        out = os.path.join(UPLOAD_DIR, stored)
        with open(out,'wb') as f: f.write(data)
        send_json(self,200,{'ok':True,'url':f'/uploads/{stored}'})

    # --- reports ---
    def create_report(self, user):
        if not user: raise ApiError(401,'auth_required')
        body=read_json(self)
        target_type=clean_text(body.get('targetType',''),40)
        target_id=clean_text(body.get('targetId',''),80)
        reason=clean_text(body.get('reason',''),200)
        details=clean_text(body.get('details',''),2000)
        if target_type not in ('publication','business','user','message'): raise ApiError(400,'invalid_target_type')
        if not target_id or not reason: raise ApiError(400,'missing_fields')
        rid=uid('rep'); now=now_iso()
        with get_db() as db:
            db.execute("INSERT INTO reports(id,reporter_user_id,target_type,target_id,reason,details,status,created_at) VALUES(?,?,?,?,?,?,?,?)",
                       (rid,user['id'],target_type,target_id,reason,details,'open',now))
        send_json(self,200,{'ok':True,'id':rid})

    def admin_reports(self, user):
        if not user or user.get('role') != 'admin': raise ApiError(403,'forbidden')
        with get_db() as db:
            rows=db.execute("SELECT * FROM reports ORDER BY created_at DESC LIMIT 200").fetchall()
        send_json(self,200,{'ok':True,'items':[dict(r) for r in rows]})

    # --- static files ---
    def serve_static(self, path):
        # serve files from BASE_DIR, default to index
        p = unquote(path.split('?',1)[0])
        if p == '/': p = '/index.html'
        # support /PalmaConecta/... prefix used by frontend
        prefix = '/PalmaConecta/'
        if p == '/PalmaConecta' or p == '/PalmaConecta/':
            p = '/index.html'
        elif p.startswith(prefix):
            p = '/' + p[len(prefix):]
        # prevent traversal
        fs_path = os.path.normpath(os.path.join(BASE_DIR, p.lstrip('/')))
        if not fs_path.startswith(os.path.normpath(BASE_DIR)):
            raise ApiError(403,'forbidden')
        if os.path.isdir(fs_path):
            fs_path = os.path.join(fs_path, 'index.html')
        if not os.path.exists(fs_path):
            # SPA-ish? no, just 404
            self.send_error(404)
            return
        ctype = self._guess_type(fs_path)
        with open(fs_path,'rb') as f: data=f.read()
        self.send_response(200)
        self.send_header('Content-Type', ctype)
        self.send_header('Content-Length', str(len(data)))
        if fs_path.endswith('.html'):
            self.send_header('Cache-Control', 'no-cache')
        else:
            self.send_header('Cache-Control', 'public, max-age=3600')
        self.end_headers()
        self.wfile.write(data)

    def _guess_type(self, path):
        import mimetypes
        c,_ = mimetypes.guess_type(path)
        return c or 'application/octet-stream'


def run(host='127.0.0.1', port=8765):
    init_db()
    server = ThreadingHTTPServer((host,port), Handler)
    print(f'PalmaConecta serving on http://{host}:{port}')
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()

if __name__ == '__main__':
    port = int(os.environ.get('PORT','8765'))
    run(port=port)
