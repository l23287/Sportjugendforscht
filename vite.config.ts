// ====================================================================================================
// Datei: vite.config.ts
// Zweck: Einstellungen für Vite (Entwicklungsserver und Build).
// Chunks in dieser Datei: Basis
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
