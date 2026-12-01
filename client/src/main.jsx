import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';
import './hooks/useInstall'; // attach beforeinstallprompt listener before first render
import { registerSW } from 'virtual:pwa-register';

// Service worker: offline app shell + instant loads. Auto-updates in the background.
if (import.meta.env.PROD) registerSW({ immediate: true });

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
