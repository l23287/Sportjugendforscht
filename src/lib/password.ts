// ====================================================================================================
// Datei: src/lib/password.ts
// Zweck: Wandelt ein Passwort in seinen SHA-256-Prüfwert um.
// Chunks in dieser Datei: Basis
// ====================================================================================================

// [Basis] Gibt den Prüfwert als Hex-Text zurück, damit nur Prüfwerte verglichen werden.
export async function hashPassword(password: string): Promise<string> {
  // [Basis] Text in Bytes umwandeln und mit der Web-Crypto-Schnittstelle des Browsers hashen.
  const data = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest('SHA-256', data);
  // [Basis] Jedes Byte als zweistellige Hex-Zahl schreiben und alles aneinanderhängen.
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}
