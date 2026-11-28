-- Mahsulotlar (categories ga bog'langan)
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
