const express = require('express');
const router = express.Router();
const pool = require('../db');

// GET /api/categories  (com contagem de produtos ativos)
router.get('/', async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT c.id, c.name, c.slug, COUNT(p.id) AS product_count
       FROM categories c
       LEFT JOIN products p ON p.category_id = c.id AND p.active = 1
       GROUP BY c.id, c.name, c.slug
       ORDER BY c.name`
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
