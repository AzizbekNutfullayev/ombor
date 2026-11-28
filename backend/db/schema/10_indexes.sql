-- Tezlik uchun indekslar
CREATE INDEX idx_products_category       ON products(category_id);
CREATE INDEX idx_purchase_items_purchase ON purchase_items(purchase_id);
CREATE INDEX idx_sale_items_sale         ON sale_items(sale_id);
CREATE INDEX idx_sales_date              ON sales(sale_date);
