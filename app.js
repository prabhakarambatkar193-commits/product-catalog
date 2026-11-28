// Step 1: JSON array of product objects (name, price, category)
// Also saved as products.json for fetch() requests over HTTP.
const FALLBACK_PRODUCTS_JSON = JSON.stringify([
  { "name": "Wireless Mechanical Keyboard", "price": 3499, "category": "Electronics" },
  { "name": "Ergonomic Wireless Mouse", "price": 1299, "category": "Electronics" },
  { "name": "USB-C Multiport Hub", "price": 1899, "category": "Electronics" },
  { "name": "Clean Code Handbook", "price": 799, "category": "Books" },
  { "name": "JavaScript Patterns Guide", "price": 949, "category": "Books" },
  { "name": "Insulated Stainless Bottle", "price": 699, "category": "Home & Kitchen" },
  { "name": "Ceramic Pour-Over Coffee Dripper", "price": 1150, "category": "Home & Kitchen" },
  { "name": "Canvas Desk Organizer", "price": 549, "category": "Stationery" }
]);

const catalogGrid = document.getElementById("catalog-grid");
const categorySelect = document.getElementById("category-select");
const statusBar = document.getElementById("status-bar");
const emptyState = document.getElementById("empty-state");
const emptyMessage = document.getElementById("empty-message");
const resetBtn = document.getElementById("reset-btn");

let allProducts = [];

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0
});

function formatPrice(price) {
  return typeof price === "number" && !Number.isNaN(price)
    ? currencyFormatter.format(price)
    : "Price unavailable";
}

function populateCategories(products) {
  const uniqueCategories = [...new Set(
    products
      .map((item) => (item.category || "").trim())
      .filter(Boolean)
  )].sort((a, b) => a.localeCompare(b));

  // Keep the first "All Categories" option and rebuild category options
  categorySelect.innerHTML = `<option value="all">All Categories</option>`;

  for (const category of uniqueCategories) {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    categorySelect.appendChild(option);
  }
}

function createProductCard(product) {
  const card = document.createElement("article");
  card.className = "product-card";

  const badge = document.createElement("span");
  badge.className = "category-badge";
  badge.textContent = product.category || "Uncategorized";

  const title = document.createElement("h2");
  title.className = "product-name";
  title.textContent = product.name || "Untitled Product";

  const price = document.createElement("p");
  price.className = "product-price";
  price.textContent = formatPrice(product.price);

  card.append(badge, title, price);
  return card;
}

function renderProducts(selectedCategory = "all") {
  const normalizedSelected = selectedCategory.toLowerCase();

  const filtered = normalizedSelected === "all"
    ? allProducts
    : allProducts.filter(
        (item) => (item.category || "").trim().toLowerCase() === normalizedSelected
      );

  catalogGrid.innerHTML = "";
  statusBar.classList.remove("error");

  if (filtered.length === 0) {
    catalogGrid.classList.add("hidden");
    emptyState.classList.remove("hidden");
    statusBar.textContent = "Showing 0 products";
    emptyMessage.textContent =
      allProducts.length === 0
        ? "No products are available in the catalog right now."
        : `No products match the "${selectedCategory}" category.`;
    return;
  }

  emptyState.classList.add("hidden");
  catalogGrid.classList.remove("hidden");

  const fragment = document.createDocumentFragment();
  for (const product of filtered) {
    fragment.appendChild(createProductCard(product));
  }
  catalogGrid.appendChild(fragment);

  statusBar.textContent =
    normalizedSelected === "all"
      ? `Showing ${filtered.length} product${filtered.length === 1 ? "" : "s"}`
      : `Showing ${filtered.length} product${filtered.length === 1 ? "" : "s"} in "${selectedCategory}"`;
}

async function loadCatalog() {
  statusBar.textContent = "Loading products...";

  try {
    const response = await fetch("./products.json");
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();
    if (!Array.isArray(data)) {
      throw new Error("JSON root must be an array");
    }
    allProducts = data;
  } catch (err) {
    // Fallback when opened directly via file:// or when products.json is absent
    try {
      allProducts = JSON.parse(FALLBACK_PRODUCTS_JSON);
      if (window.location.protocol === "file:") {
        console.info("Loaded fallback JSON array for file:// preview; use a local server for fetch('products.json').");
      } else {
        statusBar.classList.add("error");
        statusBar.textContent = `Could not fetch products.json (${err.message}). Showing sample items.`;
      }
    } catch (parseErr) {
      allProducts = [];
      statusBar.classList.add("error");
      statusBar.textContent = "Unable to load product data.";
    }
  }

  populateCategories(allProducts);
  renderProducts("all");
}

categorySelect.addEventListener("change", (event) => {
  renderProducts(event.target.value);
});

resetBtn.addEventListener("click", () => {
  categorySelect.value = "all";
  renderProducts("all");
});

loadCatalog();