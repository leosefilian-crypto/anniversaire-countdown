import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/App.jsx'
import '@/index.css'
import { initializePWA } from '@/lib/pwa-notifier'

// Initialiser le PWA et les notifications
initializePWA().catch(err => {
  console.error('Erreur lors de l\'initialisation du PWA:', err);
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <App />
)
