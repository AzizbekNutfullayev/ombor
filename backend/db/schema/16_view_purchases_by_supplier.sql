-- Hisobot: yetkazib beruvchilar bo'yicha kirim
CREATE VIEW v_purchases_by_supplier AS
SELECT s.id, s.name,
       COUNT(pu.id)                      AS purchases_count,
       COALESCE(SUM(pu.total_amount), 0) AS total
FROM suppliers s
LEFT JOIN purchases pu ON pu.supplier_id = s.id
GROUP BY s.id, s.name
ORDER BY total DESC;
