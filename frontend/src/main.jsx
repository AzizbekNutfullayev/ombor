import React from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './App.jsx';
import './styles.css';

// HashRouter: Render'da qo'shimcha "rewrite" sozlamasi kerak bo'lmaydi.
createRoot(document.getElementById('root')).render(
  <HashRouter>
    <App />
  </HashRouter>
);
