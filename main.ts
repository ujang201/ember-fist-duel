// Ember Fist Duel — the entry program (Node 22, standard library only).
// Copies game/ and screenshots/ from this repository to /output (or
// $MAKEFUN_OUTPUT_DIR outside the grader) and writes /output/dossier.json
// with buildDossier from vendor/makefun-game.ts. Runs twice, byte-identical:
// it clears only the three entries it owns, and it re-derives the dossier
// after writing and refuses to finish when the bytes differ.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
if (outDir === repoRoot) {
  throw new Error('refusing to write the entry into the repository root');
}

const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
};

rmSync(join(outDir, 'game'), { recursive: true, force: true });
rmSync(join(outDir, 'screenshots'), { recursive: true, force: true });
rmSync(join(outDir, 'dossier.json'), { force: true });
mkdirSync(outDir, { recursive: true });

cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });

const dossier = buildDossier(outDir, CAPS);
writeFileSync(join(outDir, 'dossier.json'), dossier);

// Self-check: the bytes on disk must be exactly what buildDossier writes.
const written = readFileSync(join(outDir, 'dossier.json'));
const rebuilt = buildDossier(outDir, CAPS);
if (!written.equals(rebuilt)) {
  throw new Error('dossier.json does not match a fresh buildDossier call');
}
console.log(`wrote ${outDir}/dossier.json (${dossier.length} bytes)`);
