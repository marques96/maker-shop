const express = require('express');
const router = express.Router();
const pool = require('../db');

// GET /api/products?category=esp&search=esp32
router.get('/', async (req, res, next) => {
  try {
    const { category, search } = req.query;
    const where = ['p.active = 1'];
    const params = [];

    if (category) {
      where.push('c.slug = ?');
      params.push(category);
    }
    if (search) {
      where.push('(p.name LIKE ? OR p.description LIKE ? OR p.sku LIKE ?)');
      const q = `%${search}%`;
      params.push(q, q, q);
    }

    const sql = `
      SELECT p.id, p.sku, p.name, p.description, p.price, p.stock, p.image_url,
             c.name AS category, c.slug AS category_slug
      FROM products p
      LEFT JOIN categories c ON c.id = p.category_id
      WHERE ${where.join(' AND ')}
      ORDER BY p.name`;

    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// GET /api/products/:id
router.get('/:id', async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT p.id, p.sku, p.name, p.description, p.price, p.stock, p.image_url,
              c.name AS category, c.slug AS category_slug
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       WHERE p.id = ? AND p.active = 1`,
      [req.params.id]
    );
    if (!rows.length) {
      return res.status(404).json({ error: 'Produto não encontrado' });
    }
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

// POST /api/products  (cadastro simples de produto / admin)
router.post('/', async (req, res, next) => {
  try {
    const { sku, name, description, category_id, price, stock, image_url } = req.body;
    if (!sku || !name || price == null) {
      return res.status(400).json({ error: 'Os campos sku, name e price são obrigatórios.' });
    }
    const [result] = await pool.query(
      `INSERT INTO products (sku, name, description, category_id, price, stock, image_url)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [sku, name, description || null, category_id || null, price, stock || 0, image_url || null]
    );
    res.status(201).json({ id: result.insertId });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Já existe um produto com esse SKU.' });
    }
    next(err);
  }
});

module.exports = router;
