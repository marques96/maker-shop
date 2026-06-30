// ============================================================
//  Bancada — histórico de pedidos
// ============================================================

const fmt = (n) => 'R$ ' + Number(n).toFixed(2).replace('.', ',');

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

async function api(path) {
  const res = await fetch('/api' + path);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Erro na requisição');
  return data;
}

async function toggleItems(orderEl, orderId) {
  const isOpen = orderEl.classList.toggle('open');
  if (!isOpen) return;
  const box = orderEl.querySelector('.order-items');
  if (box.dataset.loaded) return;
  try {
    const order = await api('/orders/' + orderId);
    box.innerHTML = order.items
      .map(
        (i) => `<div class="order-item"><span>${i.quantity}× ${i.product_name}</span><span>${fmt(i.unit_price * i.quantity)}</span></div>`
      )
      .join('');
    box.dataset.loaded = '1';
  } catch (e) {
    box.innerHTML = `<div class="order-item">erro ao carregar itens</div>`;
  }
}

async function loadOrders() {
  const wrap = document.getElementById('orders');
  try {
    const orders = await api('/orders');
    if (!orders.length) {
      wrap.innerHTML = '<div class="empty">Nenhum pedido ainda. Que tal montar uma <a href="/" style="color:var(--copper)">nova compra</a>?</div>';
      return;
    }
    wrap.innerHTML = orders
      .map(
        (o) => `
      <div class="order" data-id="${o.id}">
        <div class="order-head">
          <span class="order-id">#${String(o.id).padStart(4, '0')}</span>
          <span class="order-meta">${o.customer_name} · ${formatDate(o.created_at)}</span>
          <span class="badge">${o.status}</span>
          <span class="order-total">${fmt(o.total)}</span>
        </div>
        <div class="order-items"></div>
      </div>`
      )
      .join('');
    wrap.querySelectorAll('.order').forEach((el) => {
      el.querySelector('.order-head').addEventListener('click', () => toggleItems(el, el.dataset.id));
    });
  } catch (e) {
    wrap.innerHTML = '<div class="empty">não foi possível carregar os pedidos.</div>';
  }
}

loadOrders();
