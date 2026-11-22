-- Ombor va savdo tizimi: PostgreSQL sxemasi (Render uchun)
-- Qayta ishga tushirish mumkin: avval eski jadvallarni o'chiradi.

DROP VIEW  IF EXISTS v_daily_sales, v_top_products, v_low_stock, v_purchases_by_supplier CASCADE;
DROP TABLE IF EXISTS sale_items, sales, purchase_items, purchases,
                     products, categories, suppliers, customers, users CASCADE;

-- 1. Foydalanuvchilar
CREATE TABLE users (
    id            SERIAL PRIMARY KEY,
    full_name     VARCHAR(100) NOT NULL,
    username      VARCHAR(50)  NOT NULL UNIQUE,
    password_hash TEXT         NOT NULL,
    role          VARCHAR(20)  NOT NULL DEFAULT 'seller'
                  CHECK (role IN ('admin', 'seller', 'warehouse')),
    created_at    TIMESTAMP    NOT NULL DEFAULT NOW()
);

-- 2. Kategoriyalar
CREATE TABLE categories (
    id   SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);

-- 3. Yetkazib beruvchilar
CREATE TABLE suppliers (
    id      SERIAL PRIMARY KEY,
    name    VARCHAR(150) NOT NULL,
    phone   VARCHAR(30),
    address VARCHAR(255)
);

-- 4. Mijozlar
CREATE TABLE customers (
    id        SERIAL PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    phone     VARCHAR(30)
);

-- 5. Mahsulotlar
CREATE TABLE products (
    id             SERIAL PRIMARY KEY,
    category_id    INT REFERENCES categories(id) ON DELETE SET NULL,
    name           VARCHAR(150) NOT NULL,
    sku            VARCHAR(50)  NOT NULL UNIQUE,
    unit           VARCHAR(20)  NOT NULL DEFAULT 'dona',
    purchase_price NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (purchase_price >= 0),
    sale_price     NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (sale_price >= 0),
    stock_qty      INT NOT NULL DEFAULT 0 CHECK (stock_qty >= 0),
    min_stock      INT NOT NULL DEFAULT 5,
    created_at     TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 6. Kirim (yetkazib beruvchidan)
CREATE TABLE purchases (
    id            SERIAL PRIMARY KEY,
    supplier_id   INT NOT NULL REFERENCES suppliers(id),
    user_id       INT REFERENCES users(id) ON DELETE SET NULL,
    purchase_date TIMESTAMP NOT NULL DEFAULT NOW(),
    total_amount  NUMERIC(14,2) NOT NULL DEFAULT 0
);

CREATE TABLE purchase_items (
    id          SERIAL PRIMARY KEY,
    purchase_id INT NOT NULL REFERENCES purchases(id) ON DELETE CASCADE,
    product_id  INT NOT NULL REFERENCES products(id),
    quantity    INT NOT NULL CHECK (quantity > 0),
    unit_price  NUMERIC(12,2) NOT NULL CHECK (unit_price >= 0)
);

-- 7. Sotuv (mijozga)
CREATE TABLE sales (
    id           SERIAL PRIMARY KEY,
    customer_id  INT REFERENCES customers(id) ON DELETE SET NULL,
    user_id      INT REFERENCES users(id) ON DELETE SET NULL,
    sale_date    TIMESTAMP NOT NULL DEFAULT NOW(),
    total_amount NUMERIC(14,2) NOT NULL DEFAULT 0
);

CREATE TABLE sale_items (
    id         SERIAL PRIMARY KEY,
    sale_id    INT NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
    product_id INT NOT NULL REFERENCES products(id),
    quantity   INT NOT NULL CHECK (quantity > 0),
    unit_price NUMERIC(12,2) NOT NULL CHECK (unit_price >= 0)
);

-- Tezlik uchun indekslar
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_purchase_items_purchase ON purchase_items(purchase_id);
CREATE INDEX idx_sale_items_sale ON sale_items(sale_id);
CREATE INDEX idx_sales_date ON sales(sale_date);

-- ===== TRIGGERLAR: qoldiq va jami summa avtomatik yangilanadi =====

-- Kirim qo'shilganda: qoldiq OSHADI
CREATE OR REPLACE FUNCTION fn_purchase_item_added() RETURNS TRIGGER AS $$
BEGIN
    UPDATE products SET stock_qty = stock_qty + NEW.quantity WHERE id = NEW.product_id;
    UPDATE purchases SET total_amount = total_amount + NEW.quantity * NEW.unit_price
     WHERE id = NEW.purchase_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_purchase_item_added
AFTER INSERT ON purchase_items
FOR EACH ROW EXECUTE FUNCTION fn_purchase_item_added();

-- Sotuv qo'shilganda: qoldiq KAMAYADI (yetmasa CHECK xato beradi)
CREATE OR REPLACE FUNCTION fn_sale_item_added() RETURNS TRIGGER AS $$
BEGIN
    UPDATE products SET stock_qty = stock_qty - NEW.quantity WHERE id = NEW.product_id;
    UPDATE sales SET total_amount = total_amount + NEW.quantity * NEW.unit_price
     WHERE id = NEW.sale_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_sale_item_added
AFTER INSERT ON sale_items
FOR EACH ROW EXECUTE FUNCTION fn_sale_item_added();

-- ===== HISOBOTLAR UCHUN VIEW'LAR =====

-- Kunlik sotuv
CREATE VIEW v_daily_sales AS
SELECT sale_date::date AS day,
       COUNT(*)        AS sales_count,
       SUM(total_amount) AS total
FROM sales
GROUP BY sale_date::date
ORDER BY day DESC;

-- Eng ko'p sotilgan mahsulotlar
CREATE VIEW v_top_products AS
SELECT p.id, p.name,
       SUM(si.quantity)                  AS total_sold,
       SUM(si.quantity * si.unit_price)  AS revenue
FROM sale_items si
JOIN products p ON p.id = si.product_id
GROUP BY p.id, p.name
ORDER BY total_sold DESC;

-- Kam qolgan mahsulotlar
CREATE VIEW v_low_stock AS
SELECT id, name, sku, stock_qty, min_stock
FROM products
WHERE stock_qty <= min_stock
ORDER BY stock_qty;

-- Yetkazib beruvchilar bo'yicha kirim
CREATE VIEW v_purchases_by_supplier AS
SELECT s.id, s.name,
       COUNT(pu.id)                   AS purchases_count,
       COALESCE(SUM(pu.total_amount), 0) AS total
FROM suppliers s
LEFT JOIN purchases pu ON pu.supplier_id = s.id
GROUP BY s.id, s.name
ORDER BY total DESC;
