// BLOCK SOUND · THE TERMINUS HEARD (02/12, him: *"por vezes não escuto direito o som do tiro da nave Terminus"*). Measured
// (`_medir-abafo.mjs`): the M2 loop carries its energy under 300 Hz and has 7 dB less in 1–4 kHz than the X-AELO shot he
// hears well; against the stage's track it sits 12 dB under it in 1–4 kHz (the X-AELO 3–5), so it reads as a rumble under
// the music, not as a gun. Here the three M2 parts are rebuilt FROM THEIR ORIGINALS with the weight kept and the breech's
// snap brought forward — a low shelf down, a presence band up — then the same treatment as before (`tratar`: the loop's
// seam, the peak at −1 dBFS). A loop is filtered as three laps and the middle one kept, so the filter has no seam of its own.
//   node scripts/_som/_terminus-clareza.mjs <pasta-saida> <graves dB> <presenca dB> [<presenca Hz>] [<caixa dB>]
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { original } from './_original.mjs';
import { tratar } from './_som-tratar.mjs';

const [saida, gravesArg, presencaArg, hzArg] = process.argv.slice(2);
if (!saida || gravesArg === undefined || presencaArg === undefined) {
  console.error('uso: node scripts/_som/_terminus-clareza.mjs <pasta-saida> <graves dB> <presenca dB> [<presenca Hz>]');
  process.exit(1);
}
const graves = Number(gravesArg);
const presenca = Number(presencaArg);
const hz = Number(hzArg ?? 2500);
const ff = (args) => execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: ['ignore', 'pipe', 'pipe'] });
const dur = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString().trim());
// the weight stays (a shelf, not a cut); the snap of the breech comes up; nothing added over 6 kHz (what repeats stays soft)
// (`caixa` dB at 280 Hz: the boxy body that the higher level brings back — 02/12, measured +4 dB over today at 250 Hz)
const caixa = Number(process.argv[6] ?? 0);
const eq = `bass=g=${graves}:f=160:t=q:w=0.7,equalizer=f=280:t=q:w=1:g=${caixa},equalizer=f=${hz}:t=q:w=0.9:g=${presenca},highshelf=g=-2:f=7000:t=q:w=0.7`;

mkdirSync(saida, { recursive: true });
const tmp = mkdtempSync(join(tmpdir(), 'terminus-'));
try {
  for (const [parte, laco] of [['arranque', false], ['laco', true], ['parada', false]]) {
    const ent = original(`assets/raw/sons/minigun/M2-${parte}.wav`);
    const a = join(tmp, `${parte}.wav`);
    if (laco) {
      const d = dur(ent);
      ff(['-stream_loop', '2', '-i', ent, '-af', `${eq},atrim=start=${d}:duration=${d},asetpts=PTS-STARTPTS`, '-ar', '44100', a]);
    } else ff(['-i', ent, '-af', eq, '-ar', '44100', a]);
    const r = tratar(a, join(saida, `nave.terminus.rotativa.${parte}`), { camada: 'acao', laco });
    console.log(parte, JSON.stringify(r));
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
