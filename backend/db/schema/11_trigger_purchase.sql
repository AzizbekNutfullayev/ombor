-- Kirim qatori qo'shilganda: mahsulot qoldig'i OSHADI, kirim jami hisoblanadi
CREATE OR REPLACE FUNCTION fn_purchase_item_added() RETURNS TRIGGER AS $$
BEGIN
    UPDATE products SET stock_qty = stock_qty + NEW.quantity WHERE id = NEW.product_id;
    UPDATE purchases SET total_amount = total_amount + NEW.quantity * NEW.unit_price
     WHERE id = NEW.purchase_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_purchase_item_added
AFTER INSERT ON purchase_items
FOR EACH ROW EXECUTE FUNCTION fn_purchase_item_added();
