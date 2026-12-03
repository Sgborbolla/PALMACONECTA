/**
 * PalmaConecta - Store local (localStorage) como backend temporal.
 * Pendiente #7: base para conectar luego a backend real.
 */
(function () {
  'use strict';

  var KEYS = {
    users: 'pc_users',
    session: 'pc_session',
    businesses: 'pc_businesses',
    publications: 'pc_publications',
    conversations: 'pc_conversations'
  };

  function safeParse(raw, fallback) {
    try { return raw ? JSON.parse(raw) : fallback; } catch (e) { return fallback; }
  }
  function load(key, fallback) {
    try { return safeParse(localStorage.getItem(key), fallback); } catch (e) { return fallback; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* ignore */ }
  }
  function uid(prefix) {
    return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
  }

  var data = window.PC_DATA || {};

  function ensureSeed() {
    if (!load(KEYS.businesses, null)) save(KEYS.businesses, (data.SEED_BUSINESSES || []).slice());
    if (!load(KEYS.publications, null)) save(KEYS.publications, (data.SEED_PUBLICATIONS || []).slice());
    if (!load(KEYS.users, null)) {
      save(KEYS.users, [
        { id: 'user-demo-1', name: 'Demo Taller', email: 'taller@demo.local', password: 'demo1234', role: 'user' },
        { id: 'user-demo-2', name: 'Demo Café', email: 'cafe@demo.local', password: 'demo1234', role: 'user' }
      ]);
    }
  }

  function getUsers() { return load(KEYS.users, []); }
  function setUsers(v) { save(KEYS.users, v); }
  function getBusinesses() { return load(KEYS.businesses, []); }
  function setBusinesses(v) { save(KEYS.businesses, v); }
  function getPublications() { return load(KEYS.publications, []); }
  function setPublications(v) { save(KEYS.publications, v); }
  function getConversations() { return load(KEYS.conversations, []); }
  function setConversations(v) { save(KEYS.conversations, v); }
  function getSession() { return load(KEYS.session, null); }
  function setSession(v) { save(KEYS.session, v); }
  function clearSession() { try { localStorage.removeItem(KEYS.session); } catch (e) {} }

  function normalizeUsername(u) {
    return String(u || '').trim().toLowerCase().replace(/\s+/g, ' ');
  }
  function findUserByUsername(username) {
    var u = normalizeUsername(username);
    return getUsers().find(function (x) { return normalizeUsername(x.username || x.email || '') === u; }) || null;
  }
  function findUserByEmail(email) { // compat
    var e = String(email || '').toLowerCase().trim();
    return getUsers().find(function (u) { return String(u.email || '').toLowerCase() === e; }) || null;
  }

  function registerUser(payload) {
    var users = getUsers();
    var username = String(payload.username || '').trim();
    var usernameNorm = normalizeUsername(username);
    var password = String(payload.password || '');
    if (!usernameNorm || !password) return { ok: false, error: 'missing_fields' };
    if (usernameNorm.length < 3) return { ok: false, error: 'invalid_username' };
    if (password.length < 6) return { ok: false, error: 'weak_password' };
    if (findUserByUsername(usernameNorm)) return { ok: false, error: 'username_exists' };
    var user = { id: uid('user'), name: username, username: username, usernameNorm: usernameNorm, email: '', password: password, role: 'user', phone: String(payload.phone||'').trim(), createdAt: new Date().toISOString() };
    users.push(user);
    setUsers(users);
    setSession({ userId: user.id, createdAt: new Date().toISOString() });
    return { ok: true, user: sanitizeUser(user) };
  }

  function loginUser(username, password) {
    var user = findUserByUsername(username);
    if (!user || String(user.password) !== String(password)) return { ok: false, error: 'invalid_credentials' };
    setSession({ userId: user.id, createdAt: new Date().toISOString() });
    return { ok: true, user: sanitizeUser(user) };
  }

  function logoutUser() { clearSession(); return { ok: true }; }

  function sanitizeUser(u) {
    if (!u) return null;
    return { id: u.id, name: u.name, username: u.username || u.name || '', email: u.email || '', role: u.role };
  }

  function currentUser() {
    var s = getSession();
    if (!s || !s.userId) return null;
    var u = getUsers().find(function (x) { return x.id === s.userId; });
    return sanitizeUser(u);
  }

  function getBusinessById(id) { return getBusinesses().find(function (b) { return b.id === id; }) || null; }
  function getPublicationById(id) { return getPublications().find(function (p) { return p.id === id; }) || null; }

  function upsertBusiness(biz) {
    var list = getBusinesses();
    var idx = list.findIndex(function (b) { return b.id === biz.id; });
    if (idx >= 0) list[idx] = biz; else list.push(biz);
    setBusinesses(list);
    return biz;
  }

  function upsertPublication(pub) {
    var list = getPublications();
    var idx = list.findIndex(function (p) { return p.id === pub.id; });
    if (idx >= 0) list[idx] = pub; else list.push(pub);
    setPublications(list);
    return pub;
  }

  function deletePublication(id, userId) {
    var list = getPublications();
    var idx = list.findIndex(function (p) { return p.id === id && p.ownerUserId === userId; });
    if (idx < 0) return { ok: false, error: 'not_found' };
    list[idx].status = 'deleted';
    list[idx].updatedAt = new Date().toISOString();
    setPublications(list);
    return { ok: true };
  }

  function setPublicationStatus(id, userId, status) {
    var allowed = (data.PUBLICATION_STATUSES || ['active', 'paused', 'sold', 'deleted']);
    if (allowed.indexOf(status) === -1) return { ok: false, error: 'bad_status' };
    var list = getPublications();
    var idx = list.findIndex(function (p) { return p.id === id && p.ownerUserId === userId; });
    if (idx < 0) return { ok: false, error: 'not_found' };
    list[idx].status = status;
    list[idx].updatedAt = new Date().toISOString();
    setPublications(list);
    return { ok: true, publication: list[idx] };
  }

  function listPublications(filters) {
    var f = filters || {};
    var list = getPublications().filter(function (p) { return p.status !== 'deleted'; });
    if (f.status) list = list.filter(function (p) { return p.status === f.status; });
    if (f.ownerUserId) list = list.filter(function (p) { return p.ownerUserId === f.ownerUserId; });
    if (f.businessId) list = list.filter(function (p) { return p.businessId === f.businessId; });
    if (f.categoryId) list = list.filter(function (p) { return (p.categoryIds || []).indexOf(f.categoryId) !== -1; });
    if (f.subcategoryId) list = list.filter(function (p) { return (p.subcategoryIds || []).indexOf(f.subcategoryId) !== -1; });
    if (f.locationId) list = list.filter(function (p) { return p.locationId === f.locationId; });
    if (f.type) list = list.filter(function (p) { return p.type === f.type; });
    if (f.q) {
      var q = normalize(f.q);
      list = list.filter(function (p) {
        var hay = [text(p.title), text(p.description)].join(' ');
        return normalize(hay).indexOf(q) !== -1;
      });
    }
    list.sort(function (a, b) { return String(b.createdAt || '').localeCompare(String(a.createdAt || '')); });
    return list;
  }

  function listBusinesses(filters) {
    var f = filters || {};
    var list = getBusinesses().slice();
    if (f.categoryId) list = list.filter(function (b) { return (b.categoryIds || []).indexOf(f.categoryId) !== -1; });
    if (f.subcategoryId) list = list.filter(function (b) { return (b.subcategoryIds || []).indexOf(f.subcategoryId) !== -1; });
    if (f.locationId) list = list.filter(function (b) { return b.locationId === f.locationId; });
    if (f.entityType) list = list.filter(function (b) { return b.entityType === f.entityType; });
    if (f.q) {
      var q = normalize(f.q);
      list = list.filter(function (b) { return normalize([text(b.name), text(b.description)].join(' ')).indexOf(q) !== -1; });
    }
    return list;
  }

  function normalize(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  }
  function text(v) {
    if (v && typeof v === 'object') return (v.es || '') + ' ' + (v.en || '');
    return String(v || '');
  }

  function conversationIdFor(a,b,pubId){ return [String(a),String(b)].sort().join('__') + '__' + String(pubId||'general'); }
  function getOrCreateConversation(payload){
    var cid = conversationIdFor(payload.fromUserId, payload.toUserId, payload.publicationId || 'general');
    var list = getConversations();
    var c = list.find(function(x){ return x.id===cid; });
    if(!c){
      c = { id: cid, participantIds: [String(payload.fromUserId), String(payload.toUserId)].sort(), publicationId: payload.publicationId || '', businessId: payload.businessId || '', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), messages: [] };
      list.push(c); setConversations(list);
    }
    return c;
  }
  function sendMessage(payload){
    var from = String(payload.fromUserId||'');
    var to = String(payload.toUserId||'');
    var body = String(payload.body||'').trim();
    if(!from || !to || !body) return {ok:false,error:'missing_fields'};
    var list = getConversations();
    var cid = conversationIdFor(from,to,payload.publicationId||'general');
    var idx = list.findIndex(function(x){ return x.id===cid; });
    var c = idx>=0 ? list[idx] : { id: cid, participantIds: [from,to].sort(), publicationId: payload.publicationId||'', businessId: payload.businessId||'', createdAt:new Date().toISOString(), updatedAt:new Date().toISOString(), messages:[] };
    var msg = { id: uid('msg'), fromUserId: from, toUserId: to, body: body.slice(0,2000), createdAt: new Date().toISOString(), readBy: [from] };
    c.messages.push(msg); c.updatedAt = msg.createdAt; c.lastMessage = body.slice(0,140);
    if(idx>=0) list[idx]=c; else list.push(c);
    setConversations(list);
    return {ok:true, conversation:c, message:msg};
  }
  function listConversationsForUser(userId){
    var uidStr = String(userId||'');
    return getConversations().filter(function(c){ return (c.participantIds||[]).indexOf(uidStr)!==-1; })
      .sort(function(a,b){ return String(b.updatedAt||'').localeCompare(String(a.updatedAt||'')); });
  }
  function markConversationRead(conversationId, userId){
    var list=getConversations();
    var idx=list.findIndex(function(c){ return c.id===conversationId; });
    if(idx<0) return {ok:false};
    (list[idx].messages||[]).forEach(function(m){ m.readBy=m.readBy||[]; if(m.readBy.indexOf(userId)===-1) m.readBy.push(userId); });
    setConversations(list); return {ok:true};
  }
  function unreadCount(userId){
    var uidStr=String(userId||''), n=0;
    listConversationsForUser(uidStr).forEach(function(c){ (c.messages||[]).forEach(function(m){ if(m.toUserId===uidStr && (m.readBy||[]).indexOf(uidStr)===-1) n++; }); });
    return n;
  }

  ensureSeed();

  window.PC_STORE = {
    KEYS: KEYS,
    uid: uid,
    getUsers: getUsers,
    getBusinesses: getBusinesses,
    getPublications: getPublications,
    getBusinessById: getBusinessById,
    getPublicationById: getPublicationById,
    upsertBusiness: upsertBusiness,
    upsertPublication: upsertPublication,
    deletePublication: deletePublication,
    setPublicationStatus: setPublicationStatus,
    listPublications: listPublications,
    listBusinesses: listBusinesses,
    registerUser: registerUser,
    loginUser: loginUser,
    logoutUser: logoutUser,
    currentUser: currentUser,
    getConversations: getConversations,
    getOrCreateConversation: getOrCreateConversation,
    sendMessage: sendMessage,
    listConversationsForUser: listConversationsForUser,
    markConversationRead: markConversationRead,
    unreadCount: unreadCount
  };
})();
