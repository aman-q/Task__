console.log('====================================');
console.log("Connected");
console.log('====================================');
// Product data with local image paths from asset/Photos/Photos/
const PRODUCTS = [
  {
    id: 1,
    title: "Tie-Dye Lounge Set",
    price: 150,
    img: "\\assets\\Photos\\Photos\\photo-1.jpg"
  },
  {
    id: 2,
    title: "Sunburst Tracksuit",
    price: 150,
    img: "\\assets\\Photos\\Photos\\photo-2.jpg"
  },
  {
    id: 3,
    title: "Retro Red Streetwear",
    price: 150,
    img: "\\assets\\Photos\\Photos\\photo-3.jpg"
  },
  {
    id: 4,
    title: "Urban Sportwear Combo",
    price: 150,
    img: "\\assets\\Photos\\Photos\\photo-4.jpg"
  },
  {
    id: 5,
    title: "Oversized Knit & Coat",
    price: 150,
    img: "\\assets\\Photos\\Photos\\photo-5.jpg"
  },
  {
    id: 6,
    title: "Chic Monochrome Blazer",
    price: 150,
    img: "\\assets\\Photos\\Photos\\photo-6.jpg"
  }
];

const MIN_BUNDLE = 3;
const DISCOUNT_PCT = 0.3;

// DOM Elements
const productGrid = document.getElementById("productGrid");
const bundleList = document.getElementById("bundleList");
const progressBar = document.getElementById("progressBar");
const progressText = document.getElementById("progressText");
const bundleDiscount = document.getElementById("bundleDiscount");
const bundleSubtotal = document.getElementById("bundleSubtotal");
const bundleCTA = document.getElementById("bundleCTA");

// App State: each element = { product, quantity }
let selected = [];

// Render Products grid with toggle buttons and animated states
function renderProducts() {
  productGrid.innerHTML = "";

  PRODUCTS.forEach(product => {
    const selectedItem = selected.find(s => s.product.id === product.id);

    const card = document.createElement("div");
    card.className = "product-card";

    card.innerHTML = `<img src="${product.img}" alt="${product.title}">`;

    const details = document.createElement("div");
    details.className = "product-details";

    // Animated toggle button with 2 spans for text states
    const btn = document.createElement("button");
    btn.className = "bundle-btn";
    if (selectedItem) btn.classList.add("added");

    btn.innerHTML = `
      <span class="btn-text add">Add to Bundle <span>+</span></span>
      <span class="btn-text added">&#10003; Added</span>
    `;

    btn.onclick = () => toggleSelect(product.id);

    details.innerHTML = `
      <div class="product-title">${product.title}</div>
      <div class="product-price">$${product.price.toFixed(2)}</div>
    `;
    details.appendChild(btn);

    card.appendChild(details);
    productGrid.appendChild(card);
  });
}

// Toggle product select/deselect
function toggleSelect(id) {
  const index = selected.findIndex(item => item.product.id === id);
  if (index > -1) {
    selected.splice(index, 1);
  } else {
    const product = PRODUCTS.find(p => p.id === id);
    selected.push({ product, quantity: 1 });
  }
  updateUI();
}

// Remove product from bundle sidebar
function removeFromBundle(id) {
  selected = selected.filter(item => item.product.id !== id);
  updateUI();
}

// Change the quantity of a product by delta (+1/-1)
function changeQuantity(id, delta) {
  const item = selected.find(item => item.product.id === id);
  if (!item) return;
  item.quantity += delta;
  if (item.quantity < 1) item.quantity = 1;
  updateUI();
}

// Set quantity directly from input field
function setQuantity(id, value) {
  const item = selected.find(item => item.product.id === id);
  if (!item) return;
  let qty = parseInt(value);
  if (isNaN(qty) || qty < 1) qty = 1;
  item.quantity = qty;
  updateUI();
}

// Render sidebar list of selected products with quantity steppers and remove button
function renderBundleList() {
  bundleList.innerHTML = "";

  selected.forEach(({ product, quantity }) => {
    const li = document.createElement("li");
    li.className = "bundle-list-item";

    li.innerHTML = `
      <img class="bundle-thumb" src="${product.img}" alt="${product.title}">
      <div class="bundle-list-details">
        <div class="bundle-list-title">${product.title}</div>
        <div class="bundle-list-price">$${product.price.toFixed(2)}</div>
        <div class="quantity-stepper">
          <button aria-label="Decrease quantity" class="qty-btn minus">−</button>
          <input type="number" min="1" class="qty-input" value="${quantity}" />
          <button aria-label="Increase quantity" class="qty-btn plus">+</button>
        </div>
      </div>
      <button class="bundle-remove" title="Remove" aria-label="Remove from Bundle">&times;</button>
    `;

    li.querySelector(".qty-btn.minus").onclick = () => changeQuantity(product.id, -1);
    li.querySelector(".qty-btn.plus").onclick = () => changeQuantity(product.id, 1);

    const qtyInput = li.querySelector(".qty-input");
    qtyInput.onchange = e => setQuantity(product.id, e.target.value);
    qtyInput.oninput = e => setQuantity(product.id, e.target.value);

    li.querySelector(".bundle-remove").onclick = () => removeFromBundle(product.id);

    bundleList.appendChild(li);
  });
}

// Update progress bar and text based on how many unique products selected
function updateProgress() {
  const count = selected.length;
  const pct = Math.min(count / MIN_BUNDLE, 1);
  progressBar.style.width = pct * 100 + "%";
  progressText.textContent = `${count}/${MIN_BUNDLE} added`;
}

// Calculate discount and subtotal based on quantities selected
function updatePrice() {
  const itemCount = selected.length;
  const total = selected.reduce((sum, { product, quantity }) => sum + product.price * quantity, 0);
  let discount = 0;
  let final = total;

  if (itemCount >= MIN_BUNDLE) {
    discount = total * DISCOUNT_PCT;
    final = total - discount;
  }

  bundleDiscount.textContent = discount
    ? `- $${discount.toFixed(2)} (30%)`
    : "- $0.00 (0%)";
  bundleSubtotal.textContent = `$${final.toFixed(2)}`;
}

// Enable or disable the CTA button based on minimum item selection
function updateCTA() {
  const active = selected.length >= MIN_BUNDLE;
  bundleCTA.disabled = !active;
  bundleCTA.textContent = active
    ? `Add ${selected.length} Items to Cart`
    : `Add ${MIN_BUNDLE} Items to Cart`;
}

// Update everything on UI
function updateUI() {
  renderProducts();
  renderBundleList();
  updateProgress();
  updatePrice();
  updateCTA();
}

// CTA button click logs selected bundle (product ids, titles, quantities, prices)
bundleCTA.onclick = () => {
  if (selected.length >= MIN_BUNDLE) {
    const bundleInfo = selected.map(({ product, quantity }) => ({
      id: product.id,
      title: product.title,
      quantity,
      price: product.price
    }));
    console.log("BUNDLE SELECTED:", bundleInfo);
    alert("Bundle added to cart! (Logged to console)");
  }
};

// Initial render
updateUI();
