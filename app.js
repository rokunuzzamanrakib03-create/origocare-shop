(function () {
  "use strict";

  const WHATSAPP_NUMBER = "8801612503009";
  const WHATSAPP_DISPLAY = "01612503009";
  const STORAGE_KEYS = {
    CART: "origocare_cart_v1",
    USERS: "origocare_users_v1",
    SESSION: "origocare_session_v1",
    ORDERS: "origocare_orders_v1",
    WISHLIST: "origocare_wishlist_v1",
  };

  const PRODUCTS = Array.isArray(window.ORIGOCARE_PRODUCTS)
    ? window.ORIGOCARE_PRODUCTS
    : [];

  const state = {
    category: "All",
    search: "",
    sort: "featured",
    deliveryZone: "dhaka",
    cart: loadJson(STORAGE_KEYS.CART, {}),
    quickViewId: null,
    activeDashTab: "orders",
  };

  const els = {
    grid: document.getElementById("productGrid"),
    emptyState: document.getElementById("emptyState"),
    categoryChips: document.getElementById("categoryChips"),
    footerCategories: document.getElementById("footerCategories"),
    searchInput: document.getElementById("searchInput"),
    clearSearchBtn: document.getElementById("clearSearchBtn"),
    sortSelect: document.getElementById("sortSelect"),
    resultsSummary: document.getElementById("resultsSummary"),
    resetFiltersBtn: document.getElementById("resetFiltersBtn"),
    emptyResetBtn: document.getElementById("emptyResetBtn"),
    heroTotalCount: document.getElementById("heroTotalCount"),
    headerCartCount: document.getElementById("headerCartCount"),
    accountOpenBtn: document.getElementById("accountOpenBtn"),
    headerAccountLabel: document.getElementById("headerAccountLabel"),
    menuOpenBtn: document.getElementById("menuOpenBtn"),
    menuCloseBtn: document.getElementById("menuCloseBtn"),
    menuOverlay: document.getElementById("menuOverlay"),
    sideMenuDrawer: document.getElementById("sideMenuDrawer"),
    drawerHomeBtn: document.getElementById("drawerHomeBtn"),
    drawerAccountBtn: document.getElementById("drawerAccountBtn"),
    drawerAccountText: document.getElementById("drawerAccountText"),
    drawerOrdersBtn: document.getElementById("drawerOrdersBtn"),
    drawerCartBtn: document.getElementById("drawerCartBtn"),
    drawerCartCount: document.getElementById("drawerCartCount"),
    drawerCategories: document.getElementById("drawerCategories"),
    brandHomeLink: document.getElementById("brandHomeLink"),
    navHomeLink: document.getElementById("navHomeLink"),
    cartOpenBtn: document.getElementById("cartOpenBtn"),
    cartCloseBtn: document.getElementById("cartCloseBtn"),
    cartOverlay: document.getElementById("cartOverlay"),
    cartDrawer: document.getElementById("cartDrawer"),
    cartItems: document.getElementById("cartItems"),
    cartEmpty: document.getElementById("cartEmpty"),
    cartFooter: document.getElementById("cartFooter"),
    cartSubtotal: document.getElementById("cartSubtotal"),
    cartSavings: document.getElementById("cartSavings"),
    cartDelivery: document.getElementById("cartDelivery"),
    cartTotal: document.getElementById("cartTotal"),
    checkoutBtn: document.getElementById("checkoutBtn"),
    waCheckoutBtn: document.getElementById("waCheckoutBtn"),
    codName: document.getElementById("codName"),
    codPhone: document.getElementById("codPhone"),
    codAddress: document.getElementById("codAddress"),
    quickViewModal: document.getElementById("quickViewModal"),
    qvCloseBtn: document.getElementById("qvCloseBtn"),
    qvImage: document.getElementById("qvImage"),
    qvCategory: document.getElementById("qvCategory"),
    qvBrand: document.getElementById("qvBrand"),
    qvTitle: document.getElementById("qvTitle"),
    qvPrice: document.getElementById("qvPrice"),
    qvComparePrice: document.getElementById("qvComparePrice"),
    qvDiscountBadge: document.getElementById("qvDiscountBadge"),
    qvDesc: document.getElementById("qvDesc"),
    qvSpecs: document.getElementById("qvSpecs"),
    qvAddBtn: document.getElementById("qvAddBtn"),
    qvWishBtn: document.getElementById("qvWishBtn"),
    qvWaBtn: document.getElementById("qvWaBtn"),
    accountModal: document.getElementById("accountModal"),
    accountCloseBtn: document.getElementById("accountCloseBtn"),
    authView: document.getElementById("authView"),
    dashboardView: document.getElementById("dashboardView"),
    authTabLogin: document.getElementById("authTabLogin"),
    authTabRegister: document.getElementById("authTabRegister"),
    loginForm: document.getElementById("loginForm"),
    registerForm: document.getElementById("registerForm"),
    loginIdentifier: document.getElementById("loginIdentifier"),
    loginPassword: document.getElementById("loginPassword"),
    authError: document.getElementById("authError"),
    switchToRegisterBtn: document.getElementById("switchToRegisterBtn"),
    regName: document.getElementById("regName"),
    regPhone: document.getElementById("regPhone"),
    regZone: document.getElementById("regZone"),
    regPassword: document.getElementById("regPassword"),
    regAddress: document.getElementById("regAddress"),
    regError: document.getElementById("regError"),
    dashAvatar: document.getElementById("dashAvatar"),
    dashUserName: document.getElementById("dashUserName"),
    dashCustomerId: document.getElementById("dashCustomerId"),
    copyCustomerIdBtn: document.getElementById("copyCustomerIdBtn"),
    dashUserPhone: document.getElementById("dashUserPhone"),
    logoutBtn: document.getElementById("logoutBtn"),
    dashTotalOrders: document.getElementById("dashTotalOrders"),
    dashTotalSpent: document.getElementById("dashTotalSpent"),
    dashWishCount: document.getElementById("dashWishCount"),
    dashPanelOrders: document.getElementById("dashPanelOrders"),
    dashPanelWishlist: document.getElementById("dashPanelWishlist"),
    dashPanelProfile: document.getElementById("dashPanelProfile"),
    orderHistoryList: document.getElementById("orderHistoryList"),
    orderHistoryEmpty: document.getElementById("orderHistoryEmpty"),
    wishlistGrid: document.getElementById("wishlistGrid"),
    wishlistEmpty: document.getElementById("wishlistEmpty"),
    profileForm: document.getElementById("profileForm"),
    profName: document.getElementById("profName"),
    profPhone: document.getElementById("profPhone"),
    profZone: document.getElementById("profZone"),
    profIdReadonly: document.getElementById("profIdReadonly"),
    profAddress: document.getElementById("profAddress"),
    toast: document.getElementById("toast"),
  };

  let toastTimer = null;

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // ignore storage errors
    }
  }

  function simpleHash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return "h_" + (h >>> 0).toString(16);
  }

  async function hashPassword(password, salt) {
    const input = `${salt}:${password}`;
    if (window.crypto && window.crypto.subtle && window.TextEncoder) {
      try {
        const data = new TextEncoder().encode(input);
        const buf = await window.crypto.subtle.digest("SHA-256", data);
        return Array.from(new Uint8Array(buf))
          .map((b) => b.toString(16).padStart(2, "0"))
          .join("");
      } catch {
        return simpleHash(input);
      }
    }
    return simpleHash(input);
  }

  function getUsers() {
    const list = loadJson(STORAGE_KEYS.USERS, []);
    return Array.isArray(list) ? list : [];
  }

  function saveUsers(users) {
    saveJson(STORAGE_KEYS.USERS, users);
  }

  function getCurrentUser() {
    const sessionId = loadJson(STORAGE_KEYS.SESSION, null);
    if (!sessionId) return null;
    return getUsers().find((u) => u.customerId === sessionId) || null;
  }

  function setSession(customerId) {
    saveJson(STORAGE_KEYS.SESSION, customerId);
  }

  function getOrdersMap() {
    const m = loadJson(STORAGE_KEYS.ORDERS, {});
    return m && typeof m === "object" ? m : {};
  }

  function getWishlistMap() {
    const m = loadJson(STORAGE_KEYS.WISHLIST, {});
    return m && typeof m === "object" ? m : {};
  }

  function getUserWishlistIds() {
    const user = getCurrentUser();
    const key = user ? user.customerId : "__guest__";
    const map = getWishlistMap();
    return Array.isArray(map[key]) ? map[key] : [];
  }

  function toggleWishlist(productId) {
    const idNum = Number(productId);
    const user = getCurrentUser();
    const key = user ? user.customerId : "__guest__";
    const map = getWishlistMap();
    const current = Array.isArray(map[key]) ? map[key] : [];
    const exists = current.includes(idNum);
    map[key] = exists ? current.filter((x) => x !== idNum) : [...current, idNum];
    saveJson(STORAGE_KEYS.WISHLIST, map);
    renderProducts();
    if (state.quickViewId && Number(state.quickViewId) === idNum) {
      updateQuickViewWishBtn(idNum);
    }
    if (!els.accountModal.hidden && user) {
      renderDashboard();
    }
    showToast(exists ? "পছন্দের তালিকা থেকে সরানো হয়েছে" : "পছন্দের তালিকায় সেভ করা হয়েছে");
  }

  function generateNextCustomerId(users) {
    let maxNum = 1000;
    for (const u of users) {
      const m = /^OC-(\d+)$/i.exec(u.customerId || "");
      if (m) maxNum = Math.max(maxNum, Number(m[1]));
    }
    return `OC-${maxNum + 1}`;
  }

  function formatBDT(amount) {
    return "\u09F3" + Number(amount).toLocaleString("en-US");
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function buildWhatsAppUrl(message) {
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  }

  function buildSingleProductWaUrl(p) {
    const user = getCurrentUser();
    const idLine = user ? `\n• Customer ID: ${user.customerId}` : "";
    const msg =
      `Hello OrigoCare! I want to order (Full Cash on Delivery):\n` +
      `• Product: ${p.name}\n` +
      `• Price: ${formatBDT(p.price)} BDT${idLine}\n` +
      `Please confirm availability (In-stock: 2-3 days / Restock: 4-5 days).`;
    return buildWhatsAppUrl(msg);
  }

  function showToast(message) {
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.hidden = true;
    }, 3200);
  }

  function updateAccountHeaderUI() {
    const user = getCurrentUser();
    if (user) {
      const first = user.name.split(" ")[0] || user.name;
      els.headerAccountLabel.textContent = `${first} · ${user.customerId}`;
      els.accountOpenBtn.classList.add("signed-in");
      if (els.drawerAccountText) {
        els.drawerAccountText.textContent = `${user.name} (${user.customerId})`;
      }
      // Auto-fill COD checkout form when empty
      if (els.codName && !els.codName.value.trim()) els.codName.value = user.name;
      if (els.codPhone && !els.codPhone.value.trim()) els.codPhone.value = user.phone;
      if (els.codAddress && !els.codAddress.value.trim()) els.codAddress.value = user.address;
      if (user.zone === "outside" || user.zone === "dhaka") {
        state.deliveryZone = user.zone;
        const radio = document.querySelector(`input[name="deliveryZone"][value="${user.zone}"]`);
        if (radio) radio.checked = true;
      }
    } else {
      els.headerAccountLabel.textContent = "লগইন";
      els.accountOpenBtn.classList.remove("signed-in");
      if (els.drawerAccountText) {
        els.drawerAccountText.textContent = "লগইন / অ্যাকাউন্ট (নিজের ID)";
      }
    }
  }

  function getCategoryCounts() {
    const counts = new Map();
    counts.set("All", PRODUCTS.length);
    for (const p of PRODUCTS) {
      counts.set(p.category, (counts.get(p.category) || 0) + 1);
    }
    return counts;
  }

  function renderCategoryChips() {
    const counts = getCategoryCounts();
    const categories = [
      "All",
      ...Array.from(counts.keys())
        .filter((k) => k !== "All")
        .sort((a, b) => counts.get(b) - counts.get(a)),
    ];

    els.categoryChips.innerHTML = categories
      .map((cat) => {
        const active = state.category === cat ? " active" : "";
        return `<button type="button" class="chip${active}" data-cat="${escapeHtml(cat)}" role="tab" aria-selected="${state.category === cat}">${escapeHtml(cat)}<span class="chip-count">(${counts.get(cat)})</span></button>`;
      })
      .join("");

    if (els.footerCategories) {
      els.footerCategories.innerHTML = categories
        .filter((c) => c !== "All")
        .slice(0, 6)
        .map(
          (cat) =>
            `<li><button type="button" data-footer-cat="${escapeHtml(cat)}">${escapeHtml(cat)} (${counts.get(cat)})</button></li>`
        )
        .join("");
    }

    if (els.drawerCategories) {
      els.drawerCategories.innerHTML = categories
        .map((cat) => {
          const active = state.category === cat ? " active" : "";
          const label = cat === "All" ? "সব প্রোডাক্ট (All)" : cat;
          return `<button type="button" class="drawer-cat-btn${active}" data-drawer-cat="${escapeHtml(cat)}"><span>${escapeHtml(label)}</span><span class="drawer-cat-count">${counts.get(cat)}</span></button>`;
        })
        .join("");
    }
  }

  function getFilteredProducts() {
    const q = state.search.trim().toLowerCase();
    let list = PRODUCTS.filter((p) => {
      if (state.category !== "All" && p.category !== state.category) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.description && p.description.toLowerCase().includes(q))
      );
    });

    if (state.sort === "price-asc") {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (state.sort === "price-desc") {
      list = [...list].sort((a, b) => b.price - a.price);
    } else if (state.sort === "name-asc") {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }

  function renderProducts() {
    const list = getFilteredProducts();
    const wishedIds = getUserWishlistIds();
    els.resultsSummary.textContent = `Showing ${list.length} of ${PRODUCTS.length} original products`;
    const hasFilter =
      state.category !== "All" ||
      state.search.trim() !== "" ||
      state.sort !== "featured";
    els.resetFiltersBtn.hidden = !hasFilter;

    if (list.length === 0) {
      els.grid.innerHTML = "";
      els.emptyState.hidden = false;
      return;
    }

    els.emptyState.hidden = true;
    els.grid.innerHTML = list
      .map((p, idx) => {
        const qty = state.cart[p.id] || 0;
        const isWished = wishedIds.includes(Number(p.id));
        const loadingAttr = idx < 12 ? "eager" : "lazy";
        const waHref = buildSingleProductWaUrl(p);
        const actionHtml =
          qty > 0
            ? `<div class="qty-stepper" data-id="${p.id}">
                 <button type="button" class="qty-dec" data-id="${p.id}" aria-label="Decrease quantity">&minus;</button>
                 <span>${qty}</span>
                 <button type="button" class="qty-inc" data-id="${p.id}" aria-label="Increase quantity">+</button>
               </div>`
            : `<button type="button" class="add-btn" data-add-id="${p.id}">+ Add</button>`;

        return `
          <article class="product-card" data-product-id="${p.id}">
            <div class="card-media" data-qv-id="${p.id}">
              <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" width="900" height="900" loading="${loadingAttr}" decoding="async" />
              <span class="card-tag">${escapeHtml(p.category)}</span>
              <span class="card-original-pill">100% Original</span>
              <button type="button" class="card-quickview-btn" data-qv-id="${p.id}" aria-label="Quick view ${escapeHtml(p.name)}" title="Quick View">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                  <circle cx="12" cy="12" r="3"></circle>
                </svg>
              </button>
              <button type="button" class="card-wish-btn${isWished ? " wished" : ""}" data-wish-id="${p.id}" aria-label="Save ${escapeHtml(p.name)} to wishlist" title="পছন্দের তালিকায় রাখুন">${isWished ? "&#9829;" : "&#9825;"}</button>
            </div>
            <div class="card-body">
              <div class="card-meta">${escapeHtml(p.brand)}${p.volume ? " &middot; " + escapeHtml(p.volume) : ""}</div>
              <h2 class="card-title" data-qv-id="${p.id}" title="${escapeHtml(p.name)}">${escapeHtml(p.name)}</h2>
              <p class="card-desc" data-qv-id="${p.id}">${escapeHtml(p.description || "")}</p>
              <div class="card-cod-line">ক্যাশ অন ডেলিভারি &middot; ২&ndash;৩ দিন (স্টক) / ৪&ndash;৫ দিন</div>
              <div class="card-footer">
                <div class="price-block">
                  <div class="price-top-line">
                    <span class="price-current">${formatBDT(p.price)}</span>
                    <span class="discount-pill">-${p.discountPercent}%</span>
                  </div>
                  <div class="price-compare-line">
                    <s class="price-compare">${formatBDT(p.comparePrice)}</s>
                    <span class="price-sub">&middot; COD</span>
                  </div>
                </div>
                <div class="card-actions-group">
                  <a href="${escapeHtml(waHref)}" target="_blank" rel="noopener noreferrer" class="card-wa-btn" title="Order via WhatsApp (${WHATSAPP_DISPLAY})" aria-label="Order ${escapeHtml(p.name)} on WhatsApp">
                    <svg viewBox="0 0 24 24" fill="currentColor" width="15" height="15" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.08c-.24.68-1.42 1.3-1.95 1.38-.5.08-1.14.11-1.84-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.94-4.37-.14-.2-1.18-1.57-1.18-3 0-1.43.75-2.13 1.01-2.42.27-.29.58-.36.78-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.83 2.02.9 2.17.07.15.12.32.02.52-.1.2-.15.32-.29.49-.15.17-.3.38-.43.51-.14.14-.29.3-.13.59.17.29.75 1.24 1.61 2 1.1.98 2.03 1.29 2.32 1.43.29.15.46.12.63-.07.17-.2.73-.85.92-1.14.2-.29.39-.24.66-.15.27.1 1.7.8 1.99.95.29.14.48.22.55.34.08.12.08.7-.16 1.38z"/></svg>
                  </a>
                  ${actionHtml}
                </div>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function getCartEntries() {
    return Object.entries(state.cart)
      .map(([id, qty]) => ({
        product: PRODUCTS.find((p) => String(p.id) === String(id)),
        qty: Number(qty),
      }))
      .filter((entry) => entry.product && entry.qty > 0);
  }

  function getDeliveryCharge(subtotal) {
    if (subtotal <= 0) return 0;
    return state.deliveryZone === "outside" ? 150 : 120;
  }

  function updateCartUI() {
    const entries = getCartEntries();
    const totalItems = entries.reduce((sum, e) => sum + e.qty, 0);
    const subtotal = entries.reduce((sum, e) => sum + e.product.price * e.qty, 0);
    const totalCompare = entries.reduce(
      (sum, e) => sum + (e.product.comparePrice || e.product.price) * e.qty,
      0
    );
    const totalSavings = Math.max(0, totalCompare - subtotal);
    const delivery = getDeliveryCharge(subtotal);

    els.headerCartCount.textContent = String(totalItems);
    if (els.drawerCartCount) {
      els.drawerCartCount.textContent = String(totalItems);
    }

    if (entries.length === 0) {
      els.cartItems.innerHTML = "";
      els.cartEmpty.hidden = false;
      els.cartFooter.hidden = true;
      return;
    }

    els.cartEmpty.hidden = true;
    els.cartFooter.hidden = false;
    els.cartSubtotal.textContent = formatBDT(subtotal);
    if (els.cartSavings) {
      els.cartSavings.textContent = "-" + formatBDT(totalSavings);
    }
    els.cartDelivery.textContent = formatBDT(delivery);
    els.cartTotal.textContent = formatBDT(subtotal + delivery);

    els.cartItems.innerHTML = entries
      .map(
        ({ product, qty }) => `
        <div class="cart-item">
          <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" width="64" height="64" />
          <div>
            <p class="cart-item-title">${escapeHtml(product.name)}</p>
            <span class="cart-item-price">${formatBDT(product.price)} <s class="cart-item-compare">${formatBDT(product.comparePrice)}</s> &times; ${qty}</span>
          </div>
          <div class="cart-item-actions">
            <div class="qty-stepper">
              <button type="button" class="qty-dec" data-id="${product.id}" aria-label="Decrease">&minus;</button>
              <span>${qty}</span>
              <button type="button" class="qty-inc" data-id="${product.id}" aria-label="Increase">+</button>
            </div>
            <button type="button" class="cart-remove" data-remove-id="${product.id}">Remove</button>
          </div>
        </div>
      `
      )
      .join("");
  }

  function changeCartQty(productId, delta) {
    const curr = state.cart[productId] || 0;
    const next = curr + delta;
    if (next <= 0) {
      delete state.cart[productId];
    } else {
      state.cart[productId] = next;
    }
    saveJson(STORAGE_KEYS.CART, state.cart);
    updateCartUI();
    renderProducts();
  }

  function recordOrderForUser(channel, customerDetails) {
    const user = getCurrentUser();
    const entries = getCartEntries();
    if (entries.length === 0) return null;

    const subtotal = entries.reduce((sum, e) => sum + e.product.price * e.qty, 0);
    const delivery = getDeliveryCharge(subtotal);
    const order = {
      orderId: "ORD-" + Date.now().toString().slice(-6),
      customerId: user ? user.customerId : "GUEST",
      createdAt: new Date().toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      channel,
      status: channel === "whatsapp" ? "Sent via WhatsApp" : "Confirmed (COD)",
      zone: state.deliveryZone,
      deliveryCharge: delivery,
      subtotal,
      total: subtotal + delivery,
      customerName: customerDetails.name,
      customerPhone: customerDetails.phone,
      customerAddress: customerDetails.address,
      items: entries.map(({ product, qty }) => ({
        id: product.id,
        name: product.name,
        price: product.price,
        qty,
      })),
    };

    if (user) {
      const map = getOrdersMap();
      const prev = Array.isArray(map[user.customerId]) ? map[user.customerId] : [];
      map[user.customerId] = [order, ...prev];
      saveJson(STORAGE_KEYS.ORDERS, map);
    }
    return order;
  }

  function updateQuickViewWishBtn(productId) {
    if (!els.qvWishBtn) return;
    const isWished = getUserWishlistIds().includes(Number(productId));
    els.qvWishBtn.classList.toggle("wished", isWished);
    els.qvWishBtn.innerHTML = isWished ? "&#9829; Saved" : "&#9825; Save";
  }

  function openQuickView(productId) {
    const p = PRODUCTS.find((item) => String(item.id) === String(productId));
    if (!p) return;
    state.quickViewId = p.id;
    els.qvImage.src = p.image;
    els.qvImage.alt = p.name;
    els.qvCategory.textContent = p.category;
    els.qvBrand.textContent = p.brand;
    els.qvTitle.textContent = p.name;
    els.qvPrice.textContent = formatBDT(p.price);
    if (els.qvComparePrice) {
      els.qvComparePrice.textContent = formatBDT(p.comparePrice);
    }
    if (els.qvDiscountBadge) {
      const saved = Math.max(0, p.comparePrice - p.price);
      els.qvDiscountBadge.textContent = `${p.discountPercent}% OFF · Save ${formatBDT(saved)}`;
    }
    if (els.qvDesc) {
      els.qvDesc.textContent = p.description || "";
    }
    els.qvWaBtn.href = buildSingleProductWaUrl(p);
    updateQuickViewWishBtn(p.id);

    const specs = [
      ["Authenticity", "100% Original Imported Product"],
      ["Brand", p.brand],
      ["Category", p.category],
      ["Payment", "Full Cash on Delivery (No Advance)"],
      ["Delivery Charge", "Inside Dhaka \u09F3120 / Outside Dhaka \u09F3150"],
      ["Delivery Time", "2\u20133 Days (In Stock) / 4\u20135 Days (If Restocking)"],
    ];
    if (p.volume) specs.splice(3, 0, ["Pack / Size", p.volume]);
    specs.push(["WhatsApp Order", WHATSAPP_DISPLAY]);

    els.qvSpecs.innerHTML = specs
      .map(([k, v]) => `<dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd>`)
      .join("");

    els.quickViewModal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeQuickView() {
    els.quickViewModal.hidden = true;
    state.quickViewId = null;
    syncBodyScroll();
  }

  function openMenu() {
    if (!els.sideMenuDrawer) return;
    els.menuOverlay.hidden = false;
    els.sideMenuDrawer.hidden = false;
    if (els.menuOpenBtn) els.menuOpenBtn.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
  }

  function closeMenu() {
    if (!els.sideMenuDrawer) return;
    els.menuOverlay.hidden = true;
    els.sideMenuDrawer.hidden = true;
    if (els.menuOpenBtn) els.menuOpenBtn.setAttribute("aria-expanded", "false");
    syncBodyScroll();
  }

  function openCart() {
    closeMenu();
    closeAccountModal();
    updateAccountHeaderUI();
    updateCartUI();
    els.cartOverlay.hidden = false;
    els.cartDrawer.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeCart() {
    els.cartOverlay.hidden = true;
    els.cartDrawer.hidden = true;
    syncBodyScroll();
  }

  function syncBodyScroll() {
    const anyOpen =
      !els.quickViewModal.hidden ||
      !els.cartDrawer.hidden ||
      (els.sideMenuDrawer && !els.sideMenuDrawer.hidden) ||
      (els.accountModal && !els.accountModal.hidden);
    document.body.style.overflow = anyOpen ? "hidden" : "";
  }

  function switchAuthTab(mode) {
    const isLogin = mode === "login";
    els.authTabLogin.classList.toggle("active", isLogin);
    els.authTabRegister.classList.toggle("active", !isLogin);
    els.authTabLogin.setAttribute("aria-selected", String(isLogin));
    els.authTabRegister.setAttribute("aria-selected", String(!isLogin));
    els.loginForm.hidden = !isLogin;
    els.registerForm.hidden = isLogin;
    els.authError.hidden = true;
    els.regError.hidden = true;
  }

  function switchDashTab(tabName) {
    state.activeDashTab = tabName;
    document.querySelectorAll(".dash-tab").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.dashTab === tabName);
    });
    els.dashPanelOrders.hidden = tabName !== "orders";
    els.dashPanelWishlist.hidden = tabName !== "wishlist";
    els.dashPanelProfile.hidden = tabName !== "profile";
  }

  function renderDashboard() {
    const user = getCurrentUser();
    if (!user) {
      els.authView.hidden = false;
      els.dashboardView.hidden = true;
      return;
    }
    els.authView.hidden = true;
    els.dashboardView.hidden = false;

    const initials = user.name
      .split(/\s+/)
      .slice(0, 2)
      .map((s) => s[0] || "")
      .join("")
      .toUpperCase() || "OC";
    els.dashAvatar.textContent = initials;
    els.dashUserName.textContent = user.name;
    els.dashCustomerId.textContent = user.customerId;
    els.dashUserPhone.textContent = user.phone;

    const orders = getOrdersMap()[user.customerId] || [];
    const wishedIds = getUserWishlistIds();
    const totalSpent = orders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);

    els.dashTotalOrders.textContent = String(orders.length);
    els.dashTotalSpent.textContent = formatBDT(totalSpent);
    els.dashWishCount.textContent = String(wishedIds.length);

    // Order history panel
    if (orders.length === 0) {
      els.orderHistoryList.innerHTML = "";
      els.orderHistoryEmpty.hidden = false;
    } else {
      els.orderHistoryEmpty.hidden = true;
      els.orderHistoryList.innerHTML = orders
        .map((ord) => {
          const isWa = ord.channel === "whatsapp";
          const zoneText = ord.zone === "outside" ? "ঢাকার বাইরে" : "ঢাকার ভেতরে";
          const waQuery =
            `Hello OrigoCare! Order update request:\n` +
            `Customer ID: ${user.customerId}\n` +
            `Order ID: ${ord.orderId}\n` +
            `Total: ${formatBDT(ord.total)}`;
          return `
            <div class="order-card">
              <div class="order-card-head">
                <div>
                  <div class="order-id-text">${escapeHtml(ord.orderId)} &middot; ${escapeHtml(user.customerId)}</div>
                  <div class="order-date-text">${escapeHtml(ord.createdAt)} &middot; ${escapeHtml(zoneText)}</div>
                </div>
                <span class="order-status-pill${isWa ? " wa" : ""}">${escapeHtml(ord.status)}</span>
              </div>
              <ul class="order-items-ul">
                ${ord.items
                  .map(
                    (it) =>
                      `<li>${escapeHtml(it.name)} &times; ${it.qty} (${formatBDT(it.price * it.qty)})</li>`
                  )
                  .join("")}
              </ul>
              <div class="order-card-foot">
                <strong>মোট (ডেলিভারিসহ): ${formatBDT(ord.total)}</strong>
                <div class="order-foot-actions">
                  <button type="button" class="mini-btn" data-reorder-id="${escapeHtml(ord.orderId)}">আবার অর্ডার</button>
                  <a href="${escapeHtml(buildWhatsAppUrl(waQuery))}" target="_blank" rel="noopener noreferrer" class="mini-btn wa">WhatsApp হেল্প</a>
                </div>
              </div>
            </div>
          `;
        })
        .join("");
    }

    // Wishlist panel
    const wishProducts = wishedIds
      .map((id) => PRODUCTS.find((p) => Number(p.id) === Number(id)))
      .filter(Boolean);
    if (wishProducts.length === 0) {
      els.wishlistGrid.innerHTML = "";
      els.wishlistEmpty.hidden = false;
    } else {
      els.wishlistEmpty.hidden = true;
      els.wishlistGrid.innerHTML = wishProducts
        .map(
          (p) => `
          <div class="wish-card">
            <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" width="56" height="56" />
            <div>
              <p class="wish-card-title">${escapeHtml(p.name)}</p>
              <span class="wish-card-price">${formatBDT(p.price)}</span>
              <div class="wish-card-btns">
                <button type="button" class="mini-btn" data-wish-add="${p.id}">+ কার্টে দিন</button>
                <button type="button" class="cart-remove" data-wish-remove="${p.id}">সরান</button>
              </div>
            </div>
          </div>
        `
        )
        .join("");
    }

    // Profile panel
    els.profName.value = user.name;
    els.profPhone.value = user.phone;
    els.profZone.value = user.zone || "dhaka";
    els.profIdReadonly.value = user.customerId;
    els.profAddress.value = user.address;
    switchDashTab(state.activeDashTab);
  }

  function openAccountModal(preferredTab) {
    closeMenu();
    closeCart();
    closeQuickView();
    if (preferredTab) state.activeDashTab = preferredTab;
    renderDashboard();
    els.accountModal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeAccountModal() {
    if (!els.accountModal) return;
    els.accountModal.hidden = true;
    syncBodyScroll();
  }

  function resetAllFilters() {
    state.category = "All";
    state.search = "";
    state.sort = "featured";
    els.searchInput.value = "";
    els.clearSearchBtn.hidden = true;
    els.sortSelect.value = "featured";
    renderCategoryChips();
    renderProducts();
  }

  // Event Listeners
  els.categoryChips.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-cat]");
    if (!btn) return;
    state.category = btn.dataset.cat;
    renderCategoryChips();
    renderProducts();
  });

  if (els.footerCategories) {
    els.footerCategories.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-footer-cat]");
      if (!btn) return;
      state.category = btn.dataset.footerCat;
      renderCategoryChips();
      renderProducts();
      const catalogEl = document.getElementById("catalog");
      if (catalogEl) catalogEl.scrollIntoView({ behavior: "smooth" });
    });
  }

  els.searchInput.addEventListener("input", () => {
    state.search = els.searchInput.value;
    els.clearSearchBtn.hidden = state.search.length === 0;
    renderProducts();
  });

  els.clearSearchBtn.addEventListener("click", () => {
    state.search = "";
    els.searchInput.value = "";
    els.clearSearchBtn.hidden = true;
    els.searchInput.focus();
    renderProducts();
  });

  els.sortSelect.addEventListener("change", () => {
    state.sort = els.sortSelect.value;
    renderProducts();
  });

  els.resetFiltersBtn.addEventListener("click", resetAllFilters);
  els.emptyResetBtn.addEventListener("click", resetAllFilters);

  document.querySelectorAll('input[name="deliveryZone"]').forEach((radio) => {
    radio.addEventListener("change", (e) => {
      state.deliveryZone = e.target.value;
      updateCartUI();
    });
  });

  els.grid.addEventListener("click", (e) => {
    if (e.target.closest(".card-wa-btn")) return;
    const wishBtn = e.target.closest("[data-wish-id]");
    if (wishBtn) {
      e.stopPropagation();
      toggleWishlist(wishBtn.dataset.wishId);
      return;
    }
    const addBtn = e.target.closest("[data-add-id]");
    if (addBtn) {
      changeCartQty(addBtn.dataset.addId, 1);
      showToast("Added to OrigoCare cart");
      return;
    }
    const incBtn = e.target.closest(".qty-inc");
    if (incBtn) {
      changeCartQty(incBtn.dataset.id, 1);
      return;
    }
    const decBtn = e.target.closest(".qty-dec");
    if (decBtn) {
      changeCartQty(decBtn.dataset.id, -1);
      return;
    }
    const qvTrigger = e.target.closest("[data-qv-id]");
    if (qvTrigger) {
      openQuickView(qvTrigger.dataset.qvId);
    }
  });

  els.cartItems.addEventListener("click", (e) => {
    const incBtn = e.target.closest(".qty-inc");
    if (incBtn) changeCartQty(incBtn.dataset.id, 1);
    const decBtn = e.target.closest(".qty-dec");
    if (decBtn) changeCartQty(decBtn.dataset.id, -1);
    const remBtn = e.target.closest("[data-remove-id]");
    if (remBtn) {
      delete state.cart[remBtn.dataset.removeId];
      saveJson(STORAGE_KEYS.CART, state.cart);
      updateCartUI();
      renderProducts();
    }
  });

  els.qvAddBtn.addEventListener("click", () => {
    if (!state.quickViewId) return;
    changeCartQty(state.quickViewId, 1);
    closeQuickView();
    showToast("Added to OrigoCare cart");
  });

  if (els.qvWishBtn) {
    els.qvWishBtn.addEventListener("click", () => {
      if (state.quickViewId) toggleWishlist(state.quickViewId);
    });
  }

  els.qvCloseBtn.addEventListener("click", closeQuickView);
  els.quickViewModal.addEventListener("click", (e) => {
    if (e.target === els.quickViewModal) closeQuickView();
  });

  els.cartOpenBtn.addEventListener("click", openCart);
  els.cartCloseBtn.addEventListener("click", closeCart);
  els.cartOverlay.addEventListener("click", closeCart);

  if (els.menuOpenBtn) els.menuOpenBtn.addEventListener("click", openMenu);
  if (els.menuCloseBtn) els.menuCloseBtn.addEventListener("click", closeMenu);
  if (els.menuOverlay) els.menuOverlay.addEventListener("click", closeMenu);

  if (els.drawerHomeBtn) {
    els.drawerHomeBtn.addEventListener("click", () => {
      resetAllFilters();
      closeMenu();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
  if (els.brandHomeLink) {
    els.brandHomeLink.addEventListener("click", resetAllFilters);
  }
  if (els.navHomeLink) {
    els.navHomeLink.addEventListener("click", resetAllFilters);
  }
  if (els.drawerCartBtn) {
    els.drawerCartBtn.addEventListener("click", openCart);
  }
  if (els.accountOpenBtn) {
    els.accountOpenBtn.addEventListener("click", () => openAccountModal("orders"));
  }
  if (els.drawerAccountBtn) {
    els.drawerAccountBtn.addEventListener("click", () => openAccountModal("orders"));
  }
  if (els.drawerOrdersBtn) {
    els.drawerOrdersBtn.addEventListener("click", () => openAccountModal("orders"));
  }
  if (els.accountCloseBtn) {
    els.accountCloseBtn.addEventListener("click", closeAccountModal);
  }
  if (els.accountModal) {
    els.accountModal.addEventListener("click", (e) => {
      if (e.target === els.accountModal) closeAccountModal();
    });
  }

  if (els.authTabLogin) {
    els.authTabLogin.addEventListener("click", () => switchAuthTab("login"));
  }
  if (els.authTabRegister) {
    els.authTabRegister.addEventListener("click", () => switchAuthTab("register"));
  }
  if (els.switchToRegisterBtn) {
    els.switchToRegisterBtn.addEventListener("click", () => switchAuthTab("register"));
  }

  if (els.registerForm) {
    els.registerForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      els.regError.hidden = true;
      const name = els.regName.value.trim();
      const phone = els.regPhone.value.trim();
      const zone = els.regZone.value;
      const password = els.regPassword.value;
      const address = els.regAddress.value.trim();

      if (phone.length < 10) {
        els.regError.textContent = "সঠিক ১১ ডিজিটের মোবাইল নম্বর লিখুন।";
        els.regError.hidden = false;
        return;
      }

      const users = getUsers();
      if (users.some((u) => u.phone === phone)) {
        els.regError.textContent = "এই মোবাইল নম্বরে আগেই একটি অ্যাকাউন্ট আছে। অনুগ্রহ করে লগইন করুন।";
        els.regError.hidden = false;
        return;
      }

      const customerId = generateNextCustomerId(users);
      const passHash = await hashPassword(password, customerId);
      const newUser = {
        customerId,
        name,
        phone,
        zone,
        address,
        passHash,
        createdAt: new Date().toISOString(),
      };
      users.push(newUser);
      saveUsers(users);
      setSession(customerId);
      els.registerForm.reset();
      updateAccountHeaderUI();
      renderProducts();
      renderDashboard();
      showToast(`স্বাগতম ${name}! আপনার নিজস্ব ID: ${customerId}`);
    });
  }

  if (els.loginForm) {
    els.loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      els.authError.hidden = true;
      const ident = els.loginIdentifier.value.trim();
      const password = els.loginPassword.value;
      const users = getUsers();
      const user = users.find(
        (u) => u.phone === ident || u.customerId.toLowerCase() === ident.toLowerCase()
      );
      if (!user) {
        els.authError.textContent = "এই মোবাইল নম্বর বা Customer ID খুঁজে পাওয়া যায়নি।";
        els.authError.hidden = false;
        return;
      }
      const passHash = await hashPassword(password, user.customerId);
      if (passHash !== user.passHash) {
        els.authError.textContent = "পাসওয়ার্ডটি সঠিক নয়। আবার চেষ্টা করুন।";
        els.authError.hidden = false;
        return;
      }
      setSession(user.customerId);
      els.loginForm.reset();
      updateAccountHeaderUI();
      renderProducts();
      renderDashboard();
      showToast(`স্বাগতম ${user.name} (${user.customerId})`);
    });
  }

  if (els.logoutBtn) {
    els.logoutBtn.addEventListener("click", () => {
      setSession(null);
      updateAccountHeaderUI();
      renderProducts();
      renderDashboard();
      showToast("সফলভাবে লগআউট হয়েছেন।");
    });
  }

  if (els.copyCustomerIdBtn) {
    els.copyCustomerIdBtn.addEventListener("click", async () => {
      const id = els.dashCustomerId.textContent;
      try {
        await navigator.clipboard.writeText(id);
        showToast(`Customer ID কপি হয়েছে: ${id}`);
      } catch {
        showToast(`আপনার Customer ID: ${id}`);
      }
    });
  }

  document.querySelectorAll(".dash-tab").forEach((btn) => {
    btn.addEventListener("click", () => switchDashTab(btn.dataset.dashTab));
  });

  if (els.profileForm) {
    els.profileForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const user = getCurrentUser();
      if (!user) return;
      const users = getUsers().map((u) => {
        if (u.customerId !== user.customerId) return u;
        return {
          ...u,
          name: els.profName.value.trim(),
          phone: els.profPhone.value.trim(),
          zone: els.profZone.value,
          address: els.profAddress.value.trim(),
        };
      });
      saveUsers(users);
      els.codName.value = els.profName.value.trim();
      els.codPhone.value = els.profPhone.value.trim();
      els.codAddress.value = els.profAddress.value.trim();
      updateAccountHeaderUI();
      renderDashboard();
      showToast("প্রোফাইল ও ঠিকানা আপডেট হয়েছে।");
    });
  }

  if (els.orderHistoryList) {
    els.orderHistoryList.addEventListener("click", (e) => {
      const reorderBtn = e.target.closest("[data-reorder-id]");
      if (!reorderBtn) return;
      const user = getCurrentUser();
      if (!user) return;
      const orders = getOrdersMap()[user.customerId] || [];
      const order = orders.find((o) => o.orderId === reorderBtn.dataset.reorderId);
      if (!order) return;
      for (const it of order.items) {
        state.cart[it.id] = (state.cart[it.id] || 0) + it.qty;
      }
      saveJson(STORAGE_KEYS.CART, state.cart);
      updateCartUI();
      renderProducts();
      openCart();
      showToast(`${order.orderId} এর প্রোডাক্টগুলো কার্টে যোগ হয়েছে।`);
    });
  }

  if (els.wishlistGrid) {
    els.wishlistGrid.addEventListener("click", (e) => {
      const addBtn = e.target.closest("[data-wish-add]");
      if (addBtn) {
        changeCartQty(addBtn.dataset.wishAdd, 1);
        showToast("কার্টে যোগ করা হয়েছে।");
        return;
      }
      const remBtn = e.target.closest("[data-wish-remove]");
      if (remBtn) {
        toggleWishlist(remBtn.dataset.wishRemove);
      }
    });
  }

  if (els.drawerCategories) {
    els.drawerCategories.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-drawer-cat]");
      if (!btn) return;
      state.category = btn.dataset.drawerCat;
      renderCategoryChips();
      renderProducts();
      closeMenu();
      const catalogEl = document.getElementById("catalog");
      if (catalogEl) catalogEl.scrollIntoView({ behavior: "smooth" });
    });
  }

  document.querySelectorAll("[data-drawer-link]").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  els.checkoutBtn.addEventListener("click", () => {
    const entries = getCartEntries();
    if (entries.length === 0) return;
    const name = els.codName.value.trim();
    const phone = els.codPhone.value.trim();
    const address = els.codAddress.value.trim();
    if (!name || !phone || !address) {
      showToast("অনুগ্রহ করে নাম, মোবাইল নম্বর ও ঠিকানা দিন (অথবা WhatsApp দিয়ে অর্ডার করুন)।");
      return;
    }
    const order = recordOrderForUser("cod", { name, phone, address });
    state.cart = {};
    saveJson(STORAGE_KEYS.CART, state.cart);
    updateCartUI();
    renderProducts();
    closeCart();
    const extra = order && order.customerId !== "GUEST"
      ? ` অর্ডার ${order.orderId} আপনার অ্যাকাউন্ট (${order.customerId})-এ সেভ হয়েছে।`
      : "";
    showToast(`ক্যাশ অন ডেলিভারি অর্ডার কনফার্ম হয়েছে!${extra}`);
  });

  els.waCheckoutBtn.addEventListener("click", () => {
    const entries = getCartEntries();
    if (entries.length === 0) return;
    const subtotal = entries.reduce((sum, e) => sum + e.product.price * e.qty, 0);
    const delivery = getDeliveryCharge(subtotal);
    const zoneLabel = state.deliveryZone === "outside" ? "Outside Dhaka" : "Inside Dhaka";
    const lines = entries.map(
      ({ product, qty }, idx) =>
        `${idx + 1}. ${product.name} (${qty} x ${formatBDT(product.price)}) = ${formatBDT(product.price * qty)}`
    );
    const user = getCurrentUser();
    const name = els.codName.value.trim() || (user ? user.name : "Not provided");
    const phone = els.codPhone.value.trim() || (user ? user.phone : "Not provided");
    const address = els.codAddress.value.trim() || (user ? user.address : "Not provided");

    const order = recordOrderForUser("whatsapp", { name, phone, address });
    const idLine = user ? `Customer ID: ${user.customerId}\n` : "";
    const ordLine = order ? `Order Ref: ${order.orderId}\n` : "";

    const msg =
      `Hello OrigoCare! New Full Cash on Delivery Order:\n\n` +
      lines.join("\n") +
      `\n\nSubtotal: ${formatBDT(subtotal)}\n` +
      `Delivery (${zoneLabel}): ${formatBDT(delivery)}\n` +
      `Total Payable (COD): ${formatBDT(subtotal + delivery)}\n\n` +
      `${idLine}${ordLine}Customer: ${name}\nPhone: ${phone}\nAddress: ${address}`;

    window.open(buildWhatsAppUrl(msg), "_blank", "noopener,noreferrer");
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!els.quickViewModal.hidden) closeQuickView();
      if (!els.cartDrawer.hidden) closeCart();
      if (els.sideMenuDrawer && !els.sideMenuDrawer.hidden) closeMenu();
      if (els.accountModal && !els.accountModal.hidden) closeAccountModal();
    }
  });

  // Initial render
  if (els.heroTotalCount) {
    els.heroTotalCount.textContent = String(PRODUCTS.length);
  }
  updateAccountHeaderUI();
  renderCategoryChips();
  renderProducts();
  updateCartUI();
})();
