(function () {
  "use strict";

  const WHATSAPP_NUMBER = "8801612503009";
  const WHATSAPP_DISPLAY = "01612503009";
  const PRODUCTS = Array.isArray(window.ORIGOCARE_PRODUCTS)
    ? window.ORIGOCARE_PRODUCTS
    : [];

  const state = {
    category: "All",
    search: "",
    sort: "featured",
    deliveryZone: "dhaka",
    cart: loadCart(),
    quickViewId: null,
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
    menuOpenBtn: document.getElementById("menuOpenBtn"),
    menuCloseBtn: document.getElementById("menuCloseBtn"),
    menuOverlay: document.getElementById("menuOverlay"),
    sideMenuDrawer: document.getElementById("sideMenuDrawer"),
    drawerHomeBtn: document.getElementById("drawerHomeBtn"),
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
    qvWaBtn: document.getElementById("qvWaBtn"),
    toast: document.getElementById("toast"),
  };

  let toastTimer = null;

  function loadCart() {
    try {
      const raw = localStorage.getItem("origocare_cart_v1");
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function saveCart() {
    try {
      localStorage.setItem("origocare_cart_v1", JSON.stringify(state.cart));
    } catch {
      // ignore storage errors
    }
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
    const msg =
      `Hello OrigoCare! I want to order (Full Cash on Delivery):\n` +
      `• Product: ${p.name}\n` +
      `• Price: ${formatBDT(p.price)} BDT\n` +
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
    }, 3000);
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
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                  <circle cx="12" cy="12" r="3"></circle>
                </svg>
              </button>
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
                    <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.08c-.24.68-1.42 1.3-1.95 1.38-.5.08-1.14.11-1.84-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.94-4.37-.14-.2-1.18-1.57-1.18-3 0-1.43.75-2.13 1.01-2.42.27-.29.58-.36.78-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.83 2.02.9 2.17.07.15.12.32.02.52-.1.2-.15.32-.29.49-.15.17-.3.38-.43.51-.14.14-.29.3-.13.59.17.29.75 1.24 1.61 2 1.1.98 2.03 1.29 2.32 1.43.29.15.46.12.63-.07.17-.2.73-.85.92-1.14.2-.29.39-.24.66-.15.27.1 1.7.8 1.99.95.29.14.48.22.55.34.08.12.08.7-.16 1.38z"/></svg>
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
    saveCart();
    updateCartUI();
    renderProducts();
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
    if (els.cartDrawer.hidden && (!els.sideMenuDrawer || els.sideMenuDrawer.hidden)) {
      document.body.style.overflow = "";
    }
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
    if (els.quickViewModal.hidden && els.cartDrawer.hidden) {
      document.body.style.overflow = "";
    }
  }

  function openCart() {
    closeMenu();
    els.cartOverlay.hidden = false;
    els.cartDrawer.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeCart() {
    els.cartOverlay.hidden = true;
    els.cartDrawer.hidden = true;
    if (els.quickViewModal.hidden && (!els.sideMenuDrawer || els.sideMenuDrawer.hidden)) {
      document.body.style.overflow = "";
    }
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
    if (e.target.closest(".card-wa-btn")) {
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
      saveCart();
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

  els.qvCloseBtn.addEventListener("click", closeQuickView);
  els.quickViewModal.addEventListener("click", (e) => {
    if (e.target === els.quickViewModal) closeQuickView();
  });

  els.cartOpenBtn.addEventListener("click", openCart);
  els.cartCloseBtn.addEventListener("click", closeCart);
  els.cartOverlay.addEventListener("click", closeCart);

  if (els.menuOpenBtn) {
    els.menuOpenBtn.addEventListener("click", openMenu);
  }
  if (els.menuCloseBtn) {
    els.menuCloseBtn.addEventListener("click", closeMenu);
  }
  if (els.menuOverlay) {
    els.menuOverlay.addEventListener("click", closeMenu);
  }
  if (els.drawerHomeBtn) {
    els.drawerHomeBtn.addEventListener("click", () => {
      resetAllFilters();
      closeMenu();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
  if (els.brandHomeLink) {
    els.brandHomeLink.addEventListener("click", () => {
      resetAllFilters();
    });
  }
  if (els.navHomeLink) {
    els.navHomeLink.addEventListener("click", () => {
      resetAllFilters();
    });
  }
  if (els.drawerCartBtn) {
    els.drawerCartBtn.addEventListener("click", openCart);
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
      showToast("Please enter Name, Mobile & Address (or click Send via WhatsApp).");
      return;
    }
    state.cart = {};
    saveCart();
    updateCartUI();
    renderProducts();
    closeCart();
    showToast(`COD Order confirmed for ${name}! Delivery: 2-3 days (stock) / 4-5 days (restock).`);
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
    const name = els.codName.value.trim() || "Not provided";
    const phone = els.codPhone.value.trim() || "Not provided";
    const address = els.codAddress.value.trim() || "Not provided";

    const msg =
      `Hello OrigoCare! New Full Cash on Delivery Order:\n\n` +
      lines.join("\n") +
      `\n\nSubtotal: ${formatBDT(subtotal)}\n` +
      `Delivery (${zoneLabel}): ${formatBDT(delivery)}\n` +
      `Total Payable (COD): ${formatBDT(subtotal + delivery)}\n\n` +
      `Customer: ${name}\nPhone: ${phone}\nAddress: ${address}`;

    window.open(buildWhatsAppUrl(msg), "_blank", "noopener,noreferrer");
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!els.quickViewModal.hidden) closeQuickView();
      if (!els.cartDrawer.hidden) closeCart();
      if (els.sideMenuDrawer && !els.sideMenuDrawer.hidden) closeMenu();
    }
  });

  // Initial render
  if (els.heroTotalCount) {
    els.heroTotalCount.textContent = String(PRODUCTS.length);
  }
  renderCategoryChips();
  renderProducts();
  updateCartUI();
})();
