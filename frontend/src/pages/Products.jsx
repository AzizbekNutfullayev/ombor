import { useMemo, useState } from 'react';
import { api } from '../api';
import { useApi } from '../useApi';
import { DataTable, Field, Modal, PageHeader, State } from '../components/ui.jsx';
import { money, num } from '../format';

const EMPTY = { name: '', sku: '', category_id: '', unit: 'dona', purchase_price: '', sale_price: '', min_stock: 5 };

export default function Products() {
  const products = useApi('/products');
  const categories = useApi('/categories');
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [form, setForm] = useState(null); // null = oyna yopiq
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  const rows = useMemo(() => {
    const text = q.trim().toLowerCase();
    return (products.data || []).filter(
      (p) =>
        (!cat || String(p.category_id) === cat) &&
        (!text || `${p.name} ${p.sku}`.toLowerCase().includes(text))
    );
  }, [products.data, q, cat]);

  const openForm = (p) => {
    setErr('');
    setForm(p ? { ...p, category_id: p.category_id ?? '' } : { ...EMPTY });
  };
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    setErr('');
    const body = {
      name: form.name.trim(),
      sku: form.sku.trim(),
      unit: form.unit.trim() || 'dona',
      category_id: form.category_id === '' ? null : Number(form.category_id),
      purchase_price: Number(form.purchase_price || 0),
      sale_price: Number(form.sale_price || 0),
      min_stock: Number(form.min_stock || 0),
    };
    try {
      if (form.id) await api.put(`/products/${form.id}`, body);
      else await api.post('/products', body);
      setForm(null);
      products.reload();
    } catch (ex) {
      setErr(ex.message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(p) {
    if (!window.confirm(`"${p.name}" o'chirilsinmi?`)) return;
    try {
      await api.del(`/products/${p.id}`);
      products.reload();
    } catch (ex) {
      window.alert(ex.message);
    }
  }

  return (
    <>
      <PageHeader title="Mahsulotlar">
        <button className="btn primary" onClick={() => openForm(null)}>+ Yangi mahsulot</button>
      </PageHeader>

      <div className="toolbar">
        <input placeholder="Nomi yoki SKU bo'yicha qidirish" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Kategoriya">
          <option value="">Hamma kategoriya</option>
          {(categories.data || []).map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      <State q={products} />
      {products.data && (
        <DataTable
          rows={rows}
          empty="Mahsulot topilmadi"
          columns={[
            { label: 'Nomi', key: 'name' },
            { label: 'SKU', key: 'sku' },
            { label: 'Kategoriya', render: (r) => r.category_name || '—' },
            { label: 'Tan narxi', align: 'right', render: (r) => money(r.purchase_price) },
            { label: 'Sotuv narxi', align: 'right', render: (r) => money(r.sale_price) },
            {
              label: 'Qoldiq',
              align: 'right',
              render: (r) => (
                <span className={`badge ${r.stock_qty <= r.min_stock ? 'warn' : ''}`}>
                  {num(r.stock_qty)} {r.unit}
                </span>
              ),
            },
            {
              label: '',
              align: 'right',
              render: (r) => (
                <div className="row-actions">
                  <button className="btn small" onClick={() => openForm(r)}>Tahrirlash</button>
                  <button className="btn small danger" onClick={() => remove(r)}>O'chirish</button>
                </div>
              ),
            },
          ]}
        />
      )}

      {form && (
        <Modal title={form.id ? 'Mahsulotni tahrirlash' : 'Yangi mahsulot'} onClose={() => setForm(null)}>
          <form onSubmit={save}>
            <div className="form-grid two">
              <Field label="Nomi">
                <input required value={form.name} onChange={set('name')} />
              </Field>
              <Field label="SKU (kod)">
                <input required value={form.sku} onChange={set('sku')} />
              </Field>
              <Field label="Kategoriya">
                <select value={form.category_id} onChange={set('category_id')}>
                  <option value="">—</option>
                  {(categories.data || []).map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </Field>
              <Field label="O'lchov birligi">
                <input value={form.unit} onChange={set('unit')} />
              </Field>
              <Field label="Tan narxi (so'm)">
                <input type="number" min="0" step="any" inputMode="decimal" value={form.purchase_price} onChange={set('purchase_price')} />
              </Field>
              <Field label="Sotuv narxi (so'm)">
                <input type="number" min="0" step="any" inputMode="decimal" value={form.sale_price} onChange={set('sale_price')} />
              </Field>
              <Field label="Minimal qoldiq (ogohlantirish)">
                <input type="number" min="0" inputMode="numeric" value={form.min_stock} onChange={set('min_stock')} />
              </Field>
            </div>
            {form.id && (
              <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
                Qoldiqni bu yerda o'zgartirib bo'lmaydi: u kirim va sotuv orqali avtomatik o'zgaradi.
              </p>
            )}
            {err && <div className="form-error">{err}</div>}
            <div className="form-actions">
              <button type="button" className="btn" onClick={() => setForm(null)}>Bekor qilish</button>
              <button className="btn primary" disabled={saving}>{saving ? 'Saqlanmoqda…' : 'Saqlash'}</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
