-- Qoldiq 0 dan boshlanadi, kirim (07_purchase_items) triggeri to'ldiradi
INSERT INTO products (category_id, name, sku, unit, purchase_price, sale_price, min_stock) VALUES
(1, 'Guruch 1kg',        'FOOD-001', 'kg',   12000, 15000, 10),
(1, 'Un 2kg',            'FOOD-002', 'dona', 18000, 22000, 10),
(1, 'Yog'' 1L',          'FOOD-003', 'dona', 20000, 25000,  8),
(2, 'Coca-Cola 1.5L',    'DRK-001',  'dona',  9000, 12000, 15),
(2, 'Suv 1L',            'DRK-002',  'dona',  2000,  3000, 20),
(3, 'Kir yuvish kukuni', 'CHM-001',  'dona', 25000, 32000,  5),
(4, 'Quloqchin',         'ELC-001',  'dona', 60000, 90000,  5),
(4, 'USB kabel',         'ELC-002',  'dona', 15000, 25000,  5);
