// ====================================================================================================
// Dateiname: vite.config.ts (Ordner: Hauptordner)
// Chunks:    Basis
// Aufgabe:   Einstellungen für Vite (Entwicklungsserver und Build).
// Erklärung: Vite ist das Werkzeug, das die App beim Entwickeln startet und am Ende die fertige
//            Website baut. Hier steht nur, welche zwei Zusätze Vite benutzen soll: React (für die
//            Oberfläche) und Tailwind (für das Aussehen).
// ====================================================================================================

// [Basis] Vite selbst sowie die Plugins für React und Tailwind CSS laden.
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// [Basis] React (JSX, schnelles Neuladen) und Tailwind als Plugins einschalten.
// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
})
