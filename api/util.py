import json, os, re, mimetypes
from urllib.parse import urlparse, parse_qs

MAX_BODY = 2 * 1024 * 1024
MAX_UPLOAD = 5 * 1024 * 1024
ALLOWED_IMAGE_EXT = {'.jpg','.jpeg','.png','.webp','.gif'}

class ApiError(Exception):
    def __init__(self, status, error, message=None, extra=None):
        super().__init__(message or error)
        self.status = status
        self.error = error
        self.message = message or error
        self.extra = extra or {}

def read_json(handler):
    n = int(handler.headers.get('Content-Length','0') or 0)
    if n > MAX_BODY: raise ApiError(413, 'body_too_large')
    raw = handler.rfile.read(n) if n else b''
    if not raw: return {}
    try:
        return json.loads(raw.decode('utf-8'))
    except Exception:
        raise ApiError(400, 'invalid_json')

def send_json(handler, status, obj, headers=None):
    data = json.dumps(obj, ensure_ascii=False).encode('utf-8')
    handler.send_response(status)
    handler.send_header('Content-Type', 'application/json; charset=utf-8')
    handler.send_header('Content-Length', str(len(data)))
    handler.send_header('Cache-Control', 'no-store')
    if headers:
        for k,v in headers.items():
            if isinstance(v, list):
                for vv in v: handler.send_header(k, vv)
            else:
                handler.send_header(k, v)
    handler.end_headers()
    handler.wfile.write(data)

def parse_query(handler):
    p = urlparse(handler.path)
    q = parse_qs(p.query, keep_blank_values=False)
    flat = {k: v[-1] for k,v in q.items()}
    return p.path, flat

def clean_text(s, maxlen=2000):
    s = str(s or '').strip()
    if len(s) > maxlen: s = s[:maxlen]
    return s

def valid_username(u):
    u = clean_text(u, 60)
    return len(re.sub(r'\s+',' ',u).strip()) >= 3

def sanitize_filename(name):
    name = os.path.basename(str(name or 'upload'))
    name = re.sub(r'[^A-Za-z0-9._-]+','_', name).strip('._')
    return name or 'upload'
