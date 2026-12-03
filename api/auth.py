import hashlib, hmac, secrets, re, time
from .db import get_db, now_iso

SESSION_COOKIE = 'pc_session'
SESSION_TTL = 60 * 60 * 24 * 14  # 14 days
PBKDF_ITER = 200_000

def normalize_username(u):
    return re.sub(r'\s+', ' ', str(u or '').strip().lower())

def hash_password(password, salt=None):
    if salt is None:
        salt = secrets.token_hex(16)
    dk = hashlib.pbkdf2_hmac('sha256', str(password).encode('utf-8'), bytes.fromhex(salt), PBKDF_ITER)
    return f'pbkdf2${PBKDF_ITER}${salt}${dk.hex()}'

def verify_password(password, stored):
    try:
        scheme, iters, salt, hx = str(stored).split('$', 3)
        if scheme != 'pbkdf2': return False
        dk = hashlib.pbkdf2_hmac('sha256', str(password).encode('utf-8'), bytes.fromhex(salt), int(iters))
        return hmac.compare_digest(dk.hex(), hx)
    except Exception:
        # legacy plaintext compat (migrate on next login)
        return hmac.compare_digest(str(stored), str(password))

def is_legacy_password(stored):
    return not str(stored).startswith('pbkdf2$')

def new_id(prefix):
    return f"{prefix}-{secrets.token_hex(8)}"

def create_session(db, user_id):
    token = secrets.token_urlsafe(32)
    csrf = secrets.token_urlsafe(24)
    now = int(time.time())
    exp = now + SESSION_TTL
    db.execute("DELETE FROM sessions WHERE expires_at < ?", (now_iso(),))
    db.execute("INSERT INTO sessions(token,user_id,csrf_token,created_at,expires_at) VALUES(?,?,?,?,?)",
               (token, user_id, csrf, time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime(now)),
                time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime(exp))))
    return token, csrf, exp

def get_session(token):
    if not token: return None
    with get_db() as db:
        row = db.execute("SELECT * FROM sessions WHERE token=? AND expires_at > ?", (token, now_iso())).fetchone()
        return dict(row) if row else None

def delete_session(token):
    if not token: return
    with get_db() as db:
        db.execute("DELETE FROM sessions WHERE token=?", (token,))

def current_user_from_request(handler):
    cookie = parse_cookie(handler.headers.get('Cookie', ''))
    token = cookie.get(SESSION_COOKIE)
    sess = get_session(token)
    if not sess: return None, None
    with get_db() as db:
        u = db.execute("SELECT id,username,name,email,role,status,phone,created_at FROM users WHERE id=?", (sess['user_id'],)).fetchone()
        if not u or u['status'] != 'active': return None, None
        return dict(u), sess

def parse_cookie(header):
    out = {}
    for part in str(header or '').split(';'):
        if '=' in part:
            k, v = part.split('=', 1)
            out[k.strip()] = v.strip()
    return out

def cookie_header(token, max_age=SESSION_TTL, clear=False):
    if clear:
        return f"{SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0"
    return f"{SESSION_COOKIE}={token}; Path=/; HttpOnly; SameSite=Lax; Max-Age={max_age}"

def require_csrf(handler, session):
    # For API mutations, require X-CSRF-Token header matching session
    if handler.command in ('GET','HEAD','OPTIONS'): return True
    hdr = handler.headers.get('X-CSRF-Token', '')
    return bool(session) and hmac.compare_digest(str(hdr), str(session.get('csrf_token','')))
