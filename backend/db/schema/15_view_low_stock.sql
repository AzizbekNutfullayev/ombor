-- Hisobot: kam qolgan mahsulotlar
CREATE VIEW v_low_stock AS
SELECT id, name, sku, stock_qty, min_stock
FROM products
WHERE stock_qty <= min_stock
ORDER BY stock_qty;
