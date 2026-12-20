// ====================================================================================================
// Dateiname: main.tsx (Ordner: src)
// Chunks:    Basis
// Aufgabe:   Einstiegspunkt: lädt React und das globale CSS und zeichnet die App.
// Erklärung: Das ist der Startknopf der App. Die Datei sucht in index.html das leere Feld „root“
//            und lässt React dort die Komponente App hineinzeichnen. Danach übernimmt App.tsx.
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
