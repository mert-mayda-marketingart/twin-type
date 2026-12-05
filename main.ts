import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const gameRoot = fileURLToPath(new URL('.', import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const dossierByteLimit = 1536 * 1024;

mkdirSync(output, { recursive: true });
for (const directory of ['game', 'screenshots']) {
  cpSync(join(gameRoot, directory), join(output, directory), { recursive: true });
}

const dossier = buildDossier(output, {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 262_144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1_000,
});
if (dossier.byteLength > dossierByteLimit) {
  throw new Error(`Make.fun dossiers may use up to ${dossierByteLimit} bytes. This one uses ${dossier.byteLength}.`);
}
writeFileSync(join(output, 'dossier.json'), dossier);
