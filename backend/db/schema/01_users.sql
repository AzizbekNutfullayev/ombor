-- Foydalanuvchilar
CREATE TABLE users (
    id            SERIAL PRIMARY KEY,
    full_name     VARCHAR(100) NOT NULL,
    username      VARCHAR(50)  NOT NULL UNIQUE,
    password_hash TEXT         NOT NULL,
    role          VARCHAR(20)  NOT NULL DEFAULT 'seller'
                  CHECK (role IN ('admin', 'seller', 'warehouse')),
    created_at    TIMESTAMP    NOT NULL DEFAULT NOW()
);
