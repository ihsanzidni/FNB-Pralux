const restaurant = {
  name: "Pralux Kitchen & Coffee",
  table: "A12",
  service: "Dine In Self Order",
  paymentMethod: "QRIS",
};

const stepConfig = [
  {
    id: "menu",
    title: "Pilih Menu",
    copy: "Customer melihat menu digital, pilih item, dan tambah ke keranjang.",
  },
  {
    id: "review",
    title: "Review Pesanan",
    copy: "Customer cek detail order, total pembayaran, dan catatan pesanan.",
  },
  {
    id: "payment",
    title: "Bayar QR",
    copy: "Customer scan QRIS, bayar sesuai total, lalu pesanan masuk ke dapur.",
  },
];

const categories = [
  { id: "all", label: "Semua" },
  { id: "coffee", label: "Coffee" },
  { id: "breakfast", label: "Breakfast" },
  { id: "pasta", label: "Main Course" },
  { id: "dessert", label: "Dessert" },
];

const menuItems = [
  {
    id: "iced-latte",
    category: "coffee",
    name: "Iced Latte",
    description: "Espresso blend house roast dengan susu segar dan foam tipis.",
    price: 47000,
    prepTime: 4,
    visual: "visual-coffee",
    tags: ["Best seller", "Cold coffee"],
  },
  {
    id: "americano",
    category: "coffee",
    name: "Americano",
    description: "Double espresso dengan hot water, clean dan bold.",
    price: 36000,
    prepTime: 3,
    visual: "visual-coffee",
    tags: ["Classic", "No milk"],
  },
  {
    id: "croissant",
    category: "breakfast",
    name: "Butter Croissant",
    description: "Pastry flaky dengan butter aroma yang ringan dan renyah.",
    price: 28000,
    prepTime: 2,
    visual: "visual-breakfast",
    tags: ["Fresh bake", "Pairing"],
  },
  {
    id: "truffle-toast",
    category: "breakfast",
    name: "Truffle Toast",
    description: "Sourdough toast dengan creamy egg, parmesan, dan truffle oil.",
    price: 54000,
    prepTime: 6,
    visual: "visual-breakfast",
    tags: ["Savory", "Signature"],
  },
  {
    id: "carbonara",
    category: "pasta",
    name: "Pasta Carbonara",
    description: "Creamy sauce, smoked beef, parmesan, dan black pepper.",
    price: 112000,
    prepTime: 10,
    visual: "visual-pasta",
    tags: ["Comfort food", "Popular"],
  },
  {
    id: "salmon-teriyaki",
    category: "pasta",
    name: "Salmon Teriyaki Bowl",
    description: "Grilled salmon, rice, pickles, dan teriyaki glaze house-made.",
    price: 128000,
    prepTime: 12,
    visual: "visual-pasta",
    tags: ["High protein", "Lunch favorite"],
  },
  {
    id: "matcha-cloud",
    category: "dessert",
    name: "Matcha Cloud",
    description: "Creamy matcha mousse dengan crumble almond dan sea salt.",
    price: 52000,
    prepTime: 4,
    visual: "visual-dessert",
    tags: ["Dessert", "Instagrammable"],
  },
  {
    id: "burnt-cheesecake",
    category: "dessert",
    name: "Burnt Cheesecake",
    description: "Cheesecake lembut dengan caramelized top dan berry compote.",
    price: 58000,
    prepTime: 3,
    visual: "visual-dessert",
    tags: ["Premium", "Sweet"],
  },
];

const state = {
  category: "all",
  step: "menu",
  cart: {},
  note: "",
  orderRef: null,
  countdown: 8 * 60,
  paid: false,
};

let countdownTimer = null;

const elements = {
  orderContext: document.getElementById("order-context"),
  serviceContext: document.getElementById("service-context"),
  heroTitle: document.getElementById("hero-title"),
  heroCopy: document.getElementById("hero-copy"),
  etaValue: document.getElementById("eta-value"),
  statusValue: document.getElementById("status-value"),
  heroMetrics: document.getElementById("hero-metrics"),
  stepper: document.getElementById("stepper"),
  categorySwitcher: document.getElementById("category-switcher"),
  menuGrid: document.getElementById("menu-grid"),
  checkoutTitle: document.getElementById("checkout-title"),
  checkoutStage: document.getElementById("checkout-stage"),
};

document.addEventListener("click", handleClick);
document.addEventListener("input", handleInput);

render();

function render() {
  ensureValidStep();
  syncTimer();

  elements.orderContext.textContent = `Meja ${restaurant.table}`;
  elements.serviceContext.textContent = `${restaurant.name} - ${restaurant.service}`;

  renderHero();
  renderStepper();
  renderCategories();
  renderMenu();
  renderCheckout();
}

function renderHero() {
  const summary = getCartSummary();
  const heroCopyByStep = {
    menu: {
      title: "Pilih menu, atur keranjang, lalu checkout sendiri.",
      copy: "Flow ini hanya menampilkan sisi customer: browse menu, review pesanan, dan bayar via QRIS langsung dari meja.",
      status: "Pilih menu",
    },
    review: {
      title: "Review order sebelum generate QR pembayaran.",
      copy: "Customer bisa cek item, qty, total, dan catatan pesanan sebelum lanjut bayar.",
      status: "Review checkout",
    },
    payment: {
      title: "Scan QRIS dan bayar tepat sesuai total invoice.",
      copy: "Setelah pembayaran diterima, pesanan otomatis siap diteruskan ke outlet.",
      status: state.paid ? "Pembayaran berhasil" : "Menunggu pembayaran",
    },
  };

  const heroState = heroCopyByStep[state.step];
  const metricData = [
    {
      label: "Item dipilih",
      value: String(summary.totalQuantity),
      footnote: summary.totalQuantity ? `${summary.uniqueItems} menu aktif di keranjang` : "Belum ada item dipilih",
    },
    {
      label: "Subtotal",
      value: formatCurrency(summary.subtotal),
      footnote: "Sebelum service dan pajak",
    },
    {
      label: "Total bayar",
      value: formatCurrency(summary.total),
      footnote: summary.total ? "Sudah termasuk service 5% dan tax 10%" : "Akan muncul setelah pilih item",
    },
    {
      label: "Metode checkout",
      value: restaurant.paymentMethod,
      footnote: state.step === "payment" ? `Ref ${state.orderRef || "-"}` : "Bayar mandiri tanpa kasir",
    },
  ];

  elements.heroTitle.textContent = heroState.title;
  elements.heroCopy.textContent = heroState.copy;
  elements.etaValue.textContent = summary.totalQuantity ? `${summary.eta} menit` : "-";
  elements.statusValue.textContent = heroState.status;
  elements.heroMetrics.innerHTML = metricData
    .map(
      (metric) => `
        <article class="metric-card">
          <span class="metric-label">${metric.label}</span>
          <span class="metric-value">${metric.value}</span>
          <span class="metric-footnote">${metric.footnote}</span>
        </article>
      `,
    )
    .join("");
}

function renderStepper() {
  const activeIndex = state.step === "payment" ? 2 : state.step === "review" ? 1 : 0;

  elements.stepper.innerHTML = stepConfig
    .map((step, index) => {
      const isActive = index === activeIndex;
      const isCompleted = index < activeIndex || state.paid;
      return `
        <article class="step-card ${isActive ? "active" : ""}">
          <div class="step-topline">
            <span class="step-number">${isCompleted ? "OK" : index + 1}</span>
            <span class="badge">${step.title}</span>
          </div>
          <strong>${step.title}</strong>
          <span class="step-copy">${step.copy}</span>
        </article>
      `;
    })
    .join("");
}

function renderCategories() {
  elements.categorySwitcher.innerHTML = categories
    .map(
      (category) => `
        <button class="chip ${category.id === state.category ? "active" : ""}" data-category="${category.id}" type="button">
          ${category.label}
        </button>
      `,
    )
    .join("");
}

function renderMenu() {
  const filteredItems = state.category === "all"
    ? menuItems
    : menuItems.filter((item) => item.category === state.category);
  const locked = state.step === "payment" || state.paid;

  elements.menuGrid.innerHTML = filteredItems
    .map((item) => {
      const qty = state.cart[item.id] || 0;
      return `
        <article class="menu-card">
          <div class="menu-visual ${item.visual}"></div>
          <div class="menu-topline">
            <div>
              <h4>${item.name}</h4>
              <div class="menu-copy">${item.description}</div>
            </div>
            <span class="menu-price">${formatCurrency(item.price)}</span>
          </div>
          <div class="tag-row">
            ${item.tags.map((tag) => `<span class="badge">${tag}</span>`).join("")}
            <span class="badge">${item.prepTime} menit</span>
          </div>
          ${
            qty
              ? `
                <div class="cart-actions">
                  <div class="qty-group">
                    <button class="qty-button" data-action="decrease" data-id="${item.id}" ${locked ? "disabled" : ""} type="button">-</button>
                    <span class="qty-value">${qty}</span>
                    <button class="qty-button" data-action="increase" data-id="${item.id}" ${locked ? "disabled" : ""} type="button">+</button>
                  </div>
                  <button class="ghost-button" data-action="add" data-id="${item.id}" ${locked ? "disabled" : ""} type="button">
                    Tambah lagi
                  </button>
                </div>
              `
              : `
                <button class="solid-button block" data-action="add" data-id="${item.id}" ${locked ? "disabled" : ""} type="button">
                  Tambah ke keranjang
                </button>
              `
          }
        </article>
      `;
    })
    .join("");
}

function renderCheckout() {
  const summary = getCartSummary();
  const cartItems = getCartItems();

  if (state.paid) {
    elements.checkoutTitle.textContent = "Pembayaran berhasil";
    elements.checkoutStage.innerHTML = renderPaidState(summary);
    return;
  }

  if (state.step === "payment") {
    elements.checkoutTitle.textContent = "Bayar via QRIS";
    elements.checkoutStage.innerHTML = renderPaymentState(summary, cartItems);
    return;
  }

  if (state.step === "review") {
    elements.checkoutTitle.textContent = "Review pesanan";
    elements.checkoutStage.innerHTML = renderReviewState(summary, cartItems);
    return;
  }

  elements.checkoutTitle.textContent = "Keranjang belanja";
  elements.checkoutStage.innerHTML = renderCartState(summary, cartItems);
}

function renderCartState(summary, cartItems) {
  if (!cartItems.length) {
    return `
      <article class="cart-card empty">
        <strong>Keranjang masih kosong.</strong>
        <div class="cart-copy" style="margin-top: 8px;">
          Pilih item dari menu untuk lanjut ke review dan pembayaran QR.
        </div>
      </article>
    `;
  }

  return `
    <div class="cart-list">
      ${cartItems.map(renderCartItem).join("")}
    </div>
    ${renderSummary(summary)}
    <div class="checkout-actions">
      <button class="solid-button block" data-action="go-review" type="button">
        Review pesanan
      </button>
    </div>
  `;
}

function renderReviewState(summary, cartItems) {
  return `
    <div class="cart-list">
      ${cartItems.map(renderCartItem).join("")}
    </div>
    ${renderSummary(summary)}
    <article class="summary-card">
      <div class="payment-topline">
        <strong>Catatan pesanan</strong>
        <span class="badge">Opsional</span>
      </div>
      <div class="payment-copy" style="margin-top: 10px;">
        Misalnya tanpa es, sambal dipisah, atau alergi bahan tertentu.
      </div>
      <textarea
        class="textarea-note"
        id="order-note"
        placeholder="Tulis catatan untuk kitchen atau service team..."
      >${escapeHtml(state.note)}</textarea>
    </article>
    <article class="summary-card">
      <div class="payment-topline">
        <strong>Ringkasan checkout</strong>
        <span class="badge">Self order</span>
      </div>
      <div class="payment-copy" style="margin-top: 10px;">
        Pesanan akan dibuat untuk Meja ${restaurant.table}. Setelah QR dibayar, order dianggap confirmed.
      </div>
    </article>
    <div class="checkout-actions">
      <button class="solid-button block" data-action="go-payment" type="button">
        Lanjut bayar QR
      </button>
      <button class="ghost-button block" data-action="go-menu" type="button">
        Kembali ke menu
      </button>
    </div>
  `;
}

function renderPaymentState(summary, cartItems) {
  return `
    <div class="qr-shell">
      <article class="payment-card">
        <div class="payment-topline">
          <div>
            <strong>Invoice ${state.orderRef}</strong>
            <div class="payment-copy">Scan QRIS dengan aplikasi bank atau e-wallet.</div>
          </div>
          <span class="countdown-pill">${formatCountdown(state.countdown)}</span>
        </div>
      </article>

      <article class="qr-card">
        <div class="payment-amount">${formatCurrency(summary.total)}</div>
        <div class="qr-frame">
          <div class="qr-grid">${renderQrGrid(state.orderRef || "PRALUX")}</div>
        </div>
        <span class="badge">QRIS - All payment apps supported</span>
      </article>

      <article class="payment-card">
        <h4>Ringkasan order</h4>
        <div class="payment-copy" style="margin-top: 10px;">
          ${cartItems.map((item) => `${item.quantity}x ${item.name}`).join(", ")}
        </div>
        ${renderSummary(summary)}
      </article>

      <article class="payment-card">
        <h4>Instruksi pembayaran</h4>
        <div class="payment-instructions" style="margin-top: 12px;">
          <div class="support-item">
            <strong>1. Scan QR</strong>
            <span class="payment-copy">Buka aplikasi pembayaran favorit lalu scan QRIS.</span>
          </div>
          <div class="support-item">
            <strong>2. Bayar sesuai total</strong>
            <span class="payment-copy">Masukkan nominal yang sama dengan total invoice.</span>
          </div>
          <div class="support-item">
            <strong>3. Konfirmasi pembayaran</strong>
            <span class="payment-copy">Setelah transfer selesai, tap tombol konfirmasi di bawah.</span>
          </div>
        </div>
        <div class="support-list">
          <div class="support-item">
            <strong>Support pembayaran</strong>
            <span class="payment-copy">BCA, Mandiri, BNI, BRI, GoPay, OVO, DANA, ShopeePay.</span>
          </div>
        </div>
      </article>

      <div class="checkout-actions">
        <button class="solid-button block" data-action="confirm-paid" type="button">
          Saya sudah bayar
        </button>
        <button class="ghost-button block" data-action="back-to-review" type="button">
          Kembali ke review
        </button>
      </div>
    </div>
  `;
}

function renderPaidState(summary) {
  return `
    <article class="success-card">
      <div class="success-topline">
        <div class="success-badge">OK</div>
        <span class="status-pill status-paid">Payment received</span>
      </div>
      <div>
        <h4>Pembayaran diterima.</h4>
        <div class="success-copy" style="margin-top: 10px;">
          Order ${state.orderRef} untuk Meja ${restaurant.table} sudah terkonfirmasi dan siap diteruskan ke dapur.
        </div>
      </div>
      <article class="summary-card">
        <div class="summary-row">
          <span>Total dibayar</span>
          <strong>${formatCurrency(summary.total)}</strong>
        </div>
        <div class="summary-row">
          <span>Estimasi siap</span>
          <strong>${summary.eta} menit</strong>
        </div>
        <div class="summary-row total">
          <span>Status</span>
          <strong>Menunggu diproses outlet</strong>
        </div>
      </article>
      <div class="checkout-actions">
        <button class="solid-button block" data-action="start-over" type="button">
          Mulai order baru
        </button>
      </div>
    </article>
  `;
}

function renderCartItem(item) {
  const locked = state.step === "payment" || state.paid;

  return `
    <article class="cart-card">
      <div class="cart-topline">
        <div>
          <h4>${item.name}</h4>
          <div class="cart-copy">${item.description}</div>
        </div>
        <strong>${formatCurrency(item.lineTotal)}</strong>
      </div>
      <div class="cart-actions" style="margin-top: 14px;">
        <div class="qty-group">
          <button class="qty-button" data-action="decrease" data-id="${item.id}" ${locked ? "disabled" : ""} type="button">-</button>
          <span class="qty-value">${item.quantity}</span>
          <button class="qty-button" data-action="increase" data-id="${item.id}" ${locked ? "disabled" : ""} type="button">+</button>
        </div>
        <span class="badge">${item.prepTime} menit</span>
      </div>
    </article>
  `;
}

function renderSummary(summary) {
  return `
    <article class="summary-card">
      <div class="summary-list">
        <div class="summary-row">
          <span>Subtotal</span>
          <strong>${formatCurrency(summary.subtotal)}</strong>
        </div>
        <div class="summary-row">
          <span>Service 5%</span>
          <strong>${formatCurrency(summary.service)}</strong>
        </div>
        <div class="summary-row">
          <span>Tax 10%</span>
          <strong>${formatCurrency(summary.tax)}</strong>
        </div>
        <div class="summary-row total">
          <span>Total</span>
          <strong>${formatCurrency(summary.total)}</strong>
        </div>
      </div>
    </article>
  `;
}

function handleClick(event) {
  const categoryButton = event.target.closest("[data-category]");
  if (categoryButton) {
    state.category = categoryButton.dataset.category;
    render();
    return;
  }

  const actionButton = event.target.closest("[data-action]");
  if (!actionButton) {
    return;
  }

  const { action, id } = actionButton.dataset;

  if (action === "add") {
    updateQuantity(id, 1);
    return;
  }

  if (action === "increase") {
    updateQuantity(id, 1);
    return;
  }

  if (action === "decrease") {
    updateQuantity(id, -1);
    return;
  }

  if (action === "go-review") {
    state.step = "review";
    render();
    return;
  }

  if (action === "go-payment") {
    if (!getCartItems().length) {
      return;
    }
    state.step = "payment";
    state.orderRef = createOrderRef();
    state.countdown = 8 * 60;
    state.paid = false;
    render();
    return;
  }

  if (action === "back-to-review") {
    state.step = "review";
    render();
    return;
  }

  if (action === "go-menu") {
    state.step = "menu";
    render();
    return;
  }

  if (action === "confirm-paid") {
    state.paid = true;
    stopCountdown();
    render();
    return;
  }

  if (action === "start-over") {
    resetOrder();
    render();
  }
}

function handleInput(event) {
  if (event.target.id === "order-note") {
    state.note = event.target.value;
  }
}

function updateQuantity(id, delta) {
  if (state.step === "payment" || state.paid) {
    return;
  }

  const current = state.cart[id] || 0;
  const next = Math.max(0, current + delta);

  if (next === 0) {
    delete state.cart[id];
  } else {
    state.cart[id] = next;
  }

  if (state.step === "review" && !getCartItems().length) {
    state.step = "menu";
  }

  state.orderRef = null;
  state.paid = false;
  render();
}

function getCartItems() {
  return Object.entries(state.cart)
    .map(([id, quantity]) => {
      const item = menuItems.find((menuItem) => menuItem.id === id);
      return {
        ...item,
        quantity,
        lineTotal: item.price * quantity,
      };
    })
    .filter(Boolean);
}

function getCartSummary() {
  const cartItems = getCartItems();
  const subtotal = cartItems.reduce((sum, item) => sum + item.lineTotal, 0);
  const service = subtotal ? Math.round(subtotal * 0.05) : 0;
  const tax = subtotal ? Math.round((subtotal + service) * 0.1) : 0;
  const total = subtotal + service + tax;
  const totalQuantity = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const longestPrep = cartItems.reduce((max, item) => Math.max(max, item.prepTime), 0);
  const eta = totalQuantity ? longestPrep + 4 : 0;

  return {
    subtotal,
    service,
    tax,
    total,
    totalQuantity,
    uniqueItems: cartItems.length,
    eta,
  };
}

function ensureValidStep() {
  const hasItems = getCartItems().length > 0;

  if (!hasItems) {
    state.step = "menu";
    state.orderRef = null;
    state.paid = false;
  }

  if (state.paid) {
    state.step = "payment";
  }
}

function syncTimer() {
  if (state.step === "payment" && !state.paid) {
    startCountdown();
    return;
  }

  stopCountdown();
}

function startCountdown() {
  if (countdownTimer) {
    return;
  }

  countdownTimer = window.setInterval(() => {
    if (state.step !== "payment" || state.paid) {
      stopCountdown();
      return;
    }

    state.countdown = Math.max(0, state.countdown - 1);

    if (state.countdown === 0) {
      state.step = "review";
      state.orderRef = null;
      stopCountdown();
    }

    render();
  }, 1000);
}

function stopCountdown() {
  if (!countdownTimer) {
    return;
  }

  window.clearInterval(countdownTimer);
  countdownTimer = null;
}

function resetOrder() {
  state.step = "menu";
  state.cart = {};
  state.note = "";
  state.orderRef = null;
  state.countdown = 8 * 60;
  state.paid = false;
  stopCountdown();
}

function createOrderRef() {
  const now = new Date();
  const seed = `${now.getHours()}${now.getMinutes()}${now.getSeconds()}`;
  return `PX-${restaurant.table}-${seed}`;
}

function renderQrGrid(seedSource) {
  const size = 21;
  const seed = hashString(`${seedSource}-${getCartSummary().total}`);
  let current = seed || 123456;
  const cells = [];

  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      let on = false;

      if (isFinderCell(row, col, size)) {
        on = isFinderPattern(row, col, size);
      } else {
        current = xorShift(current + row * 17 + col * 31);
        on = (current & 1) === 1;
      }

      cells.push(`<span class="qr-dot ${on ? "on" : ""}"></span>`);
    }
  }

  return cells.join("");
}

function isFinderCell(row, col, size) {
  const inTopLeft = row < 7 && col < 7;
  const inTopRight = row < 7 && col >= size - 7;
  const inBottomLeft = row >= size - 7 && col < 7;
  return inTopLeft || inTopRight || inBottomLeft;
}

function isFinderPattern(row, col, size) {
  const localRow = row < 7 ? row : row - (size - 7);
  const localCol = col < 7 ? col : col - (size - 7);

  const isBorder = localRow === 0 || localRow === 6 || localCol === 0 || localCol === 6;
  const isInner = localRow >= 2 && localRow <= 4 && localCol >= 2 && localCol <= 4;

  return isBorder || isInner;
}

function xorShift(value) {
  let x = value | 0;
  x ^= x << 13;
  x ^= x >> 17;
  x ^= x << 5;
  return Math.abs(x);
}

function hashString(value) {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(index);
    hash |= 0;
  }
  return Math.abs(hash);
}

function formatCurrency(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatCountdown(totalSeconds) {
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
