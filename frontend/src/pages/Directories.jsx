import { useState } from 'react';
import { api } from '../api';
import { useApi } from '../useApi';
import { DataTable, Field, PageHeader, State } from '../components/ui.jsx';

const TABS = [
  { key: 'categories', label: 'Kategoriyalar', path: '/categories', fields: [{ k: 'name', label: 'Nomi', required: true }] },
  {
    key: 'suppliers',
    label: 'Yetkazib beruvchilar',
    path: '/suppliers',
    fields: [
      { k: 'name', label: 'Nomi', required: true },
      { k: 'phone', label: 'Telefon' },
      { k: 'address', label: 'Manzil' },
    ],
  },
  {
    key: 'customers',
    label: 'Mijozlar',
    path: '/customers',
    fields: [
      { k: 'full_name', label: 'F.I.Sh.', required: true },
      { k: 'phone', label: 'Telefon' },
    ],
  },
];

function DirectoryTab({ tab }) {
  const q = useApi(tab.path);
  const blank = Object.fromEntries(tab.fields.map((f) => [f.k, '']));
  const [form, setForm] = useState(blank);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  async function add(e) {
    e.preventDefault();
    setSaving(true);
    setErr('');
    try {
      const body = Object.fromEntries(tab.fields.map((f) => [f.k, form[f.k].trim() || null]));
      await api.post(tab.path, body);
      setForm(blank);
      q.reload();
    } catch (ex) {
      setErr(ex.message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(r) {
    if (!window.confirm("O'chirilsinmi?")) return;
    try {
      await api.del(`${tab.path}/${r.id}`);
      q.reload();
    } catch (ex) {
      window.alert(ex.message);
    }
  }

  return (
    <>
      <form className="card" onSubmit={add} style={{ marginBottom: 16 }}>
        <div className="form-grid two">
          {tab.fields.map((f) => (
            <Field key={f.k} label={f.label}>
              <input required={f.required} value={form[f.k]} onChange={(e) => setForm({ ...form, [f.k]: e.target.value })} />
            </Field>
          ))}
        </div>
        {err && <div className="form-error">{err}</div>}
        <div className="form-actions">
          <button className="btn primary" disabled={saving}>{saving ? 'Saqlanmoqda…' : "+ Qo'shish"}</button>
        </div>
      </form>

      <State q={q} />
      {q.data && (
        <DataTable
          rows={q.data}
          columns={[
            ...tab.fields.map((f) => ({ label: f.label, render: (r) => r[f.k] || '—' })),
            {
              label: '',
              align: 'right',
              render: (r) => (
                <div className="row-actions">
                  <button className="btn small danger" onClick={() => remove(r)}>O'chirish</button>
                </div>
              ),
            },
          ]}
        />
      )}
    </>
  );
}

export default function Directories() {
  const [active, setActive] = useState(TABS[0].key);
  const tab = TABS.find((t) => t.key === active);

  return (
    <>
      <PageHeader title="Ma'lumotnoma" />
      <div className="tabs">
        {TABS.map((t) => (
          <button key={t.key} className={`btn tab ${t.key === active ? 'active' : ''}`} onClick={() => setActive(t.key)}>
            {t.label}
          </button>
        ))}
      </div>
      <DirectoryTab key={tab.key} tab={tab} />
    </>
  );
}
