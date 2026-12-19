// ====================================================================================================
// Datei: scripts/ensure-deps.mjs
// Zweck: Prüft vor „npm run dev“ und „npm run build“, ob alle Pakete installiert sind, und installiert
// fehlende nach.
// Chunks in dieser Datei: C16a
// ====================================================================================================

// [C16a] Vor `npm run dev` / `npm run build` prüfen, ob alle Pakete aus package.json installiert sind.
// Hintergrund: Nach `git pull` fehlte die in C16 neu hinzugekommene Bibliothek „jspdf“ lokal (node_modules wird nicht
// mit Git übertragen) → Vite meldete „Failed to resolve import "jspdf"“. Fehlt ein Paket, wird `npm install`
// automatisch ausgeführt. Läuft auf Windows, macOS und Linux; ohne fehlende Pakete dauert die Prüfung nur Millisekunden.
// [C16a] Node-Bausteine für Dateien, Prozesse und Pfade.
import { existsSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// [C16a] Projektordner bestimmen und alle Pakete aus package.json auflisten.
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const wanted = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies });
// [C16a] Welche Pakete fehlen in node_modules?
const missing = wanted.filter((name) => !existsSync(join(root, 'node_modules', ...name.split('/'), 'package.json')));

// [C16a] Fehlende Pakete automatisch nachinstallieren; bei einem Fehler mit Meldung abbrechen.
if (missing.length > 0) {
  console.log(`\n[TrainerPro] Fehlende Pakete: ${missing.join(', ')} – führe „npm install“ aus …\n`);
  const result = spawnSync('npm', ['install', '--no-audit', '--no-fund'], { cwd: root, stdio: 'inherit', shell: true });
  if (result.status !== 0) {
    console.error('\n[TrainerPro] „npm install“ ist fehlgeschlagen. Bitte manuell im Projektordner ausführen.\n');
    process.exit(result.status ?? 1);
  }
}
