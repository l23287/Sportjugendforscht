// ====================================================================================================
// Datei: src/main.tsx
// Zweck: Einstiegspunkt: lädt React und das globale CSS und zeichnet die App.
// Chunks in dieser Datei: Basis
// ====================================================================================================

// [Basis] React, das globale Styling (index.css) und die App laden.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// [Basis] App in das leere Element <div id="root"> aus index.html zeichnen; StrictMode warnt beim
// Entwickeln vor typischen Fehlern.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
