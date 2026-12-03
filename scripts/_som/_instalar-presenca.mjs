// 02/12 — the presence sounds (`_sintetizar-presenca.py`, WAV) into the game's two formats. No treatment: the beds are already closed on
// themselves at an exact length (the Tower's keeps the beat of her fan), and a trim or a fade would break them; the player sews the ends.
// (03/12: the channels of the WAV are kept — the world's loops are stereo)
//   node scripts/_som/_instalar-presenca.mjs <pasta-dos-wav> <pasta-saida> [prefixo]
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
const [de, para, pre = ''] = process.argv.slice(2);
mkdirSync(para, { recursive: true });
const ff = (a) => execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...a]);
let n = 0;
for (const f of readdirSync(de).filter((x) => x.endsWith('.wav') && x.startsWith(pre))) {
  const b = join(para, f.replace(/\.wav$/, ''));
  ff(['-i', join(de, f), '-c:a', 'libvorbis', '-q:a', '4', `${b}.ogg`]);
  ff(['-i', join(de, f), '-c:a', 'aac', '-b:a', '112k', `${b}.m4a`]);
  n++;
}
console.log(`${n} sons`);
