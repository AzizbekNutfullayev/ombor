INSERT INTO sales (customer_id, user_id, sale_date) VALUES
(1, 2, NOW() - INTERVAL '2 days'),
(2, 2, NOW() - INTERVAL '1 day'),
(3, 2, NOW());
