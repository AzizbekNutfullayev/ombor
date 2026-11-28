-- Sotuv (mijozga): customers va users ga bog'langan
CREATE TABLE sales (
    id           SERIAL PRIMARY KEY,
    customer_id  INT REFERENCES customers(id) ON DELETE SET NULL,
    user_id      INT REFERENCES users(id) ON DELETE SET NULL,
    sale_date    TIMESTAMP NOT NULL DEFAULT NOW(),
    total_amount NUMERIC(14,2) NOT NULL DEFAULT 0
);
