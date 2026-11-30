// 30/11 — HOW LONG THE EEL'S FIRST CYCLE IS (the lock, path A: the 5 % bite — the final stretch — only after she has
// shown every attack once). The engine the worker runs (`MotorEnguia`, pure), NO damage: the trechos and their start
// times, from the fusion until the second cycle's pipes.
//   node --experimental-transform-types scripts/_serpente/_ciclo-enguia.mjs
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const P = (p) => import(pathToFileURL(path.resolve(`src/entities/serpente/enguia/${p}`)).href);
const sharp = createRequire(import.meta.url)('sharp');
const { ARQUIVOS_ENGUIA } = await P('arquivos.ts'), { normaliza } = await P('fonte.ts'), { MotorEnguia } = await P('motor.ts');
const imgs = {};
for (const [k, f] of Object.entries(ARQUIVOS_ENGUIA)) {
  const { data, info } = await sharp(`public/sprites/enguia/${f}`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  imgs[k] = normaliza({ data: new Uint8Array(data), w: info.width, h: info.height });
}
const lab = await sharp('public/sprites/serpente-rombo-labio.png').ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const labio = { data: new Uint8Array(lab.data), w: lab.info.width, h: lab.info.height };

const m = new MotorEnguia({ imgs, labio, maquete: false });
const trechos = [];
let antes = null;
for (let k = 0; k < 30 * 200; k++) {
  const r = m.passo({ t: k / 30, dt: 1 / 30, nave: { x: 70, y: 100 }, eventos: [] });
  const e = r.estado, nome = `${e.trecho}${e.hab ? `/${e.hab}` : ''}`;
  if (nome !== antes) {
    trechos.push(`${(k / 30).toFixed(1)} ${nome}${e.imune ? ' (imune)' : ''}`);
    antes = nome;
    if (trechos.filter((t) => t.includes('canos')).length >= 2 && e.trecho === 'canos') break;
  }
}
console.log(trechos.join('\n'));
