import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { GenOsProvider } from './context/GenOsContext.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <GenOsProvider>
      <App />
    </GenOsProvider>
  </React.StrictMode>
);
