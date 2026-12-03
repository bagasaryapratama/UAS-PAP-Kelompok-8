(function () {
  'use strict';
  var D = window.RMKJ_DEFAULTS;
  if (!D || window.__rmkjSite) return;
  window.__rmkjSite = true;

  var K = 'rmkj_';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var rp = function (n) { return 'Rp' + Math.round(n).toLocaleString('id-ID'); };
  var ld = function (k, d) {
    try { var v = JSON.parse(localStorage.getItem(K + k)); return v == null ? d : v; } catch (e) { return d; }
  };
  var sv = function (k, v) {
    try { localStorage.setItem(K + k, JSON.stringify(v)); return true; } catch (e) { return false; }
  };

  var DEF_SLUG = {}, DEF_CAT_DESC = {}, DEF_ITEM_DESC = {};
  D.cats.forEach(function (c) {
    DEF_SLUG[c.name] = c.slug;
    DEF_CAT_DESC[c.name] = c.desc;
    c.items.forEach(function (it) { if (it[2]) DEF_ITEM_DESC[it[0]] = it[2]; });
  });

  function slugify(s) {
    return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'lainnya';
  }

  function defaultMenu() {
    var i = 0, out = [];
    D.cats.forEach(function (c) {
      c.items.forEach(function (it) {
        out.push({ id: 'm' + (++i), name: it[0], orig: it[0], cat: c.name, price: it[1], on: true, desc: it[2] || '' });
      });
    });
    return out;
  }
  function loadData() {
    var stored = ld('menu', null);
    var menu = (Array.isArray(stored) ? stored : defaultMenu())
      .filter(function (m) { return m && m.id != null && m.name; })
      .map(function (m) {
        return {
          id: String(m.id), name: String(m.name), orig: m.orig || '', cat: m.cat || 'Lainnya',
          price: +m.price || 0, on: m.on !== false,
          desc: typeof m.desc === 'string' ? m.desc : (DEF_ITEM_DESC[m.orig || m.name] || '')
        };
      });

    var sc = ld('cats', null);
    var cats = Array.isArray(sc)
      ? sc.filter(function (c) { return c && c.name; }).map(function (c) {
          return { name: String(c.name), desc: c.desc != null ? String(c.desc) : (DEF_CAT_DESC[c.name] || '') };
        })
      : D.cats.map(function (c) { return { name: c.name, desc: c.desc }; });
    menu.forEach(function (m) {
      if (!cats.some(function (c) { return c.name === m.cat; })) cats.push({ name: m.cat, desc: DEF_CAT_DESC[m.cat] || '' });
    });

    var used = { menu: 1, konten: 1 };
    cats.forEach(function (c) {
      var base = DEF_SLUG[c.name] || 'kat-' + slugify(c.name), s = base, n = 2;
      while (used[s]) s = base + '-' + (n++);
      used[s] = 1;
      c.slug = s;
    });

    var byId = {};
    menu.forEach(function (m) { byId[m.id] = m; });
    return { menu: menu, cats: cats, byId: byId };
  }

  var data = loadData();
  var cart = (function () {
    var c = ld('cart', []);
    return Array.isArray(c) ? c.filter(function (l) { return l && l.id && l.qty > 0; }) : [];
  })();
  var state = { q: '' };

  function saveCart() { sv('cart', cart); }
  function qtyOf(id) {
    for (var i = 0; i < cart.length; i++) if (cart[i].id === id) return cart[i].qty;
    return 0;
  }
  function resolve(l) {
    var m = data.byId[l.id];
    return {
      id: l.id, qty: l.qty,
      name: m ? m.name : l.name, key: m ? (m.orig || m.name) : l.name,
      price: m ? m.price : l.price,
      bad: !m || !m.on, missing: !m
    };
  }

  var fold = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
  var tokensOf = function (q) { return fold(q).split(/\s+/).filter(Boolean); };
  function matches(m, tokens) {
    if (!tokens.length) return true;
    var hay = fold(m.name + ' ' + m.cat + ' ' + m.desc);
    return tokens.every(function (t) { return hay.indexOf(t) > -1; });
  }
  function hl(text, tokens) {
    if (!tokens.length) return esc(text);
    var re = new RegExp('(' + tokens.map(function (t) { return t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|') + ')', 'gi');
    return String(text).split(re).map(function (p, i) { return i % 2 ? '<mark>' + esc(p) + '</mark>' : esc(p); }).join('');
  }

  function actionHtml(m) {
    if (!m.on) return '<button type="button" class="qty-add" disabled>Habis</button>';
    var q = qtyOf(m.id), id = esc(m.id), nm = esc(m.name);
    if (!q) return '<button type="button" class="qty-add" data-add="' + id + '" aria-label="Tambah ' + nm + ' ke keranjang">+ Tambah</button>';
    return stepperHtml(id, nm, q);
  }
  function stepperHtml(id, nm, q) {
    return '<div class="stepper" role="group" aria-label="Jumlah ' + nm + '">' +
      '<button type="button" data-dec="' + id + '" aria-label="Kurangi ' + nm + '">−</button>' +
      '<output>' + q + '</output>' +
      '<button type="button" data-inc="' + id + '" aria-label="Tambah ' + nm + '"' + (q >= 99 ? ' disabled' : '') + '>+</button></div>';
  }

  function itemHtml(m, tokens) {
    return '<li class="menu-item' + (m.on ? '' : ' is-off') + '" data-id="' + esc(m.id) + '">' +
      '<div class="mi-info"><strong class="mi-name">' + hl(m.name, tokens) + (m.on ? '' : ' <span class="badge-off">Habis</span>') + '</strong>' +
      (m.desc ? '<small class="mi-desc">' + hl(m.desc, tokens) + '</small>' : '') + '</div>' +
      '<span class="mi-price">' + rp(m.price) + '</span>' +
      '<div class="mi-action">' + actionHtml(m) + '</div></li>';
  }

  function renderMenu() {
    var root = $('#menu-list');
    if (!root) return;
    var tokens = tokensOf(state.q), shown = 0, html = '';
    data.cats.forEach(function (c) {
      var all = data.menu.filter(function (m) { return m.cat === c.name; });
      var items = all.filter(function (m) { return matches(m, tokens); });
      if (!items.length) return;
      shown += items.length;
      html += '<section class="menu-group" id="' + c.slug + '" aria-labelledby="' + c.slug + '-h">' +
        '<h3 class="menu-group-title" id="' + c.slug + '-h"><span>' + hl(c.name, tokens) + '</span>' +
        '<small>' + (tokens.length ? items.length + ' dari ' + all.length : all.length) + ' menu</small></h3>' +
        '<ul class="menu-items">' + items.map(function (m) { return itemHtml(m, tokens); }).join('') + '</ul></section>';
    });
    if (!shown) {
      html = data.menu.length
        ? '<div class="menu-empty"><p><strong>Menu “' + esc(state.q.trim()) + '” tidak ditemukan.</strong></p>' +
          '<p>Coba kata kunci lain, misalnya nama lauk atau kategori.</p>' +
          '<button type="button" class="btn btn-gold" data-clear-search>Hapus pencarian</button></div>'
        : '<div class="menu-empty"><p><strong>Daftar menu belum tersedia.</strong></p><p>Silakan hubungi kami untuk info menu hari ini.</p></div>';
    }
    root.innerHTML = html;

    var count = $('#menu-count');
    if (count) {
      count.textContent = tokens.length
        ? (shown ? 'Ditemukan ' + shown + ' dari ' + data.menu.length + ' menu' : 'Tidak ada menu yang cocok')
        : data.menu.length + ' menu';
    }
    var clear = $('.menu-search-clear');
    if (clear) clear.hidden = !state.q;
  }

  function renderCategories() {
    var visible = data.cats.filter(function (c) {
      return data.menu.some(function (m) { return m.cat === c.name; });
    });
    var grid = $('#category-grid');
    if (grid) {
      grid.innerHTML = visible.map(function (c) {
        var prices = data.menu.filter(function (m) { return m.cat === c.name; }).map(function (m) { return m.price; });
        var lo = Math.min.apply(null, prices), hi = Math.max.apply(null, prices);
        return '<a class="category-card reveal" href="#' + c.slug + '"><h3>' + esc(c.name) + '</h3>' +
          '<p>' + esc(c.desc || prices.length + ' pilihan menu') + '</p>' +
          '<span class="price-range">' + (lo === hi ? rp(lo) : rp(lo) + ' – ' + rp(hi)) + '</span>' +
          '<span class="more">Lihat menu</span></a>';
      }).join('');
    }
    var info = $('#info-list');
    if (info) {
      info.innerHTML = visible.map(function (c) {
        return '<li class="info-item"><h3>' + esc(c.name) + '</h3><p>' + esc(c.desc || 'Aneka pilihan ' + c.name + '.') + '</p></li>';
      }).join('');
    }
    var dd = $('[data-menu-dropdown]');
    if (dd) {
      dd.innerHTML = visible.map(function (c) {
        return '<li><a href="/#' + c.slug + '">' + esc(c.name) + '</a></li>';
      }).join('');
    }
  }

  function setSearch(q) {
    state.q = q;
    var input = $('#menu-search');
    if (input && input.value !== q) input.value = q;
    renderMenu();
  }

  var dlg = $('#cart-dialog');
  var lastTrigger = null;

  function totals() {
    var lines = cart.map(resolve), sum = 0, count = 0, bad = false;
    lines.forEach(function (l) {
      count += l.qty;
      if (l.bad) bad = true; else sum += l.price * l.qty;
    });
    return { lines: lines, sum: sum, count: count, bad: bad };
  }

  function renderBadge(t) {
    $$('[data-cart-count]').forEach(function (b) { b.textContent = t.count; b.hidden = !t.count; });
    $$('[data-open-cart].cart-btn').forEach(function (b) {
      b.setAttribute('aria-label', t.count ? 'Buka keranjang, ' + t.count + ' item' : 'Buka keranjang pesanan');
    });
  }

  function renderCart() {
    var t = totals();
    renderBadge(t);
    if (!dlg) return;
    var empty = !t.lines.length;
    $('#cart-empty').hidden = !empty;
    $('#cart-fields').hidden = empty;
    $('#cart-foot').hidden = empty;
    $('#cart-items').innerHTML = t.lines.map(function (l) {
      var id = esc(l.id), nm = esc(l.name);
      return '<li class="cart-line' + (l.bad ? ' is-bad' : '') + '" data-id="' + id + '">' +
        '<div class="cl-main"><strong>' + nm + '</strong>' +
        (l.bad ? '<small class="cl-warn">' + (l.missing ? 'Menu ini sudah tidak tersedia.' : 'Menu ini sedang habis.') + ' Hapus untuk melanjutkan.</small>'
               : '<small>' + rp(l.price) + ' / porsi</small>') + '</div>' +
        '<button type="button" class="cl-remove" data-remove="' + id + '" aria-label="Hapus ' + nm + ' dari keranjang">✕</button>' +
        (l.bad ? '<span></span>' : stepperHtml(id, nm, l.qty)) +
        '<strong class="cl-total">' + (l.bad ? '—' : rp(l.price * l.qty)) + '</strong></li>';
    }).join('');
    $('#cart-total').textContent = rp(t.sum);
    $('#cart-submit').disabled = empty || t.bad;
    $('#cart-error').textContent = '';
  }

  function refreshItemAction(id) {
    $$('#menu-list .menu-item').forEach(function (li) {
      if (li.dataset.id !== id) return;
      var m = data.byId[id];
      if (m) $('.mi-action', li).innerHTML = actionHtml(m);
    });
  }

  function toast(msg, withLink) {
    var el = $('#cart-toast');
    if (!el) return;
    el.innerHTML = '<span>' + esc(msg) + '</span>' + (withLink ? '<button type="button" data-open-cart>Lihat keranjang</button>' : '');
    el.classList.add('on');
    clearTimeout(toast.t);
    toast.t = setTimeout(function () { el.classList.remove('on'); }, 2600);
  }

  function setQty(id, q) {
    q = Math.max(0, Math.min(99, q | 0));
    var i = -1;
    cart.forEach(function (l, n) { if (l.id === id) i = n; });
    if (i > -1) { if (q) cart[i].qty = q; else cart.splice(i, 1); }
    else if (q) { var m = data.byId[id]; cart.push({ id: id, qty: q, name: m ? m.name : '', price: m ? m.price : 0 }); }
    saveCart();
    refreshItemAction(id);
    renderCart();
  }

  function focusAfter(scope, id, kind) {
    var li = $$('[data-id]', scope).filter(function (x) { return x.dataset.id === id; })[0];
    var t = li && ($('[data-' + kind + ']', li) || $('[data-inc]', li) || $('[data-add]', li));
    if (!t && scope.id === 'cart-items') t = $('[data-remove]', scope) || $('.cart-close');
    if (t) t.focus();
  }

  function showView(done) {
    $('#cart-form').hidden = done;
    $('#cart-done').hidden = !done;
  }

  function openCart(trigger) {
    if (!dlg) return;
    lastTrigger = trigger || null;
    if (dlg.classList.contains('is-closing')) { dlg.classList.remove('is-closing'); }
    showView(false);
    renderCart();
    if (!dlg.open) dlg.showModal();
  }

  function closeCart() {
    if (!dlg || !dlg.open || dlg.classList.contains('is-closing')) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { dlg.close(); return; }
    dlg.classList.add('is-closing');
    setTimeout(function () { dlg.classList.remove('is-closing'); if (dlg.open) dlg.close(); }, 200);
  }

  function submitOrder(form) {
    var err = $('#cart-error'), t = totals();
    var fail = function (msg, field) { err.textContent = msg; if (field) { field.setAttribute('aria-invalid', 'true'); field.focus(); } };
    $$('[aria-invalid]', form).forEach(function (f) { f.removeAttribute('aria-invalid'); });
    if (!t.lines.length) return fail('Keranjang masih kosong.');
    if (t.bad) return fail('Ada menu yang sudah habis. Hapus dulu dari keranjang.');
    var name = form.nama.value.trim(), phone = form.telepon.value.trim(), digits = phone.replace(/\D/g, '');
    if (!name) return fail('Nama wajib diisi.', form.nama);
    if (digits.length < 9 || digits.length > 15 || /[^\d+\-\s()]/.test(phone)) return fail('Nomor telepon tidak valid. Contoh: 081234567890.', form.telepon);

    var order = {
      name: name, phone: phone, note: form.catatan.value.trim(), at: new Date().toISOString(),
      items: t.lines.map(function (l) { return { id: l.id, name: l.key, qty: l.qty, price: l.price }; })
    };
    var inbox = ld('inbox', []);
    if (!Array.isArray(inbox)) inbox = [];
    inbox.push(order);
    if (!sv('inbox', inbox)) return fail('Pesanan gagal disimpan di browser ini. Silakan hubungi kami lewat halaman Kontak.');

    $('#done-name').textContent = name;
    $('#done-items').innerHTML = t.lines.map(function (l) {
      return '<li><span>' + l.qty + '× ' + esc(l.name) + '</span><span>' + rp(l.price * l.qty) + '</span></li>';
    }).join('');
    $('#done-total').textContent = rp(t.sum);
    var ids = cart.map(function (l) { return l.id; });
    cart = [];
    saveCart();
    form.reset();
    ids.forEach(refreshItemAction);
    renderCart();
    showView(true);
    $('#cart-done h2').focus();
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t.closest) return;

    var openBtn = t.closest('[data-open-cart]');
    if (openBtn) { e.preventDefault(); openCart(openBtn); return; }
    if (t.closest('[data-close-cart]')) { closeCart(); return; }
    if (dlg && e.target === dlg) { closeCart(); return; }

    if (t.closest('[data-clear-search]')) {
      setSearch('');
      var si = $('#menu-search');
      if (si) si.focus();
      return;
    }

    var act = t.closest('[data-add],[data-inc],[data-dec],[data-remove]');
    if (act) {
      var kind = act.hasAttribute('data-add') ? 'add' : act.hasAttribute('data-inc') ? 'inc' : act.hasAttribute('data-dec') ? 'dec' : 'remove';
      var id = act.getAttribute('data-' + kind), scope = act.closest('#cart-items') || $('#menu-list');
      var cur = qtyOf(id);
      setQty(id, kind === 'add' || kind === 'inc' ? cur + 1 : kind === 'dec' ? cur - 1 : 0);
      if (kind === 'add' && data.byId[id]) toast(data.byId[id].name + ' ditambahkan', true);
      if (scope) focusAfter(scope, id, kind);
      return;
    }
    var a = t.closest('a[href*="#"]');
    if (a && state.q) {
      var h = a.getAttribute('href').split('#')[1];
      if (h && !document.getElementById(h) && data.cats.some(function (c) { return c.slug === h; })) setSearch('');
    }
  });

  document.addEventListener('input', function (e) {
    if (e.target.id === 'menu-search') setSearch(e.target.value);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && e.target.id === 'menu-search' && state.q) { e.preventDefault(); setSearch(''); }
  });
  document.addEventListener('submit', function (e) {
    if (e.target.id === 'cart-form') { e.preventDefault(); submitOrder(e.target); }
  });
  if (dlg) {
    dlg.addEventListener('cancel', function (e) { e.preventDefault(); closeCart(); });
    dlg.addEventListener('close', function () {
      if (lastTrigger && document.contains(lastTrigger) && lastTrigger.focus) lastTrigger.focus();
    });
  }
  addEventListener('hashchange', function () {
    var id = location.hash.slice(1), el = id && document.getElementById(id);
    if (!el && id && state.q && data.cats.some(function (c) { return c.slug === id; })) {
      setSearch('');
      el = document.getElementById(id);
      if (el) el.scrollIntoView();
    }
  });
  addEventListener('storage', function (e) {
    if (e.key === K + 'menu' || e.key === K + 'cats') {
      data = loadData();
      renderCategories();
      renderMenu();
      renderCart();
    } else if (e.key === K + 'cart') {
      var c = ld('cart', []);
      cart = Array.isArray(c) ? c : [];
      renderMenu();
      renderCart();
    }
  });

  renderCategories();
  renderMenu();
  renderCart();
  if (location.hash.length > 1) {
    var target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target) target.scrollIntoView();
  }
})();
