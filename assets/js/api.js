/**
 * PalmaConecta - API client (fetch). Used by store.js when backend is available.
 */
(function(){
  'use strict';
  var BASE = '';
  var csrf = null;
  function getCsrf(){ return csrf; }
  function setCsrf(v){ csrf = v; }
  async function req(path, opts){
    opts = opts || {};
    var headers = Object.assign({'Accept':'application/json'}, opts.headers||{});
    var method = (opts.method||'GET').toUpperCase();
    var body = opts.body;
    if(body && !(body instanceof FormData) && typeof body !== 'string'){
      headers['Content-Type']='application/json'; body = JSON.stringify(body);
    }
    if(method!=='GET' && method!=='HEAD'){ if(csrf) headers['X-CSRF-Token']=csrf; }
    var res = await fetch(BASE+path, {method:method, headers:headers, body:body, credentials:'same-origin'});
    var data = null;
    try{ data = await res.json(); }catch(e){ data = {ok:false,error:'invalid_response'}; }
    if(data && data.csrf) csrf = data.csrf;
    if(!res.ok) {
      var err = new Error((data && (data.error||data.message)) || ('HTTP '+res.status));
      err.status=res.status; err.data=data; throw err;
    }
    return data;
  }
  window.PC_API = { req:req, getCsrf:getCsrf, setCsrf:setCsrf };
})();
