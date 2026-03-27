// ===== ÉTAT DE L'APPLICATION =====
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
let currentCategory = 'all';
let searchQuery = '';

// ===== ÉLÉMENTS DU DOM =====
const productsGrid = document.getElementById('products-grid');
const cartSidebar = document.getElementById('cart-sidebar');
const cartOverlay = document.getElementById('cart-overlay');
const cartItemsEl = document.getElementById('cart-items');
const cartTotal = document.getElementById('cart-total');
const cartCount = document.getElementById('cart-count');
const wishlistCount = document.getElementById('wishlist-count');
const searchInput = document.getElementById('search-input');
const themeToggle = document.getElementById('theme-toggle');

// ===== AFFICHER LES PRODUITS =====
function renderProducts() {
  const filtered = products.filter(p => {
    const matchCategory = currentCategory === 'all' || p.category === currentCategory;
    const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        p.brand.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchSearch;
  });

  if (filtered.length === 0) {
    productsGrid.innerHTML = `<p style="grid-column:1/-1;text-align:center;color:var(--text-muted);padding:40px">Aucun produit trouvé 😕</p>`;
    return;
  }

  productsGrid.innerHTML = filtered.map(p => {
    const inWishlist = wishlist.some(w => w.id === p.id);
    return `
      <div class="product-card">
        <button class="wishlist-icon ${inWishlist ? 'active' : ''}" onclick="toggleWishlist(${p.id})">
          ${inWishlist ? '❤️' : '🤍'}
        </button>
        <img src="${p.image}" alt="${p.name}" />
        <div class="card-body">
          <p class="brand">${p.brand}</p>
          <h3>${p.name}</h3>
          <p style="font-size:0.8rem;color:var(--text-muted);margin-top:4px">${p.description}</p>
          <div class="card-footer">
            <span class="price">${p.price} DT</span>
            <button class="btn-add" onclick="addToCart(${p.id})">+ Panier</button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

// ===== PANIER =====
function addToCart(id) {
  const product = products.find(p => p.id === id);
  const existing = cart.find(c => c.id === id);

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }

  saveCart();
  renderCart();
  openCart();
}

function removeFromCart(id) {
  cart = cart.filter(c => c.id !== id);
  saveCart();
  renderCart();
}

function renderCart() {
  cartCount.textContent = cart.reduce((sum, c) => sum + c.qty, 0);

  if (cart.length === 0) {
    cartItemsEl.innerHTML = `<p style="text-align:center;color:var(--text-muted);margin-top:40px">Ton panier est vide 🛒</p>`;
    cartTotal.textContent = '0 DT';
    return;
  }

  cartItemsEl.innerHTML = cart.map(c => `
    <div class="cart-item">
      <img src="${c.image}" alt="${c.name}" />
      <div class="cart-item-info">
        <h4>${c.name}</h4>
        <p>${c.price} DT × ${c.qty}</p>
      </div>
      <button class="cart-item-remove" onclick="removeFromCart(${c.id})">🗑️</button>
    </div>
  `).join('');

  const total = cart.reduce((sum, c) => sum + c.price * c.qty, 0);
  cartTotal.textContent = total + ' DT';
}

function saveCart() {
  localStorage.setItem('cart', JSON.stringify(cart));
}

function openCart() {
  cartSidebar.classList.add('open');
  cartOverlay.classList.add('open');
}

function closeCart() {
  cartSidebar.classList.remove('open');
  cartOverlay.classList.remove('open');
}

// ===== WISHLIST =====
function toggleWishlist(id) {
  const product = products.find(p => p.id === id);
  const index = wishlist.findIndex(w => w.id === id);

  if (index === -1) {
    wishlist.push(product);
  } else {
    wishlist.splice(index, 1);
  }

  localStorage.setItem('wishlist', JSON.stringify(wishlist));
  wishlistCount.textContent = wishlist.length;
  renderProducts();
}

// ===== DARK MODE =====
function toggleTheme() {
  const html = document.documentElement;
  const isDark = html.getAttribute('data-theme') === 'dark';
  html.setAttribute('data-theme', isDark ? 'light' : 'dark');
  themeToggle.textContent = isDark ? '🌙' : '☀️';
  localStorage.setItem('theme', isDark ? 'light' : 'dark');
}

// ===== FILTRES =====
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentCategory = btn.dataset.category;
    renderProducts();
  });
});

// ===== RECHERCHE =====
searchInput.addEventListener('input', (e) => {
  searchQuery = e.target.value;
  renderProducts();
});

// ===== EVENTS =====
document.getElementById('cart-btn').addEventListener('click', openCart);
document.getElementById('close-cart').addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);
themeToggle.addEventListener('click', toggleTheme);

document.getElementById('wishlist-btn').addEventListener('click', () => {
  alert(`Tu as ${wishlist.length} produit(s) en wishlist ❤️ :\n${wishlist.map(w => w.name).join('\n')}`);
});

// ===== INITIALISATION =====
const savedTheme = localStorage.getItem('theme') || 'light';
document.documentElement.setAttribute('data-theme', savedTheme);
themeToggle.textContent = savedTheme === 'dark' ? '☀️' : '🌙';
wishlistCount.textContent = wishlist.length;
cartCount.textContent = cart.reduce((sum, c) => sum + c.qty, 0);

renderProducts();
renderCart();