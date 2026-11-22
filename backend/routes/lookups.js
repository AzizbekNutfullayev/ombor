// Kategoriya, yetkazib beruvchi va mijozlar uchun oddiy CRUD
const express = require('express');
const pool = require('../db');
const { wrap, httpError } = require('../utils');

function crud(table, fields, required) {
  const router = express.Router();

  router.get('/', wrap(async (req, res) => {
    const { rows } = await pool.query(`SELECT * FROM ${table} ORDER BY id`);
    res.json(rows);
  }));

  router.post('/', wrap(async (req, res) => {
    if (!req.body[required]) throw httpError(400, `${required} majburiy`);
    const values = fields.map((f) => req.body[f] ?? null);
    const marks = fields.map((_, i) => `$${i + 1}`).join(', ');
    const { rows } = await pool.query(
      `INSERT INTO ${table} (${fields.join(', ')}) VALUES (${marks}) RETURNING *`,
      values
    );
    res.status(201).json(rows[0]);
  }));

  router.put('/:id', wrap(async (req, res) => {
    const sets = fields.map((f, i) => `${f} = COALESCE($${i + 1}, ${f})`).join(', ');
    const values = fields.map((f) => req.body[f] ?? null);
    const { rows } = await pool.query(
      `UPDATE ${table} SET ${sets} WHERE id = $${fields.length + 1} RETURNING *`,
      [...values, req.params.id]
    );
    if (!rows.length) throw httpError(404, 'Topilmadi');
    res.json(rows[0]);
  }));

  router.delete('/:id', wrap(async (req, res) => {
    const { rowCount } = await pool.query(`DELETE FROM ${table} WHERE id = $1`, [req.params.id]);
    if (!rowCount) throw httpError(404, 'Topilmadi');
    res.status(204).end();
  }));

  return router;
}

module.exports = {
  categories: crud('categories', ['name'], 'name'),
  suppliers: crud('suppliers', ['name', 'phone', 'address'], 'name'),
  customers: crud('customers', ['full_name', 'phone'], 'full_name'),
};
