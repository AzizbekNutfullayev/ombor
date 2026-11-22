import { useApi } from '../useApi';
import { DataTable, PageHeader, State } from '../components/ui.jsx';
import { day, money, num } from '../format';

// Oddiy chiziqli diagramma (kutubxonasiz)
function Bars({ rows, label, value, format }) {
  const max = Math.max(1, ...rows.map((r) => Number(r[value])));
  return (
    <div className="bars">
      {rows.map((r, i) => (
        <div className="bar-row" key={i}>
          <span className="name" title={label(r)}>{label(r)}</span>
          <div className="bar-track">
            <div className="bar-fill" style={{ width: `${(Number(r[value]) / max) * 100}%` }} />
          </div>
          <span className="val">{format(r[value])}</span>
        </div>
      ))}
    </div>
  );
}

function Section({ title, q, children }) {
  return (
    <section className="card">
      <h3>{title}</h3>
      <State q={q} />
      {q.data && children(q.data)}
    </section>
  );
}

export default function Reports() {
  const daily = useApi('/reports/daily-sales');
  const top = useApi('/reports/top-products');
  const low = useApi('/reports/low-stock');
  const sup = useApi('/reports/purchases-by-supplier');

  return (
    <>
      <PageHeader title="Hisobotlar" />

      <Section title="Kunlik sotuv" q={daily}>
        {(rows) =>
          rows.length ? (
            <>
              <Bars rows={rows.slice(0, 10)} label={(r) => day(r.day)} value="total" format={money} />
              <div style={{ marginTop: 16 }}>
                <DataTable
                  rowKey="day"
                  rows={rows}
                  columns={[
                    { label: 'Sana', render: (r) => day(r.day) },
                    { label: 'Sotuvlar soni', align: 'right', render: (r) => num(r.sales_count) },
                    { label: 'Jami', align: 'right', render: (r) => money(r.total) },
                  ]}
                />
              </div>
            </>
          ) : (
            <div className="empty">Hali sotuv yo'q</div>
          )
        }
      </Section>

      <div className="grid-2" style={{ marginTop: 16 }}>
        <Section title="Eng ko'p sotilgan mahsulotlar" q={top}>
          {(rows) =>
            rows.length ? (
              <>
                <Bars rows={rows.slice(0, 8)} label={(r) => r.name} value="total_sold" format={num} />
                <div style={{ marginTop: 16 }}>
                  <DataTable
                    rows={rows}
                    columns={[
                      { label: 'Mahsulot', key: 'name' },
                      { label: 'Sotildi', align: 'right', render: (r) => num(r.total_sold) },
                      { label: 'Tushum', align: 'right', render: (r) => money(r.revenue) },
                    ]}
                  />
                </div>
              </>
            ) : (
              <div className="empty">Hali sotuv yo'q</div>
            )
          }
        </Section>

        <div>
          <Section title="Kam qolgan mahsulotlar" q={low}>
            {(rows) => (
              <DataTable
                rows={rows}
                empty="Hamma mahsulot yetarli"
                columns={[
                  { label: 'Mahsulot', key: 'name' },
                  { label: 'SKU', key: 'sku' },
                  { label: 'Qoldiq', align: 'right', render: (r) => <span className="badge warn">{num(r.stock_qty)}</span> },
                  { label: 'Minimum', align: 'right', render: (r) => num(r.min_stock) },
                ]}
              />
            )}
          </Section>

          <div style={{ marginTop: 16 }}>
            <Section title="Yetkazib beruvchilar bo'yicha kirim" q={sup}>
              {(rows) => (
                <DataTable
                  rows={rows}
                  columns={[
                    { label: 'Yetkazib beruvchi', key: 'name' },
                    { label: 'Kirimlar soni', align: 'right', render: (r) => num(r.purchases_count) },
                    { label: 'Jami', align: 'right', render: (r) => money(r.total) },
                  ]}
                />
              )}
            </Section>
          </div>
        </div>
      </div>
    </>
  );
}
