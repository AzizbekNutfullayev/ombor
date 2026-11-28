-- Hamma SQL fayllarni to'g'ri tartibda bog'laydi (psql uchun).
-- Ishga tushirish:  psql "DATABASE_URL" -f db/init.sql
\set ON_ERROR_STOP on
\set QUIET on

BEGIN;

\ir 00_drop.sql

-- Jadvallar, indekslar, triggerlar, view'lar
\ir schema/01_users.sql
\ir schema/02_categories.sql
\ir schema/03_suppliers.sql
\ir schema/04_customers.sql
\ir schema/05_products.sql
\ir schema/06_purchases.sql
\ir schema/07_purchase_items.sql
\ir schema/08_sales.sql
\ir schema/09_sale_items.sql
\ir schema/10_indexes.sql
\ir schema/11_trigger_purchase.sql
\ir schema/12_trigger_sale.sql
\ir schema/13_view_daily_sales.sql
\ir schema/14_view_top_products.sql
\ir schema/15_view_low_stock.sql
\ir schema/16_view_purchases_by_supplier.sql

-- Test ma'lumotlar
\ir seeds/01_users.sql
\ir seeds/02_categories.sql
\ir seeds/03_suppliers.sql
\ir seeds/04_customers.sql
\ir seeds/05_products.sql
\ir seeds/06_purchases.sql
\ir seeds/07_purchase_items.sql
\ir seeds/08_sales.sql
\ir seeds/09_sale_items.sql

COMMIT;
\echo 'Baza tayyor'
