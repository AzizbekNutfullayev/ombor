-- Sotuv qatori qo'shilganda: mahsulot qoldig'i KAMAYADI (yetmasa CHECK xato beradi)
CREATE OR REPLACE FUNCTION fn_sale_item_added() RETURNS TRIGGER AS $$
BEGIN
    UPDATE products SET stock_qty = stock_qty - NEW.quantity WHERE id = NEW.product_id;
    UPDATE sales SET total_amount = total_amount + NEW.quantity * NEW.unit_price
     WHERE id = NEW.sale_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_sale_item_added
AFTER INSERT ON sale_items
FOR EACH ROW EXECUTE FUNCTION fn_sale_item_added();
