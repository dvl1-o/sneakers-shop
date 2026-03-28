// ===== CONFIG API =====
const API_URL = 'http://localhost:5000/api';

// ===== ÉTAT =====
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
let currentCategory = 'all';
let searchQuery = '';
let allProducts = [];
let currentUser = JSON.parse(localStorage.getItem('user')) || null;
let token = localStorage.getItem('token') || null;

// ===== DOM =====
const productsGrid = document.getElementById('products-grid');
const cartSidebar = document.getElementById('cart-sidebar');
const cartOverlay = document.getElementById('cart-overlay');
const cartItemsEl = document.getElementById('cart-items');
const cartTotal = document.getElementById('cart-total');
const cartCount = document.getElementById('cart-count');
const wishlistCount = document.getElementById('wishlist-count');
const searchInput = document.getElementById('search-input');
const themeToggle = document.getElementById('theme-toggle');

// ===== TOAST =====
function showToast(message, type = 'success') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span class="toast-icon">${icons[type]}</span><span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('hiding');
    toast.addEventListener('animationend', () => toast.remove());
  }, 3000);
}

// ===== FETCH PRODUITS DEPUIS API =====
async function fetchProducts() {
  try {
    productsGrid.innerHTML = `<p style="grid-column:1/-1;text-align:center;color:var(--text-muted);padding:40px">Chargement... ⏳</p>`;

    let url = `${API_URL}/products?`;
    if (currentCategory !== 'all') url += `category=${currentCategory}&`;
    if (searchQuery) url += `search=${searchQuery}`;

    const res = await fetch(url);
    const data = await res.json();
    allProducts = data;
    renderProducts(allProducts);
  } catch (err) {
    productsGrid.innerHTML = `<p style="grid-column:1/-1;text-align:center;color:var(--text-muted);padding:40px">Erreur de chargement ❌</p>`;
    showToast('Impossible de charger les produits', 'error');
  }
}

// ===== AFFICHER PRODUITS =====
function renderProducts(products) {
  if (products.length === 0) {
    productsGrid.innerHTML = `<p style="grid-column:1/-1;text-align:center;color:var(--text-muted);padding:40px">Aucun produit trouvé 😕</p>`;
    return;
  }

  productsGrid.innerHTML = products.map(p => {
    const inWishlist = wishlist.some(w => w._id === p._id);
    return `
      <div class="product-card">
        <button class="wishlist-icon ${inWishlist ? 'active' : ''}" onclick="toggleWishlist('${p._id}')">
          ${inWishlist ? '❤️' : '🤍'}
        </button>
        <img src="${p.image}" alt="${p.name}" style="cursor:pointer" onclick="openModal('${p._id}')" />
        <div class="card-body">
          <p class="brand">${p.brand}</p>
          <h3>${p.name}</h3>
          <p style="font-size:0.8rem;color:var(--text-muted);margin-top:4px">${p.description}</p>
          <div class="card-footer">
            <span class="price">${p.price} DT</span>
            <div style="display:flex;gap:8px">
              <button class="btn-detail" onclick="openModal('${p._id}')">Détail</button>
              <button class="btn-add" onclick="addToCart('${p._id}')">+ Panier</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

// ===== MODAL =====
function openModal(id) {
  const p = allProducts.find(p => p._id === id);
  const inWishlist = wishlist.some(w => w._id === id);

  let modal = document.getElementById('product-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'product-modal';
    modal.className = 'modal-overlay';
    document.body.appendChild(modal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }

  modal.innerHTML = `
    <div class="modal-wrapper">
      <button class="modal-close" onclick="closeModal()">✕</button>
      <div class="modal">
        <img src="${p.image}" alt="${p.name}" />
        <div class="modal-body">
          <p class="brand">${p.brand}</p>
          <h2>${p.name}</h2>
          <p class="description">${p.description}</p>
          <p style="font-size:0.85rem;color:var(--text-muted);margin-bottom:16px">
            Stock disponible : <strong>${p.stock}</strong>
          </p>
          <div class="modal-footer">
            <span class="price">${p.price} DT</span>
            <div style="display:flex;gap:10px">
              <button class="btn-add" onclick="addToCart('${p._id}'); closeModal()">+ Panier</button>
              <button class="btn-detail ${inWishlist ? 'active' : ''}" onclick="toggleWishlist('${p._id}'); closeModal()">
                ${inWishlist ? '❤️' : '🤍'} Wishlist
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  const modal = document.getElementById('product-modal');
  if (modal) {
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }
}

// ===== PANIER =====
function addToCart(id) {
  const product = allProducts.find(p => p._id === id);
  const existing = cart.find(c => c._id === id);

  if (existing) {
    existing.qty += 1;
    showToast(`${product.name} — quantité mise à jour`);
  } else {
    cart.push({ ...product, qty: 1 });
    showToast(`${product.name} ajouté au panier 🛒`);
  }

  saveCart();
  renderCart();
  openCart();
}

function removeFromCart(id) {
  const product = cart.find(c => c._id === id);
  cart = cart.filter(c => c._id !== id);
  saveCart();
  renderCart();
  showToast(`${product.name} retiré du panier`, 'info');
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
      <button class="cart-item-remove" onclick="removeFromCart('${c._id}')">🗑️</button>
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
  const product = allProducts.find(p => p._id === id);
  const index = wishlist.findIndex(w => w._id === id);

  if (index === -1) {
    wishlist.push(product);
    showToast(`${product.name} ajouté aux favoris ❤️`);
  } else {
    wishlist.splice(index, 1);
    showToast(`${product.name} retiré des favoris`, 'info');
  }

  localStorage.setItem('wishlist', JSON.stringify(wishlist));
  wishlistCount.textContent = wishlist.length;
  renderProducts(allProducts);
}

// ===== AUTH UI =====
function updateAuthUI() {
  const authBtn = document.getElementById('auth-btn');
  if (currentUser) {
    authBtn.textContent = `👤 ${currentUser.name}`;
    authBtn.onclick = logout;
  } else {
    authBtn.textContent = '🔐 Connexion';
    authBtn.onclick = openAuthModal;
  }
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  token = null;
  currentUser = null;
  updateAuthUI();
  showToast('Déconnecté avec succès', 'info');
}

function openAuthModal() {
  let modal = document.getElementById('auth-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'auth-modal';
    modal.className = 'modal-overlay';
    document.body.appendChild(modal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('open');
    });
  }

  modal.innerHTML = `
    <div class="modal-wrapper">
      <button class="modal-close" onclick="document.getElementById('auth-modal').classList.remove('open')">✕</button>
      <div class="modal">
        <div class="modal-body">
          <h2 style="margin-bottom:20px">Connexion</h2>
          <div style="display:flex;flex-direction:column;gap:12px">
            <input id="auth-email" type="email" placeholder="Email" style="padding:10px;border:1px solid var(--border);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem"/>
            <input id="auth-password" type="password" placeholder="Mot de passe" style="padding:10px;border:1px solid var(--border);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem"/>
            <button class="btn-checkout" onclick="login()">Se connecter</button>
            <p style="text-align:center;font-size:0.85rem;color:var(--text-muted)">
              Pas de compte ? <span style="cursor:pointer;text-decoration:underline" onclick="openRegisterModal()">S'inscrire</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  `;

  modal.classList.add('open');
}

function openRegisterModal() {
  const modal = document.getElementById('auth-modal');
  modal.innerHTML = `
    <div class="modal-wrapper">
      <button class="modal-close" onclick="document.getElementById('auth-modal').classList.remove('open')">✕</button>
      <div class="modal">
        <div class="modal-body">
          <h2 style="margin-bottom:20px">Inscription</h2>
          <div style="display:flex;flex-direction:column;gap:12px">
            <input id="reg-name" type="text" placeholder="Nom complet" style="padding:10px;border:1px solid var(--border);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem"/>
            <input id="reg-email" type="email" placeholder="Email" style="padding:10px;border:1px solid var(--border);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem"/>
            <input id="reg-password" type="password" placeholder="Mot de passe" style="padding:10px;border:1px solid var(--border);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem"/>
            <button class="btn-checkout" onclick="register()">S'inscrire</button>
            <p style="text-align:center;font-size:0.85rem;color:var(--text-muted)">
              Déjà un compte ? <span style="cursor:pointer;text-decoration:underline" onclick="openAuthModal()">Se connecter</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  `;
}

async function login() {
  const email = document.getElementById('auth-email').value;
  const password = document.getElementById('auth-password').value;

  try {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();

    if (!res.ok) return showToast(data.message, 'error');

    token = data.token;
    currentUser = data.user;
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(currentUser));
    document.getElementById('auth-modal').classList.remove('open');
    updateAuthUI();
    showToast(`Bienvenue ${currentUser.name} ! 👋`);
  } catch (err) {
    showToast('Erreur de connexion', 'error');
  }
}

async function register() {
  const name = document.getElementById('reg-name').value;
  const email = document.getElementById('reg-email').value;
  const password = document.getElementById('reg-password').value;

  try {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });
    const data = await res.json();

    if (!res.ok) return showToast(data.message, 'error');

    token = data.token;
    currentUser = data.user;
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(currentUser));
    document.getElementById('auth-modal').classList.remove('open');
    updateAuthUI();
    showToast(`Compte créé ! Bienvenue ${currentUser.name} 🎉`);
  } catch (err) {
    showToast('Erreur lors de l\'inscription', 'error');
  }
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
    fetchProducts();
  });
});

// ===== RECHERCHE =====
let searchTimeout;
searchInput.addEventListener('input', (e) => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    searchQuery = e.target.value;
    fetchProducts();
  }, 400);
});

// ===== EVENTS =====
document.getElementById('cart-btn').addEventListener('click', openCart);
document.getElementById('close-cart').addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);
themeToggle.addEventListener('click', toggleTheme);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { closeModal(); closeCart(); }
});

document.getElementById('wishlist-btn').addEventListener('click', () => {
  if (wishlist.length === 0) {
    showToast('Ta wishlist est vide !', 'info');
  } else {
    showToast(`${wishlist.length} produit(s) en wishlist ❤️`, 'info');
  }
});

// ===== INIT =====
const savedTheme = localStorage.getItem('theme') || 'light';
document.documentElement.setAttribute('data-theme', savedTheme);
themeToggle.textContent = savedTheme === 'dark' ? '☀️' : '🌙';
wishlistCount.textContent = wishlist.length;
cartCount.textContent = cart.reduce((sum, c) => sum + c.qty, 0);

fetchProducts();
renderCart();
updateAuthUI();