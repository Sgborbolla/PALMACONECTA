/**
 * PalmaConecta - Capa de UI compartida para marketplace, detalle, cuenta y auth.
 * Implementa pendientes 1-7 en modo frontend (localStorage) listo para conectar backend.
 */
(function () {
  'use strict';

  var DATA = window.PC_DATA;
  var STORE = window.PC_STORE;
  if (!DATA || !STORE) return;
  var BASE = (window.PC_BASE || '').replace(/\/$/, '');
  function u(path){ return BASE + path; }

  var LANG_KEY = 'palma_lang';
  function lang() {
    var l = (document.documentElement.lang || '').toLowerCase();
    if (l === 'en' || l === 'es') return l;
    try { var s = localStorage.getItem(LANG_KEY); if (s === 'en' || s === 'es') return s; } catch (e) {}
    return 'es';
  }
  function t(es, en) { return lang() === 'en' ? (en || es) : es; }
  function txt(v) {
    if (v && typeof v === 'object') return v[lang()] || v.es || v.en || '';
    return v == null ? '' : String(v);
  }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function normalize(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  }
  function qs(sel, root) { return (root || document).querySelector(sel); }
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function getParam(name) { try { return new URL(window.location.href).searchParams.get(name) || ''; } catch (e) { return ''; } }
  function setParams(obj) {
    var u = new URL(window.location.href);
    Object.keys(obj).forEach(function (k) {
      var v = obj[k];
      if (v === null || v === undefined || v === '') u.searchParams.delete(k);
      else u.searchParams.set(k, v);
    });
    history.replaceState(null, '', u.toString());
  }
  function fmtPrice(p) {
    if (!p) return t('Precio no disponible', 'Price unavailable');
    if (p.label) return txt(p.label);
    if (p.amount == null || p.amount === '') return t('A convenir', 'Negotiable');
    var n = Number(p.amount);
    var amount = (isFinite(n) && Math.round(n * 100) % 100 !== 0) ? n.toFixed(2) : String(isFinite(n) ? Math.round(n * 100) / 100 : p.amount);
    var cur = (p.currency === 'USD') ? 'USD' : 'CUP';
    return amount + ' ' + cur;
  }
  function fmtDateTime(iso) {
    try {
      var d = new Date(iso);
      if (isNaN(d.getTime())) return iso || '';
      return d.toLocaleString(undefined, {year:'numeric',month:'2-digit',day:'2-digit',hour:'numeric',minute:'2-digit',hour12:true});
    } catch (e) { return iso || ''; }
  }
  function catById(id) { return DATA.CATEGORIES.find(function (c) { return c.id === id; }) || null; }
  function subById(catId, subId) {
    var c = catById(catId); if (!c) return null;
    return (c.subcategories || []).find(function (s) { return s.id === subId; }) || null;
  }
  function locById(id) { return DATA.LOCATIONS.find(function (l) { return l.id === id; }) || null; }
  function businessById(id) { return STORE.getBusinessById(id); }

  function placeholderImg(icon) {
    return '<div class="pc-thumb pc-thumb-placeholder" aria-hidden="true"><span>' + esc(icon || '📦') + '</span></div>';
  }
  function thumbHTML(pub) {
    var img = (pub.images && pub.images[0]) ? pub.images[0] : '';
    var icon = (catById((pub.categoryIds || [])[0]) || {}).icon || '📦';
    if (img) return '<div class="pc-thumb"><img src="' + esc(img) + '" alt=""></div>';
    return placeholderImg(icon);
  }

  function statusLabel(s) {
    var map = { active: [ 'Activa', 'Active' ], paused: [ 'Pausada', 'Paused' ], sold: [ 'Vendida', 'Sold' ], deleted: [ 'Eliminada', 'Deleted' ] };
    var v = map[s] || [s, s];
    return t(v[0], v[1]);
  }

  function publicationCard(pub, opts) {
    opts = opts || {};
    var cat = catById((pub.categoryIds || [])[0]);
    var loc = locById(pub.locationId);
    var biz = pub.businessId ? businessById(pub.businessId) : null;
    var href = u('/pages/publication.html?id=' + encodeURIComponent(pub.id));
    var back = opts.back ? '&back=' + encodeURIComponent(opts.back) : '';
    return '<article class="pc-card" data-pub-id="' + esc(pub.id) + '">' +
      '<a class="pc-card-link" href="' + href + back + '" aria-label="' + esc(txt(pub.title)) + '">' +
        thumbHTML(pub) +
        '<div class="pc-card-body">' +
          '<div class="pc-card-meta">' +
            '<span class="pc-badge">' + esc(cat ? txt(cat.name) : t('Publicación', 'Listing')) + '</span>' +
            (pub.status && pub.status !== 'active' ? '<span class="pc-badge pc-badge-muted">' + esc(statusLabel(pub.status)) + '</span>' : '') +
          '</div>' +
          '<h3 class="pc-card-title">' + esc(txt(pub.title)) + '</h3>' +
          '<p class="pc-card-price">' + esc(fmtPrice(pub.price)) + '</p>' +
          '<p class="pc-card-desc">' + esc(txt(pub.description)).slice(0, 110) + '</p>' +
          '<p class="pc-card-loc">📍 ' + esc(loc ? txt(loc.name) : 'Palma Soriano') + (biz ? ' · 🏪 ' + esc(txt(biz.name)) : '') + '</p>' +
        '</div>' +
      '</a>' +
    '</article>';
  }

  function businessCard(biz) {
    var cat = catById((biz.categoryIds || [])[0]);
    var loc = locById(biz.locationId);
    var href = u('/pages/business.html?id=' + encodeURIComponent(biz.id));
    var icon = cat ? cat.icon : '🏪';
    return '<article class="pc-card pc-card-business">' +
      '<a class="pc-card-link" href="' + href + '">' +
        (biz.logo ? '<div class="pc-thumb"><img src="' + esc(biz.logo) + '" alt=""></div>' : placeholderImg(icon)) +
        '<div class="pc-card-body">' +
          '<div class="pc-card-meta"><span class="pc-badge">' + esc(cat ? txt(cat.name) : t('Negocio', 'Business')) + '</span></div>' +
          '<h3 class="pc-card-title">' + esc(txt(biz.name)) + '</h3>' +
          '<p class="pc-card-desc">' + esc(txt(biz.description)).slice(0, 110) + '</p>' +
          '<p class="pc-card-loc">📍 ' + esc(loc ? txt(loc.name) : 'Palma Soriano') + '</p>' +
        '</div>' +
      '</a>' +
    '</article>';
  }

  function renderGrid(container, items, renderer, emptyHTML) {
    if (!container) return;
    if (!items.length) { container.innerHTML = emptyHTML; return; }
    container.innerHTML = '<div class="pc-grid">' + items.map(renderer).join('') + '</div>';
  }

  function emptyState(title, text, ctaHref, ctaLabel) {
    return '<div class="empty-state" role="status">' +
      '<div class="empty-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg></div>' +
      '<h3>' + esc(title) + '</h3><p>' + esc(text) + '</p>' +
      (ctaHref ? '<a class="btn btn-primary contact-button" href="' + esc(ctaHref) + '">' + esc(ctaLabel) + '</a>' : '') +
    '</div>';
  }

  // ---- Home / marketplace sections ----
  function initHomeMarketplace() {
    var latest = qs('#latest-publications');
    var featuredBiz = qs('#featured-businesses');
    if (latest) {
      var pubs = STORE.listPublications({ status: 'active' }).slice(0, 6);
      renderGrid(latest, pubs, function (p) { return publicationCard(p, { back: window.location.pathname + '#publicaciones' }); },
        emptyState(t('Todavía no hay anuncios publicados', 'No listings published yet'), t('Sé el primero en publicar. Cuando haya anuncios reales, aparecerán aquí.', 'Be the first to post! Real listings will appear here.'), u('/account/register/index.html'), t('Publicar ahora', 'Post now')));
    }
    if (featuredBiz) {
      var biz = STORE.listBusinesses({}).slice(0, 3);
      renderGrid(featuredBiz, biz, businessCard,
        emptyState(t('Aún no hay negocios publicados', 'No businesses published yet'), t('Cuando los negocios reales creen su perfil, aparecerán aquí.', 'When real businesses create their profile, they will appear here.'), u('/account/register/index.html'), t('Publicar mi negocio', 'Post my business')));
    }
  }

  // ---- Category page with subcategories & filters ----
  function initCategoryPage() {
    var host = qs('#category-page');
    if (!host) return;
    var catId = getParam('cat') || getParam('category');
    var cat = catById(catId);
    var title = qs('#category-title');
    var desc = qs('#category-desc');
    var subsWrap = qs('#subcategory-chips');
    var listWrap = qs('#category-results');
    var qInput = qs('#cat-q');
    var locSel = qs('#cat-location');
    var subSel = qs('#cat-subcategory');
    var clearBtn = qs('#cat-clear');

    if (!cat) {
      if (title) title.textContent = t('Categoría no encontrada', 'Category not found');
      if (listWrap) listWrap.innerHTML = emptyState(t('Categoría no encontrada', 'Category not found'), t('Vuelve al directorio para explorar categorías disponibles.', 'Go back to the directory to explore available categories.'), u('/pages/categories.html'), t('Ver categorías', 'View categories'));
      return;
    }
    if (title) title.textContent = txt(cat.name);
    if (desc) desc.textContent = t('Explora publicaciones y negocios de esta categoría. Filtra por subcategoría, ubicación o búsqueda.', 'Explore listings and businesses in this category. Filter by subcategory, location, or search.');

    if (locSel) {
      locSel.innerHTML = '<option value="">' + esc(t('Todas las ubicaciones', 'All locations')) + '</option>' +
        DATA.LOCATIONS.map(function (l) { return '<option value="' + esc(l.id) + '">' + esc(txt(l.name)) + '</option>'; }).join('');
    }
    if (subSel) {
      subSel.innerHTML = '<option value="">' + esc(t('Todas las subcategorías', 'All subcategories')) + '</option>' +
        (cat.subcategories || []).map(function (s) { return '<option value="' + esc(s.id) + '">' + esc(txt(s.name)) + '</option>'; }).join('');
    }
    if (subsWrap) {
      subsWrap.innerHTML = '<button type="button" class="pc-chip is-active" data-sub="">' + esc(t('Todas', 'All')) + '</button>' +
        (cat.subcategories || []).map(function (s) { return '<button type="button" class="pc-chip" data-sub="' + esc(s.id) + '">' + esc(txt(s.name)) + '</button>'; }).join('');
    }

    var state = { sub: getParam('sub'), q: getParam('q'), loc: getParam('loc') };
    if (qInput && state.q) qInput.value = state.q;
    if (subSel && state.sub) subSel.value = state.sub;
    if (locSel && state.loc) locSel.value = state.loc;

    function syncChips() {
      qsa('.pc-chip[data-sub]').forEach(function (b) { b.classList.toggle('is-active', (b.getAttribute('data-sub') || '') === (state.sub || '')); });
    }

    function render() {
      syncChips();
      setParams({ cat: cat.id, sub: state.sub, q: state.q, loc: state.loc });
      var pubs = STORE.listPublications({ status: 'active', categoryId: cat.id, subcategoryId: state.sub || undefined, locationId: state.loc || undefined, q: state.q || undefined });
      var biz = STORE.listBusinesses({ categoryId: cat.id, subcategoryId: state.sub || undefined, locationId: state.loc || undefined, q: state.q || undefined });
      var back = window.location.pathname + window.location.search;
      var html = '';
      html += '<div class="pc-results-block"><div class="pc-results-head"><h2>' + esc(t('Publicaciones', 'Listings')) + '</h2><span class="pc-count">' + pubs.length + '</span></div>';
      html += pubs.length ? '<div class="pc-grid">' + pubs.map(function (p) { return publicationCard(p, { back: back }); }).join('') + '</div>' : emptyState(t('No hay publicaciones en este filtro', 'No listings for this filter'), t('Prueba otra subcategoría, ubicación o búsqueda.', 'Try another subcategory, location, or search.'), '', '');
      html += '</div>';
      html += '<div class="pc-results-block"><div class="pc-results-head"><h2>' + esc(t('Negocios', 'Businesses')) + '</h2><span class="pc-count">' + biz.length + '</span></div>';
      html += biz.length ? '<div class="pc-grid">' + biz.map(businessCard).join('') + '</div>' : emptyState(t('No hay negocios en este filtro', 'No businesses for this filter'), t('Cuando se registren negocios en esta categoría, aparecerán aquí.', 'When businesses register in this category, they will appear here.'), u('/account/register/index.html'), t('Registrar negocio', 'Register business'));
      html += '</div>';
      listWrap.innerHTML = html;
    }

    qsa('.pc-chip[data-sub]').forEach(function (b) { b.addEventListener('click', function () { state.sub = b.getAttribute('data-sub') || ''; if (subSel) subSel.value = state.sub; render(); }); });
    if (subSel) subSel.addEventListener('change', function () { state.sub = subSel.value; render(); });
    if (locSel) locSel.addEventListener('change', function () { state.loc = locSel.value; render(); });
    if (qInput) qInput.addEventListener('input', function () { state.q = qInput.value.trim(); render(); });
    if (clearBtn) clearBtn.addEventListener('click', function () { state.sub = ''; state.q = ''; state.loc = ''; if (qInput) qInput.value = ''; if (subSel) subSel.value = ''; if (locSel) locSel.value = ''; render(); });
    render();
  }

  // ---- Publication detail ----
  function initPublicationDetail() {
    var host = qs('#publication-detail');
    if (!host) return;
    var id = getParam('id');
    var pub = STORE.getPublicationById(id);
    if (!pub || pub.status === 'deleted') {
      host.innerHTML = emptyState(t('Publicación no encontrada', 'Listing not found'), t('Puede haber sido eliminada o no estar disponible.', 'It may have been deleted or is unavailable.'), u('/index.html'), t('Volver al inicio', 'Back to home'));
      return;
    }
    var cat = catById((pub.categoryIds || [])[0]);
    var sub = subById((pub.categoryIds || [])[0], (pub.subcategoryIds || [])[0]);
    var loc = locById(pub.locationId);
    var biz = pub.businessId ? businessById(pub.businessId) : null;
    var contact = pub.contact || {};
    var wa = (contact.whatsapp || '').replace(/[^\d+]/g, '');
    var tel = (contact.phone || '').replace(/[^\d+]/g, '');
    var back = getParam('back') || u('/index.html');

    var current = STORE.currentUser();
    var canMsg = current && current.id !== pub.ownerUserId;
    host.innerHTML =
      '<div class="pc-detail">' +
        '<div class="pc-detail-top">' +
          '<a class="btn btn-secondary pc-back" href="' + esc(back) + '" id="pc-back-btn">← ' + esc(t('Volver', 'Back')) + '</a>' +
        '</div>' +
        '<div class="pc-detail-layout">' +
          '<div class="pc-detail-media">' + thumbHTML(pub) + '</div>' +
          '<div class="pc-detail-info">' +
            '<div class="pc-card-meta">' +
              '<span class="pc-badge">' + esc(cat ? txt(cat.name) : t('Publicación', 'Listing')) + '</span>' +
              (sub ? '<span class="pc-badge pc-badge-muted">' + esc(txt(sub.name)) + '</span>' : '') +
              (pub.status !== 'active' ? '<span class="pc-badge pc-badge-muted">' + esc(statusLabel(pub.status)) + '</span>' : '') +
            '</div>' +
            '<h1 class="pc-detail-title">' + esc(txt(pub.title)) + '</h1>' +
            '<p class="pc-detail-price">' + esc(fmtPrice(pub.price)) + '</p>' +
            '<p class="pc-detail-desc">' + esc(txt(pub.description)) + '</p>' +
            '<dl class="pc-detail-dl">' +
              '<dt>' + esc(t('Ubicación', 'Location')) + '</dt><dd>' + esc(loc ? txt(loc.name) : 'Palma Soriano') + '</dd>' +
              '<dt>' + esc(t('Categoría', 'Category')) + '</dt><dd>' + esc(cat ? txt(cat.name) : '-') + (sub ? ' / ' + esc(txt(sub.name)) : '') + '</dd>' +
              '<dt>' + esc(t('Vendedor / Negocio', 'Seller / Business')) + '</dt><dd>' + (biz ? '<a href="' + esc(u('/pages/business.html?id=' + encodeURIComponent(biz.id))) + '">' + esc(txt(biz.name)) + '</a>' : esc(t('Particular', 'Individual'))) + '</dd>' +
            '</dl>' +
            '<div class="pc-contact-actions">' +
              (tel ? '<a class="btn btn-primary contact-button pc-btn-call" href="tel:' + esc(tel) + '"><svg class="pc-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.95 10.7a19.79 19.79 0 01-3.07-8.67A2 2 0 012.86 0h3a2 2 0 012 1.72c.13 1 .37 1.98.72 2.92a2 2 0 01-.45 2.11L6.91 7.96a16 16 0 006.13 6.13l1.21-1.22a2 2 0 012.11-.45c.94.35 1.92.59 2.92.72A2 2 0 0122 16.92z"/></svg><span>' + esc(t('Llamar', 'Call')) + '</span></a>' : '') +
              (wa ? '<a class="btn btn-secondary contact-button pc-btn-wa" href="https://wa.me/' + esc(wa.replace(/^\+/, '')) + '" target="_blank" rel="noopener"><svg class="pc-icon" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M20.52 3.48A11.94 11.94 0 0012.03 0C5.4 0 .02 5.37.02 12c0 2.11.55 4.17 1.6 5.99L0 24l6.17-1.62A11.95 11.95 0 0012.03 24C18.65 24 24 18.63 24 12c0-3.2-1.24-6.21-3.48-8.52zM12.03 21.8a9.8 9.8 0 01-4.99-1.37l-.36-.21-3.66.96.98-3.57-.23-.37A9.77 9.77 0 012.24 12c0-5.4 4.39-9.78 9.79-9.78 2.61 0 5.06 1.02 6.9 2.86a9.7 9.7 0 012.86 6.92c0 5.4-4.39 9.8-9.76 9.8zm5.36-7.34c-.29-.15-1.73-.86-2-.95-.27-.1-.46-.15-.66.15-.2.29-.76.95-.93 1.14-.17.2-.34.22-.63.07-.29-.15-1.23-.45-2.35-1.45-.87-.77-1.45-1.72-1.62-2.01-.17-.29-.02-.45.13-.6.13-.13.29-.34.44-.51.15-.17.2-.29.29-.49.1-.2.05-.37-.02-.52-.07-.15-.66-1.59-.9-2.18-.24-.58-.48-.5-.66-.51h-.56c-.2 0-.52.07-.79.37-.27.29-1.04 1.02-1.04 2.49s1.07 2.89 1.22 3.09c.15.2 2.1 3.21 5.08 4.5.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.09 1.73-.71 1.98-1.39.24-.68.24-1.27.17-1.39-.07-.12-.27-.2-.56-.35z"/></svg><span>WhatsApp</span></a>' : '') +
              (canMsg ? '<button type="button" class="btn btn-secondary contact-button" data-contact-seller data-pub-id="' + esc(pub.id) + '" data-owner-id="' + esc(pub.ownerUserId) + '" data-biz-id="' + esc(pub.businessId || '') + '">✉ ' + esc(t('Enviar mensaje', 'Send message')) + '</button>' : '') +
              (!current ? '<a class="btn btn-secondary contact-button" href="' + esc(u('/account/login/index.html?next=' + encodeURIComponent(location.pathname + location.search))) + '">✉ ' + esc(t('Enviar mensaje', 'Send message')) + '</a>' : '') +
              (!tel && !wa && !canMsg && current ? '<span class="pc-muted">' + esc(t('Usa los mensajes internos para contactar.', 'Use internal messages to contact.')) + '</span>' : '') +
            '</div>' +
            '<p class="pc-note">' + esc(t('Sin carrito, sin pagos en línea ni comisiones. Contacto directo.', 'No cart, no online payments, no commissions. Direct contact.')) + '</p>' +
            (current ? '<button type="button" class="btn btn-secondary pc-small pc-report-btn" id="report-pub-btn">' + esc(t('Reportar', 'Report')) + '</button>' : '') +
          '</div>' +
        '</div>' +
      '</div>';
    initContactSeller();
    var rb=qs('#report-pub-btn');
    if(rb) rb.addEventListener('click', function(){ openReportModal('publication', pub.id); });
  }

  // ---- Business detail ----
  function initBusinessDetail() {
    var host = qs('#business-detail');
    if (!host) return;
    var id = getParam('id');
    var biz = businessById(id);
    if (!biz) {
      host.innerHTML = emptyState(t('Negocio no encontrado', 'Business not found'), t('El perfil no está disponible.', 'The profile is unavailable.'), u('/pages/businesses.html'), t('Ver negocios', 'View businesses'));
      return;
    }
    var cat = catById((biz.categoryIds || [])[0]);
    var loc = locById(biz.locationId);
    var pubs = STORE.listPublications({ businessId: biz.id, status: 'active' });
    var tel = (biz.phone || '').replace(/[^\d+]/g, '');
    var wa = (biz.whatsapp || '').replace(/[^\d+]/g, '');
    host.innerHTML =
      '<div class="pc-detail">' +
        '<div class="pc-detail-top"><a class="btn btn-secondary pc-back" href="' + esc(u('/pages/businesses.html')) + '">← ' + esc(t('Volver', 'Back')) + '</a></div>' +
        '<div class="pc-business-header">' +
          '<div class="pc-business-logo">' + (biz.logo ? '<img src="' + esc(biz.logo) + '" alt="">' : '<span>' + esc(cat ? cat.icon : '🏪') + '</span>') + '</div>' +
          '<div>' +
            '<h1 class="pc-detail-title">' + esc(txt(biz.name)) + '</h1>' +
            '<p class="pc-detail-desc">' + esc(txt(biz.description)) + '</p>' +
            '<p class="pc-card-loc">📍 ' + esc(loc ? txt(loc.name) : 'Palma Soriano') + (cat ? ' · ' + esc(txt(cat.name)) : '') + '</p>' +
            '<div class="pc-contact-actions">' +
              (tel ? '<a class="btn btn-primary contact-button pc-btn-call" href="tel:' + esc(tel) + '"><svg class="pc-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.95 10.7a19.79 19.79 0 01-3.07-8.67A2 2 0 012.86 0h3a2 2 0 012 1.72c.13 1 .37 1.98.72 2.92a2 2 0 01-.45 2.11L6.91 7.96a16 16 0 006.13 6.13l1.21-1.22a2 2 0 012.11-.45c.94.35 1.92.59 2.92.72A2 2 0 0122 16.92z"/></svg><span>' + esc(t('Llamar', 'Call')) + '</span></a>' : '') +
              (wa ? '<a class="btn btn-secondary contact-button pc-btn-wa" href="https://wa.me/' + esc(wa.replace(/^\+/, '')) + '" target="_blank" rel="noopener"><svg class="pc-icon" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M20.52 3.48A11.94 11.94 0 0012.03 0C5.4 0 .02 5.37.02 12c0 2.11.55 4.17 1.6 5.99L0 24l6.17-1.62A11.95 11.95 0 0012.03 24C18.65 24 24 18.63 24 12c0-3.2-1.24-6.21-3.48-8.52zM12.03 21.8a9.8 9.8 0 01-4.99-1.37l-.36-.21-3.66.96.98-3.57-.23-.37A9.77 9.77 0 012.24 12c0-5.4 4.39-9.78 9.79-9.78 2.61 0 5.06 1.02 6.9 2.86a9.7 9.7 0 012.86 6.92c0 5.4-4.39 9.8-9.76 9.8zm5.36-7.34c-.29-.15-1.73-.86-2-.95-.27-.1-.46-.15-.66.15-.2.29-.76.95-.93 1.14-.17.2-.34.22-.63.07-.29-.15-1.23-.45-2.35-1.45-.87-.77-1.45-1.72-1.62-2.01-.17-.29-.02-.45.13-.6.13-.13.29-.34.44-.51.15-.17.2-.29.29-.49.1-.2.05-.37-.02-.52-.07-.15-.66-1.59-.9-2.18-.24-.58-.48-.5-.66-.51h-.56c-.2 0-.52.07-.79.37-.27.29-1.04 1.02-1.04 2.49s1.07 2.89 1.22 3.09c.15.2 2.1 3.21 5.08 4.5.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.09 1.73-.71 1.98-1.39.24-.68.24-1.27.17-1.39-.07-.12-.27-.2-.56-.35z"/></svg><span>WhatsApp</span></a>' : '') +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="pc-results-block"><div class="pc-results-head"><h2>' + esc(t('Publicaciones del negocio', 'Business listings')) + '</h2><span class="pc-count">' + pubs.length + '</span></div>' +
          (pubs.length ? '<div class="pc-grid">' + pubs.map(function (p) { return publicationCard(p, { back: window.location.pathname + window.location.search }); }).join('') + '</div>' : emptyState(t('Este negocio aún no tiene publicaciones', 'This business has no listings yet'), t('Cuando publique, aparecerán aquí.', 'When it posts, listings will appear here.'), '', '')) +
        '</div>' +
      '</div>';
  }

  // ---- Auth (login/register) ----
  function initAuth() {
    var loginForm = qs('#login-form');
    var regForm = qs('#register-form');
    var user = STORE.currentUser();

    var next = getParam('next');
    var safeNext = (next && next.charAt(0) === '/' && next.charAt(1) !== '/') ? next : u('/account/profile/index.html');
    if (loginForm) {
      if (user) { window.location.replace(safeNext); return; }
      loginForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var username = (qs('#login-username') || qs('#login-email') || {}).value || '';
        var pass = qs('#login-password').value;
        Promise.resolve(STORE.loginUser(username, pass)).then(function(res){
          var msg = qs('#login-msg');
          if (!res.ok) {
        var em = {invalid_credentials:t('Usuario o contraseña inválidos.', 'Invalid username or password.'), rate_limited:t('Demasiados intentos. Espera unos minutos.', 'Too many attempts. Wait a few minutes.'), server_error:t('Error del servidor.', 'Server error.')};
        if (msg) { msg.textContent = em[res.error] || em.invalid_credentials; msg.className = 'pc-form-msg is-error'; }
        return;
      }
          window.location.href = safeNext;
        });
      });
    }

    if (regForm) {
      if (user) { window.location.replace(safeNext); return; }
      regForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var username = qs('#reg-username').value.trim();
        var pass = qs('#reg-password').value;
        var msg = qs('#reg-msg');
        if (!username || username.length < 3) { if (msg) { msg.textContent = t('El nombre de usuario o empresa debe tener al menos 3 caracteres.', 'Username or company name must be at least 3 characters.'); msg.className = 'pc-form-msg is-error'; } return; }
        if (pass.length < 6) { if (msg) { msg.textContent = t('La contraseña debe tener al menos 6 caracteres.', 'Password must be at least 6 characters.'); msg.className = 'pc-form-msg is-error'; } return; }
        Promise.resolve(STORE.registerUser({ username: username, name: username, password: pass })).then(function(res){
          if (!res.ok) {
            var errMap = {
              username_exists: t('Ese nombre de usuario ya existe.', 'That username already exists.'),
              invalid_username: t('Nombre de usuario inválido.', 'Invalid username.'),
              weak_password: t('La contraseña debe tener al menos 6 caracteres.', 'Password must be at least 6 characters.'),
              missing_fields: t('Completa todos los campos.', 'Complete all fields.'),
              rate_limited: t('Demasiados intentos. Espera unos minutos.', 'Too many attempts. Wait a few minutes.'),
              server_error: t('Error del servidor.', 'Server error.')
            };
            var err = errMap[res.error] || t('No se pudo crear la cuenta.', 'Could not create account.');
            if (msg) { msg.textContent = err; msg.className = 'pc-form-msg is-error'; }
            return;
          }
          window.location.href = safeNext;
        });
      });
    }
  }

  // ---- Profile / dashboard ----
  function initProfile() {
    var host = qs('#profile-panel');
    if (!host) return;
    var user = STORE.currentUser();
    if (!user) { window.location.replace(u('/account/login/index.html')); return; }

    var myPubs = STORE.listPublications({ ownerUserId: user.id });
    var myBiz = STORE.getBusinesses().filter(function (b) { return b.ownerUserId === user.id; });

    var unread = STORE.unreadCount(user.id);
    host.innerHTML =
      '<div class="pc-profile">' +
        '<div class="pc-profile-head">' +
          '<div><h1>' + esc(t('Mi cuenta', 'My account')) + '</h1><p class="pc-muted">' + esc(user.username || user.name) + (user.email ? ' · ' + esc(user.email) : '') + '</p></div>' +
          '<div class="pc-profile-actions">' +
            '<a class="btn btn-primary contact-button" href="' + esc(u('/account/profile/index.html#nueva-publicacion')) + '">' + esc(t('Nueva publicación', 'New listing')) + '</a>' +
            '<a class="btn btn-secondary" href="' + esc(u('/pages/messages.html')) + '">' + esc(t('Mensajes', 'Messages')) + (unread? ' ('+unread+')':'') + '</a>' +
            '<button type="button" class="btn btn-secondary" id="logout-btn">' + esc(t('Cerrar sesión', 'Log out')) + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="pc-profile-stats">' +
          statCard(t('Mis publicaciones','My listings'), myPubs.filter(function(p){return p.status!== "deleted";}).length) +
          statCard(t('Activas','Active'), myPubs.filter(function(p){return p.status==="active";}).length) +
          statCard(t('Mensajes sin leer','Unread messages'), unread) +
        '</div>' +
        (user.role==='admin' ? '<div class="pc-panel"><h2>'+esc(t('Administración','Administration'))+'</h2><p class="pc-muted">'+esc(t('Tienes acceso de administrador.','You have admin access.'))+'</p><a class="btn btn-primary contact-button" href="'+esc(u('/admin/dashboard/index.html'))+'">'+esc(t('Abrir panel admin','Open admin panel'))+'</a></div>' : '') +
        '<section class="pc-panel"><h2>'+esc(t('Cambiar contraseña','Change password'))+'</h2><form id="pw-form" class="pc-form pc-form-grid"><label class="pc-field"><span>'+esc(t('Contraseña actual','Current password'))+'</span><input id="pw-current" type="password" autocomplete="current-password" required></label><label class="pc-field"><span>'+esc(t('Nueva contraseña','New password'))+'</span><input id="pw-new" type="password" autocomplete="new-password" minlength="6" required></label><div class="pc-form-actions"><button type="submit" class="btn btn-primary">'+esc(t('Actualizar contraseña','Update password'))+'</button></div><p class="pc-form-msg" id="pw-msg" aria-live="polite"></p></form></section>' +
        '<div class="pc-panel pc-creator-contact-panel"><p class="pc-creator-title">Contactar al creador</p><p class="pc-creator-phone">+53 58147030</p><div class="pc-contact-actions"><a class="btn btn-secondary pc-small pc-btn-wa" href="https://wa.me/5358147030" target="_blank" rel="noopener"><svg class="pc-icon" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M20.52 3.48A11.94 11.94 0 0012.03 0C5.4 0 .02 5.37.02 12c0 2.11.55 4.17 1.6 5.99L0 24l6.17-1.62A11.95 11.95 0 0012.03 24C18.65 24 24 18.63 24 12c0-3.2-1.24-6.21-3.48-8.52zM12.03 21.8a9.8 9.8 0 01-4.99-1.37l-.36-.21-3.66.96.98-3.57-.23-.37A9.77 9.77 0 012.24 12c0-5.4 4.39-9.78 9.79-9.78 2.61 0 5.06 1.02 6.9 2.86a9.7 9.7 0 012.86 6.92c0 5.4-4.39 9.8-9.76 9.8zm5.36-7.34c-.29-.15-1.73-.86-2-.95-.27-.1-.46-.15-.66.15-.2.29-.76.95-.93 1.14-.17.2-.34.22-.63.07-.29-.15-1.23-.45-2.35-1.45-.87-.77-1.45-1.72-1.62-2.01-.17-.29-.02-.45.13-.6.13-.13.29-.34.44-.51.15-.17.2-.29.29-.49.1-.2.05-.37-.02-.52-.07-.15-.66-1.59-.9-2.18-.24-.58-.48-.5-.66-.51h-.56c-.2 0-.52.07-.79.37-.27.29-1.04 1.02-1.04 2.49s1.07 2.89 1.22 3.09c.15.2 2.1 3.21 5.08 4.5.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.09 1.73-.71 1.98-1.39.24-.68.24-1.27.17-1.39-.07-.12-.27-.2-.56-.35z"/></svg><span>WhatsApp</span></a><a class="btn btn-secondary pc-small pc-btn-call" href="tel:+5358147030"><svg class="pc-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.95 10.7a19.79 19.79 0 01-3.07-8.67A2 2 0 012.86 0h3a2 2 0 012 1.72c.13 1 .37 1.98.72 2.92a2 2 0 01-.45 2.11L6.91 7.96a16 16 0 006.13 6.13l1.21-1.22a2 2 0 012.11-.45c.94.35 1.92.59 2.92.72A2 2 0 0122 16.92z"/></svg><span>Llamar</span></a><a class="btn btn-secondary pc-small pc-btn-sms" href="sms:+5358147030"><svg class="pc-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg><span>SMS</span></a></div></div>' +
        '<section class="pc-panel" id="nueva-publicacion">' +
          '<h2>' + esc(t('Crear / editar publicación', 'Create / edit listing')) + '</h2>' +
          publicationFormHTML() +
        '</section>' +
        '<section class="pc-panel">' +
          '<h2>' + esc(t('Mis publicaciones', 'My listings')) + '</h2>' +
          '<div id="my-publications"></div>' +
        '</section>' +
        '<section class="pc-panel">' +
          '<h2>' + esc(t('Mi negocio', 'My business')) + '</h2>' +
          businessFormHTML(myBiz[0]) +
        '</section>' +
      '</div>';

    qs('#logout-btn').addEventListener('click', function () {
      Promise.resolve(STORE.logoutUser()).then(function(){ window.location.replace(u('/account/login/index.html')); });
    });
    var pwForm=qs('#pw-form');
    if(pwForm) pwForm.addEventListener('submit', function(e){
      e.preventDefault();
      var cur=qs('#pw-current').value, npw=qs('#pw-new').value, msg=qs('#pw-msg');
      Promise.resolve(STORE.changePassword(cur,npw)).then(function(res){
        if(!res.ok){ var map={invalid_credentials:t('Contraseña actual incorrecta.','Current password incorrect.'),weak_password:t('La nueva contraseña debe tener al menos 6 caracteres.','New password must be at least 6 characters.'),missing_fields:t('Completa los campos.','Complete all fields.'),auth_required:t('Inicia sesión.','Log in.')};
          msg.textContent=map[res.error]||t('No se pudo cambiar.','Could not change.'); msg.className='pc-form-msg is-error'; return;
        }
        msg.textContent=t('Contraseña actualizada.','Password updated.'); msg.className='pc-form-msg is-ok'; pwForm.reset();
      });
    });

    bindPublicationForm(user, myBiz[0]);
    renderMyPublications(user);
    bindBusinessForm(user, myBiz[0]);
    if (location.hash === '#nueva-publicacion') {
      var target = qs('#nueva-publicacion');
      if (target) target.scrollIntoView({behavior:'smooth', block:'start'});
    }
  }

  function statCard(label, value) {
    return '<div class="pc-stat"><div class="pc-stat-value">' + esc(String(value)) + '</div><div class="pc-stat-label">' + esc(label) + '</div></div>';
  }

  function categoryOptions(selected) {
    var sel = Array.isArray(selected) ? selected : (selected ? [selected] : []);
    return DATA.CATEGORIES.map(function (c) {
      var on = sel.indexOf(c.id) !== -1;
      return '<label class="pc-check"><input type="checkbox" name="categories" value="' + esc(c.id) + '"' + (on ? ' checked' : '') + '> <span>' + esc(txt(c.name)) + '</span></label>';
    }).join('');
  }

  function publicationFormHTML(pub) {
    var p = pub || {};
    var titleEs = p.title ? (p.title.es || '') : '';
    var descEs = p.description ? (p.description.es || '') : '';
    var price = p.price && p.price.amount != null ? p.price.amount : '';
    var currency = (p.price && p.price.currency === 'USD') ? 'USD' : 'CUP';
    var phone = p.contact ? (p.contact.phone || '') : '';
    var wa = p.contact ? (p.contact.whatsapp || '') : '';
    var status = p.status || 'active';
    return '<form id="pub-form" class="pc-form">' +
      '<input type="hidden" id="pub-id" value="' + esc(p.id || '') + '">' +
      '<div class="pc-form-grid">' +
        '<label class="pc-field"><span>' + esc(t('Título', 'Title')) + ' *</span><input id="pub-title" required maxlength="120" value="' + esc(titleEs) + '"></label>' +
        '<label class="pc-field"><span>' + esc(t('Precio', 'Price')) + '</span><div class="pc-price-row"><input id="pub-price" type="number" min="0" step="0.01" value="' + esc(price) + '" placeholder="' + esc(t('Vacío = a convenir', 'Empty = negotiable')) + '"><select id="pub-currency" aria-label="' + esc(t('Moneda','Currency')) + '"><option value="CUP"' + (currency==='CUP'?' selected':'') + '>CUP</option><option value="USD"' + (currency==='USD'?' selected':'') + '>USD</option></select></div></label>' +
        '<label class="pc-field pc-field-full"><span>' + esc(t('Descripción', 'Description')) + ' *</span><textarea id="pub-desc" required rows="4" maxlength="1200">' + esc(descEs) + '</textarea></label>' +
        '<label class="pc-field"><span>' + esc(t('Tipo', 'Type')) + '</span><select id="pub-type">' +
          '<option value="product"' + (p.type==='product'?' selected':'') + '>' + esc(t('Producto / venta', 'Product / sale')) + '</option>' +
          '<option value="service"' + (p.type==='service'?' selected':'') + '>' + esc(t('Servicio', 'Service')) + '</option>' +
          '<option value="wanted"' + (p.type==='wanted'?' selected':'') + '>' + esc(t('Busco', 'Wanted')) + '</option>' +
          '<option value="job"' + (p.type==='job'?' selected':'') + '>' + esc(t('Empleo', 'Job')) + '</option>' +
          '<option value="property"' + (p.type==='property'?' selected':'') + '>' + esc(t('Inmueble', 'Property')) + '</option>' +
        '</select></label>' +
        '<label class="pc-field"><span>' + esc(t('Ubicación', 'Location')) + '</span><select id="pub-location">' + DATA.LOCATIONS.map(function (l) { return '<option value="' + esc(l.id) + '"' + (p.locationId===l.id?' selected':'') + '>' + esc(txt(l.name)) + '</option>'; }).join('') + '</select></label>' +
        '<label class="pc-field"><span>' + esc(t('Teléfono', 'Phone')) + '</span><input id="pub-phone" value="' + esc(phone) + '" placeholder="+53..."></label>' +
        '<label class="pc-field"><span>WhatsApp</span><input id="pub-wa" value="' + esc(wa) + '" placeholder="+53..."></label>' +
        '<label class="pc-field"><span>' + esc(t('Estado', 'Status')) + '</span><select id="pub-status">' +
          ['active','paused','sold'].map(function (s) { return '<option value="' + s + '"' + (status===s?' selected':'') + '>' + esc(statusLabel(s)) + '</option>'; }).join('') +
        '</select></label>' +
        '<label class="pc-field pc-field-full"><span>' + esc(t('Fotos (opcional)', 'Photos (optional)')) + '</span><input id="pub-images" type="file" accept="image/*" multiple><div id="pub-images-preview" class="pc-image-preview"></div></label>' +
      '</div>' +
      '<fieldset class="pc-fieldset"><legend>' + esc(t('Categorías (mín. 1, máx. 3)', 'Categories (min 1, max 3)')) + ' *</legend><div class="pc-check-grid" id="pub-cats">' + categoryOptions(p.categoryIds || []) + '</div></fieldset>' +
      '<fieldset class="pc-fieldset"><legend>' + esc(t('Subcategorías (1 o varias)', 'Subcategories (1 or more)')) + ' *</legend><div class="pc-check-grid" id="pub-subs"></div></fieldset>' +
      '<div class="pc-form-actions"><button type="submit" class="btn btn-primary contact-button">' + esc(t('Guardar publicación', 'Save listing')) + '</button> <button type="button" class="btn btn-secondary" id="pub-reset">' + esc(t('Limpiar', 'Clear')) + '</button></div>' +
      '<p class="pc-form-msg" id="pub-msg" aria-live="polite"></p>' +
    '</form>';
  }

  function businessFormHTML(biz) {
    var b = biz || {};
    return '<form id="biz-form" class="pc-form">' +
      '<input type="hidden" id="biz-id" value="' + esc(b.id || '') + '">' +
      '<div class="pc-form-grid">' +
        '<label class="pc-field"><span>' + esc(t('Nombre del negocio', 'Business name')) + ' *</span><input id="biz-name" required value="' + esc(txt(b.name || '')) + '"></label>' +
        '<label class="pc-field"><span>' + esc(t('Tipo de entidad', 'Entity type')) + '</span><select id="biz-entity">' +
          ['tcp','mipyme-privada','mipyme-estatal','estatal','cooperativa-agropecuaria','cooperativa-no-agropecuaria','empresa-mixta','empresa-extranjera-autorizada','proyecto-desarrollo-local','otra-modalidad-autorizada'].map(function (v) { return '<option value="' + v + '"' + (b.entityType===v?' selected':'') + '>' + esc(v) + '</option>'; }).join('') +
        '</select></label>' +
        '<label class="pc-field pc-field-full"><span>' + esc(t('Descripción', 'Description')) + '</span><textarea id="biz-desc" rows="3">' + esc(txt(b.description || '')) + '</textarea></label>' +
        '<label class="pc-field"><span>' + esc(t('Teléfono', 'Phone')) + '</span><input id="biz-phone" value="' + esc(b.phone || '') + '"></label>' +
        '<label class="pc-field"><span>WhatsApp</span><input id="biz-wa" value="' + esc(b.whatsapp || '') + '"></label>' +
      '</div>' +
      '<fieldset class="pc-fieldset"><legend>' + esc(t('Categorías del negocio (mín. 1, máx. 3)', 'Business categories (min 1, max 3)')) + '</legend><div class="pc-check-grid" id="biz-cats">' + categoryOptions(b.categoryIds || []) + '</div></fieldset>' +
      '<div class="pc-form-actions"><button type="submit" class="btn btn-primary contact-button">' + esc(t('Guardar negocio', 'Save business')) + '</button></div>' +
      '<p class="pc-form-msg" id="biz-msg" aria-live="polite"></p>' +
    '</form>';
  }

  function selectedChecks(container) {
    return qsa('input[type="checkbox"]:checked', container).map(function (i) { return i.value; });
  }

  function bindCategorySubcategory(catContainer, subContainer, preselectedSubs) {
    function renderSubs(chosen) {
      var cats = selectedChecks(catContainer);
      var subs = [];
      cats.forEach(function (cid) {
        var c = catById(cid);
        (c && c.subcategories ? c.subcategories : []).forEach(function (s) { subs.push({ catId: cid, sub: s }); });
      });
      var picked = chosen || selectedChecks(subContainer);
      subContainer.innerHTML = subs.length ? subs.map(function (item) {
        var on = picked.indexOf(item.sub.id) !== -1;
        return '<label class="pc-check"><input type="checkbox" name="subcategories" value="' + esc(item.sub.id) + '"' + (on ? ' checked' : '') + '> <span>' + esc(txt(item.sub.name)) + '</span></label>';
      }).join('') : '<p class="pc-muted">' + esc(t('Selecciona una categoría primero.', 'Select a category first.')) + '</p>';
    }
    if (!catContainer._pcSubBound) {
      catContainer.addEventListener('change', function (e) {
        if (e.target && e.target.name === 'categories') {
          var checked = selectedChecks(catContainer);
          if (checked.length > 3) { e.target.checked = false; }
          renderSubs();
        }
      });
      catContainer._pcSubBound = true;
    }
    catContainer._pcRenderSubs = renderSubs;
    renderSubs(preselectedSubs || []);
  }

  function bindPublicationForm(user, biz, opts) {
    opts = opts || {};
    var form = qs('#pub-form');
    if (!form) return;
    var catBox = qs('#pub-cats');
    var subBox = qs('#pub-subs');
    bindCategorySubcategory(catBox, subBox, []);
    var imgInput=qs('#pub-images'); var prev=qs('#pub-images-preview');
    if(imgInput && prev){ imgInput.addEventListener('change', function(){ prev.innerHTML=''; Array.prototype.slice.call(imgInput.files||[]).slice(0,5).forEach(function(f){ var r=new FileReader(); r.onload=function(e){ var im=document.createElement('img'); im.src=e.target.result; prev.appendChild(im); }; r.readAsDataURL(f); }); }); }

    qs('#pub-reset').addEventListener('click', function () {
      form.reset(); qs('#pub-id').value = ''; qs('#pub-msg').textContent = ''; qs('#pub-msg').className = 'pc-form-msg';
      bindCategorySubcategory(catBox, subBox, []);
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = qs('#pub-msg');
      var cats = selectedChecks(catBox);
      var subs = selectedChecks(subBox);
      if (cats.length < 1) { msg.textContent = t('Selecciona al menos 1 categoría.', 'Select at least 1 category.'); msg.className = 'pc-form-msg is-error'; return; }
      if (cats.length > 3) { msg.textContent = t('Máximo 3 categorías.', 'Maximum 3 categories.'); msg.className = 'pc-form-msg is-error'; return; }
      if (subs.length < 1) { msg.textContent = t('Selecciona al menos 1 subcategoría.', 'Select at least 1 subcategory.'); msg.className = 'pc-form-msg is-error'; return; }

      var id = qs('#pub-id').value || STORE.uid('pub');
      var existing = STORE.getPublicationById(id);
      var priceVal = qs('#pub-price').value;
      var currency = (qs('#pub-currency') && qs('#pub-currency').value === 'USD') ? 'USD' : 'CUP';
      var files = (qs('#pub-images') && qs('#pub-images').files) ? Array.prototype.slice.call(qs('#pub-images').files) : [];
      var uploadPromise = Promise.resolve(existing && existing.images ? existing.images.slice() : []);
      if (files.length) {
        if (!STORE.useApi || !STORE.useApi()) {
          msg.textContent = t('Para subir fotos debes iniciar sesión con el servidor activo.', 'To upload photos you must be logged in with the server running.');
          msg.className = 'pc-form-msg is-error';
          return;
        }
        uploadPromise = Promise.all(files.slice(0,5).map(function(f){ return STORE.uploadImage(f).then(function(r){ return r && r.ok ? r.url : null; }).catch(function(){ return null; }); })).then(function(urls){ var base = existing && existing.images ? existing.images.slice() : []; var okAny=false; urls.forEach(function(u){ if(u){ okAny=true; base.push(u);} }); if(files.length && !okAny) throw new Error('upload_failed'); return base.slice(0,8); });
      }
      uploadPromise.then(function(images){
      var pub = {
        id: id,
        businessId: (STORE.getBusinesses().find(function (b) { return b.ownerUserId === user.id; }) || {}).id || (existing ? existing.businessId : null),
        ownerUserId: user.id,
        title: { es: qs('#pub-title').value.trim(), en: qs('#pub-title').value.trim() },
        description: { es: qs('#pub-desc').value.trim(), en: qs('#pub-desc').value.trim() },
        price: { amount: priceVal === '' ? null : Number(priceVal), currency: currency, label: priceVal === '' ? { es: 'A convenir', en: 'Negotiable' } : null },
        categoryIds: cats,
        subcategoryIds: subs,
        locationId: qs('#pub-location').value,
        images: images,
        status: qs('#pub-status').value,
        type: qs('#pub-type').value,
        contact: { phone: qs('#pub-phone').value.trim(), whatsapp: qs('#pub-wa').value.trim() },
        createdAt: existing ? existing.createdAt : new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      return Promise.resolve(STORE.upsertPublication(pub));
      }).then(function(){
        msg.textContent = t('Publicación guardada.', 'Listing saved.');
        msg.className = 'pc-form-msg is-ok';
        if (opts.redirectAfterSave) { window.location.href = opts.redirectAfterSave; return; }
        form.reset(); qs('#pub-id').value = ''; bindCategorySubcategory(catBox, subBox, []);
        renderMyPublications(user);
        initAuthUI();
      }).catch(function(err){
        var map={upload_failed:t('No se pudieron subir las fotos.','Photos could not be uploaded.'),no_backend:t('Para subir fotos necesitas el servidor activo.','You need the server running to upload photos.')};
        var code=(err && err.message) || '';
        msg.textContent = map[code] || t('Error al guardar.','Error saving.');
        msg.className='pc-form-msg is-error';
      });
    });
  }

  function renderMyPublications(user) {
    var host = qs('#my-publications');
    if (!host) return;
    var pubs = STORE.listPublications({ ownerUserId: user.id }).filter(function (p) { return p.status !== 'deleted'; });
    if (!pubs.length) { host.innerHTML = emptyState(t('No tienes publicaciones', 'You have no listings'), t('Crea tu primera publicación con el formulario de arriba.', 'Create your first listing with the form above.'), '', ''); return; }
    host.innerHTML = '<div class="pc-my-list">' + pubs.map(function (p) {
      return '<article class="pc-my-item">' +
        '<div class="pc-my-main"><strong>' + esc(txt(p.title)) + '</strong><span class="pc-badge pc-badge-muted">' + esc(statusLabel(p.status)) + '</span></div>' +
        '<div class="pc-my-actions">' +
          '<button type="button" class="btn btn-secondary pc-small" data-act="edit" data-id="' + esc(p.id) + '">' + esc(t('Editar', 'Edit')) + '</button>' +
          '<button type="button" class="btn btn-secondary pc-small" data-act="pause" data-id="' + esc(p.id) + '">' + esc(p.status === 'paused' ? t('Activar', 'Activate') : t('Pausar', 'Pause')) + '</button>' +
          '<button type="button" class="btn btn-secondary pc-small" data-act="sold" data-id="' + esc(p.id) + '">' + esc(t('Vendido', 'Sold')) + '</button>' +
          '<button type="button" class="btn btn-secondary pc-small pc-danger" data-act="delete" data-id="' + esc(p.id) + '">' + esc(t('Eliminar', 'Delete')) + '</button>' +
        '</div>' +
      '</article>';
    }).join('') + '</div>';

    host.onclick = function (e) {
      var btn = e.target.closest('button[data-act]');
      if (!btn) return;
      var act = btn.getAttribute('data-act');
      var id = btn.getAttribute('data-id');
      if (act === 'edit') {
        var pub = STORE.getPublicationById(id);
        if (!pub) return;
        qs('#pub-id').value = pub.id;
        qs('#pub-title').value = txt(pub.title);
        qs('#pub-desc').value = txt(pub.description);
        qs('#pub-price').value = pub.price && pub.price.amount != null ? pub.price.amount : '';
        if (qs('#pub-currency')) qs('#pub-currency').value = (pub.price && pub.price.currency === 'USD') ? 'USD' : 'CUP';
        qs('#pub-type').value = pub.type || 'product';
        qs('#pub-location').value = pub.locationId || DATA.LOCATIONS[0].id;
        qs('#pub-phone').value = (pub.contact && pub.contact.phone) || '';
        qs('#pub-wa').value = (pub.contact && pub.contact.whatsapp) || '';
        qs('#pub-status').value = pub.status || 'active';
        qsa('#pub-cats input[type="checkbox"]').forEach(function (i) { i.checked = (pub.categoryIds || []).indexOf(i.value) !== -1; });
        bindCategorySubcategory(qs('#pub-cats'), qs('#pub-subs'), pub.subcategoryIds || []);
        window.location.hash = '#nueva-publicacion';
        return;
      }
      var p = Promise.resolve();
      var curPub = STORE.getPublicationById(id);
      if (act === 'pause') p = STORE.setPublicationStatus(id, user.id, (curPub && curPub.status === 'paused') ? 'active' : 'paused');
      if (act === 'sold') p = STORE.setPublicationStatus(id, user.id, 'sold');
      if (act === 'delete') { if (confirm(t('¿Eliminar esta publicación?', 'Delete this listing?'))) p = STORE.deletePublication(id, user.id); else return; }
      Promise.resolve(p).then(function(r){
        if (r && r.ok === false) { alert(t('No se pudo completar la acción.','Action failed.')); return; }
        renderMyPublications(user); initAuthUI();
      });
    };
  }

  function bindBusinessForm(user, existingBiz) {
    var form = qs('#biz-form');
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var cats = selectedChecks(qs('#biz-cats'));
      var msg = qs('#biz-msg');
      if (cats.length < 1) { msg.textContent = t('Selecciona al menos 1 categoría.', 'Select at least 1 category.'); msg.className = 'pc-form-msg is-error'; return; }
      if (cats.length > 3) { msg.textContent = t('Máximo 3 categorías.', 'Maximum 3 categories.'); msg.className = 'pc-form-msg is-error'; return; }
      var id = qs('#biz-id').value || (existingBiz && existingBiz.id) || STORE.uid('biz');
      var prev = STORE.getBusinessById(id) || existingBiz || {};
      var biz = {
        id: id, ownerUserId: user.id,
        name: qs('#biz-name').value.trim(),
        description: { es: qs('#biz-desc').value.trim(), en: qs('#biz-desc').value.trim() },
        logo: prev.logo || '',
        phone: qs('#biz-phone').value.trim(),
        whatsapp: qs('#biz-wa').value.trim(),
        locationId: prev.locationId || 'palma-soriano',
        categoryIds: cats,
        subcategoryIds: prev.subcategoryIds || [],
        entityType: qs('#biz-entity').value,
        verified: prev.verified || false
      };
      Promise.resolve(STORE.upsertBusiness(biz)).then(function(){ msg.textContent = t('Negocio guardado.', 'Business saved.'); msg.className = 'pc-form-msg is-ok'; }).catch(function(){ msg.textContent=t('Error al guardar.','Error saving.'); msg.className='pc-form-msg is-error'; });
    });
  }

  // ---- Listings pages ----
  function initListingsPage() {
    var host = qs('[data-listings-type]');
    if (!host) return;
    var type = host.getAttribute('data-listings-type');
    var catId = getParam('cat');
    var sub = getParam('sub');
    var q = getParam('q');
    var loc = getParam('loc');
    var pubs = STORE.listPublications({ status: 'active', type: type || undefined, categoryId: catId || undefined, subcategoryId: sub || undefined, locationId: loc || undefined, q: q || undefined });
    var back = window.location.pathname + window.location.search;
    renderGrid(host, pubs, function (p) { return publicationCard(p, { back: back }); },
      emptyState(t('No hay publicaciones todavía', 'No listings yet'), t('Cuando haya publicaciones reales, aparecerán aquí.', 'When real listings are posted, they will appear here.'), u('/account/register/index.html'), t('Publicar', 'Post')));
  }

  function initBusinessesPage() {
    var host = qs('#businesses-list');
    if (!host) return;
    var catId = getParam('cat'); var sub = getParam('sub'); var q = getParam('q'); var loc = getParam('loc');
    var biz = STORE.listBusinesses({ categoryId: catId || undefined, subcategoryId: sub || undefined, q: q || undefined, locationId: loc || undefined });
    renderGrid(host, biz, businessCard, emptyState(t('Aún no hay negocios publicados', 'No businesses published yet'), t('Cuando los negocios reales creen su perfil, aparecerán aquí.', 'When real businesses create their profile, they will appear here.'), u('/account/register/index.html', t('Publicar mi negocio', 'Post my business'))));
  }

  function initAdminReports(){
    var host=qs('#admin-reports'); if(!host) return;
    var user=STORE.currentUser();
    if(!user || user.role!=='admin'){ host.innerHTML='<p class="pc-muted">'+esc(t('Acceso solo para administradores.','Admin access only.'))+'</p>'; return; }
    function load(){
      fetch('/api/admin/reports',{credentials:'same-origin'}).then(function(r){return r.json();}).then(function(data){
        var items=(data&&data.items)||[];
        host.innerHTML='<h2>'+esc(t('Reportes','Reports'))+'</h2>'+(items.length?'<div class="pc-my-list">'+items.map(function(r){
          var opts=['open','reviewing','closed','dismissed'].map(function(st){ return '<option value="'+st+'"'+(r.status===st?' selected':'')+'>'+esc(st)+'</option>'; }).join('');
          return '<article class="pc-my-item" data-report-id="'+esc(r.id)+'"><div class="pc-my-main"><strong>'+esc(r.target_type+': '+r.target_id)+'</strong><span class="pc-badge pc-badge-muted">'+esc(r.status)+'</span></div><p><strong>'+esc(t('Motivo','Reason'))+':</strong> '+esc(r.reason)+'</p><p class="pc-muted">'+esc(r.details||'')+'</p><p class="pc-muted">'+esc(r.reporter_username||r.reporter_user_id||'')+' · '+esc(r.created_at||'')+'</p><div class="pc-my-actions"><select data-report-status>'+opts+'</select><button type="button" class="btn btn-secondary pc-small" data-report-save>'+esc(t('Guardar','Save'))+'</button></div></article>';
        }).join('')+'</div>':'<p class="pc-muted">'+esc(t('No hay reportes.','No reports.'))+'</p>');
        host.querySelectorAll('[data-report-save]').forEach(function(btn){
          btn.addEventListener('click', function(){
            var card=btn.closest('[data-report-id]'); var id=card.getAttribute('data-report-id'); var st=card.querySelector('[data-report-status]').value;
            var csrf = (window.PC_API && window.PC_API.getCsrf && window.PC_API.getCsrf()) || '';
            fetch('/api/admin/reports/'+encodeURIComponent(id),{method:'PATCH',credentials:'same-origin',headers:{'Content-Type':'application/json','X-CSRF-Token':csrf},body:JSON.stringify({status:st})})
              .then(function(r){return r.json();}).then(load).catch(function(){ alert(t('No se pudo actualizar.','Could not update.')); });
          });
        });
      }).catch(function(){ host.innerHTML='<p class="pc-muted">'+esc(t('No se pudieron cargar reportes.','Could not load reports.'))+'</p>'; });
    }
    load();
  }

  // ---- Header auth awareness ----
  function initAuthUI() {
    var user = STORE.currentUser();
    qsa('[data-auth="logged-in"]').forEach(function (el) { el.style.display = user ? '' : 'none'; });
    qsa('[data-auth="logged-out"]').forEach(function (el) { el.style.display = user ? 'none' : ''; });
    qsa('[data-auth-name]').forEach(function (el) { el.textContent = user ? user.name : ''; });
    var unread = user ? STORE.unreadCount(user.id) : 0;
    qsa('[data-unread-badge]').forEach(function(el){
      el.textContent = unread > 99 ? '99+' : String(unread);
      el.style.display = unread > 0 ? '' : 'none';
    });
  }

  // ---- Prevent private page cache after logout ----
  function initPrivatePageGuard() {
    var isPrivate = !!qs('[data-private-page]');
    if (!isPrivate) return;
    function check(){
      var user = STORE.currentUser();
      if (!user) { window.location.replace(u('/account/login/index.html?next=' + encodeURIComponent(location.pathname + location.search))); return false; }
      return true;
    }
    check();
    window.addEventListener('pageshow', function (e) {
      if (!check()) return;
      if (e.persisted) { window.location.reload(); }
    });
  }

  function initMessages() {
    var host = qs('#messages-panel');
    if (!host) return;
    var user = STORE.currentUser();
    if (!user) { window.location.replace(u('/account/login/index.html?next=' + encodeURIComponent(location.pathname + location.search))); return; }
    var convos = STORE.listConversationsForUser(user.id);
    var activeId = getParam('c') || (convos[0] ? convos[0].id : '');
    var active = convos.find(function(c){ return c.id===activeId; }) || null;
    if (active) { Promise.resolve(STORE.markConversationRead(active.id, user.id)).then(function(){ initAuthUI(); }); }
    convos = STORE.listConversationsForUser(user.id);

    function userName(uid){ var u = STORE.getUserById ? STORE.getUserById(uid) : (STORE.getUsers()||[]).find(function(x){return x.id===uid;}); return u ? (u.name||u.username) : 'Usuario'; }
    function convTitle(c){ var other = (c.participantIds||[]).find(function(id){return id!==user.id;}); var pub = c.publicationId ? STORE.getPublicationById(c.publicationId) : null; return (pub?txt(pub.title)+' · ':'') + userName(other); }

    var listHTML = convos.length ? '<div class="pc-msg-list">' + convos.map(function(c){
      var on = c.id===activeId;
      var other = (c.participantIds||[]).find(function(id){return id!==user.id;});
      var unread = (c.messages||[]).filter(function(m){ return m.toUserId===user.id && (m.readBy||[]).indexOf(user.id)===-1; }).length;
      return '<a class="pc-msg-item'+(on?' is-active':'')+'" href="'+esc(u('/pages/messages.html?c='+encodeURIComponent(c.id)))+'">'+
        '<div class="pc-msg-item-top"><strong>'+esc(userName(other))+'</strong>'+ (unread?'<span class="pc-badge">'+unread+'</span>':'') +'</div>'+
        '<div class="pc-msg-item-sub">'+esc(convTitle(c))+'</div>'+
        '<div class="pc-msg-item-preview">'+esc(c.lastMessage||'')+'</div>'+
      '</a>';
    }).join('') + '</div>' : emptyState(t('No tienes mensajes', 'No messages yet'), t('Cuando contactes a un vendedor o recibas consultas, aparecerán aquí.', 'When you contact a seller or receive inquiries, they will appear here.'), u('/index.html'), t('Explorar publicaciones', 'Browse listings'));

    var threadHTML = '';
    if (active) {
      var otherId = (active.participantIds||[]).find(function(id){return id!==user.id;});
      var pub = active.publicationId ? STORE.getPublicationById(active.publicationId) : null;
      threadHTML = '<div class="pc-thread">'+
        '<div class="pc-thread-head"><div><h2>'+esc(userName(otherId))+'</h2>'+(pub?'<p class="pc-muted"><a href="'+esc(u('/pages/publication.html?id='+encodeURIComponent(pub.id)))+'">'+esc(txt(pub.title))+'</a></p>':'')+'</div></div>'+
        '<div class="pc-thread-body" id="pc-thread-body">'+ (active.messages||[]).map(function(m){
          var mine = m.fromUserId===user.id;
          return '<div class="pc-msg '+(mine?'is-mine':'is-theirs')+'"><div class="pc-msg-bubble">'+esc(m.body)+'</div><div class="pc-msg-time">'+esc(fmtDateTime(m.createdAt))+'</div></div>';
        }).join('') +'</div>'+
        '<form id="thread-form" class="pc-thread-form"><label class="pc-field" style="flex:1"><span class="sr-only">'+esc(t('Mensaje','Message'))+'</span><input id="thread-input" maxlength="2000" placeholder="'+esc(t('Escribe un mensaje...','Write a message...'))+'" required></label><button class="btn btn-primary" type="submit">'+esc(t('Enviar','Send'))+'</button></form>'+
      '</div>';
    } else {
      threadHTML = '<div class="pc-thread pc-thread-empty">'+emptyState(t('Selecciona una conversación', 'Select a conversation'), t('Tus mensajes aparecerán aquí.', 'Your messages will appear here.'),'','')+'</div>';
    }

    host.innerHTML = '<div class="pc-profile-head"><div><h1>'+esc(t('Mensajes','Messages'))+'</h1><p class="pc-muted">'+esc(user.name)+'</p></div><div class="pc-profile-actions"><a class="btn btn-secondary" href="'+esc(u('/account/profile/index.html'))+'">'+esc(t('Mi cuenta','My account'))+'</a></div></div>'+
      '<div class="pc-messages-layout"><aside class="pc-msg-sidebar">'+listHTML+'</aside><section class="pc-msg-main">'+threadHTML+'</section></div>';

    var tf = qs('#thread-form');
    if (tf && active) {
      tf.addEventListener('submit', function(e){
        e.preventDefault();
        var input = qs('#thread-input');
        var body = (input.value||'').trim();
        if(!body) return;
        var otherId = (active.participantIds||[]).find(function(id){return id!==user.id;});
        Promise.resolve(STORE.sendMessage({ fromUserId:user.id, toUserId:otherId, publicationId:active.publicationId, businessId:active.businessId, body:body })).then(function(r){
          if (r && r.ok === false) { alert(t('No se pudo enviar.', 'Could not send.')); return; }
          input.value='';
          initMessages();
          var tb = qs('#pc-thread-body'); if(tb) tb.scrollTop = tb.scrollHeight;
        });
      });
      var tb = qs('#pc-thread-body'); if(tb) tb.scrollTop = tb.scrollHeight;
    }
  }

  function openReportModal(targetType, targetId){
  var u=STORE.currentUser(); if(!u){ location.href=u('/account/login/index.html?next='+encodeURIComponent(location.pathname+location.search)); return; }
  var old=qs('#pc-report-modal'); if(old) old.remove();
  var m=document.createElement('div'); m.id='pc-report-modal'; m.className='pc-modal';
  m.innerHTML='<div class="pc-modal-card"><h3>'+esc(t('Reportar contenido','Report content'))+'</h3><p class="pc-muted">'+esc(t('Describe el problema. Lo revisará un administrador.','Describe the issue. An admin will review it.'))+'</p><label class="pc-field"><span>'+esc(t('Motivo','Reason'))+'</span><input id="report-reason" maxlength="200"></label><label class="pc-field"><span>'+esc(t('Detalles','Details'))+'</span><textarea id="report-details" rows="4" maxlength="2000"></textarea></label><div class="pc-form-actions"><button type="button" class="btn btn-primary" id="report-send">'+esc(t('Enviar reporte','Send report'))+'</button><button type="button" class="btn btn-secondary" id="report-cancel">'+esc(t('Cancelar','Cancel'))+'</button></div><p class="pc-form-msg" id="report-msg"></p></div>';
  document.body.appendChild(m);
  m.addEventListener('click', function(e){ if(e.target===m) m.remove(); });
  qs('#report-cancel').onclick=function(){ m.remove(); };
  qs('#report-send').onclick=function(){
    var reason=qs('#report-reason').value.trim(); var details=qs('#report-details').value.trim(); var msg=qs('#report-msg');
    if(!reason){ msg.textContent=t('Indica un motivo.','Provide a reason.'); msg.className='pc-form-msg is-error'; return; }
    Promise.resolve(STORE.createReport({targetType:targetType,targetId:targetId,reason:reason,details:details})).then(function(r){
      if(!r||r.ok===false){ var em={no_backend:t('Necesitas el servidor activo para reportar.','You need the server running to report.'), rate_limited:t('Demasiados reportes. Espera un poco.','Too many reports. Please wait.'), auth_required:t('Inicia sesión.','Log in.')}; msg.textContent=em[r&&r.error]||t('No se pudo enviar.','Could not send.'); msg.className='pc-form-msg is-error'; return; }
      msg.textContent=t('Reporte enviado.','Report sent.'); msg.className='pc-form-msg is-ok'; setTimeout(function(){ m.remove(); }, 800);
    });
  };
}

function initContactSeller() {
    qsa('[data-contact-seller]').forEach(function(btn){
      if (btn._pcBound) return; btn._pcBound = true;
      btn.addEventListener('click', function(){
        var pubId = btn.getAttribute('data-pub-id');
        var ownerId = btn.getAttribute('data-owner-id');
        var bizId = btn.getAttribute('data-biz-id') || '';
        var user = STORE.currentUser();
        if (!user) { window.location.href = u('/account/login/index.html?next=' + encodeURIComponent(location.pathname + location.search)); return; }
        if (user.id === ownerId) { alert(t('Esta publicación es tuya.', 'This is your listing.')); return; }
        var body = prompt(t('Escribe tu mensaje para el vendedor:', 'Write your message to the seller:'), t('Hola, me interesa esta publicación.', 'Hi, I am interested in this listing.'));
        if (body === null) return;
        body = String(body).trim();
        if (!body) return;
        Promise.resolve(STORE.sendMessage({ fromUserId:user.id, toUserId:ownerId, publicationId:pubId, businessId:bizId, body:body })).then(function(r){
          if (r && r.ok === false) { alert(t('No se pudo enviar el mensaje.', 'Message could not be sent.')); return; }
          window.location.href = u('/pages/messages.html');
        });
      });
    });
  }

  function initPublish() {
    var host = qs('#publish-panel');
    if (!host) return;
    var user = STORE.currentUser();
    if (!user) { window.location.replace(u('/account/login/index.html?next=' + encodeURIComponent(u('/pages/publish.html')))); return; }
    host.innerHTML = publicationFormHTML() + '<div class="pc-note" style="margin-top:14px">' + esc(t('También puedes gestionar tus publicaciones desde Mi Cuenta.', 'You can also manage your listings from My Account.')) + ' <a href="' + esc(u('/account/profile/index.html')) + '">' + esc(t('Ir a Mi Cuenta', 'Go to My Account')) + '</a></div>';
    bindPublicationForm(user, STORE.getBusinesses().find(function(b){return b.ownerUserId===user.id;}), {redirectAfterSave:u('/account/profile/index.html')});
  }

  async function init() {
    if (STORE.init) try { await STORE.init(); } catch(e) {}
    initAuthUI();
    initPrivatePageGuard();
    initHomeMarketplace();
    initCategoryPage();
    initPublicationDetail();
    initBusinessDetail();
    initAuth();
    initProfile();
    initMessages();
    initPublish();
    initListingsPage();
    initBusinessesPage();
    initAdminReports();
    initContactSeller();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ init(); });
  else init();
  document.addEventListener('pc:langchange', function(){
    initHomeMarketplace();
    initCategoryPage();
    initPublicationDetail();
    initBusinessDetail();
    initListingsPage();
    initBusinessesPage();
    initMessages();
    initPublish();
    initContactSeller();
    var u = STORE.currentUser();
    if (qs('#profile-panel') && u) { /* profile has forms; avoid wiping edits on lang change */ }
  });
})();
