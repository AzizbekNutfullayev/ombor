const router = require('express').Router();
const pool = require('../db');
const { wrap, httpError } = require('../utils');

// Barcha mahsulotlar (kategoriya nomi bilan)
router.get('/', wrap(async (req, res) => {
  const { rows } = await pool.query(
    `SELECT p.*, c.name AS category_name
       FROM products p LEFT JOIN categories c ON c.id = p.category_id
      ORDER BY p.id`
  );
  res.json(rows);
}));

router.get('/:id', wrap(async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM products WHERE id = $1', [req.params.id]);
  if (!rows.length) throw httpError(404, 'Mahsulot topilmadi');
  res.json(rows[0]);
}));

// Yangi mahsulot (qoldiq 0 dan boshlanadi, kirim orqali to'ldiriladi)
router.post('/', wrap(async (req, res) => {
  const { category_id, name, sku, unit, purchase_price, sale_price, min_stock } = req.body;
  if (!name || !sku) throw httpError(400, 'name va sku majburiy');
  const { rows } = await pool.query(
    `INSERT INTO products (category_id, name, sku, unit, purchase_price, sale_price, min_stock)
     VALUES ($1, $2, $3, COALESCE($4,'dona'), COALESCE($5,0), COALESCE($6,0), COALESCE($7,5))
     RETURNING *`,
    [category_id || null, name, sku, unit, purchase_price, sale_price, min_stock]
  );
  res.status(201).json(rows[0]);
}));

// Tahrirlash (qoldiq bu yerda o'zgarmaydi, faqat kirim/sotuv orqali)
router.put('/:id', wrap(async (req, res) => {
  const { category_id, name, sku, unit, purchase_price, sale_price, min_stock } = req.body;
  const { rows } = await pool.query(
    `UPDATE products SET
        category_id    = COALESCE($1, category_id),
        name           = COALESCE($2, name),
        sku            = COALESCE($3, sku),
        unit           = COALESCE($4, unit),
        purchase_price = COALESCE($5, purchase_price),
        sale_price     = COALESCE($6, sale_price),
        min_stock      = COALESCE($7, min_stock)
      WHERE id = $8 RETURNING *`,
    [category_id, name, sku, unit, purchase_price, sale_price, min_stock, req.params.id]
  );
  if (!rows.length) throw httpError(404, 'Mahsulot topilmadi');
  res.json(rows[0]);
}));

router.delete('/:id', wrap(async (req, res) => {
  const { rowCount } = await pool.query('DELETE FROM products WHERE id = $1', [req.params.id]);
  if (!rowCount) throw httpError(404, 'Mahsulot topilmadi');
  res.status(204).end();
}));

module.exports = router;
