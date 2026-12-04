// A WHOLE SHEET OF SOUNDS AT ONCE (03/12): reads a list (`{ name: [seconds, prompt] }`), makes what is missing on his PixelLab account, nine at a
// time (the plan's limit is ten), and saves each one (FLAC) beside the list, with its id and prompt in `_origem.json`. Running it again only makes what is
// missing. The key lives in `.env.pixellab`, never in the repository.
//   node scripts/_som/_gerar-sons.mjs <lista.json> [prefixo]
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
const [lista, pre = ''] = process.argv.slice(2); const pasta = dirname(lista); const L = JSON.parse(readFileSync(lista, 'utf8'));
const TOKEN = readFileSync('.env.pixellab', 'utf8').match(/PIXELLAB_SECRET=(\S+)/)?.[1]; if (!TOKEN) throw new Error('PIXELLAB_SECRET is not in .env.pixellab');
const api = async (caminho, op = {}) => { const r = await fetch(`https://api.pixellab.ai/v2${caminho}`, { ...op, headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' } }); const c = await r.json().catch(() => ({})); return { ok: r.ok, status: r.status, c }; };
const origem = join(pasta, '_origem.json'); const O = existsSync(origem) ? JSON.parse(readFileSync(origem, 'utf8')) : {}; const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));
const faltam = Object.entries(L).filter(([n, v]) => n !== '_' && n.startsWith(pre) && Array.isArray(v) && !existsSync(join(pasta, `${n}.flac`))); let gasto = 0;
console.log(`${faltam.length} a gerar`);
async function um([nome, [seconds, prompt]]) {
  let id = O[nome]?.id && O[nome].prompt === prompt ? O[nome].id : null;
  for (let k = 0; !id && k < 60; k++) {
    const r = await api('/sound-effects', { method: 'POST', body: JSON.stringify({ prompt, seconds, name: `aw-${basename(pasta)}-${nome}` }) });
    if (r.ok) { const d = r.c.data ?? r.c; id = d.sound_effect?.id; gasto += d.quoted_generations ?? 0; O[nome] = { id, seconds, prompt }; writeFileSync(origem, JSON.stringify(O, null, 1)); } else if (r.status === 429) await espera(6000); else throw new Error(`${nome}: HTTP ${r.status} ${JSON.stringify(r.c).slice(0, 300)}`);
  }
  for (let k = 0; k < 90; k++) {
    await espera(4000); const r = await api(`/sound-effects/${id}`); const s = r.c.data ?? r.c; const e = s.sound_effect ?? s;
    if (e.status === 'failed') throw new Error(`${nome}: ${e.error}`);
    if (e.audio_url) { const a = await fetch(e.audio_url); if (!a.ok) throw new Error(`${nome}: the WAV answered ${a.status}`); const w = join(pasta, `${nome}.wav`); writeFileSync(w, Buffer.from(await a.arrayBuffer())); execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', w, '-c:a', 'flac', '-compression_level', '12', w.replace(/wav$/, 'flac')]); unlinkSync(w); return console.log(`✔ ${nome} (${seconds} s)`); }
  }
  throw new Error(`${nome}: no answer`);
}
const fila = [...faltam]; const erros = [];
await Promise.all(Array.from({ length: 9 }, async () => { while (fila.length) { const x = fila.shift(); await um(x).catch((e) => { erros.push(e.message); console.log('✘', e.message); }); } }));
console.log(`gerações usadas: ${gasto}${erros.length ? ` · ${erros.length} erro(s)` : ''}`); process.exitCode = erros.length ? 1 : 0;
