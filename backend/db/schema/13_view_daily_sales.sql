-- Hisobot: kunlik sotuv
CREATE VIEW v_daily_sales AS
SELECT sale_date::date AS day,
       COUNT(*)          AS sales_count,
       SUM(total_amount) AS total
FROM sales
GROUP BY sale_date::date
ORDER BY day DESC;
