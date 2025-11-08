import './index.css';
import './fonts.css';
import 'antd/dist/reset.css';
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import App from './App';
import DashboardPage from './pages/DashboardPage';

// Service worker handling:
// - In dev we explicitly unregister any existing service workers to avoid stale cached responses (fonts, API 404s)
// - Then register the current /sw.js so the latest SW logic is used.
if ('serviceWorker' in navigator) {
  // Unregister existing SWs (helpful during development)
  navigator.serviceWorker.getRegistrations().then(registrations => {
    registrations.forEach(reg => {
      reg.unregister().catch(() => {});
    });
  }).catch(() => {});

  window.addEventListener('load', () => {
    // Register the new SW (the one in /public/sw.js)
    navigator.serviceWorker.register('/sw.js').then(registration => {
      console.log('ServiceWorker registration successful with scope: ', registration.scope);
    }, err => {
      console.log('ServiceWorker registration failed: ', err);
    });
  });
}

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/*" element={<App />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
