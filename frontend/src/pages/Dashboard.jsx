import { useApi } from '../useApi';
import { DataTable, PageHeader, State } from '../components/ui.jsx';
import { money, num } from '../format';

function Stat({ label, value, warn }) {
  return (
    <div className={`stat ${warn ? 'warn' : ''}`}>
      <div className="label">{label}</div>
      <div className="value">{value}</div>
    </div>
  );
}

export default function Dashboard() {
  const summary = useApi('/reports/summary');
  const low = useApi('/reports/low-stock');
  const top = useApi('/reports/top-products');
  const s = summary.data;

  return (
    <>
      <PageHeader title="Bosh sahifa" />
      <State q={summary} />
      {s && (
        <div className="stats">
          <Stat label="Mahsulotlar" value={num(s.products_count)} />
          <Stat label="Ombordagi qiymat" value={money(s.stock_value)} />
          <Stat label="Jami sotuv" value={money(s.total_sales)} />
          <Stat label="Jami kirim" value={money(s.total_purchases)} />
          <Stat label="Kam qolgan" value={num(s.low_stock_count)} warn={Number(s.low_stock_count) > 0} />
        </div>
      )}

      <div className="grid-2">
        <section className="card">
          <h3>Kam qolgan mahsulotlar</h3>
          <State q={low} />
          {low.data && (
            <DataTable
              empty="Hamma mahsulot yetarli"
              rows={low.data}
              columns={[
                { label: 'Nomi', key: 'name' },
                { label: 'Qoldiq', align: 'right', render: (r) => <span className="badge warn">{num(r.stock_qty)}</span> },
                { label: 'Minimum', align: 'right', render: (r) => num(r.min_stock) },
              ]}
            />
          )}
        </section>

        <section className="card">
          <h3>Eng ko'p sotilganlar</h3>
          <State q={top} />
          {top.data && (
            <DataTable
              empty="Hali sotuv yo'q"
              rows={top.data.slice(0, 5)}
              columns={[
                { label: 'Nomi', key: 'name' },
                { label: 'Sotildi', align: 'right', render: (r) => num(r.total_sold) },
                { label: 'Tushum', align: 'right', render: (r) => money(r.revenue) },
              ]}
            />
          )}
        </section>
      </div>
    </>
  );
}
