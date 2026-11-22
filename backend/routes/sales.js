const router = require('express').Router();
const pool = require('../db');
const { wrap, httpError } = require('../utils');

router.get('/', wrap(async (req, res) => {
  const { rows } = await pool.query(
    `SELECT s.*, c.full_name AS customer_name
       FROM sales s LEFT JOIN customers c ON c.id = s.customer_id
      ORDER BY s.sale_date DESC, s.id DESC`
  );
  res.json(rows);
}));

router.get('/:id', wrap(async (req, res) => {
  const head = await pool.query(
    `SELECT s.*, c.full_name AS customer_name
       FROM sales s LEFT JOIN customers c ON c.id = s.customer_id WHERE s.id = $1`,
    [req.params.id]
  );
  if (!head.rows.length) throw httpError(404, 'Sotuv topilmadi');
  const items = await pool.query(
    `SELECT si.*, p.name AS product_name
       FROM sale_items si JOIN products p ON p.id = si.product_id
      WHERE si.sale_id = $1 ORDER BY si.id`,
    [req.params.id]
  );
  res.json({ ...head.rows[0], items: items.rows });
}));

// Yangi sotuv: { customer_id, user_id, items: [{ product_id, quantity, unit_price? }] }
// unit_price berilmasa, mahsulotning joriy sotuv narxi olinadi.
// Qoldiq yetmasa baza xato beradi va butun sotuv bekor bo'ladi.
router.post('/', wrap(async (req, res) => {
  const { customer_id, user_id, items } = req.body;
  if (!Array.isArray(items) || !items.length) {
    throw httpError(400, 'items (kamida 1 ta) majburiy');
  }
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const head = await client.query(
      'INSERT INTO sales (customer_id, user_id) VALUES ($1, $2) RETURNING id',
      [customer_id || null, user_id || null]
    );
    const id = head.rows[0].id;
    for (const it of items) {
      await client.query(
        `INSERT INTO sale_items (sale_id, product_id, quantity, unit_price)
         VALUES ($1, $2, $3, COALESCE($4, (SELECT sale_price FROM products WHERE id = $2)))`,
        [id, it.product_id, it.quantity, it.unit_price ?? null]
      );
    }
    await client.query('COMMIT');
    const done = await pool.query('SELECT * FROM sales WHERE id = $1', [id]);
    res.status(201).json(done.rows[0]);
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}));

module.exports = router;
