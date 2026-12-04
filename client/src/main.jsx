import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { GenOsProvider } from './context/GenOsContext.jsx';
import './index.css';

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    const swUrl = `${import.meta.env.BASE_URL}sw.js`;
    navigator.serviceWorker.register(swUrl).catch(() => {
      // Offline cache unavailable in restricted contexts
    });
  });
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <GenOsProvider>
      <App />
    </GenOsProvider>
  </React.StrictMode>
);
