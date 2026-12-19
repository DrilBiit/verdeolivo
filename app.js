/* Verde Olivo (@verdeolivo.ok) — Storefront Logic */
(() => {
  'use strict';

  const WHATSAPP_NUMBER = '5493454125858';
  const STORAGE_KEYS = {
    theme: 'vo_theme_v1',
    cart: 'vo_cart_v1',
    discount: 'vo_discount_v1',
    location: 'vo_location_v1',
    notes: 'vo_notes_v1',
  };

  // Fallback synced from data/precios.json (for file:// preview without local server)
  const FALLBACK_PRICES = {
    moneda: 'ARS',
    actualizado: '2026-12-19',
    frutas: [
      { nombre: 'Uva', precio: 15000, unidad: 'kg' },
      { nombre: 'Manzana', precio: 4500, unidad: 'kg' },
      { nombre: 'Banana', precio: 4000, unidad: 'kg' },
      { nombre: 'Pera', precio: 3800, unidad: 'kg' },
      { nombre: 'Naranja', precio: 1500, unidad: 'kg', promo: '2 kg x $2.200' },
      { nombre: 'Mandarina', precio: 1500, unidad: 'kg' },
      { nombre: 'Manzana verde', precio: 5600, unidad: 'kg' },
      { nombre: 'Naranja ombligo', precio: 2000, unidad: 'kg' },
      { nombre: 'Ananá', precio: 6500, unidad: 'confirmar' },
      { nombre: 'Melón', precio: 6500, unidad: 'confirmar' },
      { nombre: 'Sandía', precio: 2000, unidad: 'confirmar' },
      { nombre: 'Durazno', precio: 6500, unidad: 'kg' },
    ],
    verduras: [
      { nombre: 'Papa', precio: 1600, unidad: 'kg' },
      { nombre: 'Cebolla', precio: 1700, unidad: 'kg' },
      { nombre: 'Zanahoria', precio: 1500, unidad: 'kg' },
      { nombre: 'Zapallito', precio: 1000, unidad: 'kg' },
      { nombre: 'Rabanito', precio: 2500, unidad: 'confirmar' },
      { nombre: 'Zapallo cabutia', precio: 4500, unidad: 'kg' },
      { nombre: 'Zapallo anco', precio: 3600, unidad: 'kg' },
      { nombre: 'Limón', precio: 3000, unidad: 'kg' },
      { nombre: 'Tomate redondo', precio: 3500, unidad: 'kg' },
      { nombre: 'Tomate perita', precio: 4000, unidad: 'kg' },
      { nombre: 'Tomate cherry', precio: 7500, unidad: 'kg' },
      { nombre: 'Chaucha', precio: 5000, unidad: 'kg' },
      { nombre: 'Morrón', precio: 6000, unidad: 'kg' },
      { nombre: 'Cebolla morada', precio: 3500, unidad: 'kg' },
      { nombre: 'Batata', precio: 4500, unidad: 'kg' },
      { nombre: 'Boniato', precio: 4800, unidad: 'kg' },
    ],
  };

  // Curated brand highlights without invented prices
  const SPECIAL_ITEMS = [
    {
      id: 'esp-yogur-granola',
      nombre: 'Vaso de yogur con granola',
      categoria: 'especiales',
      precio: null,
      unidad: 'vaso',
      desc: 'Elaboración propia: yogur natural, fruta fresca, chía y granola crocante.',
      emoji: '🥣',
    },
    {
      id: 'esp-ensalada-fruta',
      nombre: 'Ensalada de frutas frescas',
      categoria: 'especiales',
      precio: null,
      unidad: 'vaso',
      desc: 'Elaboración propia del día, lista para disfrutar fría.',
      emoji: '🍓',
    },
    {
      id: 'esp-frutos-secos',
      nombre: 'Mix de frutos secos / Granola',
      categoria: 'especiales',
      precio: null,
      unidad: 'bandeja',
      desc: 'Dietética fraccionada: almendras, maní tostado, mix de nueces y mix premium.',
      emoji: '🥜',
    },
  ];

  const EMOJI_MAP = {
    uva: '🍇',
    manzana: '🍎',
    'manzana verde': '🍏',
    banana: '🍌',
    pera: '🍐',
    naranja: '🍊',
    'naranja ombligo': '🍊',
    mandarina: '🍊',
    anana: '🍍',
    ananas: '🍍',
    melon: '🍈',
    sandia: '🍉',
    durazno: '🍑',
    papa: '🥔',
    cebolla: '🧅',
    'cebolla morada': '🧅',
    zanahoria: '🥕',
    zapallito: '🥒',
    rabanito: '🌱',
    'zapallo cabutia': '🎃',
    'zapallo anco': '🎃',
    limon: '🍋',
    'tomate redondo': '🍅',
    'tomate perita': '🍅',
    'tomate cherry': '🍅',
    chaucha: '🫛',
    morron: '🫑',
    batata: '🍠',
    boniato: '🍠',
  };

  // App State
  const state = {
    products: [],
    filter: 'todos',
    search: '',
    sort: 'featured',
    cart: loadJSON(STORAGE_KEYS.cart, {}),
    discountEnabled: loadJSON(STORAGE_KEYS.discount, false),
    notes: localStorage.getItem(STORAGE_KEYS.notes) || '',
    location: loadJSON(STORAGE_KEYS.location, {
      mode: 'envio',
      zone: 'Zona céntrica (Envío sin cargo)',
      address: '',
      reference: '',
      mapsUrl: '',
    }),
  };

  // DOM References
  const $ = (sel) => document.querySelector(sel);
  const el = {
    scrollProgress: $('#scrollProgress'),
    themeToggle: $('#themeToggle'),
    themeIcon: $('#themeIcon'),
    themeLabel: $('#themeLabel'),
    cartToggle: $('#cartToggle'),
    cartDrawer: $('#cartDrawer'),
    drawerBackdrop: $('#drawerBackdrop'),
    closeCartBtn: $('#closeCartBtn'),
    cartCount: $('#cartCount'),
    mobileCartBar: $('#mobileCartBar'),
    mobileCartCount: $('#mobileCartCount'),
    mobileCartTotal: $('#mobileCartTotal'),
    productsGrid: $('#productsGrid'),
    catalogMeta: $('#catalogMeta'),
    searchInput: $('#searchInput'),
    sortSelect: $('#sortSelect'),
    cartItems: $('#cartItems'),
    drawerItemCount: $('#drawerItemCount'),
    discountCheckbox: $('#discountCheckbox'),
    discountRow: $('#discountRow'),
    cartSubtotal: $('#cartSubtotal'),
    cartDiscount: $('#cartDiscount'),
    cartTotal: $('#cartTotal'),
    consultNote: $('#consultNote'),
    sendWhatsappBtn: $('#sendWhatsappBtn'),
    clearCartBtn: $('#clearCartBtn'),
    orderNotes: $('#orderNotes'),
    zoneSelect: $('#zoneSelect'),
    addressInput: $('#addressInput'),
    referenceInput: $('#referenceInput'),
    geoBtn: $('#geoBtn'),
    geoFeedback: $('#geoFeedback'),
    deliveryFields: $('#deliveryFields'),
    pickupNotice: $('#pickupNotice'),
    deliveryStatusCard: $('#deliveryStatusCard'),
    deliveryStatusTitle: $('#deliveryStatusTitle'),
    deliveryStatusDesc: $('#deliveryStatusDesc'),
    cartModeLabel: $('#cartModeLabel'),
    cartLocationText: $('#cartLocationText'),
    editLocationBtn: $('#editLocationBtn'),
    saveLocationAndOpenCart: $('#saveLocationAndOpenCart'),
    quickPromoBtn: $('#quickPromoBtn'),
    toggleDiscountFromCard: $('#toggleDiscountFromCard'),
    toast: $('#toast'),
    year: $('#year'),
  };

  // Utils
  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // ignore storage errors
    }
  }

  function normalizeText(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function formatARS(value) {
    return '$' + Math.round(value).toLocaleString('es-AR');
  }

  function slugify(str) {
    return normalizeText(str).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }

  function getEmoji(name) {
    const norm = normalizeText(name);
    return EMOJI_MAP[norm] || '🌿';
  }

  let toastTimer;
  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove('is-show'), 2300);
  }

  // Theme handling (default: dark Verde Olivo)
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_KEYS.theme, theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (theme === 'light') {
      el.themeIcon.textContent = '🌿';
      el.themeLabel.textContent = 'Olivo';
      if (metaTheme) metaTheme.setAttribute('content', '#F8F0E0');
    } else {
      el.themeIcon.textContent = '☀️';
      el.themeLabel.textContent = 'Crema';
      if (metaTheme) metaTheme.setAttribute('content', '#384808');
    }
  }

  function initTheme() {
    const saved = localStorage.getItem(STORAGE_KEYS.theme);
    applyTheme(saved === 'light' ? 'light' : 'dark');
    el.themeToggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  // Build catalog strictly excluding revisar: true or precio: null
  function buildCatalog(raw) {
    const list = [];
    const pushCategory = (items, categoria) => {
      if (!Array.isArray(items)) return;
      for (const item of items) {
        if (item.revisar === true || item.precio === null || item.precio === undefined) continue;
        list.push({
          id: `${categoria}-${slugify(item.nombre)}`,
          nombre: item.nombre,
          categoria,
          precio: Number(item.precio),
          unidad: item.unidad || 'kg',
          promo: item.promo || null,
          desc:
            item.unidad === 'confirmar'
              ? 'Unidad de venta a confirmar por WhatsApp.'
              : categoria === 'frutas'
              ? 'Fruta fresca seleccionada del día.'
              : 'Verdura fresca de curaduría diaria.',
          emoji: getEmoji(item.nombre),
        });
      }
    };

    pushCategory(raw.frutas, 'frutas');
    pushCategory(raw.verduras, 'verduras');
    list.push(...SPECIAL_ITEMS);

    // Put promo items first in featured sort
    list.sort((a, b) => {
      const ap = a.promo ? 0 : a.categoria === 'especiales' ? 2 : 1;
      const bp = b.promo ? 0 : b.categoria === 'especiales' ? 2 : 1;
      return ap - bp;
    });

    state.products = list;
    if (raw.actualizado) {
      el.catalogMeta.textContent = `Precios en pesos argentinos (ARS) · Actualizado: ${raw.actualizado}.`;
    }
  }

  async function loadCatalog() {
    try {
      const res = await fetch('data/precios.json', { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      buildCatalog(data);
    } catch {
      buildCatalog(FALLBACK_PRICES);
    }
    renderProducts();
    renderCart();
  }

  // Promo-aware line total calculation
  function calcItemTotal(product, qty) {
    if (product.precio === null) {
      return { total: 0, promoApplied: false, promoLabel: '' };
    }
    // Official promo from data/precios.json: Naranja 2 kg x $2.200
    if (normalizeText(product.nombre) === 'naranja' && qty >= 2) {
      const pairs = Math.floor(qty / 2);
      const rest = qty % 2;
      return {
        total: pairs * 2200 + rest * product.precio,
        promoApplied: true,
        promoLabel: pairs === 1 ? 'Promo 2 kg x $2.200' : `Promo ${pairs * 2} kg`,
      };
    }
    return { total: qty * product.precio, promoApplied: false, promoLabel: '' };
  }

  // Filtering & Rendering Products
  function getFilteredProducts() {
    const q = normalizeText(state.search);
    let items = state.products.filter((p) => {
      if (state.filter === 'ofertas' && !p.promo) return false;
      if (
        (state.filter === 'frutas' || state.filter === 'verduras' || state.filter === 'especiales') &&
        p.categoria !== state.filter
      ) {
        return false;
      }
      if (q) {
        const hay = normalizeText(`${p.nombre} ${p.desc} ${p.categoria} ${p.promo || ''}`);
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (state.sort === 'price-asc') {
      items = [...items].sort((a, b) => (a.precio ?? 999999) - (b.precio ?? 999999));
    } else if (state.sort === 'price-desc') {
      items = [...items].sort((a, b) => (b.precio ?? -1) - (a.precio ?? -1));
    } else if (state.sort === 'name-asc') {
      items = [...items].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
    }
    return items;
  }

  function renderProducts() {
    const items = getFilteredProducts();
    if (!items.length) {
      el.productsGrid.innerHTML = `
        <div class="empty-state">
          <p><strong>No encontramos productos para esa búsqueda.</strong></p>
          <p>Probá con otro nombre o escribinos por WhatsApp para consultar stock del día.</p>
        </div>
      `;
      return;
    }

    el.productsGrid.innerHTML = items
      .map((p) => {
        const qty = state.cart[p.id] || 0;
        const unitLabel = p.unidad === 'confirmar' ? 'a confirmar' : `/ ${p.unidad}`;
        const priceHtml =
          p.precio === null
            ? `<strong>Consultar</strong><span>${p.unidad} por WhatsApp</span>`
            : `<strong>${formatARS(p.precio)}</strong><span>${unitLabel}</span>`;
        const catText =
          p.categoria === 'frutas' ? 'Fruta' : p.categoria === 'verduras' ? 'Verdura' : 'Especial';

        const actionHtml =
          qty > 0
            ? `<div class="qty-control" aria-label="Cantidad de ${p.nombre}">
                 <button type="button" data-dec="${p.id}" aria-label="Quitar uno">−</button>
                 <span>${qty}</span>
                 <button type="button" data-inc="${p.id}" aria-label="Agregar uno">+</button>
               </div>`
            : `<button type="button" class="add-btn" data-inc="${p.id}">+ Agregar</button>`;

        return `
          <article class="product-card ${qty > 0 ? 'is-in-cart' : ''}">
            <div>
              <div class="product-top">
                <div class="product-emoji" aria-hidden="true">${p.emoji}</div>
                <div class="product-badges">
                  <span class="mini-badge mini-badge--cat">${catText}</span>
                  ${p.promo ? `<span class="mini-badge mini-badge--promo">🔥 ${p.promo}</span>` : ''}
                  ${p.categoria === 'especiales' ? `<span class="mini-badge mini-badge--special">Favorito</span>` : ''}
                </div>
              </div>
              <div class="product-info">
                <h3>${p.nombre}</h3>
                <p class="product-desc">${p.desc}</p>
              </div>
            </div>
            <div class="product-bottom">
              <div class="product-price">${priceHtml}</div>
              ${actionHtml}
            </div>
          </article>
        `;
      })
      .join('');
  }

  // Cart Actions
  function changeQty(productId, delta) {
    const prod = state.products.find((p) => p.id === productId);
    if (!prod) return;
    const next = (state.cart[productId] || 0) + delta;
    if (next <= 0) {
      delete state.cart[productId];
    } else {
      state.cart[productId] = next;
      if (delta > 0) {
        showToast(`Sumaste ${prod.nombre} al pedido`);
      }
    }
    saveJSON(STORAGE_KEYS.cart, state.cart);
    renderProducts();
    renderCart();
    bumpBadge();
  }

  function addByPromoName(name) {
    const prod = state.products.find((p) => normalizeText(p.nombre) === normalizeText(name));
    if (!prod) return;
    state.cart[prod.id] = (state.cart[prod.id] || 0) + 2;
    saveJSON(STORAGE_KEYS.cart, state.cart);
    renderProducts();
    renderCart();
    bumpBadge();
    showToast(`¡Sumaste 2 kg de ${prod.nombre} en promo!`);
    openCart();
  }

  function bumpBadge() {
    el.cartCount.classList.remove('bump');
    void el.cartCount.offsetWidth;
    el.cartCount.classList.add('bump');
  }

  function getCartEntries() {
    return Object.entries(state.cart)
      .map(([id, qty]) => {
        const product = state.products.find((p) => p.id === id);
        return product ? { product, qty } : null;
      })
      .filter(Boolean);
  }

  function buildWhatsappUrl(entries, subtotal, discountAmount, total, hasConsult) {
    const lines = ['Hola *Verde Olivo*! Quiero hacer este pedido: 🌿', ''];

    if (entries.length) {
      for (const { product, qty } of entries) {
        const calc = calcItemTotal(product, qty);
        const unitText = product.unidad === 'confirmar' ? 'u./kg' : product.unidad;
        if (product.precio === null) {
          lines.push(`• ${qty} ${unitText} de *${product.nombre}* (consultar precio)`);
        } else {
          const promoSuffix = calc.promoApplied ? ` [${calc.promoLabel}]` : '';
          lines.push(`• ${qty} ${unitText} de *${product.nombre}* — ${formatARS(calc.total)}${promoSuffix}`);
        }
      }
    } else {
      lines.push('• Quisiera consultar precios y disponibilidad del día.');
    }

    lines.push('');
    if (entries.length && subtotal > 0) {
      lines.push(`Subtotal: ${formatARS(subtotal)}`);
      if (state.discountEnabled && discountAmount > 0) {
        lines.push(`Descuento 15% OFF (Jubilados/Estudiantes): -${formatARS(discountAmount)}`);
      }
      lines.push(`*Total estimado: ${formatARS(total)}*${hasConsult ? ' (+ productos a confirmar)' : ''}`);
      lines.push('');
    }

    if (state.location.mode === 'retiro') {
      lines.push('📍 *Modalidad:* Retiro en el local (Corrientes 536, Paraná)');
    } else {
      lines.push('🛵 *Modalidad:* Envío a domicilio');
      lines.push(`• Zona: ${state.location.zone}`);
      if (state.location.address.trim()) {
        lines.push(`• Dirección: ${state.location.address.trim()}`);
      }
      if (state.location.reference.trim()) {
        lines.push(`• Referencia: ${state.location.reference.trim()}`);
      }
      if (state.location.mapsUrl) {
        lines.push(`• Ubicación GPS: ${state.location.mapsUrl}`);
      }
    }

    if (state.notes.trim()) {
      lines.push('');
      lines.push(`📝 *Notas:* ${state.notes.trim()}`);
    }

    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
  }

  function renderCart() {
    const entries = getCartEntries();
    const totalCount = entries.reduce((sum, e) => sum + e.qty, 0);

    let subtotal = 0;
    let hasConsult = false;

    el.cartCount.textContent = totalCount;
    el.mobileCartCount.textContent = totalCount;
    el.drawerItemCount.textContent = `${totalCount} ${totalCount === 1 ? 'producto' : 'productos'}`;

    if (!entries.length) {
      el.cartItems.innerHTML = `
        <div class="cart-empty">
          <p><strong>Tu pedido está vacío</strong></p>
          <p>Sumá frutas, verduras o nuestros vasos listos desde la lista de precios.</p>
        </div>
      `;
    } else {
      el.cartItems.innerHTML = entries
        .map(({ product, qty }) => {
          const calc = calcItemTotal(product, qty);
          if (product.precio === null) hasConsult = true;
          else subtotal += calc.total;

          const unitText = product.unidad === 'confirmar' ? 'a confirmar' : product.unidad;
          return `
            <div class="cart-item">
              <div class="cart-item__info">
                <strong>${product.emoji} ${product.nombre}</strong>
                <small>${product.precio === null ? 'Precio a confirmar' : `${formatARS(product.precio)} / ${unitText}`}</small>
                ${calc.promoApplied ? `<span class="cart-item__promo">🔥 ${calc.promoLabel}</span>` : ''}
              </div>
              <div class="cart-item__right">
                <div class="qty-control">
                  <button type="button" data-dec="${product.id}" aria-label="Quitar uno">−</button>
                  <span>${qty}</span>
                  <button type="button" data-inc="${product.id}" aria-label="Agregar uno">+</button>
                </div>
                <span class="cart-item__price">${product.precio === null ? 'Consultar' : formatARS(calc.total)}</span>
              </div>
            </div>
          `;
        })
        .join('');
    }

    const discountAmount = state.discountEnabled ? Math.round(subtotal * 0.15) : 0;
    const total = Math.max(0, subtotal - discountAmount);

    el.cartSubtotal.textContent = formatARS(subtotal);
    el.cartDiscount.textContent = `-${formatARS(discountAmount)}`;
    el.discountRow.hidden = !(state.discountEnabled && discountAmount > 0);
    el.cartTotal.textContent = formatARS(total);
    el.mobileCartTotal.textContent = hasConsult && total === 0 ? 'Consultar' : formatARS(total);
    el.consultNote.hidden = !hasConsult;
    el.mobileCartBar.hidden = totalCount === 0;
    el.discountCheckbox.checked = state.discountEnabled;
    el.orderNotes.value = state.notes;

    el.sendWhatsappBtn.href = buildWhatsappUrl(entries, subtotal, discountAmount, total, hasConsult);
    syncLocationSummary();
  }

  // Drawer open/close
  function openCart() {
    el.cartDrawer.classList.add('is-open');
    el.cartDrawer.setAttribute('aria-hidden', 'false');
    el.cartToggle.setAttribute('aria-expanded', 'true');
    el.drawerBackdrop.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeCart() {
    el.cartDrawer.classList.remove('is-open');
    el.cartDrawer.setAttribute('aria-hidden', 'true');
    el.cartToggle.setAttribute('aria-expanded', 'false');
    el.drawerBackdrop.hidden = true;
    document.body.style.overflow = '';
  }

  // Location Logic
  function isCentralZone(zone) {
    return normalizeText(zone).includes('centrica');
  }

  function syncLocationSummary() {
    const isPickup = state.location.mode === 'retiro';
    document.querySelectorAll('.mode-btn').forEach((btn) => {
      const active = btn.dataset.mode === state.location.mode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    el.deliveryFields.hidden = isPickup;
    el.pickupNotice.hidden = !isPickup;
    el.zoneSelect.value = state.location.zone;
    el.addressInput.value = state.location.address;
    el.referenceInput.value = state.location.reference;

    if (isPickup) {
      el.deliveryStatusCard.classList.remove('is-confirm');
      el.deliveryStatusTitle.textContent = 'Retiro en Corrientes 536, Paraná';
      el.deliveryStatusDesc.textContent = 'Sin costo · De 9:00 a 13:00 y 17:00 a 21:30 hs.';
      el.cartModeLabel.textContent = '🏪 Retiro en el local';
      el.cartLocationText.textContent = 'Corrientes 536, Paraná';
    } else {
      const central = isCentralZone(state.location.zone);
      el.deliveryStatusCard.classList.toggle('is-confirm', !central);
      el.deliveryStatusTitle.textContent = central
        ? 'Envío sin cargo en zona céntrica'
        : 'Confirmamos costo de envío por WhatsApp';
      el.deliveryStatusDesc.textContent = state.location.address
        ? `Entregamos en: ${state.location.address}`
        : 'Ingresá tu dirección en Paraná o compartí tu ubicación actual.';
      el.cartModeLabel.textContent = '🛵 Envío a domicilio';
      el.cartLocationText.textContent = state.location.address
        ? `${state.location.address} (${state.location.zone.split(' ')[0] === 'Zona' ? 'Centro' : state.location.zone})`
        : state.location.zone;
    }
  }

  function updateLocation(patch) {
    state.location = { ...state.location, ...patch };
    saveJSON(STORAGE_KEYS.location, state.location);
    renderCart();
  }

  // Event Wiring
  function bindEvents() {
    el.year.textContent = new Date().getFullYear();

    // Scroll progress
    window.addEventListener(
      'scroll',
      () => {
        const doc = document.documentElement;
        const max = doc.scrollHeight - doc.clientHeight;
        const pct = max > 0 ? (doc.scrollTop / max) * 100 : 0;
        el.scrollProgress.style.width = `${pct}%`;
      },
      { passive: true }
    );

    // Reveal animations
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    document.querySelectorAll('.reveal').forEach((node) => observer.observe(node));

    // Filter tabs
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach((b) => {
          b.classList.remove('is-active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('is-active');
        btn.setAttribute('aria-selected', 'true');
        state.filter = btn.dataset.filter;
        renderProducts();
      });
    });

    // Search & sort
    el.searchInput.addEventListener('input', (e) => {
      state.search = e.target.value;
      renderProducts();
    });

    el.sortSelect.addEventListener('change', (e) => {
      state.sort = e.target.value;
      renderProducts();
    });

    // Delegated qty buttons (catalog & drawer)
    document.addEventListener('click', (e) => {
      const incBtn = e.target.closest('[data-inc]');
      if (incBtn) {
        changeQty(incBtn.dataset.inc, 1);
        return;
      }
      const decBtn = e.target.closest('[data-dec]');
      if (decBtn) {
        changeQty(decBtn.dataset.dec, -1);
        return;
      }
      const promoBtn = e.target.closest('[data-add-promo]');
      if (promoBtn) {
        addByPromoName(promoBtn.dataset.addPromo);
        return;
      }
      const specialBtn = e.target.closest('[data-add-special]');
      if (specialBtn) {
        const name = specialBtn.dataset.addSpecial.split('|')[0];
        const found = state.products.find((p) => normalizeText(p.nombre) === normalizeText(name));
        if (found) {
          changeQty(found.id, 1);
          openCart();
        }
      }
    });

    // Quick promo sticker in hero
    el.quickPromoBtn.addEventListener('click', () => addByPromoName('Naranja'));

    // Toggle 15% OFF from bento card
    el.toggleDiscountFromCard.addEventListener('click', () => {
      state.discountEnabled = true;
      saveJSON(STORAGE_KEYS.discount, true);
      renderCart();
      showToast('15% OFF Jubilados / Estudiantes aplicado');
      openCart();
    });

    // Drawer controls
    el.cartToggle.addEventListener('click', openCart);
    el.mobileCartBar.addEventListener('click', openCart);
    el.closeCartBtn.addEventListener('click', closeCart);
    el.drawerBackdrop.addEventListener('click', closeCart);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && el.cartDrawer.classList.contains('is-open')) closeCart();
    });

    el.discountCheckbox.addEventListener('change', (e) => {
      state.discountEnabled = e.target.checked;
      saveJSON(STORAGE_KEYS.discount, state.discountEnabled);
      renderCart();
    });

    el.orderNotes.addEventListener('input', (e) => {
      state.notes = e.target.value;
      localStorage.setItem(STORAGE_KEYS.notes, state.notes);
      renderCart();
    });

    el.clearCartBtn.addEventListener('click', () => {
      state.cart = {};
      saveJSON(STORAGE_KEYS.cart, state.cart);
      renderProducts();
      renderCart();
      showToast('Vaciaste tu pedido');
    });

    // Location controls
    document.querySelectorAll('.mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => updateLocation({ mode: btn.dataset.mode }));
    });

    el.zoneSelect.addEventListener('change', (e) => updateLocation({ zone: e.target.value }));
    el.addressInput.addEventListener('input', (e) => updateLocation({ address: e.target.value }));
    el.referenceInput.addEventListener('input', (e) => updateLocation({ reference: e.target.value }));

    el.geoBtn.addEventListener('click', () => {
      if (!navigator.geolocation) {
        el.geoFeedback.textContent = 'Tu navegador no permite obtener la ubicación GPS.';
        return;
      }
      el.geoFeedback.textContent = 'Obteniendo ubicación...';
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude.toFixed(6);
          const lng = pos.coords.longitude.toFixed(6);
          const url = `https://maps.google.com/?q=${lat},${lng}`;
          updateLocation({ mapsUrl: url });
          el.geoFeedback.textContent = '✓ ¡Ubicación GPS lista para enviar por WhatsApp!';
          showToast('Ubicación GPS agregada al pedido');
        },
        () => {
          el.geoFeedback.textContent = 'No pudimos acceder al GPS. Podés escribir tu dirección arriba.';
        },
        { enableHighAccuracy: false, timeout: 8000 }
      );
    });

    el.editLocationBtn.addEventListener('click', () => {
      closeCart();
      document.getElementById('ubicacion').scrollIntoView({ behavior: 'smooth' });
    });

    el.saveLocationAndOpenCart.addEventListener('click', () => {
      showToast('Ubicación guardada en tu pedido');
      openCart();
    });
  }

  // Boot
  initTheme();
  bindEvents();
  loadCatalog();
})();
