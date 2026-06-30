const express = require('express');
const router = express.Router();
const pool = require('../db');

// POST /api/orders  -> cria pedido, valida estoque e calcula o total no servidor
router.post('/', async (req, res, next) => {
  const { customer_name, customer_email, items } = req.body;

  if (!customer_name || !customer_email || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Informe nome, e-mail e ao menos um item no carrinho.' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    let total = 0;
    const resolved = [];

    for (const item of items) {
      const qty = Number(item.quantity);
      if (!item.product_id || !Number.isInteger(qty) || qty <= 0) {
        throw { status: 400, message: 'Há um item inválido no carrinho.' };
      }

      // FOR UPDATE trava a linha durante a transação para evitar venda acima do estoque
      const [rows] = await conn.query(
        'SELECT id, name, price, stock FROM products WHERE id = ? AND active = 1 FOR UPDATE',
        [item.product_id]
      );
      if (!rows.length) {
        throw { status: 400, message: `Produto ${item.product_id} indisponível.` };
      }

      const product = rows[0];
      if (product.stock < qty) {
        throw { status: 409, message: `Estoque insuficiente para "${product.name}".` };
      }

      total += Number(product.price) * qty;
      resolved.push({ id: product.id, name: product.name, price: Number(product.price), qty });
    }

    const [orderResult] = await conn.query(
      'INSERT INTO orders (customer_name, customer_email, total) VALUES (?, ?, ?)',
      [customer_name, customer_email, total]
    );
    const orderId = orderResult.insertId;

    for (const r of resolved) {
      await conn.query(
        `INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity)
         VALUES (?, ?, ?, ?, ?)`,
        [orderId, r.id, r.name, r.price, r.qty]
      );
      await conn.query('UPDATE products SET stock = stock - ? WHERE id = ?', [r.qty, r.id]);
    }

    await conn.commit();
    res.status(201).json({ id: orderId, total, status: 'recebido' });
  } catch (err) {
    await conn.rollback();
    if (err && err.status) {
      return res.status(err.status).json({ error: err.message });
    }
    next(err);
  } finally {
    conn.release();
  }
});

// GET /api/orders  -> histórico de pedidos
router.get('/', async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, customer_name, customer_email, total, status, created_at
       FROM orders
       ORDER BY created_at DESC, id DESC`
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// GET /api/orders/:id  -> pedido com itens
router.get('/:id', async (req, res, next) => {
  try {
    const [orders] = await pool.query('SELECT * FROM orders WHERE id = ?', [req.params.id]);
    if (!orders.length) {
      return res.status(404).json({ error: 'Pedido não encontrado' });
    }
    const [items] = await pool.query(
      'SELECT product_id, product_name, unit_price, quantity FROM order_items WHERE order_id = ?',
      [req.params.id]
    );
    res.json({ ...orders[0], items });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
