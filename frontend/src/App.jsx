import { useEffect, useState } from 'react';
import { NavLink, Route, Routes, useLocation } from 'react-router-dom';
import Dashboard from './pages/Dashboard.jsx';
import Products from './pages/Products.jsx';
import Sales from './pages/Sales.jsx';
import Purchases from './pages/Purchases.jsx';
import Reports from './pages/Reports.jsx';
import Directories from './pages/Directories.jsx';

const LINKS = [
  ['/', 'Bosh sahifa'],
  ['/products', 'Mahsulotlar'],
  ['/sales', 'Sotuv'],
  ['/purchases', 'Kirim'],
  ['/reports', 'Hisobotlar'],
  ['/directories', "Ma'lumotnoma"],
];

export default function App() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  // Sahifa almashganda telefondagi menyu yopiladi
  useEffect(() => setOpen(false), [pathname]);

  return (
    <div className="app">
      <header className="topbar">
        <button className="icon-btn" aria-label="Menyu" onClick={() => setOpen((o) => !o)}>☰</button>
        <strong>Ombor tizimi</strong>
      </header>

      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="brand">Ombor tizimi</div>
        <nav>
          {LINKS.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => (isActive ? 'active' : '')}>
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      {open && <div className="backdrop" onClick={() => setOpen(false)} />}

      <main className="content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/products" element={<Products />} />
          <Route path="/sales" element={<Sales />} />
          <Route path="/purchases" element={<Purchases />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/directories" element={<Directories />} />
          <Route path="*" element={<div className="empty">Sahifa topilmadi</div>} />
        </Routes>
      </main>
    </div>
  );
}
