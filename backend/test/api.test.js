// API testlari: Node'ning ichki test vositasi (node --test), qo'shimcha kutubxona kerak emas.
// Talab: DATABASE_URL ko'rsatgan bazada sxema yuklangan bo'lsin (npm run db:setup).
const test = require('node:test');
const assert = require('node:assert/strict');
const app = require('../server');
const pool = require('../db');

let server;
let base;

// Har test o'z mahsulotini yaratadi, shuning uchun seed ma'lumotlar soniga bog'liq emas
const sku = () => `TEST-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;

async function call(method, path, body) {
  const res = await fetch(`${base}${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
}

async function newProduct(extra = {}) {
  const r = await call('POST', '/api/products', {
    name: 'Test mahsulot',
    sku: sku(),
    purchase_price: 1000,
    sale_price: 1500,
    ...extra,
  });
  assert.equal(r.status, 201);
  return r.body;
}

const stockOf = async (id) => (await call('GET', `/api/products/${id}`)).body.stock_qty;

test.before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => {
  await new Promise((resolve) => server.close(resolve));
  await pool.end();
});

test('GET /health: server va baza ishlayapti', async () => {
  const r = await call('GET', '/health');
  assert.equal(r.status, 200);
  assert.deepEqual(r.body, { status: 'ok', db: 'ok' });
});

test('noma\'lum manzil 404 qaytaradi', async () => {
  const r = await call('GET', '/api/yoq-manzil');
  assert.equal(r.status, 404);
});

test('GET /api/products: ro\'yxat qaytaradi', async () => {
  const r = await call('GET', '/api/products');
  assert.equal(r.status, 200);
  assert.ok(Array.isArray(r.body));
  assert.ok(r.body.length > 0, 'seed ma\'lumotlar yuklanganmi? (npm run db:setup)');
});

test('mahsulot: yaratish, tahrirlash, o\'chirish', async () => {
  const p = await newProduct();
  assert.equal(p.stock_qty, 0, 'yangi mahsulot qoldig\'i 0 bo\'ladi');

  const upd = await call('PUT', `/api/products/${p.id}`, { sale_price: 2000 });
  assert.equal(upd.status, 200);
  assert.equal(Number(upd.body.sale_price), 2000);

  const del = await call('DELETE', `/api/products/${p.id}`);
  assert.equal(del.status, 204);
  assert.equal((await call('GET', `/api/products/${p.id}`)).status, 404);
});

test('mahsulot: SKU takrorlansa 409, nom/sku bo\'lmasa 400', async () => {
  const p = await newProduct();
  const dup = await call('POST', '/api/products', { name: 'Boshqa', sku: p.sku });
  assert.equal(dup.status, 409);

  const bad = await call('POST', '/api/products', { name: 'SKUsiz' });
  assert.equal(bad.status, 400);
});

test('kirim qoldiqni oshiradi', async () => {
  const p = await newProduct();
  const r = await call('POST', '/api/purchases', {
    supplier_id: 1,
    items: [{ product_id: p.id, quantity: 20, unit_price: 1000 }],
  });
  assert.equal(r.status, 201);
  assert.equal(Number(r.body.total_amount), 20000);
  assert.equal(await stockOf(p.id), 20);
});

test('sotuv qoldiqni kamaytiradi va narx avtomatik olinadi', async () => {
  const p = await newProduct({ sale_price: 1500 });
  await call('POST', '/api/purchases', {
    supplier_id: 1,
    items: [{ product_id: p.id, quantity: 10, unit_price: 1000 }],
  });

  const r = await call('POST', '/api/sales', { items: [{ product_id: p.id, quantity: 4 }] });
  assert.equal(r.status, 201);
  assert.equal(Number(r.body.total_amount), 6000, '4 dona x 1500');
  assert.equal(await stockOf(p.id), 6);
});

test('qoldiqdan ko\'p sotuv rad etiladi va hech narsa o\'zgarmaydi', async () => {
  const p = await newProduct();
  await call('POST', '/api/purchases', {
    supplier_id: 1,
    items: [{ product_id: p.id, quantity: 5, unit_price: 1000 }],
  });
  const salesBefore = (await call('GET', '/api/sales')).body.length;

  const r = await call('POST', '/api/sales', { items: [{ product_id: p.id, quantity: 999 }] });
  assert.equal(r.status, 400);
  assert.equal(await stockOf(p.id), 5, 'qoldiq o\'zgarmagan');
  assert.equal((await call('GET', '/api/sales')).body.length, salesBefore, 'sotuv yozuvi qolmagan');
});

test('bo\'sh kirim va bo\'sh sotuv 400 qaytaradi', async () => {
  assert.equal((await call('POST', '/api/purchases', { supplier_id: 1, items: [] })).status, 400);
  assert.equal((await call('POST', '/api/sales', { items: [] })).status, 400);
});

test('hisobotlar ishlaydi', async () => {
  const summary = await call('GET', '/api/reports/summary');
  assert.equal(summary.status, 200);
  for (const k of ['products_count', 'stock_value', 'total_sales', 'total_purchases', 'low_stock_count']) {
    assert.ok(k in summary.body, `summary da ${k} bor`);
  }
  for (const name of ['daily-sales', 'top-products', 'low-stock', 'purchases-by-supplier']) {
    const r = await call('GET', `/api/reports/${name}`);
    assert.equal(r.status, 200, name);
    assert.ok(Array.isArray(r.body), name);
  }
});
