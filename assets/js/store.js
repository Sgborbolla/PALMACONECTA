/**
 * PalmaConecta - Store con backend API + fallback localStorage.
 * Modo API: fuente principal. Modo local: solo fallback offline/demo.
 */
(function () {
  'use strict';

  var KEYS = {
    users: 'pc_users', session: 'pc_session', businesses: 'pc_businesses',
    publications: 'pc_publications', conversations: 'pc_conversations'
  };
  var data = window.PC_DATA || {};
  var API = window.PC_API || null;
  var useApi = false;
  var cache = { usersById: {}, businesses: [], publications: [], conversations: [], me: null, csrf: null };

  function safeParse(raw, fallback) { try { return raw ? JSON.parse(raw) : fallback; } catch (e) { return fallback; } }
  function load(key, fallback) { try { return safeParse(localStorage.getItem(key), fallback); } catch (e) { return fallback; } }
  function save(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {} }
  function uid(prefix) { return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8); }
  function normalizeUsername(u) { return String(u || '').trim().toLowerCase().replace(/\s+/g, ' '); }
  function normalize(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim(); }
  function text(v) { if (v && typeof v === 'object') return (v.es || '') + ' ' + (v.en || ''); return String(v || ''); }

  function ensureSeed() {
    if (!load(KEYS.businesses, null)) save(KEYS.businesses, (data.SEED_BUSINESSES || []).slice());
    if (!load(KEYS.publications, null)) save(KEYS.publications, (data.SEED_PUBLICATIONS || []).slice());
    if (!load(KEYS.users, null)) {
      save(KEYS.users, [
        { id: 'user-demo-1', name: 'Demo Taller', username: 'Demo Taller', usernameNorm: 'demo taller', email: '', password: 'demo1234', role: 'user' },
        { id: 'user-demo-2', name: 'Demo Café', username: 'Demo Café', usernameNorm: 'demo café', email: '', password: 'demo1234', role: 'user' }
      ]);
    }
    if (!load(KEYS.conversations, null)) save(KEYS.conversations, []);
  }

  function getUsersLocal() { return load(KEYS.users, []); }
  function getBusinesses() { return useApi ? cache.businesses : load(KEYS.businesses, []); }
  function setBusinesses(v) { if (!useApi) save(KEYS.businesses, v); cache.businesses = v; }
  function getPublications() { return useApi ? cache.publications : load(KEYS.publications, []); }
  function setPublications(v) { if (!useApi) save(KEYS.publications, v); cache.publications = v; }
  function getConversations() { return useApi ? cache.conversations : load(KEYS.conversations, []); }
  function setConversations(v) { if (!useApi) save(KEYS.conversations, v); cache.conversations = v; }
  function getSession() { return load(KEYS.session, null); }
  function setSession(v) { save(KEYS.session, v); }
  function clearSession() { try { localStorage.removeItem(KEYS.session); } catch (e) {} }

  function sanitizeUser(u) { if (!u) return null; return { id: u.id, name: u.name, username: u.username || u.name || '', email: u.email || '', role: u.role || 'user' }; }
  function currentUser() {
    if (useApi) return cache.me;
    var s = getSession(); if (!s || !s.userId) return null;
    var u = getUsersLocal().find(function (x) { return x.id === s.userId; });
    return sanitizeUser(u);
  }

  function rememberUsers(list) {
    (list || []).forEach(function (u) { if (u && u.id) cache.usersById[u.id] = sanitizeUser(u); });
  }
  function getUserById(id) {
    if (!id) return null;
    if (cache.usersById[id]) return cache.usersById[id];
    if (!useApi) {
      var u = getUsersLocal().find(function(x){ return x.id === id; });
      return u ? sanitizeUser(u) : null;
    }
    return null;
  }

  async function apiTry(path, opts) {
    if (!API) throw new Error('no_api');
    return API.req(path, opts);
  }

  async function init() {
    ensureSeed();
    if (!API) { useApi = false; return { ok: true, mode: 'local' }; }
    try {
      var me = await apiTry('/api/auth/me');
      useApi = true;
      cache.me = me.user ? sanitizeUser(me.user) : null;
      cache.csrf = me.csrf || null;
      if (cache.me) cache.usersById[cache.me.id] = cache.me;
      await refreshAll();
      return { ok: true, mode: 'api' };
    } catch (e) {
      useApi = false;
      return { ok: true, mode: 'local' };
    }
  }

  async function refreshAll() {
    if (!useApi) return;
    try {
      var reqs = [
        apiTry('/api/publications'),
        apiTry('/api/businesses'),
        cache.me ? apiTry('/api/conversations') : Promise.resolve({ items: [], users: {} })
      ];
      if (cache.me) reqs.push(apiTry('/api/publications?ownerUserId=' + encodeURIComponent(cache.me.id)));
      var res = await Promise.all(reqs);
      var pubs = res[0], biz = res[1], convos = res[2], mine = res[3];
      cache.publications = mergeById((pubs.items || []), (mine && mine.items) || []);
      cache.businesses = biz.items || [];
      cache.conversations = convos.items || [];
      rememberUsers(Object.values(convos.users || {}));
      rememberUsers((cache.publications || []).map(function(p){ return p.ownerUserId ? {id:p.ownerUserId, name:p.ownerName || 'Usuario', username:p.ownerName || 'Usuario', role:'user'} : null; }).filter(Boolean));
      rememberUsers((cache.businesses || []).map(function(b){ return b.ownerUserId ? {id:b.ownerUserId, name:b.ownerName || 'Usuario', username:b.ownerName || 'Usuario', role:'user'} : null; }).filter(Boolean));
    } catch (e) { /* keep cache */ }
  }

  function mergeById(base, extra) {
    var map = {};
    (base || []).forEach(function(x){ map[x.id]=x; });
    (extra || []).forEach(function(x){ map[x.id]=x; });
    return Object.keys(map).map(function(k){ return map[k]; });
  }

  async function refreshConversations() {
    if (!useApi || !cache.me) return;
    try {
      var r = await apiTry('/api/conversations');
      cache.conversations = r.items || [];
      rememberUsers(Object.values(r.users || {}));
    } catch (e) {}
  }

  function findUserByUsername(username) { var u = normalizeUsername(username); return getUsersLocal().find(function (x) { return normalizeUsername(x.username || x.email || '') === u; }) || null; }

  async function registerUser(payload) {
    var username = String(payload.username || '').trim();
    var password = String(payload.password || '');
    if (useApi) {
      try {
        var r = await apiTry('/api/auth/register', { method: 'POST', body: { username: username, password: password, phone: payload.phone || '' } });
        cache.me = sanitizeUser(r.user); cache.csrf = r.csrf || cache.csrf;
        if (cache.me) cache.usersById[cache.me.id] = cache.me;
        await refreshAll();
        return { ok: true, user: cache.me };
      } catch (e) { return { ok: false, error: (e.data && e.data.error) || 'server_error' }; }
    }
    var users = getUsersLocal();
    var usernameNorm = normalizeUsername(username);
    if (!usernameNorm || !password) return { ok: false, error: 'missing_fields' };
    if (usernameNorm.length < 3) return { ok: false, error: 'invalid_username' };
    if (password.length < 6) return { ok: false, error: 'weak_password' };
    if (findUserByUsername(usernameNorm)) return { ok: false, error: 'username_exists' };
    var user = { id: uid('user'), name: username, username: username, usernameNorm: usernameNorm, email: '', password: password, role: 'user', phone: String(payload.phone||'').trim(), createdAt: new Date().toISOString() };
    users.push(user); save(KEYS.users, users); setSession({ userId: user.id, createdAt: new Date().toISOString() });
    return { ok: true, user: sanitizeUser(user) };
  }

  async function loginUser(username, password) {
    if (useApi) {
      try {
        var r = await apiTry('/api/auth/login', { method: 'POST', body: { username: username, password: password } });
        cache.me = sanitizeUser(r.user); cache.csrf = r.csrf || cache.csrf;
        if (cache.me) cache.usersById[cache.me.id] = cache.me;
        await refreshAll();
        return { ok: true, user: cache.me };
      } catch (e) { return { ok: false, error: (e.data && e.data.error) || 'invalid_credentials' }; }
    }
    var user = findUserByUsername(username);
    if (!user || String(user.password) !== String(password)) return { ok: false, error: 'invalid_credentials' };
    setSession({ userId: user.id, createdAt: new Date().toISOString() });
    return { ok: true, user: sanitizeUser(user) };
  }

  async function logoutUser() {
    if (useApi) { try { await apiTry('/api/auth/logout', { method: 'POST' }); } catch(e){} cache.me = null; cache.csrf = null; cache.conversations = []; cache.usersById = {}; }
    clearSession();
    return { ok: true };
  }

  async function changePassword(currentPassword, newPassword) {
    if (useApi) {
      try { await apiTry('/api/auth/change-password', { method:'POST', body:{ currentPassword: currentPassword, newPassword: newPassword } }); return { ok:true }; }
      catch(e){ return { ok:false, error:(e.data&&e.data.error)||'server_error' }; }
    }
    var me = currentUser(); if(!me) return {ok:false,error:'auth_required'};
    var users = getUsersLocal(); var idx = users.findIndex(function(u){ return u.id===me.id; });
    if (idx<0) return {ok:false,error:'not_found'};
    if (String(users[idx].password) !== String(currentPassword)) return {ok:false,error:'invalid_credentials'};
    if (String(newPassword||'').length < 6) return {ok:false,error:'weak_password'};
    users[idx].password = String(newPassword); save(KEYS.users, users); return {ok:true};
  }

  function getBusinessById(id) { return getBusinesses().find(function (b) { return b.id === id; }) || null; }
  function getPublicationById(id) { return getPublications().find(function (p) { return p.id === id; }) || null; }

  async function upsertBusiness(biz) {
    if (useApi) {
      var r = await apiTry('/api/businesses/mine', { method: 'POST', body: biz });
      await refreshAll(); return r.item;
    }
    var list = getBusinesses(); var idx = list.findIndex(function (b) { return b.id === biz.id; });
    if (idx >= 0) list[idx] = biz; else list.push(biz); save(KEYS.businesses, list); cache.businesses = list; return biz;
  }
  async function upsertPublication(pub) {
    if (useApi) {
      var exists = getPublicationById(pub.id);
      var path = exists ? '/api/publications/' + encodeURIComponent(pub.id) : '/api/publications';
      var method = exists ? 'PATCH' : 'POST';
      var r = await apiTry(path, { method: method, body: pub });
      await refreshAll(); return r.item;
    }
    var list = getPublications(); var idx = list.findIndex(function (p) { return p.id === pub.id; });
    if (idx >= 0) list[idx] = pub; else list.push(pub); save(KEYS.publications, list); cache.publications = list; return pub;
  }
  async function deletePublication(id, userId) {
    if (useApi) { try { await apiTry('/api/publications/' + encodeURIComponent(id), { method: 'DELETE' }); await refreshAll(); return { ok: true }; } catch(e){ return {ok:false,error:(e.data&&e.data.error)||'server_error'}; } }
    var list = getPublications(); var idx = list.findIndex(function (p) { return p.id === id && p.ownerUserId === userId; });
    if (idx < 0) return { ok: false, error: 'not_found' };
    list[idx].status = 'deleted'; list[idx].updatedAt = new Date().toISOString(); save(KEYS.publications, list); cache.publications = list; return { ok: true };
  }
  async function setPublicationStatus(id, userId, status) {
    var allowed = (data.PUBLICATION_STATUSES || ['active', 'paused', 'sold', 'deleted']);
    if (allowed.indexOf(status) === -1) return { ok: false, error: 'bad_status' };
    if (useApi) {
      var pub = getPublicationById(id); if (!pub) return {ok:false,error:'not_found'};
      try { await apiTry('/api/publications/' + encodeURIComponent(id), { method:'PATCH', body: Object.assign({}, pub, {status: status}) }); await refreshAll(); return {ok:true}; } catch(e){ return {ok:false,error:(e.data&&e.data.error)||'server_error'}; }
    }
    var list = getPublications(); var idx = list.findIndex(function (p) { return p.id === id && p.ownerUserId === userId; });
    if (idx < 0) return { ok: false, error: 'not_found' };
    list[idx].status = status; list[idx].updatedAt = new Date().toISOString(); save(KEYS.publications, list); cache.publications = list; return { ok: true, publication: list[idx] };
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
      list = list.filter(function (p) { var hay = [text(p.title), text(p.description)].join(' '); return normalize(hay).indexOf(q) !== -1; });
    }
    list.sort(function (a, b) { return String(b.createdAt || '').localeCompare(String(a.createdAt || '')); });
    return list;
  }
  function listBusinesses(filters) {
    var f = filters || {}; var list = getBusinesses().slice();
    if (f.categoryId) list = list.filter(function (b) { return (b.categoryIds || []).indexOf(f.categoryId) !== -1; });
    if (f.subcategoryId) list = list.filter(function (b) { return (b.subcategoryIds || []).indexOf(f.subcategoryId) !== -1; });
    if (f.locationId) list = list.filter(function (b) { return b.locationId === f.locationId; });
    if (f.entityType) list = list.filter(function (b) { return b.entityType === f.entityType; });
    if (f.q) { var q = normalize(f.q); list = list.filter(function (b) { return normalize([text(b.name), text(b.description)].join(' ')).indexOf(q) !== -1; }); }
    return list;
  }

  function conversationIdFor(a,b,pubId){ return [String(a),String(b)].sort().join('__') + '__' + String(pubId||'general'); }
  function getOrCreateConversation(payload){
    var cid = conversationIdFor(payload.fromUserId, payload.toUserId, payload.publicationId || 'general');
    var list = getConversations(); var c = list.find(function(x){ return x.id===cid; });
    if(!c){ c = { id: cid, participantIds: [String(payload.fromUserId), String(payload.toUserId)].sort(), publicationId: payload.publicationId || '', businessId: payload.businessId || '', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), messages: [] }; list.push(c); if(!useApi) save(KEYS.conversations, list); }
    return c;
  }
  async function sendMessage(payload){
    var from = String(payload.fromUserId||''); var to = String(payload.toUserId||''); var body = String(payload.body||'').trim();
    if(!from || !to || !body) return {ok:false,error:'missing_fields'};
    if (useApi) {
      try { await apiTry('/api/messages', { method:'POST', body: { toUserId: to, body: body, publicationId: payload.publicationId||'', businessId: payload.businessId||'' } }); await refreshConversations(); return {ok:true}; }
      catch(e){ return {ok:false,error:(e.data&&e.data.error)||'server_error'}; }
    }
    var list = getConversations(); var cid = conversationIdFor(from,to,payload.publicationId||'general');
    var idx = list.findIndex(function(x){ return x.id===cid; });
    var c = idx>=0 ? list[idx] : { id: cid, participantIds: [from,to].sort(), publicationId: payload.publicationId||'', businessId: payload.businessId||'', createdAt:new Date().toISOString(), updatedAt:new Date().toISOString(), messages:[] };
    var msg = { id: uid('msg'), fromUserId: from, toUserId: to, body: body.slice(0,2000), createdAt: new Date().toISOString(), readBy: [from] };
    c.messages.push(msg); c.updatedAt = msg.createdAt; c.lastMessage = body.slice(0,140);
    if(idx>=0) list[idx]=c; else list.push(c); save(KEYS.conversations, list); return {ok:true, conversation:c, message:msg};
  }
  function listConversationsForUser(userId){
    var uidStr = String(userId||'');
    return getConversations().filter(function(c){ return (c.participantIds||[]).indexOf(uidStr)!==-1; }).sort(function(a,b){ return String(b.updatedAt||'').localeCompare(String(a.updatedAt||'')); });
  }
  async function markConversationRead(conversationId, userId){
    if (useApi) { try { await apiTry('/api/conversations/'+encodeURIComponent(conversationId)+'/read',{method:'POST'}); await refreshConversations(); } catch(e){} return {ok:true}; }
    var list=getConversations(); var idx=list.findIndex(function(c){ return c.id===conversationId; }); if(idx<0) return {ok:false};
    (list[idx].messages||[]).forEach(function(m){ m.readBy=m.readBy||[]; if(m.readBy.indexOf(userId)===-1) m.readBy.push(userId); });
    save(KEYS.conversations, list); return {ok:true};
  }
  function unreadCount(userId){
    var uidStr=String(userId||''), n=0;
    listConversationsForUser(uidStr).forEach(function(c){ (c.messages||[]).forEach(function(m){ if(m.toUserId===uidStr && (m.readBy||[]).indexOf(uidStr)===-1) n++; }); });
    return n;
  }

  async function uploadImage(file) {
    if (!useApi) return { ok:false, error:'no_backend' };
    var fd = new FormData(); fd.append('file', file);
    try { var r = await apiTry('/api/uploads', { method:'POST', body: fd }); return { ok:true, url: r.url }; } catch(e){ return {ok:false, error:(e.data&&e.data.error)||'upload_error'}; }
  }
  async function createReport(payload) {
    if (!useApi) return { ok:false, error:'no_backend' };
    try { var r = await apiTry('/api/reports', { method:'POST', body: payload }); return r; } catch(e){ return {ok:false,error:(e.data&&e.data.error)||'server_error'}; }
  }

  ensureSeed();

  window.PC_STORE = {
    KEYS: KEYS, uid: uid, init: init, refreshAll: refreshAll, refreshConversations: refreshConversations,
    useApi: function(){ return useApi; },
    getUsers: function(){ return useApi ? Object.values(cache.usersById) : getUsersLocal().map(sanitizeUser); },
    getUserById: getUserById,
    getBusinesses: getBusinesses, getPublications: getPublications,
    getBusinessById: getBusinessById, getPublicationById: getPublicationById,
    upsertBusiness: upsertBusiness, upsertPublication: upsertPublication, deletePublication: deletePublication,
    setPublicationStatus: setPublicationStatus, listPublications: listPublications, listBusinesses: listBusinesses,
    registerUser: registerUser, loginUser: loginUser, logoutUser: logoutUser, changePassword: changePassword, currentUser: currentUser,
    getConversations: getConversations, getOrCreateConversation: getOrCreateConversation,
    sendMessage: sendMessage, listConversationsForUser: listConversationsForUser, markConversationRead: markConversationRead, unreadCount: unreadCount,
    uploadImage: uploadImage, createReport: createReport
  };
})();
