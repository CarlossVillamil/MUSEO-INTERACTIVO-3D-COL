/**
 * Junta las sesiones exportadas de la prueba de usabilidad y escribe el
 * resumen de resultados en Markdown.
 *
 * Uso: `pnpm analyze:usability [carpeta]` (por defecto docs/usabilidad/sesiones):
 * lee todos los `sesion-museo-*.json` de la carpeta y escribe
 * `docs/usabilidad/resultados.md`.
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { formatReport, summarizeSessions } from './lib/usabilityReport.js';

const folder = process.argv[2] ?? 'docs/usabilidad/sesiones';
const output = 'docs/usabilidad/resultados.md';

const files = readdirSync(folder).filter(
  (file) => file.startsWith('sesion-museo-') && file.endsWith('.json')
);
if (files.length === 0) {
  console.error(`No hay archivos sesion-museo-*.json en ${folder}`);
  process.exit(1);
}

const sessions = files.map((file) =>
  JSON.parse(readFileSync(path.join(folder, file), 'utf8'))
);
const report = `# Resultados de la prueba de usabilidad\n\n${formatReport(summarizeSessions(sessions))}`;
writeFileSync(output, report, 'utf8');
console.log(`${files.length} sesiones resumidas en ${output}`);
console.log(report);
