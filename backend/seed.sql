-- Test ma'lumotlar (schema.sql dan keyin ishga tushiring)
-- Eslatma: password_hash hozircha vaqtinchalik; backendda bcrypt bilan almashtiramiz.

INSERT INTO users (full_name, username, password_hash, role) VALUES
('Admin',          'admin',   'TEMP_CHANGE_ME', 'admin'),
('Kassir Aziz',    'aziz',    'TEMP_CHANGE_ME', 'seller'),
('Omborchi Bobur', 'bobur',   'TEMP_CHANGE_ME', 'warehouse');

INSERT INTO categories (name) VALUES
('Oziq-ovqat'), ('Ichimliklar'), ('Maishiy kimyo'), ('Elektronika');

INSERT INTO suppliers (name, phone, address) VALUES
('Toshkent Oziq MChJ',  '+998901112233', 'Toshkent, Chilonzor'),
('Fresh Drink LLC',     '+998935556677', 'Toshkent, Yunusobod'),
('TechBazar Import',    '+998977778899', 'Samarqand');

INSERT INTO customers (full_name, phone) VALUES
('Akmal Karimov', '+998901234567'),
('Dilnoza Yusupova', '+998939876543'),
('Sardor Aliyev', '+998971112244');

-- Mahsulotlar (qoldiq 0 dan boshlanadi, kirim triggeri to'ldiradi)
INSERT INTO products (category_id, name, sku, unit, purchase_price, sale_price, min_stock) VALUES
(1, 'Guruch 1kg',        'FOOD-001', 'kg',   12000,  15000, 10),
(1, 'Un 2kg',            'FOOD-002', 'dona', 18000,  22000, 10),
(1, 'Yog'' 1L',          'FOOD-003', 'dona', 20000,  25000,  8),
(2, 'Coca-Cola 1.5L',    'DRK-001',  'dona',  9000,  12000, 15),
(2, 'Suv 1L',            'DRK-002',  'dona',  2000,   3000, 20),
(3, 'Kir yuvish kukuni', 'CHM-001',  'dona', 25000,  32000,  5),
(4, 'Quloqchin',         'ELC-001',  'dona', 60000,  90000,  5),
(4, 'USB kabel',         'ELC-002',  'dona', 15000,  25000,  5);

-- Kirimlar (qoldiq avtomatik oshadi)
INSERT INTO purchases (supplier_id, user_id) VALUES (1, 3), (2, 3), (3, 3);

INSERT INTO purchase_items (purchase_id, product_id, quantity, unit_price) VALUES
(1, 1, 100, 12000),
(1, 2,  80, 18000),
(1, 3,  50, 20000),
(2, 4, 120,  9000),
(2, 5, 200,  2000),
(3, 7,  20, 60000),
(3, 8,  40, 15000),
(1, 6,  30, 25000);

-- Sotuvlar (qoldiq avtomatik kamayadi)
INSERT INTO sales (customer_id, user_id, sale_date) VALUES
(1, 2, NOW() - INTERVAL '2 days'),
(2, 2, NOW() - INTERVAL '1 day'),
(3, 2, NOW());

INSERT INTO sale_items (sale_id, product_id, quantity, unit_price) VALUES
(1, 1, 5,  15000),
(1, 4, 6,  12000),
(2, 7, 2,  90000),
(2, 8, 3,  25000),
(3, 2, 4,  22000),
(3, 5, 10,  3000),
(3, 4, 12, 12000);
