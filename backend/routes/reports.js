const router = require('express').Router();
const pool = require('../db');
const { wrap } = require('../utils');

const view = (name) =>
  wrap(async (req, res) => {
    const { rows } = await pool.query(`SELECT * FROM ${name}`);
    res.json(rows);
  });

router.get('/daily-sales', view('v_daily_sales'));
router.get('/top-products', view('v_top_products'));
router.get('/low-stock', view('v_low_stock'));
router.get('/purchases-by-supplier', view('v_purchases_by_supplier'));

// Bosh sahifa uchun umumiy ko'rsatkichlar
router.get('/summary', wrap(async (req, res) => {
  const { rows } = await pool.query(
    `SELECT
       (SELECT COUNT(*) FROM products)                                  AS products_count,
       (SELECT COALESCE(SUM(stock_qty * purchase_price), 0) FROM products) AS stock_value,
       (SELECT COALESCE(SUM(total_amount), 0) FROM sales)               AS total_sales,
       (SELECT COALESCE(SUM(total_amount), 0) FROM purchases)           AS total_purchases,
       (SELECT COUNT(*) FROM v_low_stock)                               AS low_stock_count`
  );
  res.json(rows[0]);
}));

module.exports = router;
