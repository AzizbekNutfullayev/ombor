const router = require('express').Router();
const pool = require('../db');
const { wrap, httpError } = require('../utils');

router.get('/', wrap(async (req, res) => {
  const { rows } = await pool.query(
    `SELECT pu.*, s.name AS supplier_name
       FROM purchases pu JOIN suppliers s ON s.id = pu.supplier_id
      ORDER BY pu.purchase_date DESC, pu.id DESC`
  );
  res.json(rows);
}));

router.get('/:id', wrap(async (req, res) => {
  const head = await pool.query(
    `SELECT pu.*, s.name AS supplier_name
       FROM purchases pu JOIN suppliers s ON s.id = pu.supplier_id WHERE pu.id = $1`,
    [req.params.id]
  );
  if (!head.rows.length) throw httpError(404, 'Kirim topilmadi');
  const items = await pool.query(
    `SELECT pi.*, p.name AS product_name
       FROM purchase_items pi JOIN products p ON p.id = pi.product_id
      WHERE pi.purchase_id = $1 ORDER BY pi.id`,
    [req.params.id]
  );
  res.json({ ...head.rows[0], items: items.rows });
}));

// Yangi kirim: { supplier_id, user_id, items: [{ product_id, quantity, unit_price }] }
// Bitta tranzaksiya: biror qator xato bo'lsa, hammasi bekor bo'ladi.
router.post('/', wrap(async (req, res) => {
  const { supplier_id, user_id, items } = req.body;
  if (!supplier_id || !Array.isArray(items) || !items.length) {
    throw httpError(400, 'supplier_id va items (kamida 1 ta) majburiy');
  }
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const head = await client.query(
      'INSERT INTO purchases (supplier_id, user_id) VALUES ($1, $2) RETURNING id',
      [supplier_id, user_id || null]
    );
    const id = head.rows[0].id;
    for (const it of items) {
      await client.query(
        'INSERT INTO purchase_items (purchase_id, product_id, quantity, unit_price) VALUES ($1, $2, $3, $4)',
        [id, it.product_id, it.quantity, it.unit_price]
      );
    }
    await client.query('COMMIT');
    const done = await pool.query('SELECT * FROM purchases WHERE id = $1', [id]);
    res.status(201).json(done.rows[0]);
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}));

module.exports = router;
