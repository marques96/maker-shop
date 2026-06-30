// ============================================================
//  Bancada — lógica do catálogo e carrinho
// ============================================================

const CART_KEY = 'bancada_cart';
const fmt = (n) => 'R$ ' + Number(n).toFixed(2).replace('.', ',');

// Cores por categoria para o "chip" gerado em SVG
const CAT_COLORS = {
  'esp': '#2dd4bf',
  'arduino': '#2dadd4',
  'microcontroladores': '#a78bfa',
  'lora-iot': '#e08a3c',
  'sensores': '#f0b429',
  'kits': '#f87171',
  'acessorios': '#8a94a6'
};

// SVG de um CI (chip) com pinos, tingido pela cor da categoria
function chipSvg(slug) {
  const c = CAT_COLORS[slug] || '#8a94a6';
  return `
  <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <rect x="28" y="28" width="44" height="44" rx="4" fill="#0d1117" stroke="${c}" stroke-width="2"/>
    <circle cx="35" cy="35" r="2.5" fill="${c}"/>
    <g stroke="${c}" stroke-width="2.5" stroke-linecap="round">
      <path d="M38 28V18M50 28V18M62 28V18"/>
      <path d="M38 72v10M50 72v10M62 72v10"/>
      <path d="M28 38H18M28 50H18M28 62H18"/>
      <path d="M72 38h10M72 50h10M72 62h10"/>
    </g>
    <rect x="40" y="40" width="20" height="20" rx="2" fill="${c}" opacity="0.18"/>
  </svg>`;
}

function stockClass(stock) {
  if (stock <= 0) return { cls: 'out', txt: 'esgotado' };
  if (stock < 15) return { cls: 'low', txt: `últimas ${stock} un.` };
  return { cls: 'in', txt: 'em estoque' };
}

// ---------- Estado ----------
let state = { category: '', search: '', products: [], categories: [] };

// ---------- Carrinho (localStorage) ----------
function getCart() {
  try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
  catch { return []; }
}
function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  renderCartBadge();
}
function addToCart(product) {
  const cart = getCart();
  const found = cart.find((i) => i.id === product.id);
  if (found) {
    if (found.qty < product.stock) found.qty += 1;
  } else {
    cart.push({ id: product.id, sku: product.sku, name: product.name, price: product.price, qty: 1, stock: product.stock });
  }
  saveCart(cart);
}
function setQty(id, delta) {
  let cart = getCart();
  const item = cart.find((i) => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter((i) => i.id !== id);
  else if (item.stock && item.qty > item.stock) item.qty = item.stock;
  saveCart(cart);
  renderCart();
}
function cartTotal() {
  return getCart().reduce((s, i) => s + i.price * i.qty, 0);
}
function renderCartBadge() {
  const count = getCart().reduce((s, i) => s + i.qty, 0);
  document.getElementById('cartCount').textContent = count;
}

// ---------- Toast ----------
function toast(msg, isError = false) {
  const wrap = document.getElementById('toastWrap');
  const el = document.createElement('div');
  el.className = 'toast' + (isError ? ' err' : '');
  el.textContent = msg;
  wrap.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

// ---------- API ----------
async function api(path, options) {
  const res = await fetch('/api' + path, options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Erro na requisição');
  return data;
}

async function loadCategories() {
  state.categories = await api('/categories');
  const el = document.getElementById('filters');
  const total = state.categories.reduce((s, c) => s + Number(c.product_count), 0);
  el.innerHTML =
    `<button class="chip is-active" data-slug="">Todos · ${total}</button>` +
    state.categories
      .map((c) => `<button class="chip" data-slug="${c.slug}">${c.name} · ${c.product_count}</button>`)
      .join('');
  el.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      state.category = chip.dataset.slug;
      el.querySelectorAll('.chip').forEach((c) => c.classList.remove('is-active'));
      chip.classList.add('is-active');
      loadProducts();
    });
  });
  document.getElementById('statCats').textContent = state.categories.length;
}

async function loadProducts() {
  const grid = document.getElementById('grid');
  grid.innerHTML = '<div class="loading">carregando...</div>';
  const params = new URLSearchParams();
  if (state.category) params.set('category', state.category);
  if (state.search) params.set('search', state.search);
  try {
    state.products = await api('/products?' + params.toString());
    renderProducts();
  } catch (e) {
    grid.innerHTML = `<div class="empty">não foi possível carregar o catálogo.</div>`;
  }
}

function renderProducts() {
  const grid = document.getElementById('grid');
  const meta = document.getElementById('resultMeta');
  if (!state.products.length) {
    grid.innerHTML = '<div class="empty">Nenhum componente encontrado. Tente outra busca.</div>';
    meta.textContent = '';
    return;
  }
  meta.textContent = `${state.products.length} resultado(s)`;
  grid.innerHTML = state.products
    .map((p) => {
      const s = stockClass(p.stock);
      const disabled = p.stock <= 0 ? 'disabled' : '';
      return `
      <article class="card">
        <div class="card-thumb">
          <span class="card-cat">${p.category || '—'}</span>
          ${chipSvg(p.category_slug)}
        </div>
        <div class="card-body">
          <span class="card-sku">${p.sku}</span>
          <h3 class="card-name">${p.name}</h3>
          <p class="card-desc">${p.description || ''}</p>
          <div class="card-footer">
            <span class="price">${fmt(p.price)}</span>
            <span class="stock ${s.cls}">${s.txt}</span>
          </div>
          <button class="btn-add" data-id="${p.id}" ${disabled}>
            ${p.stock <= 0 ? 'Indisponível' : '+ Adicionar'}
          </button>
        </div>
      </article>`;
    })
    .join('');

  grid.querySelectorAll('.btn-add').forEach((btn) => {
    btn.addEventListener('click', () => {
      const product = state.products.find((p) => p.id === Number(btn.dataset.id));
      if (product) {
        addToCart(product);
        toast(`${product.name} adicionado ao carrinho`);
      }
    });
  });
}

// ---------- Drawer ----------
function openCart() {
  renderCart();
  document.getElementById('overlay').classList.add('open');
  document.getElementById('drawer').classList.add('open');
}
function closeCart() {
  document.getElementById('overlay').classList.remove('open');
  document.getElementById('drawer').classList.remove('open');
}
function renderCart() {
  const body = document.getElementById('cartBody');
  const cart = getCart();
  if (!cart.length) {
    body.innerHTML = '<div class="cart-empty">Seu carrinho está vazio.<br>Adicione componentes do catálogo.</div>';
  } else {
    body.innerHTML = cart
      .map(
        (i) => `
      <div class="cart-line">
        <div>
          <div class="cart-line-name">${i.name}</div>
          <div class="cart-line-sku">${i.sku}</div>
          <div class="qty">
            <button data-id="${i.id}" data-d="-1" aria-label="Diminuir">−</button>
            <span>${i.qty}</span>
            <button data-id="${i.id}" data-d="1" aria-label="Aumentar">+</button>
          </div>
        </div>
        <div class="cart-line-price">${fmt(i.price * i.qty)}</div>
      </div>`
      )
      .join('');
    body.querySelectorAll('.qty button').forEach((b) => {
      b.addEventListener('click', () => setQty(Number(b.dataset.id), Number(b.dataset.d)));
    });
  }
  document.getElementById('cartTotal').textContent = fmt(cartTotal());
}

async function checkout() {
  const cart = getCart();
  const name = document.getElementById('custName').value.trim();
  const email = document.getElementById('custEmail').value.trim();
  const btn = document.getElementById('checkout');

  if (!cart.length) return toast('Carrinho vazio.', true);
  if (!name || !email) return toast('Preencha nome e e-mail.', true);

  btn.disabled = true;
  btn.textContent = 'Enviando...';
  try {
    const order = await api('/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customer_name: name,
        customer_email: email,
        items: cart.map((i) => ({ product_id: i.id, quantity: i.qty }))
      })
    });
    localStorage.removeItem(CART_KEY);
    renderCartBadge();
    closeCart();
    toast(`Pedido #${order.id} confirmado! Total ${fmt(order.total)}`);
    setTimeout(() => (window.location.href = '/pedidos.html'), 1200);
  } catch (e) {
    toast(e.message, true);
  } finally {
    btn.disabled = false;
    btn.textContent = 'Finalizar pedido';
  }
}

// ---------- Busca (debounce) ----------
let searchTimer;
document.getElementById('search').addEventListener('input', (e) => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    state.search = e.target.value.trim();
    loadProducts();
  }, 280);
});

// ---------- Eventos ----------
document.getElementById('cartBtn').addEventListener('click', openCart);
document.getElementById('closeCart').addEventListener('click', closeCart);
document.getElementById('overlay').addEventListener('click', closeCart);
document.getElementById('checkout').addEventListener('click', checkout);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeCart(); });

// ---------- Init ----------
(async function init() {
  renderCartBadge();
  await loadCategories();
  await loadProducts();
  document.getElementById('statProducts').textContent =
    state.categories.reduce((s, c) => s + Number(c.product_count), 0);
})();
