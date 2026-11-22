// Sotuv va Kirim sahifalari uchun umumiy komponent (cfg orqali sozlanadi)
import { useMemo, useState } from 'react';
import { api } from '../api';
import { useApi } from '../useApi';
import { DataTable, Field, Modal, PageHeader, State } from '../components/ui.jsx';
import { dt, money, num } from '../format';

function NewForm({ cfg, parties, products, onClose, onSaved }) {
  const [party, setParty] = useState('');
  const [items, setItems] = useState([{ product_id: '', quantity: 1, unit_price: '' }]);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  const byId = useMemo(() => Object.fromEntries(products.map((p) => [p.id, p])), [products]);
  const upd = (i, patch) => setItems((list) => list.map((it, idx) => (idx === i ? { ...it, ...patch } : it)));
  const pick = (i, id) => upd(i, { product_id: id, unit_price: id ? Number(byId[id][cfg.priceKey]) : '' });
  const total = items.reduce((s, it) => s + Number(it.quantity || 0) * Number(it.unit_price || 0), 0);

  async function submit(e) {
    e.preventDefault();
    setErr('');
    const clean = items.filter((it) => it.product_id);
    if (cfg.partyRequired && !party) return setErr(`${cfg.partyLabel} tanlang`);
    if (!clean.length) return setErr('Kamida bitta mahsulot tanlang');
    for (const it of clean) {
      const p = byId[it.product_id];
      if (!(Number(it.quantity) > 0)) return setErr("Miqdor 0 dan katta bo'lishi kerak");
      if (cfg.checkStock && Number(it.quantity) > p.stock_qty) {
        return setErr(`"${p.name}" uchun qoldiq yetarli emas (bor: ${p.stock_qty})`);
      }
    }
    setSaving(true);
    try {
      await api.post(cfg.listPath, {
        [cfg.partyField]: party ? Number(party) : null,
        items: clean.map((it) => ({
          product_id: Number(it.product_id),
          quantity: Number(it.quantity),
          unit_price: Number(it.unit_price || 0),
        })),
      });
      onSaved();
    } catch (ex) {
      setErr(ex.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title={cfg.newTitle} onClose={onClose}>
      <form onSubmit={submit}>
        <Field label={cfg.partyLabel + (cfg.partyRequired ? '' : ' (ixtiyoriy)')}>
          <select value={party} onChange={(e) => setParty(e.target.value)}>
            <option value="">{cfg.partyRequired ? 'Tanlang…' : '—'}</option>
            {parties.map((p) => (
              <option key={p.id} value={p.id}>{p[cfg.partyNameField]}</option>
            ))}
          </select>
        </Field>

        <div style={{ marginTop: 8 }}>
          {items.map((it, i) => (
            <div className="item-row" key={i}>
              <Field label="Mahsulot" className="product">
                <select value={it.product_id} onChange={(e) => pick(i, e.target.value)}>
                  <option value="">Tanlang…</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} (qoldiq: {p.stock_qty})</option>
                  ))}
                </select>
              </Field>
              <Field label="Miqdor">
                <input type="number" min="1" inputMode="numeric" value={it.quantity} onChange={(e) => upd(i, { quantity: e.target.value })} />
              </Field>
              <Field label="Narxi">
                <input type="number" min="0" step="any" inputMode="decimal" value={it.unit_price} onChange={(e) => upd(i, { unit_price: e.target.value })} />
              </Field>
              <button
                type="button"
                className="btn icon-btn remove"
                aria-label="Qatorni olib tashlash"
                disabled={items.length === 1}
                onClick={() => setItems((l) => l.filter((_, idx) => idx !== i))}
              >
                ✕
              </button>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 12 }}>
          <button type="button" className="btn small" onClick={() => setItems((l) => [...l, { product_id: '', quantity: 1, unit_price: '' }])}>
            + Mahsulot qo'shish
          </button>
        </div>

        <div className="total-line"><span>Jami</span><span>{money(total)}</span></div>
        {err && <div className="form-error">{err}</div>}
        <div className="form-actions">
          <button type="button" className="btn" onClick={onClose}>Bekor qilish</button>
          <button className="btn primary" disabled={saving}>{saving ? 'Saqlanmoqda…' : 'Saqlash'}</button>
        </div>
      </form>
    </Modal>
  );
}

function Detail({ cfg, row, onClose }) {
  const q = useApi(`${cfg.listPath}/${row.id}`);
  return (
    <Modal title={`${cfg.singular} №${row.id}`} onClose={onClose}>
      <p style={{ marginTop: 0, color: 'var(--muted)' }}>
        {dt(row[cfg.dateKey])} · {row[cfg.partyNameKey] || '—'}
      </p>
      <State q={q} />
      {q.data && (
        <DataTable
          rows={q.data.items}
          columns={[
            { label: 'Mahsulot', key: 'product_name' },
            { label: 'Miqdor', align: 'right', render: (r) => num(r.quantity) },
            { label: 'Narxi', align: 'right', render: (r) => money(r.unit_price) },
            { label: 'Summa', align: 'right', render: (r) => money(r.quantity * r.unit_price) },
          ]}
        />
      )}
      <div className="total-line"><span>Jami</span><span>{money(row.total_amount)}</span></div>
    </Modal>
  );
}

export default function Documents({ cfg }) {
  const list = useApi(cfg.listPath);
  const parties = useApi(cfg.partyPath);
  const products = useApi('/products');
  const [creating, setCreating] = useState(false);
  const [detail, setDetail] = useState(null);

  return (
    <>
      <PageHeader title={cfg.title}>
        <button className="btn primary" onClick={() => setCreating(true)}>{cfg.newLabel}</button>
      </PageHeader>

      <State q={list} />
      {list.data && (
        <DataTable
          rows={list.data}
          onRowClick={setDetail}
          empty={cfg.empty}
          columns={[
            { label: '№', render: (r) => `#${r.id}` },
            { label: 'Sana', render: (r) => dt(r[cfg.dateKey]) },
            { label: cfg.partyLabel, render: (r) => r[cfg.partyNameKey] || '—' },
            { label: 'Jami', align: 'right', render: (r) => money(r.total_amount) },
          ]}
        />
      )}

      {creating && (
        <NewForm
          cfg={cfg}
          parties={parties.data || []}
          products={products.data || []}
          onClose={() => setCreating(false)}
          onSaved={() => {
            setCreating(false);
            list.reload();
            products.reload();
          }}
        />
      )}
      {detail && <Detail cfg={cfg} row={detail} onClose={() => setDetail(null)} />}
    </>
  );
}
