// THE SOUNDS THAT DO NOT COME THROUGH (02/12, the sweep). The scale of the game is in LUFS, and LUFS counts the bass: these
// takes stood "on the scale" with nothing over 250–350 Hz (the big metal blast is −78 dB at 1 kHz, the enemy shot −42), so
// under the track they are a thump on headphones and nothing on a laptop. Each is rebuilt FROM THE TAKE HE CHOSE:
//   harmonicos — the same sound, its own low body saturated and added back over it (300–`ate` Hz): what he approved for the
//                heartbeat on 26/11 ("his beat with body"); the envelope is its own, nothing new is played;
//   presenca   — it HAS the band, buried: a low shelf down, a presence bell up, a light compression (the guardian's drop,
//                23/11: a transient at −25 LUFS with its peak already at −1);
//   nivel      — the take is fine and the file was installed 8 dB short: only the peak back to −1 dBFS;
//   camada     — the big blast only: its own low body + a CRACK (the small metal blast he chose, slower and lower) under it.
//   lastro     — the rumble under the chains: the stretch of his take that rumbles (0–4.4 s), its decay taken out, closed in a
//                loop. The installed file fell from −15 to −76 dB in 7 s and jumped back: a blast every lap, silence between.
//   node scripts/_som/_clarear.mjs <pasta-saida> [nome…]
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { original } from './_original.mjs';
import { tratar } from './_som-tratar.mjs';

const ff = (args) => execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: ['ignore', 'pipe', 'pipe'] });
const R = 'assets/raw/sons';
const K = `${R}/_kenney`;

/** `drive` dB into the saturation; `soma` dB of the harmonics against the original; `grave` dB off the body under 150 Hz */
const harmonicos = (ent, { drive = 20, soma = -6, ate = 1800, grave = 0, de = 70 }) =>
  ['-i', ent, '-filter_complex',
    `[0]aformat=channel_layouts=mono,alimiter=limit=0.9:level=1,asplit[o][h];` +
    `[h]highpass=f=${de},lowpass=f=420,volume=${drive}dB,asoftclip=type=tanh:oversample=4,volume=-4dB,highpass=f=260,highpass=f=260,lowpass=f=${ate},lowpass=f=${ate},volume=${soma}dB[hh];` +
    `[o]bass=g=${grave}:f=150:t=q:w=0.7[oo];[oo][hh]amix=inputs=2:normalize=0`, '-ar', '44100'];
const presenca = (ent, { grave = -4, hz = 2200, sobe = 8, q = 0.8, comp = 5, ganho = 6 }) =>
  ['-i', ent, '-af', `bass=g=${grave}:f=200:t=q:w=0.7,equalizer=f=${hz}:t=q:w=${q}:g=${sobe},acompressor=threshold=-24dB:ratio=${comp}:attack=2:release=90:makeup=${ganho}dB,alimiter=limit=0.89:level=0`, '-ar', '44100'];

export const CLAREAR = {
  'explosao.metalGrande': { tipo: 'camada' },
  'explosao.lastro': { tipo: 'lastro' },
  'inimigo.tiro': { de: `${R}/inimigos/inimigo.tiro-B.wav`, f: (e) => harmonicos(e, { drive: 26, soma: 2, ate: 1600, grave: -4 }) },
  'nave.charybdis.tiro': { de: `${R}/nave/nave.charybdis.tiro-A.wav`, f: (e) => harmonicos(e, { drive: 26, soma: 0, ate: 3200, grave: -4 }) },
  'drone.tiro': { de: `${R}/elites/drone.tiro-B.wav`, f: (e) => harmonicos(e, { drive: 22, soma: -5, ate: 2400, grave: -3 }) },
  'fx.f4.coracao': { de: `${R}/ambiente/fx.f4.coracao-A.wav`, f: (e) => harmonicos(e, { drive: 28, soma: 2, ate: 1200, de: 40, grave: -5 }) },
  'sentinela.rolar': { de: `${R}/elites/sentinela.rolar-B.wav`, laco: true, f: (e) => harmonicos(e, { drive: 26, soma: 0, ate: 1600, grave: -5 }) },
  'acerto.rocha': { de: `${K}/impact-sounds/Audio/impactMining_001.ogg`, f: (e) => presenca(e, { grave: -5, hz: 1800, sobe: 8, ganho: 8 }) },
  'explosao.rocha': { de: `${K}/impact-sounds/Audio/impactMining_003.ogg`, f: (e) => presenca(e, { grave: 1, hz: 1500, sobe: 6, ganho: 8 }) },
  'fx.f3.baque': { de: `${R}/ambiente/fx.f3.baque-A.wav`, f: (e) => harmonicos(e, { drive: 28, soma: 2, ate: 1000, de: 40, grave: -5 }) },
  'mosca.zumbido': { de: `${R}/elites/mosca.zumbido-A.wav`, laco: true, f: null },
  'pupa.eclode': { de: `${R}/elites/pupa.eclode-B.wav`, f: (e) => presenca(e, { grave: 0, hz: 1800, sobe: 3, ganho: 7 }) },
};

export function clarear(nome, saida) {
  const d = CLAREAR[nome];
  const tmp = mkdtempSync(join(tmpdir(), 'clarear-'));
  try {
    const a = join(tmp, 'a.wav');
    if (d.tipo === 'lastro') {
      // his take without its decay (it is an explosion stretched 4×: −10 → −79 dB in 8 s), then closed as a loop
      ff(['-i', original(`${R}/ajustes/explosao.lastro-A.wav`), '-af', 'atrim=0.08:4.5,asetpts=PTS-STARTPTS,aformat=channel_layouts=mono,acompressor=threshold=-50dB:ratio=20:attack=80:release=250:makeup=30dB:knee=2,dynaudnorm=f=300:g=3:p=0.5:m=20:r=0.15:b=1,lowpass=f=450', '-ar', '44100', a]);
      return tratar(a, saida, { camada: 'acao', laco: true });
    }
    if (d.tipo === 'camada') {
      const corpo = `${K}/sci-fi-sounds/Audio/lowFrequency_explosion_000.ogg`;
      const estalo = original(`${R}/rodada3/explosao.metal-G.wav`);
      ff(['-i', corpo, '-i', estalo, '-filter_complex',
        '[0]aformat=channel_layouts=mono:sample_rates=44100,asplit[o][h];' +
        '[h]highpass=f=40,lowpass=f=350,volume=22dB,asoftclip=type=tanh:oversample=4,volume=-4dB,highpass=f=240,highpass=f=240,lowpass=f=1300,lowpass=f=1300,volume=-9dB[hh];' +
        '[1]aformat=channel_layouts=mono:sample_rates=44100,asetrate=33075,aresample=44100,highpass=f=180,volume=-3dB[c];' +
        '[o][hh][c]amix=inputs=3:normalize=0:duration=longest', '-ar', '44100', a]);
      return tratar(a, saida, { camada: 'acao' });
    }
    const ent = original(d.de);
    if (d.f) { ff([...d.f(ent), a]); return tratar(a, saida, { camada: 'acao', laco: !!d.laco }); }
    return tratar(ent, saida, { camada: 'acao', laco: !!d.laco });
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

const [pasta, ...so] = process.argv.slice(2);
if (pasta && process.argv[1]?.endsWith('_clarear.mjs')) {
  mkdirSync(pasta, { recursive: true });
  for (const n of so.length ? so : Object.keys(CLAREAR)) console.log(n.padEnd(24), JSON.stringify(clarear(n, join(pasta, n))));
}
