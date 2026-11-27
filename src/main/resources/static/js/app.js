"use strict";

/**
 * SmartMarket Frontend Application
 * Pure ES6 Vanilla JS integrated directly with Spring Boot REST API:
 * - GET  /api/products
 * - POST /api/products
 * - GET  /api/ai/recommend?query={text}
 * - GET  /api/ai/logs
 */

const state = {
  products: [],
  categories: [],
  logs: [],
  selectedCategoryId: "all",
  searchQuery: "",
  sortBy: "newest",
  isLoadingProducts: false,
  isLoadingLogs: false,
  isAskingAi: false,
  isCreatingProduct: false,
  activeDetailProduct: null,
};

// Fallback kategori awal jika tabel produk kosong [] saat aplikasi dibuka
const FALLBACK_CATEGORIES = [
  { id: 1, name: "Laptop & Komputer" },
  { id: 2, name: "Smartphone & Tablet" },
  { id: 3, name: "Aksesoris & Periferal" },
  { id: 4, name: "Audio & Wearable" },
];

const dom = {};

document.addEventListener("DOMContentLoaded", () => {
  cacheDom();
  bindEvents();
  initializeApp();
});

function cacheDom() {
  dom.backendStatusBtn = document.getElementById("backend-status-btn");
  dom.backendStatusDot = document.getElementById("backend-status-dot");
  dom.backendStatusText = document.getElementById("backend-status-text");
  dom.backendSyncTime = document.getElementById("backend-sync-time");

  dom.brandResetBtn = document.getElementById("brand-reset-btn");
  dom.headerSearchForm = document.getElementById("header-search-form");
  dom.searchInput = document.getElementById("catalog-search-input");
  dom.clearSearchBtn = document.getElementById("clear-search-btn");
  dom.headerAskAiBtn = document.getElementById("header-ask-ai-btn");
  dom.navLogsCount = document.getElementById("nav-logs-count");
  dom.openAddModalBtn = document.getElementById("open-add-modal-btn");

  dom.categoryStrip = document.getElementById("category-strip");

  dom.promoAiForm = document.getElementById("promo-ai-form");
  dom.promoAiInput = document.getElementById("promo-ai-input");
  dom.promoOpenAddBtn = document.getElementById("promo-open-add-btn");

  dom.catalogCountLabel = document.getElementById("catalog-count-label");
  dom.activeFilterWrap = document.getElementById("active-filter-wrap");
  dom.activeFilterText = document.getElementById("active-filter-text");
  dom.resetFiltersBtn = document.getElementById("reset-filters-btn");
  dom.sortSelect = document.getElementById("sort-select");
  dom.reloadProductsBtn = document.getElementById("reload-products-btn");
  dom.catalogErrorBox = document.getElementById("catalog-error-box");
  dom.catalogGrid = document.getElementById("catalog-grid");

  dom.aiQuickPrompts = document.getElementById("ai-quick-prompts");
  dom.aiRecommendForm = document.getElementById("ai-recommend-form");
  dom.aiQueryInput = document.getElementById("ai-query-input");
  dom.aiSubmitBtn = document.getElementById("ai-submit-btn");
  dom.aiSubmitSpinner = document.getElementById("ai-submit-spinner");
  dom.aiLoading = document.getElementById("ai-loading");
  dom.aiErrorBox = document.getElementById("ai-error-box");
  dom.aiResultCard = document.getElementById("ai-result-card");
  dom.aiResultQuery = document.getElementById("ai-result-query");
  dom.aiResultBody = document.getElementById("ai-result-body");

  dom.logsCountBadge = document.getElementById("logs-count-badge");
  dom.refreshLogsBtn = document.getElementById("refresh-logs-btn");
  dom.logsErrorBox = document.getElementById("logs-error-box");
  dom.logsGrid = document.getElementById("logs-grid");

  // Detail Modal
  dom.detailModal = document.getElementById("product-detail-modal");
  dom.detailCloseBtn = document.getElementById("detail-close-btn");
  dom.detailSvgStage = document.getElementById("detail-svg-stage");
  dom.detailIdPill = document.getElementById("detail-id-pill");
  dom.detailCategoryPill = document.getElementById("detail-category-pill");
  dom.detailBadges = document.getElementById("detail-badges");
  dom.detailTitle = document.getElementById("detail-title");
  dom.detailPrice = document.getElementById("detail-price");
  dom.detailSpecsList = document.getElementById("detail-specs-list");
  dom.detailAiDescText = document.getElementById("detail-ai-desc-text");
  dom.detailAskAiBtn = document.getElementById("detail-ask-ai-btn");

  // Add Product Modal
  dom.addModal = document.getElementById("add-product-modal");
  dom.addCloseBtn = document.getElementById("add-close-btn");
  dom.addCancelBtn = document.getElementById("add-cancel-btn");
  dom.addProductForm = document.getElementById("add-product-form");
  dom.addFormError = document.getElementById("add-form-error");
  dom.productNameInput = document.getElementById("product-name-input");
  dom.productPriceInput = document.getElementById("product-price-input");
  dom.pricePreview = document.getElementById("price-preview");
  dom.productCategorySelect = document.getElementById("product-category-select");
  dom.productSpecsInput = document.getElementById("product-specs-input");
  dom.specsCharCount = document.getElementById("specs-char-count");
  dom.errName = document.getElementById("err-name");
  dom.errPrice = document.getElementById("err-price");
  dom.errCategory = document.getElementById("err-category");
  dom.errSpecs = document.getElementById("err-specs");
  dom.addSubmitBtn = document.getElementById("add-submit-btn");
  dom.addSubmitSpinner = document.getElementById("add-submit-spinner");
  dom.addSubmitLabel = document.getElementById("add-submit-label");

  dom.toastContainer = document.getElementById("toast-container");
}

function bindEvents() {
  dom.backendStatusBtn.addEventListener("click", () => {
    initializeApp(true);
  });

  dom.brandResetBtn.addEventListener("click", () => {
    resetFilters();
  });

  // Search bar instant filter + prevent full page reload on Enter
  dom.headerSearchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const target = document.getElementById("catalog-section");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });

  dom.searchInput.addEventListener("input", (event) => {
    state.searchQuery = event.target.value;
    dom.clearSearchBtn.hidden = state.searchQuery.length === 0;
    renderCatalog();
  });

  dom.clearSearchBtn.addEventListener("click", () => {
    state.searchQuery = "";
    dom.searchInput.value = "";
    dom.clearSearchBtn.hidden = true;
    renderCatalog();
    dom.searchInput.focus();
  });

  dom.headerAskAiBtn.addEventListener("click", () => {
    const query = dom.searchInput.value.trim();
    scrollToAiSection();
    if (query) {
      triggerAiRecommendation(query);
    } else {
      dom.aiQueryInput.focus();
    }
  });

  // Promo cards
  dom.promoAiForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const query = dom.promoAiInput.value.trim();
    scrollToAiSection();
    if (query) {
      triggerAiRecommendation(query);
      dom.promoAiInput.value = "";
    } else {
      dom.aiQueryInput.focus();
      showAiError("Silakan tulis pertanyaan atau kebutuhan produk terlebih dahulu.");
    }
  });

  dom.promoOpenAddBtn.addEventListener("click", openAddProductModal);
  dom.openAddModalBtn.addEventListener("click", openAddProductModal);

  // Catalog sort, reset, reload
  dom.sortSelect.addEventListener("change", (event) => {
    state.sortBy = event.target.value;
    renderCatalog();
  });

  dom.resetFiltersBtn.addEventListener("click", resetFilters);

  dom.reloadProductsBtn.addEventListener("click", () => {
    loadProducts({ showToastOnSuccess: true });
  });

  // AI quick prompts
  dom.aiQuickPrompts.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-prompt]");
    if (!btn) return;
    const prompt = btn.getAttribute("data-prompt");
    if (prompt) {
      triggerAiRecommendation(prompt);
    }
  });

  dom.aiRecommendForm.addEventListener("submit", (event) => {
    event.preventDefault();
    triggerAiRecommendation(dom.aiQueryInput.value);
  });

  dom.aiQueryInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      triggerAiRecommendation(dom.aiQueryInput.value);
    }
  });

  // Search logs refresh + "Tanya Ulang" delegation
  dom.refreshLogsBtn.addEventListener("click", () => {
    loadSearchLogs({ showToastOnSuccess: true });
  });

  dom.logsGrid.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-reask-query]");
    if (!btn) return;
    const query = btn.getAttribute("data-reask-query");
    if (query) {
      scrollToAiSection();
      triggerAiRecommendation(query);
    }
  });

  // Detail modal
  dom.detailCloseBtn.addEventListener("click", closeDetailModal);
  dom.detailModal.addEventListener("click", (event) => {
    if (event.target === dom.detailModal) {
      closeDetailModal();
    }
  });
  dom.detailAskAiBtn.addEventListener("click", () => {
    const product = state.activeDetailProduct;
    if (!product) return;
    closeDetailModal();
    scrollToAiSection();
    const query = `Jelaskan keunggulan, kecocokan penggunaan, dan perbandingan ${product.name} (${formatRupiah(
      product.price
    )}) dibanding opsi lain di katalog.`;
    triggerAiRecommendation(query);
  });

  // Add Product modal
  dom.addCloseBtn.addEventListener("click", closeAddProductModal);
  dom.addCancelBtn.addEventListener("click", closeAddProductModal);
  dom.addModal.addEventListener("click", (event) => {
    if (event.target === dom.addModal) {
      closeAddProductModal();
    }
  });

  dom.productPriceInput.addEventListener("input", () => {
    const raw = dom.productPriceInput.value.trim();
    const numeric = Number(raw);
    if (raw !== "" && Number.isFinite(numeric) && numeric >= 0) {
      dom.pricePreview.textContent = `Format: ${formatRupiah(Math.floor(numeric))}`;
    } else {
      dom.pricePreview.textContent = "Format: Rp 0";
    }
  });

  dom.productSpecsInput.addEventListener("input", () => {
    const len = dom.productSpecsInput.value.length;
    dom.specsCharCount.textContent = `${len} / 1000`;
  });

  dom.addProductForm.addEventListener("submit", handleCreateProductSubmit);

  // Close active modal on Escape
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (!dom.detailModal.hidden) closeDetailModal();
    if (!dom.addModal.hidden && !state.isCreatingProduct) closeAddProductModal();
  });
}

async function initializeApp(manualCheck = false) {
  updateConnectionStatus("checking", "Memeriksa koneksi backend :9090...");
  const [productsOk] = await Promise.all([
    loadProducts({ showToastOnSuccess: false }),
    loadSearchLogs({ showToastOnSuccess: false }),
  ]);

  if (manualCheck) {
    if (productsOk) {
      showToast("Koneksi backend Spring Boot aktif dan data terbaru berhasil dimuat.");
    } else {
      showToast("Gagal terhubung ke backend di port 9090.", true);
    }
  }
}

/* ==========================================================================
   API Fetching & Error Parsing
   ========================================================================== */

async function parseErrorResponse(response, fallbackMsg) {
  const statusPrefix = `${response.status} ${response.statusText || ""}`.trim();
  try {
    const contentType = response.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      const payload = await response.json();
      const serverMsg = payload.message || payload.detail || payload.error;
      return serverMsg ? `${statusPrefix}: ${serverMsg}` : `${statusPrefix}: ${fallbackMsg}`;
    }
    const text = await response.text();
    return text ? `${statusPrefix}: ${text.slice(0, 180)}` : `${statusPrefix}: ${fallbackMsg}`;
  } catch {
    return `${statusPrefix}: ${fallbackMsg}`;
  }
}

function updateConnectionStatus(mode, text) {
  dom.backendStatusDot.classList.remove("is-online", "is-offline");
  if (mode === "online") {
    dom.backendStatusDot.classList.add("is-online");
  } else if (mode === "offline") {
    dom.backendStatusDot.classList.add("is-offline");
  }
  dom.backendStatusText.textContent = text;
  if (mode === "online") {
    const now = new Date();
    dom.backendSyncTime.textContent = `• Sinkron ${now.toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })}`;
  } else {
    dom.backendSyncTime.textContent = "";
  }
}

async function loadProducts({ showToastOnSuccess = false } = {}) {
  state.isLoadingProducts = true;
  dom.reloadProductsBtn.disabled = true;
  dom.catalogErrorBox.hidden = true;
  renderCatalogSkeletons();

  try {
    const response = await fetch("/api/products", {
      headers: { Accept: "application/json" },
    });

    if (!response.ok) {
      const errMsg = await parseErrorResponse(response, "Gagal mengambil data produk.");
      throw new Error(errMsg);
    }

    const data = await response.json();
    state.products = Array.isArray(data) ? data : [];
    state.categories = deriveCategoriesFromProducts(state.products);

    updateConnectionStatus("online", `Terhubung ke Backend :9090 (${state.products.length} produk)`);
    renderCategoryStrip();
    populateCategoryDropdown();
    renderCatalog();

    if (showToastOnSuccess) {
      showToast(`Katalog dimuat ulang (${state.products.length} produk).`);
    }
    return true;
  } catch (error) {
    const message = error.message || "Tidak dapat menghubungi server backend di http://localhost:9090.";
    updateConnectionStatus("offline", "Koneksi Backend :9090 Terputus");
    dom.catalogErrorBox.innerHTML = `
      <span>Gagal memuat katalog: ${escapeHtml(message)}</span>
      <button type="button" class="btn btn--outline-dark btn--sm" id="retry-catalog-btn">Coba Lagi</button>
    `;
    dom.catalogErrorBox.hidden = false;
    const retryBtn = document.getElementById("retry-catalog-btn");
    if (retryBtn) {
      retryBtn.addEventListener("click", () => loadProducts({ showToastOnSuccess: true }));
    }
    dom.catalogCountLabel.textContent = "Gagal memuat data produk.";
    dom.catalogGrid.innerHTML = "";
    return false;
  } finally {
    state.isLoadingProducts = false;
    dom.reloadProductsBtn.disabled = false;
  }
}

function deriveCategoriesFromProducts(products) {
  const categoryMap = new Map();
  for (const product of products) {
    if (product && product.category && product.category.id != null) {
      const id = Number(product.category.id);
      const existing = categoryMap.get(id);
      if (existing) {
        existing.count += 1;
      } else {
        categoryMap.set(id, {
          id,
          name: product.category.name || `Kategori #${id}`,
          count: 1,
        });
      }
    }
  }
  return Array.from(categoryMap.values()).sort((a, b) => a.id - b.id);
}

/* ==========================================================================
   Category Strip & Catalog Filtering / Sorting
   ========================================================================== */

function renderCategoryStrip() {
  if (
    state.selectedCategoryId !== "all" &&
    !state.categories.some((c) => String(c.id) === String(state.selectedCategoryId))
  ) {
    state.selectedCategoryId = "all";
  }

  const chips = [
    createCategoryChipMarkup({
      id: "all",
      name: "Semua Produk",
      count: state.products.length,
      isActive: state.selectedCategoryId === "all",
    }),
    ...state.categories.map((cat) =>
      createCategoryChipMarkup({
        id: String(cat.id),
        name: cat.name,
        count: cat.count,
        isActive: String(state.selectedCategoryId) === String(cat.id),
      })
    ),
  ];

  dom.categoryStrip.innerHTML = chips.join("");
  dom.categoryStrip.querySelectorAll("[data-category-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.selectedCategoryId = btn.getAttribute("data-category-id") || "all";
      renderCategoryStrip();
      renderCatalog();
    });
  });
}

function createCategoryChipMarkup({ id, name, count, isActive }) {
  return `
    <button
      type="button"
      class="category-chip ${isActive ? "is-active" : ""}"
      data-category-id="${escapeHtml(id)}"
      role="tab"
      aria-selected="${isActive ? "true" : "false"}"
    >
      ${getCategoryMiniIcon(name)}
      <span>${escapeHtml(name)}</span>
      <span class="category-chip__count">${count}</span>
    </button>
  `;
}

function populateCategoryDropdown() {
  const categoriesForForm = state.categories.length > 0 ? state.categories : FALLBACK_CATEGORIES;
  const previousValue = dom.productCategorySelect.value;

  const options = ['<option value="">Pilih kategori...</option>'];
  for (const cat of categoriesForForm) {
    options.push(
      `<option value="${escapeHtml(String(cat.id))}">${escapeHtml(cat.name)} (ID: ${escapeHtml(
        String(cat.id)
      )})</option>`
    );
  }
  dom.productCategorySelect.innerHTML = options.join("");

  if (previousValue && categoriesForForm.some((c) => String(c.id) === previousValue)) {
    dom.productCategorySelect.value = previousValue;
  }
}

function getFilteredAndSortedProducts() {
  const query = state.searchQuery.trim().toLowerCase();

  const filtered = state.products.filter((product) => {
    const matchesCategory =
      state.selectedCategoryId === "all" ||
      (product.category && String(product.category.id) === String(state.selectedCategoryId));

    if (!matchesCategory) return false;
    if (!query) return true;

    const searchable = [
      product.name || "",
      product.specs || "",
      product.aiGeneratedDescription || "",
      product.category?.name || "",
    ]
      .join(" ")
      .toLowerCase();

    return searchable.includes(query);
  });

  return filtered.sort((a, b) => {
    switch (state.sortBy) {
      case "price-asc":
        return (Number(a.price) || 0) - (Number(b.price) || 0);
      case "price-desc":
        return (Number(b.price) || 0) - (Number(a.price) || 0);
      case "name-asc":
        return String(a.name || "").localeCompare(String(b.name || ""), "id");
      case "newest":
      default:
        return (Number(b.id) || 0) - (Number(a.id) || 0);
    }
  });
}

function resetFilters() {
  state.selectedCategoryId = "all";
  state.searchQuery = "";
  dom.searchInput.value = "";
  dom.clearSearchBtn.hidden = true;
  renderCategoryStrip();
  renderCatalog();
}

function renderCatalogSkeletons() {
  const cards = Array.from({ length: 4 }, () => {
    return `
      <div class="skeleton-card" aria-hidden="true">
        <div class="skeleton-box skeleton-visual"></div>
        <div class="skeleton-box skeleton-line skeleton-line--short"></div>
        <div class="skeleton-box skeleton-line"></div>
        <div class="skeleton-box skeleton-line skeleton-line--short"></div>
      </div>
    `;
  });
  dom.catalogGrid.innerHTML = cards.join("");
}

function renderCatalog() {
  const list = getFilteredAndSortedProducts();
  const total = state.products.length;

  dom.catalogCountLabel.textContent = `Menampilkan ${list.length} dari ${total} produk`;

  // Active filter indicator
  const filterParts = [];
  if (state.selectedCategoryId !== "all") {
    const cat = state.categories.find((c) => String(c.id) === String(state.selectedCategoryId));
    if (cat) filterParts.push(`Kategori: ${cat.name}`);
  }
  if (state.searchQuery.trim()) {
    filterParts.push(`Kata kunci: "${state.searchQuery.trim()}"`);
  }

  if (filterParts.length > 0) {
    dom.activeFilterText.textContent = filterParts.join(" • ");
    dom.activeFilterWrap.hidden = false;
  } else {
    dom.activeFilterWrap.hidden = true;
  }

  if (list.length === 0) {
    const emptyTitle =
      total === 0 ? "Katalog produk masih kosong" : "Tidak ada produk yang cocok dengan filter";
    const emptyDesc =
      total === 0
        ? "Tambahkan produk pertama Anda menggunakan tombol + Tambah Produk di atas."
        : "Coba ubah kata kunci pencarian, pilih kategori lain, atau reset filter.";
    dom.catalogGrid.innerHTML = `
      <div class="empty-state">
        <h3 class="empty-state__title">${escapeHtml(emptyTitle)}</h3>
        <p class="empty-state__desc">${escapeHtml(emptyDesc)}</p>
        ${
          total > 0
            ? '<button type="button" id="empty-reset-btn" class="btn btn--primary btn--sm">Reset Semua Filter</button>'
            : '<button type="button" id="empty-add-btn" class="btn btn--primary btn--sm">+ Tambah Produk</button>'
        }
      </div>
    `;
    const emptyReset = document.getElementById("empty-reset-btn");
    if (emptyReset) emptyReset.addEventListener("click", resetFilters);
    const emptyAdd = document.getElementById("empty-add-btn");
    if (emptyAdd) emptyAdd.addEventListener("click", openAddProductModal);
    return;
  }

  dom.catalogGrid.innerHTML = list.map((product) => renderProductCardMarkup(product)).join("");

  dom.catalogGrid.querySelectorAll("[data-product-id]").forEach((card) => {
    const id = Number(card.getAttribute("data-product-id"));
    const openDetail = () => {
      const product = state.products.find((p) => Number(p.id) === id);
      if (product) openDetailModal(product);
    };
    card.addEventListener("click", openDetail);
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openDetail();
      }
    });
  });
}

function renderProductCardMarkup(product) {
  const categoryName = product.category?.name || "Elektronik";
  const hasAiDesc = Boolean(product.aiGeneratedDescription && product.aiGeneratedDescription.trim());
  const svgArt = buildProductIllustrationSvg(product, `card-${product.id}`);

  return `
    <article
      class="product-card"
      data-product-id="${escapeHtml(String(product.id))}"
      tabindex="0"
      role="button"
      aria-label="Lihat detail ${escapeHtml(product.name)}"
    >
      <div class="product-card__visual">
        <div class="product-card__badge-top">
          <span class="badge badge--neutral">#${escapeHtml(String(product.id))}</span>
          ${
            hasAiDesc
              ? '<span class="badge badge--mint">AI Deskripsi</span>'
              : '<span class="badge badge--periwinkle">Katalog</span>'
          }
        </div>
        ${svgArt}
      </div>

      <div class="product-card__body">
        <div class="product-card__category">${escapeHtml(categoryName)}</div>
        <h3 class="product-card__title">${escapeHtml(product.name)}</h3>
        <p class="product-card__specs">${escapeHtml(product.specs || "Spesifikasi belum tersedia")}</p>

        <div class="product-card__footer">
          <div class="product-card__price">${escapeHtml(formatRupiah(product.price))}</div>
          <span class="product-card__cta">Detail</span>
        </div>
      </div>
    </article>
  `;
}

/* ==========================================================================
   6. Product Detail Modal
   ========================================================================== */

function openDetailModal(product) {
  state.activeDetailProduct = product;
  const categoryName = product.category?.name || "Tidak diketahui";
  const categoryId = product.category?.id ?? "-";
  const hasAiDesc = Boolean(product.aiGeneratedDescription && product.aiGeneratedDescription.trim());

  dom.detailSvgStage.innerHTML = buildProductIllustrationSvg(product, `detail-${product.id}`);
  dom.detailIdPill.textContent = `ID Produk: #${product.id}`;
  dom.detailCategoryPill.textContent = `Kategori: ${categoryName} (ID ${categoryId})`;

  dom.detailBadges.innerHTML = `
    <span class="badge badge--lilac">${escapeHtml(categoryName)}</span>
    ${
      hasAiDesc
        ? '<span class="badge badge--mint">Auto-Generated AI Copy</span>'
        : '<span class="badge badge--neutral">Katalog Bawaan</span>'
    }
  `;

  dom.detailTitle.textContent = product.name;
  dom.detailPrice.textContent = formatRupiah(product.price);

  const specsRaw = (product.specs || "").trim();
  if (specsRaw) {
    const parts = specsRaw
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
    dom.detailSpecsList.innerHTML = parts.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
  } else {
    dom.detailSpecsList.innerHTML = "<li>Spesifikasi tidak dicantumkan.</li>";
  }

  if (hasAiDesc) {
    dom.detailAiDescText.textContent = product.aiGeneratedDescription.trim();
    dom.detailAiDescText.classList.remove("is-empty");
  } else {
    dom.detailAiDescText.textContent =
      "Produk bawaan katalog ini belum memiliki aiGeneratedDescription (null). Gunakan tombol di bawah untuk menganalisis produk ini bersama Gemini AI.";
    dom.detailAiDescText.classList.add("is-empty");
  }

  dom.detailModal.hidden = false;
  document.body.style.overflow = "hidden";
  dom.detailCloseBtn.focus();
}

function closeDetailModal() {
  dom.detailModal.hidden = true;
  state.activeDetailProduct = null;
  if (dom.addModal.hidden) {
    document.body.style.overflow = "";
  }
}

/* ==========================================================================
   7. AI Shopping Assistant (/api/ai/recommend)
   ========================================================================== */

function scrollToAiSection() {
  const section = document.getElementById("ai-assistant-section");
  if (section) {
    section.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function showAiError(message) {
  dom.aiErrorBox.textContent = message;
  dom.aiErrorBox.hidden = false;
}

async function triggerAiRecommendation(rawQuery) {
  if (state.isAskingAi) return;

  const query = (rawQuery || "").trim();
  dom.aiQueryInput.value = query;
  dom.aiErrorBox.hidden = true;

  if (!query) {
    showAiError("Query wajib diisi. Tuliskan kebutuhan atau nama produk yang ingin Anda tanyakan.");
    dom.aiQueryInput.focus();
    return;
  }

  state.isAskingAi = true;
  dom.aiSubmitBtn.disabled = true;
  dom.aiSubmitSpinner.hidden = false;
  dom.aiLoading.hidden = false;
  dom.aiResultCard.hidden = true;

  try {
    const endpoint = `/api/ai/recommend?query=${encodeURIComponent(query)}`;
    const response = await fetch(endpoint, {
      headers: { Accept: "application/json" },
    });

    if (!response.ok) {
      const errMsg = await parseErrorResponse(response, "Rekomendasi gagal dibuat.");
      throw new Error(errMsg);
    }

    const data = await response.json();
    dom.aiResultQuery.textContent = `"${data.query || query}"`;
    dom.aiResultBody.innerHTML = renderSafeMarkdown(
      data.recommendation || "AI tidak mengembalikan rekomendasi."
    );
    dom.aiResultCard.hidden = false;

    // Backend otomatis menyimpan ke search_logs -> perbarui daftar riwayat
    await loadSearchLogs({ showToastOnSuccess: false });
  } catch (error) {
    showAiError(error.message || "Terjadi kesalahan saat menghubungi layanan Gemini AI.");
  } finally {
    state.isAskingAi = false;
    dom.aiSubmitBtn.disabled = false;
    dom.aiSubmitSpinner.hidden = true;
    dom.aiLoading.hidden = true;
  }
}

/* ==========================================================================
   8. AI Search Logs (/api/ai/logs)
   ========================================================================== */

async function loadSearchLogs({ showToastOnSuccess = false } = {}) {
  state.isLoadingLogs = true;
  dom.refreshLogsBtn.disabled = true;
  dom.logsErrorBox.hidden = true;

  try {
    const response = await fetch("/api/ai/logs", {
      headers: { Accept: "application/json" },
    });

    if (!response.ok) {
      const errMsg = await parseErrorResponse(response, "Riwayat pencarian gagal diambil.");
      throw new Error(errMsg);
    }

    const data = await response.json();
    state.logs = Array.isArray(data) ? data : [];
    renderSearchLogs();

    if (showToastOnSuccess) {
      showToast(`Riwayat AI diperbarui (${state.logs.length} entri).`);
    }
    return true;
  } catch (error) {
    dom.logsErrorBox.textContent = `Gagal memuat riwayat AI: ${error.message || "Kesalahan jaringan"}`;
    dom.logsErrorBox.hidden = false;
    return false;
  } finally {
    state.isLoadingLogs = false;
    dom.refreshLogsBtn.disabled = false;
  }
}

function renderSearchLogs() {
  const count = state.logs.length;
  dom.navLogsCount.textContent = String(count);
  dom.logsCountBadge.textContent = `${count} riwayat`;

  if (count === 0) {
    dom.logsGrid.innerHTML = `
      <div class="empty-state">
        <h3 class="empty-state__title">Belum ada riwayat pencarian AI</h3>
        <p class="empty-state__desc">
          Ajukan pertanyaan di AI Shopping Assistant di atas untuk menyimpan rekomendasi ke tabel <code>search_logs</code>.
        </p>
      </div>
    `;
    return;
  }

  const sortedLogs = [...state.logs].sort((a, b) => (Number(b.id) || 0) - (Number(a.id) || 0));

  dom.logsGrid.innerHTML = sortedLogs
    .map((log) => {
      const formattedTime = formatLocalDateTime(log.createdAt);
      const userQuery = log.userQuery || "-";
      const aiResponseHtml = renderSafeMarkdown(log.aiResponse || "-");
      return `
        <article class="log-card">
          <div class="log-card__top">
            <div class="log-card__meta">
              <span class="badge badge--periwinkle">Log #${escapeHtml(String(log.id))}</span>
              <span>${escapeHtml(formattedTime)}</span>
            </div>
            <button
              type="button"
              class="btn btn--outline-dark btn--sm"
              data-reask-query="${escapeHtml(userQuery)}"
            >
              Tanya Ulang
            </button>
          </div>
          <h3 class="log-card__query">&ldquo;${escapeHtml(userQuery)}&rdquo;</h3>
          <div class="log-card__response markdown-body">${aiResponseHtml}</div>
        </article>
      `;
    })
    .join("");
}

/* ==========================================================================
   9. Add Product Modal (POST /api/products)
   ========================================================================== */

function openAddProductModal() {
  populateCategoryDropdown();
  clearAddFormValidation();
  dom.addFormError.hidden = true;
  dom.addModal.hidden = false;
  document.body.style.overflow = "hidden";
  dom.productNameInput.focus();
}

function closeAddProductModal() {
  if (state.isCreatingProduct) return;
  dom.addModal.hidden = true;
  if (dom.detailModal.hidden) {
    document.body.style.overflow = "";
  }
}

function clearAddFormValidation() {
  [
    [dom.productNameInput, dom.errName],
    [dom.productPriceInput, dom.errPrice],
    [dom.productCategorySelect, dom.errCategory],
    [dom.productSpecsInput, dom.errSpecs],
  ].forEach(([input, errEl]) => {
    input.classList.remove("is-invalid");
    errEl.hidden = true;
    errEl.textContent = "";
  });
}

function setFieldError(inputEl, errEl, message) {
  inputEl.classList.add("is-invalid");
  errEl.textContent = message;
  errEl.hidden = false;
}

async function handleCreateProductSubmit(event) {
  event.preventDefault();
  if (state.isCreatingProduct) return;

  clearAddFormValidation();
  dom.addFormError.hidden = true;

  const name = dom.productNameInput.value.trim();
  const rawPrice = dom.productPriceInput.value.trim();
  const rawCategoryId = dom.productCategorySelect.value;
  const specs = dom.productSpecsInput.value.trim();

  let hasError = false;

  if (!name) {
    setFieldError(dom.productNameInput, dom.errName, "Nama produk wajib diisi.");
    hasError = true;
  }

  const parsedPrice = Number(rawPrice);
  if (rawPrice === "" || !Number.isFinite(parsedPrice) || parsedPrice < 0 || !Number.isInteger(parsedPrice)) {
    setFieldError(
      dom.productPriceInput,
      dom.errPrice,
      "Harga wajib berupa bilangan bulat tidak negatif (contoh: 4500000)."
    );
    hasError = true;
  }

  const parsedCategoryId = Number(rawCategoryId);
  if (!rawCategoryId || !Number.isInteger(parsedCategoryId) || parsedCategoryId <= 0) {
    setFieldError(dom.productCategorySelect, dom.errCategory, "Pilih kategori produk.");
    hasError = true;
  }

  if (specs.length > 1000) {
    setFieldError(dom.productSpecsInput, dom.errSpecs, "Spesifikasi maksimal 1000 karakter.");
    hasError = true;
  }

  if (hasError) return;

  const payload = {
    name,
    price: parsedPrice,
    specs,
    categoryId: parsedCategoryId,
  };

  setAddFormSubmitting(true);

  try {
    const response = await fetch("/api/products", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errMsg = await parseErrorResponse(response, "Produk gagal dibuat.");
      throw new Error(errMsg);
    }

    const createdProduct = await response.json();

    // Reset form & tutup modal
    dom.addProductForm.reset();
    dom.pricePreview.textContent = "Format: Rp 0";
    dom.specsCharCount.textContent = "0 / 1000";
    setAddFormSubmitting(false);
    dom.addModal.hidden = true;
    document.body.style.overflow = "";

    // Reset filter dan sort ke "Terbaru" agar produk baru langsung tampak paling depan
    state.selectedCategoryId = "all";
    state.searchQuery = "";
    dom.searchInput.value = "";
    dom.clearSearchBtn.hidden = true;
    state.sortBy = "newest";
    dom.sortSelect.value = "newest";

    await loadProducts({ showToastOnSuccess: false });

    showToast(
      `Produk "${createdProduct.name}" berhasil disimpan dengan deskripsi AI!`,
      false,
      "Lihat Detail",
      () => {
        const fresh = state.products.find((p) => Number(p.id) === Number(createdProduct.id)) || createdProduct;
        openDetailModal(fresh);
      }
    );
  } catch (error) {
    dom.addFormError.textContent = error.message || "Terjadi kesalahan saat menyimpan produk.";
    dom.addFormError.hidden = false;
    setAddFormSubmitting(false);
  }
}

function setAddFormSubmitting(isSubmitting) {
  state.isCreatingProduct = isSubmitting;
  dom.addSubmitBtn.disabled = isSubmitting;
  dom.addCancelBtn.disabled = isSubmitting;
  dom.addCloseBtn.disabled = isSubmitting;
  dom.addSubmitSpinner.hidden = !isSubmitting;
  dom.addSubmitLabel.textContent = isSubmitting
    ? "Menyimpan & Men-generate Deskripsi AI..."
    : "Simpan & Generate Deskripsi AI";
}

/* ==========================================================================
   Toast Notifications
   ========================================================================== */

function showToast(message, isError = false, actionLabel = "", actionCallback = null) {
  const toast = document.createElement("div");
  toast.className = `toast ${isError ? "toast--error" : ""}`;

  const textSpan = document.createElement("span");
  textSpan.textContent = message;
  toast.appendChild(textSpan);

  if (actionLabel && typeof actionCallback === "function") {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "toast__action";
    btn.textContent = actionLabel;
    btn.addEventListener("click", () => {
      actionCallback();
      toast.remove();
    });
    toast.appendChild(btn);
  }

  dom.toastContainer.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, 5500);
}

/* ==========================================================================
   Security (XSS Escaping & Safe Markdown) & Formatters
   ========================================================================== */

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function applySafeInlineMarkdown(escapedLine) {
  return escapedLine
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>");
}

function renderSafeMarkdown(rawText) {
  const escaped = escapeHtml(rawText).replace(/\r\n/g, "\n");
  const lines = escaped.split("\n");
  const html = [];
  let listType = null;
  let paragraphLines = [];

  const flushParagraph = () => {
    if (paragraphLines.length === 0) return;
    html.push(`<p>${paragraphLines.map(applySafeInlineMarkdown).join("<br />")}</p>`);
    paragraphLines = [];
  };

  const closeList = () => {
    if (!listType) return;
    html.push(listType === "ul" ? "</ul>" : "</ol>");
    listType = null;
  };

  for (const line of lines) {
    const trimmed = line.trim();

    if (!trimmed) {
      flushParagraph();
      closeList();
      continue;
    }

    const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      flushParagraph();
      closeList();
      const tag = headingMatch[1].length <= 2 ? "h3" : "h4";
      html.push(`<${tag}>${applySafeInlineMarkdown(headingMatch[2])}</${tag}>`);
      continue;
    }

    const ulMatch = trimmed.match(/^[-*]\s+(.+)$/);
    if (ulMatch) {
      flushParagraph();
      if (listType !== "ul") {
        closeList();
        listType = "ul";
        html.push("<ul>");
      }
      html.push(`<li>${applySafeInlineMarkdown(ulMatch[1])}</li>`);
      continue;
    }

    const olMatch = trimmed.match(/^\d+\.\s+(.+)$/);
    if (olMatch) {
      flushParagraph();
      if (listType !== "ol") {
        closeList();
        listType = "ol";
        html.push("<ol>");
      }
      html.push(`<li>${applySafeInlineMarkdown(olMatch[1])}</li>`);
      continue;
    }

    closeList();
    paragraphLines.push(trimmed);
  }

  flushParagraph();
  closeList();
  return html.join("");
}

function formatRupiah(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return "Rp 0";
  return `Rp ${new Intl.NumberFormat("id-ID").format(num)}`;
}

function formatLocalDateTime(value) {
  if (!value) return "-";
  let dateObj;
  if (Array.isArray(value)) {
    const [y, m, d, h = 0, min = 0, s = 0] = value;
    dateObj = new Date(y, (m || 1) - 1, d || 1, h, min, s);
  } else {
    dateObj = new Date(value);
  }
  if (Number.isNaN(dateObj.getTime())) {
    return String(value);
  }
  return dateObj.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/* ==========================================================================
   Custom Crisp Device SVG Illustrations (Category + Product Name Aware)
   ========================================================================== */

function getCategoryMiniIcon(categoryName) {
  const text = (categoryName || "").toLowerCase();
  if (text.includes("laptop") || text.includes("komputer")) {
    return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="4" width="18" height="12" rx="2" stroke="currentColor" stroke-width="2" />
      <path d="M2 20h20" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
    </svg>`;
  }
  if (text.includes("smartphone") || text.includes("tablet") || text.includes("hp")) {
    return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="6" y="2" width="12" height="20" rx="3" stroke="currentColor" stroke-width="2" />
      <path d="M11 18h2" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
    </svg>`;
  }
  if (text.includes("audio") || text.includes("wearable") || text.includes("headphone")) {
    return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 14v-2a8 8 0 0116 0v2" stroke="currentColor" stroke-width="2" />
      <rect x="2" y="13" width="4" height="7" rx="2" stroke="currentColor" stroke-width="2" />
      <rect x="18" y="13" width="4" height="7" rx="2" stroke="currentColor" stroke-width="2" />
    </svg>`;
  }
  if (text.includes("aksesoris") || text.includes("periferal")) {
    return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="6" width="18" height="12" rx="3" stroke="currentColor" stroke-width="2" />
      <path d="M7 10h2M11 10h2M15 10h2M8 14h8" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
    </svg>`;
  }
  return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="3" y="3" width="7" height="7" rx="1.5" stroke="currentColor" stroke-width="2" />
    <rect x="14" y="3" width="7" height="7" rx="1.5" stroke="currentColor" stroke-width="2" />
    <rect x="3" y="14" width="7" height="7" rx="1.5" stroke="currentColor" stroke-width="2" />
    <rect x="14" y="14" width="7" height="7" rx="1.5" stroke="currentColor" stroke-width="2" />
  </svg>`;
}

function detectDeviceType(product) {
  const name = (product.name || "").toLowerCase();
  const specs = (product.specs || "").toLowerCase();
  const catName = (product.category?.name || "").toLowerCase();
  const nameAndSpecs = `${name} ${specs}`;

  const isGaming = /\b(gaming|radeon|rtx|gtx|144hz|165hz|240hz|bravo|rog|tuf|legion|nitro)\b/.test(
    nameAndSpecs
  );

  // 1. Deteksi utama dari nama produk agar spesifikasi pelengkap (misal "Backlit Keyboard" pada laptop) tidak salah kategori
  if (/\b(mouse|mx master|trackball)\b/.test(name)) return "mouse";
  if (/\b(keyboard|keychron|mechanical|keycap)\b/.test(name)) return "keyboard";
  if (/\b(pad|ipad|tablet|tab)\b/.test(name)) return "tablet";
  if (/\b(watch|smartwatch|band|wearable)\b/.test(name) && !name.includes("headphone")) return "wearable";
  if (/\b(headphone|earphone|earbud|tws|audio|speaker|wh-1000|airpods|buds)\b/.test(name)) return "audio";
  if (/\b(phone|smartphone|galaxy|poco|iphone|redmi|pixel|oppo|vivo|realme|oneplus|5g)\b/.test(name)) {
    return "smartphone";
  }
  if (/\b(laptop|vivobook|thinkpad|aspire|bravo|macbook|zenbook|notebook|ideapad|pavilion|victus|nitro|legion|rog|tuf)\b/.test(name)) {
    return isGaming ? "laptop-gaming" : "laptop";
  }

  // 2. Jika nama bersifat umum, gunakan kategori + spesifikasi
  if (catName.includes("laptop") || catName.includes("komputer")) {
    return isGaming ? "laptop-gaming" : "laptop";
  }
  if (catName.includes("smartphone") || catName.includes("tablet")) {
    return /\b(pad|ipad|tablet|tab|stylus)\b/.test(specs) ? "tablet" : "smartphone";
  }
  if (catName.includes("audio") || catName.includes("wearable")) {
    return /\b(watch|smartwatch|band|strap)\b/.test(specs) ? "wearable" : "audio";
  }
  if (catName.includes("aksesoris") || catName.includes("periferal")) {
    if (/\b(mouse|dpi|scroll|wireless mouse)\b/.test(specs)) return "mouse";
    if (/\b(keyboard|keycap|switch|layout)\b/.test(specs)) return "keyboard";
    return "accessory";
  }

  // 3. Fallback dari spesifikasi
  if (/\b(mouse|dpi)\b/.test(specs)) return "mouse";
  if (/\b(keyboard|switch)\b/.test(specs)) return "keyboard";
  if (/\b(amoled|5g|mah|kamera)\b/.test(specs)) return "smartphone";
  if (/\b(intel|ryzen|ssd|nvme|windows)\b/.test(specs)) return isGaming ? "laptop-gaming" : "laptop";

  return "gadget";
}

function buildProductIllustrationSvg(product, uidSuffix) {
  const type = detectDeviceType(product);
  const safeId = String(uidSuffix).replace(/[^a-zA-Z0-9_-]/g, "");

  switch (type) {
    case "laptop":
    case "laptop-gaming": {
      const isGaming = type === "laptop-gaming";
      const accent = isGaming ? "#DFF86D" : "#E5DCFF";
      const screenTop = isGaming ? "#1F1235" : "#18181B";
      const screenBottom = isGaming ? "#111111" : "#27272A";
      return `
        <svg viewBox="0 0 240 170" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs>
            <linearGradient id="scr-${safeId}" x1="38" y1="22" x2="202" y2="128" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="${screenTop}" />
              <stop offset="100%" stop-color="${screenBottom}" />
            </linearGradient>
          </defs>
          <ellipse cx="120" cy="148" rx="88" ry="8" fill="#111111" opacity="0.08" />
          <rect x="34" y="20" width="172" height="110" rx="11" fill="#111111" />
          <rect x="41" y="27" width="158" height="95" rx="6" fill="url(#scr-${safeId})" />
          <circle cx="120" cy="23.5" r="1.6" fill="#52525B" />
          <rect x="54" y="41" width="64" height="9" rx="4.5" fill="${accent}" />
          <rect x="54" y="57" width="96" height="6" rx="3" fill="#FFFFFF" opacity="0.35" />
          <rect x="54" y="69" width="76" height="6" rx="3" fill="#FFFFFF" opacity="0.2" />
          <rect x="54" y="86" width="52" height="22" rx="6" fill="#B7F5D0" />
          <rect x="114" y="86" width="70" height="22" rx="6" fill="#27272A" stroke="#52525B" stroke-width="1" />
          <path d="M18 133h204c2 0 3 1.5 3 3.5 0 5.5-5 10.5-12 10.5H27c-7 0-12-5-12-10.5 0-2 1-3.5 3-3.5z" fill="#D4D4D8" />
          <rect x="96" y="133" width="48" height="4" rx="2" fill="#A1A1AA" />
        </svg>
      `;
    }

    case "smartphone":
      return `
        <svg viewBox="0 0 240 170" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs>
            <linearGradient id="ph-${safeId}" x1="88" y1="16" x2="156" y2="152" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#1E1B4B" />
              <stop offset="100%" stop-color="#111111" />
            </linearGradient>
          </defs>
          <ellipse cx="120" cy="154" rx="52" ry="7" fill="#111111" opacity="0.1" />
          <!-- Back device silhouette -->
          <rect x="112" y="22" width="68" height="126" rx="14" fill="#27272A" />
          <rect x="148" y="31" width="24" height="32" rx="6" fill="#111111" />
          <circle cx="160" cy="40" r="4" fill="#52525B" />
          <circle cx="160" cy="53" r="4" fill="#52525B" />
          <!-- Front screen device -->
          <rect x="64" y="16" width="76" height="136" rx="16" fill="#111111" />
          <rect x="69" y="21" width="66" height="126" rx="12" fill="url(#ph-${safeId})" />
          <circle cx="102" cy="28" r="2.2" fill="#52525B" />
          <rect x="78" y="40" width="48" height="32" rx="8" fill="#DFF86D" />
          <rect x="78" y="80" width="48" height="8" rx="4" fill="#E5DCFF" />
          <rect x="78" y="94" width="36" height="7" rx="3.5" fill="#FFFFFF" opacity="0.35" />
          <rect x="78" y="114" width="48" height="18" rx="6" fill="#B7F5D0" />
        </svg>
      `;

    case "tablet":
      return `
        <svg viewBox="0 0 240 170" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs>
            <linearGradient id="tab-${safeId}" x1="42" y1="24" x2="198" y2="140" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#18181B" />
              <stop offset="100%" stop-color="#27272A" />
            </linearGradient>
          </defs>
          <ellipse cx="120" cy="148" rx="84" ry="7" fill="#111111" opacity="0.09" />
          <rect x="38" y="22" width="164" height="118" rx="14" fill="#111111" />
          <rect x="46" y="30" width="148" height="102" rx="8" fill="url(#tab-${safeId})" />
          <rect x="58" y="44" width="62" height="44" rx="8" fill="#E5DCFF" />
          <rect x="128" y="44" width="54" height="20" rx="6" fill="#DFF86D" />
          <rect x="128" y="70" width="54" height="18" rx="6" fill="#B7F5D0" />
          <rect x="58" y="98" width="124" height="18" rx="6" fill="#27272A" stroke="#52525B" stroke-width="1" />
          <!-- Stylus -->
          <rect x="64" y="144" width="112" height="6" rx="3" fill="#52525B" />
          <path d="M176 144l8 3-8 3v-6z" fill="#111111" />
        </svg>
      `;

    case "audio":
      return `
        <svg viewBox="0 0 240 170" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <ellipse cx="120" cy="148" rx="62" ry="7" fill="#111111" opacity="0.09" />
          <!-- Headband -->
          <path d="M62 96V82c0-32 26-56 58-56s58 24 58 56v14" stroke="#111111" stroke-width="12" stroke-linecap="round" />
          <path d="M68 78c6-26 26-44 52-44s46 18 52 44" stroke="#3F3F46" stroke-width="4" stroke-linecap="round" />
          <!-- Left earcup -->
          <rect x="48" y="84" width="30" height="54" rx="14" fill="#111111" />
          <rect x="70" y="90" width="12" height="42" rx="6" fill="#3F3F46" />
          <circle cx="62" cy="111" r="6" fill="#DFF86D" />
          <!-- Right earcup -->
          <rect x="162" y="84" width="30" height="54" rx="14" fill="#111111" />
          <rect x="158" y="90" width="12" height="42" rx="6" fill="#3F3F46" />
          <circle cx="178" cy="111" r="6" fill="#E5DCFF" />
        </svg>
      `;

    case "wearable":
      return `
        <svg viewBox="0 0 240 170" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <ellipse cx="120" cy="152" rx="44" ry="6" fill="#111111" opacity="0.09" />
          <rect x="98" y="18" width="44" height="132" rx="12" fill="#3F3F46" />
          <rect x="84" y="44" width="72" height="82" rx="20" fill="#111111" />
          <rect x="91" y="51" width="58" height="68" rx="15" fill="#18181B" />
          <circle cx="120" cy="85" r="20" stroke="#DFF86D" stroke-width="5" />
          <path d="M120 75v10l7 5" stroke="#B7F5D0" stroke-width="3" stroke-linecap="round" />
          <rect x="156" y="68" width="6" height="18" rx="3" fill="#52525B" />
        </svg>
      `;

    case "mouse":
      return `
        <svg viewBox="0 0 240 170" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <ellipse cx="120" cy="148" rx="52" ry="7" fill="#111111" opacity="0.1" />
          <path d="M84 72c0-26 16-44 36-44s36 18 36 44v38c0 22-16 36-36 36s-36-14-36-36V72z" fill="#111111" />
          <path d="M120 28v46" stroke="#3F3F46" stroke-width="2" />
          <path d="M84 74h72" stroke="#27272A" stroke-width="2" />
          <rect x="115" y="42" width="10" height="22" rx="5" fill="#DFF86D" />
          <rect x="78" y="82" width="6" height="26" rx="3" fill="#E5DCFF" />
          <circle cx="120" cy="116" r="6" fill="#B7F5D0" />
        </svg>
      `;

    case "keyboard":
      return `
        <svg viewBox="0 0 240 170" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <ellipse cx="120" cy="142" rx="92" ry="7" fill="#111111" opacity="0.09" />
          <rect x="26" y="42" width="188" height="90" rx="12" fill="#111111" />
          <rect x="34" y="50" width="172" height="74" rx="7" fill="#27272A" />
          <!-- Row 1 -->
          <rect x="40" y="56" width="16" height="12" rx="3" fill="#DFF86D" />
          <rect x="60" y="56" width="14" height="12" rx="3" fill="#F4F4F5" />
          <rect x="78" y="56" width="14" height="12" rx="3" fill="#F4F4F5" />
          <rect x="96" y="56" width="14" height="12" rx="3" fill="#F4F4F5" />
          <rect x="114" y="56" width="14" height="12" rx="3" fill="#F4F4F5" />
          <rect x="132" y="56" width="14" height="12" rx="3" fill="#F4F4F5" />
          <rect x="150" y="56" width="14" height="12" rx="3" fill="#F4F4F5" />
          <rect x="168" y="56" width="32" height="12" rx="3" fill="#E5DCFF" />
          <!-- Row 2 -->
          <rect x="40" y="72" width="22" height="12" rx="3" fill="#D4D4D8" />
          <rect x="66" y="72" width="14" height="12" rx="3" fill="#F4F4F5" />
          <rect x="84" y="72" width="14" height="12" rx="3" fill="#F4F4F5" />
          <rect x="102" y="72" width="14" height="12" rx="3" fill="#F4F4F5" />
          <rect x="120" y="72" width="14" height="12" rx="3" fill="#F4F4F5" />
          <rect x="138" y="72" width="14" height="12" rx="3" fill="#F4F4F5" />
          <rect x="156" y="72" width="14" height="12" rx="3" fill="#F4F4F5" />
          <rect x="174" y="72" width="26" height="12" rx="3" fill="#B7F5D0" />
          <!-- Row 3 -->
          <rect x="40" y="88" width="28" height="12" rx="3" fill="#D4D4D8" />
          <rect x="72" y="88" width="14" height="12" rx="3" fill="#F4F4F5" />
          <rect x="90" y="88" width="14" height="12" rx="3" fill="#F4F4F5" />
          <rect x="108" y="88" width="14" height="12" rx="3" fill="#F4F4F5" />
          <rect x="126" y="88" width="14" height="12" rx="3" fill="#F4F4F5" />
          <rect x="144" y="88" width="14" height="12" rx="3" fill="#F4F4F5" />
          <rect x="162" y="88" width="38" height="12" rx="3" fill="#D4D4D8" />
          <!-- Spacebar row -->
          <rect x="40" y="104" width="24" height="12" rx="3" fill="#D4D4D8" />
          <rect x="68" y="104" width="76" height="12" rx="3" fill="#DFF86D" />
          <rect x="148" y="104" width="24" height="12" rx="3" fill="#D4D4D8" />
          <rect x="176" y="104" width="24" height="12" rx="3" fill="#E5DCFF" />
        </svg>
      `;

    default:
      return `
        <svg viewBox="0 0 240 170" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <ellipse cx="120" cy="146" rx="68" ry="7" fill="#111111" opacity="0.09" />
          <rect x="54" y="34" width="132" height="96" rx="18" fill="#111111" />
          <rect x="64" y="44" width="112" height="76" rx="10" fill="#27272A" />
          <circle cx="96" cy="82" r="18" fill="#DFF86D" />
          <rect x="124" y="68" width="40" height="10" rx="5" fill="#E5DCFF" />
          <rect x="124" y="86" width="32" height="10" rx="5" fill="#B7F5D0" />
        </svg>
      `;
  }
}
