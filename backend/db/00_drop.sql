-- Hamma narsani o'chiradi (qayta yaratish uchun). Tartib: bog'liqlar avval.
DROP VIEW  IF EXISTS v_purchases_by_supplier, v_low_stock, v_top_products, v_daily_sales CASCADE;
DROP TABLE IF EXISTS sale_items, sales, purchase_items, purchases,
                     products, customers, suppliers, categories, users CASCADE;
DROP FUNCTION IF EXISTS fn_sale_item_added() CASCADE;
DROP FUNCTION IF EXISTS fn_purchase_item_added() CASCADE;
