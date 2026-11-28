-- Yetkazib beruvchilar
CREATE TABLE suppliers (
    id      SERIAL PRIMARY KEY,
    name    VARCHAR(150) NOT NULL,
    phone   VARCHAR(30),
    address VARCHAR(255)
);
