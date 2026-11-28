-- Hisobot: eng ko'p sotilgan mahsulotlar
CREATE VIEW v_top_products AS
SELECT p.id, p.name,
       SUM(si.quantity)                 AS total_sold,
       SUM(si.quantity * si.unit_price) AS revenue
FROM sale_items si
JOIN products p ON p.id = si.product_id
GROUP BY p.id, p.name
ORDER BY total_sold DESC;
