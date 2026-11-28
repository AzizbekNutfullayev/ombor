-- Kirim (yetkazib beruvchidan): suppliers va users ga bog'langan
CREATE TABLE purchases (
    id            SERIAL PRIMARY KEY,
    supplier_id   INT NOT NULL REFERENCES suppliers(id),
    user_id       INT REFERENCES users(id) ON DELETE SET NULL,
    purchase_date TIMESTAMP NOT NULL DEFAULT NOW(),
    total_amount  NUMERIC(14,2) NOT NULL DEFAULT 0
);
