import type { Distancia } from './distancia.ts';
import type { Camada } from './mixagem.ts';
import type { Prioridade } from './vozes.ts';

/**
 * THE SOUND CATALOGUE (block SOUND, 15/11 — spec `specs/2026-11-15-bloco-som-design.md` §3.2) — data, no Phaser (the
 * mould of `catalogoCartas`). The scenes call the NAME, never the file. A sound only enters here after HE chose it on
 * its sheet; each one has its files in `public/sfx/<arquivo>.ogg` + `.m4a` and its line in `docs/SONS.md`.
 */
export interface DefSom {
  /** Path under `public/sfx/`, without the extension. */
  arquivo: string;
  camada: Camada;
  /** The mix level of the sound itself, 0–1. */
  volume: number;
  /** How many copies of it may sound at once. */
  vozes: number;
  /** Per-shot variation: pitch ± `tom`, volume ± `vol` (fractions). */
  variacao: { tom: number; vol: number };
  prioridade: Prioridade;
  /** `fundo` = lives in the back layers (in space: only the dull thump). Default `perto`. */
  plano?: 'perto' | 'fundo';
  /** How far away it happens (`distancia.ts`: level, highs, tail and stereo width move together). Default: right here. */
  distancia?: Distancia;
  laco?: boolean;
  /** Hz: a low-pass of its own (the engines: *"mais baixos e mais abafados"*, 15/11). */
  passaBaixa?: number;
  /** Hz: a low-pass only in the VACUUM (the cabin place) — the TERMINUS rotary gun *"no espaço menos abafado, mas ainda
   *  com o abafo"* (16/11). */
  passaBaixaNoVacuo?: number;
  /** × on a BOSS sound in the vacuum (`CHEFE_NO_VACUO`), for one whose energy is mostly above the 2.2 kHz cut (17/11:
   *  measured, the cut took 7–9 dB off them) — the space stays, the level comes back. */
  ganhoNoVacuo?: number;
  /** (the `voz` layer) how much of the floor it asks for while it lasts, 0–1: the rest steps down by this much of `ABRE`. Default 1. */
  abre?: number;
  /** not loaded at the boot: the scene that needs it brings it (`Som.trazer`) and the next one lets it go. */
  sobDemanda?: boolean;
  /** Energy it pours into the LASTRO each time it plays (× its `forca`): the explosions. */
  lastro?: number;
  /**
   * It CROSSES a scene change (`Som.trocarDeCena` leaves it). THE ONE EXCEPTION to "no sound crosses a scene change",
   * by his ask (16/11): the sonic boom starts on the hangar's black veil and *"quando chegar na fase, já estar acabando"*.
   */
  ponte?: boolean;
}

export const NOME_SOM = /^[a-z][a-z0-9]*(\.[a-z][a-zA-Z0-9]*){1,3}$/;

/** A one-shot of the player's ship (the action layer, the player's priority). */
const daNave = (arquivo: string, volume: number, vozes = 1, tom = 0.02, vol = 0.05): DefSom => ({
  arquivo, camada: 'acao', volume, vozes, variacao: { tom, vol }, prioridade: 'jogador',
});
/**
 * The engine loop: the auto-presence layer (low under the music, full without it). 15/11, him: *"os motores podem ficar
 * mais baixos e mais abafados, de todas as naves. É um som que precisa estar ali, mas não brigar com nada (mesmo com
 * trilha sonora ou sem)"* — half the level and a low-pass that leaves only the body.
 */
const MOTOR_PASSA_BAIXA = 1100;
const motor = (arquivo: string, volume: number): DefSom => ({
  arquivo, camada: 'motor', volume, vozes: 1, variacao: { tom: 0, vol: 0 }, prioridade: 'jogador', laco: true, passaBaixa: MOTOR_PASSA_BAIXA,
});

/**
 * SHEET 1 — THE SHIP (his choices, 15/11; `assets/raw/sons/nave/_escolhas.txt`). The volumes are the starting mix —
 * tuned by him PLAYING. The shot repeats 4.5×/s: low and with variation; the death and the boom are the loudest.
 */
const FOLHA_1_NAVE: Record<string, DefSom> = {
  // THE GUNFIRE SITS LOW (18/11, him: *"um jogador que busca a competitividade vai deixar o tiro o tempo todo acionado, isso
  // até o final pode cansar"*): the shots, the rotary gun and the hits are 6 dB under where they were, so the world is heard
  'nave.xaelo.tiro': daNave('nave/nave.xaelo.tiro', 0.2, 4, 0.04, 0.1),
  // (the engines: sheet 9, his choices 18/11 — the X-AELO's C, the TERMINUS's C, the Manta's D)
  'nave.xaelo.motor': motor('motores/nave.xaelo.motor', 0.51),
  'nave.xaelo.atingida': daNave('nave/nave.xaelo.atingida', 0.361, 2),
  'nave.xaelo.vida': daNave('nave/nave.xaelo.vida', 0.422),
  'nave.xaelo.morte': daNave('nave/nave.xaelo.morte', 0.457),
  // THE TERMINUS SHOT IS A ROTARY GUN (16/11, his idea, sheet 7): the M2 while the trigger is held (spin-up, loop,
  // spin-down — `WeaponSystem.somRotativo`), and on the RELEASE the A1 arrives (the A-10 buzz, the sound that travelled):
  // the PEAK in the atmosphere, the burst through the hull in space. No `nave.terminus.tiro` any more.
  // (02/12, him: *"por vezes não escuto direito o som do tiro da nave Terminus"* — the M2 was born with a 1.8 kHz cut and took another
  // in the vacuum: a rumble under the track. Rebuilt with the weight kept and the breech's snap in front, `_terminus-clareza.mjs`;
  // the vacuum still dulls it, over 3.5 kHz. Measured: at the X-AELO's level against the track, band by band)
  'nave.terminus.rotativa.arranque': { ...daNave('terminus-rotativa/nave.terminus.rotativa.arranque', 0.4, 1, 0.02, 0.05), passaBaixaNoVacuo: 3500 },
  'nave.terminus.rotativa.laco': { ...daNave('terminus-rotativa/nave.terminus.rotativa.laco', 0.4, 1, 0, 0), laco: true, passaBaixaNoVacuo: 3500 },
  'nave.terminus.rotativa.parada': { ...daNave('terminus-rotativa/nave.terminus.rotativa.parada', 0.4, 1, 0.02, 0.05), passaBaixaNoVacuo: 3500 },
  'nave.terminus.chegada.pico': daNave('terminus-rotativa/nave.terminus.chegada.pico', 0.45, 2, 0.03, 0.08),
  'nave.terminus.chegada.casco': daNave('terminus-rotativa/nave.terminus.chegada.casco', 0.3, 2, 0.03, 0.08),
  'nave.terminus.motor': motor('motores/nave.terminus.motor', 0.43),
  'nave.terminus.atingida': daNave('nave/nave.terminus.atingida', 0.379, 2),
  'nave.terminus.vida': daNave('nave/nave.terminus.vida', 0.417),
  'nave.terminus.morte': daNave('nave/nave.terminus.morte', 0.569),
  'nave.charybdis.tiro': daNave('nave/nave.charybdis.tiro', 0.22, 4, 0.04, 0.1),
  'nave.charybdis.motor': motor('motores/nave.charybdis.motor', 0.29),
  'nave.charybdis.atingida': daNave('nave/nave.charybdis.atingida', 0.405, 2),
  'nave.charybdis.vida': daNave('nave/nave.charybdis.vida', 0.417),
  'nave.charybdis.morte': daNave('nave/nave.charybdis.morte', 0.495),
  'nave.missil.lancar': daNave('nave/nave.missil.lancar', 0.55, 3, 0.03, 0.08),
  'nave.missil.travar': daNave('nave/nave.missil.travar', 0.4, 2),
  'nave.drone.tiro': daNave('nave/nave.drone.tiro', 0.13, 3, 0.05, 0.1),
  'nave.bomba.lancar': daNave('nave/nave.bomba.lancar', 0.7, 2),
  'nave.dash': daNave('nave/nave.dash', 0.6, 1, 0.03, 0.08),
  'nave.impulso': daNave('nave/nave.impulso', 0.35, 2, 0.04, 0.1),
  'nave.casco.absorver': daNave('nave/nave.casco.absorver', 0.7),
  'nave.casco.quebrar': daNave('nave/nave.casco.quebrar', 0.55),
  'nave.casco.voltar': daNave('nave/nave.casco.voltar', 0.5),
  'nave.flare.soltar': daNave('nave/nave.flare.soltar', 0.55, 2),
  // the Aurora's last blast in cutscene 1 (16/11, him: *"continua bem estilo de atmosfera, quero um bum oco e abafado"*):
  // the boss's end cut to its low body, hollowed, its open-air tail removed, a sub thump under it
  'momento.aurora.fim': { arquivo: 'momentos/momento.aurora.fim', camada: 'acao', volume: 0.55, vozes: 1, variacao: { tom: 0, vol: 0 }, prioridade: 'cena' },
  'momento.f1.estrondo': { arquivo: 'nave/momento.f1.estrondo', camada: 'acao', volume: 0.542, vozes: 1, variacao: { tom: 0, vol: 0 }, prioridade: 'cena', ponte: true },
  // (18/11, him: the boom stays with the TERMINUS, *"acrescentar aquele flyby da falcon para quem escolhe a X-aelo"*)
  'momento.f1.estrondo.xaelo': { arquivo: 'cutscenes/fim.sobrevoo.xaelo', camada: 'acao', volume: 0.467, vozes: 1, variacao: { tom: 0, vol: 0 }, prioridade: 'cena', ponte: true },
};

/** A one-shot of the world (explosions, effects, hits): `prioridade` says who may push it out under the voice cap. */
const doMundo = (arquivo: string, volume: number, vozes: number, prioridade: DefSom['prioridade'], tom = 0.06, vol = 0.12): DefSom => ({
  arquivo, camada: 'acao', volume, vozes, variacao: { tom, vol }, prioridade,
});

/**
 * SHEET 2 — THE EXPLOSIONS (his choices, 15/11; `assets/raw/sons/explosoes/_escolhas.txt`). The material of whoever dies
 * picks the sound (`somDaExplosao.ts`). The small metal one, the shock and the arc went back for a second round (sheet
 * 2b) and enter when he chooses. The hits play on EVERY shot that lands: low, many voices, the widest variation.
 */
const FOLHA_2_EXPLOSOES: Record<string, DefSom> = {
  'explosao.perigo': doMundo('explosoes/explosao.perigo', 0.61, 4, 'inimigo'),
  'explosao.metalGrande': doMundo('explosoes/explosao.metalGrande', 0.528, 3, 'inimigo', 0.04, 0.08),
  'explosao.chefeFim': doMundo('explosoes/explosao.chefeFim', 0.507, 1, 'chefe', 0, 0),
  'explosao.luz': doMundo('explosoes/explosao.luz', 0.466, 4, 'inimigo'),
  'explosao.biomec': doMundo('explosoes/explosao.biomec', 0.586, 5, 'inimigo', 0.04, 0.08),
  'explosao.carne': doMundo('explosoes/explosao.carne', 0.65, 4, 'inimigo'),
  'explosao.rocha': doMundo('explosoes/explosao.rocha', 0.75, 4, 'inimigo'),
  'explosao.carta': doMundo('explosoes/explosao.carta', 0.6, 4, 'jogador', 0.05, 0.1),
  'explosao.implosao': doMundo('explosoes/explosao.implosao', 0.631, 1, 'cena', 0, 0),
  'efeito.incendiar': doMundo('explosoes/efeito.incendiar', 0.4, 3, 'jogador', 0.05, 0.1),
  'efeito.combustao': doMundo('explosoes/efeito.combustao', 0.55, 3, 'jogador', 0.05, 0.1),
  'efeito.sobrecarga': doMundo('explosoes/efeito.sobrecarga', 0.6, 2, 'jogador', 0.04, 0.08),
  'acerto.metal': doMundo('explosoes/acerto.metal', 0.11, 4, 'inimigo', 0.08, 0.15),
  'acerto.carne': doMundo('explosoes/acerto.carne', 0.109, 4, 'inimigo', 0.08, 0.15),
  'acerto.rocha': doMundo('explosoes/acerto.rocha', 0.18, 4, 'inimigo', 0.08, 0.15),
  // THE ADJUSTMENTS SHEET (15/11): the swarm drone's own death (the A "para testarmos" — new takes coming) and the
  // LASTRO, the rumble under every chain (his metal-grande C stretched; it rides the action bus, through the place).
  // ROUND 3 (15/11), in the directions he chose after two rounds sent back: the drone = MATTER BREAKING (a quiet take,
  // RMS −26 dB, so it sits high), the small metal = a SHORT DRY blast, the shock and the arc = a PHYSICAL electric snap.
  'acerto.drone': doMundo('rodada3/acerto.drone', 0.18, 4, 'inimigo', 0.08, 0.15),
  'explosao.drone': doMundo('rodada3/explosao.drone', 0.9, 4, 'inimigo', 0.06, 0.12),
  'explosao.metal': doMundo('rodada3/explosao.metal', 0.65, 4, 'inimigo', 0.06, 0.12),
  'efeito.choque': doMundo('rodada3/efeito.choque', 0.45, 3, 'jogador', 0.06, 0.12),
  'efeito.arco': doMundo('rodada3/efeito.arco', 0.45, 3, 'jogador', 0.06, 0.12),
  'explosao.lastro': { arquivo: 'ajustes/explosao.lastro', camada: 'acao', volume: 0.18, vozes: 1, variacao: { tom: 0, vol: 0 }, prioridade: 'cena', laco: true },
};

/**
 * How much each blast pours into the LASTRO (the shared rumble, `mixagem.ts`): the big ones fill it, the small ones
 * keep it going in a chain, the light and the hits do not count.
 */
const LASTRO_DA_EXPLOSAO: Record<string, number> = {
  'explosao.perigo': 0.5,
  'explosao.metal': 0.35,
  'explosao.drone': 0.2,
  'explosao.metalGrande': 0.8,
  'explosao.chefeFim': 1.6,
  'explosao.biomec': 0.6,
  'explosao.carne': 0.3,
  'explosao.rocha': 0.3,
  // (02/12: 0.3 → 0.1 — on a boss the cards' blast comes 5× a second, and the rumble is now a steady one: it never left the fight)
  'explosao.carta': 0.1,
  'explosao.implosao': 1.6,
  'efeito.combustao': 0.3,
};
for (const [nome, e] of Object.entries(LASTRO_DA_EXPLOSAO)) if (FOLHA_2_EXPLOSOES[nome]) FOLHA_2_EXPLOSOES[nome] = { ...FOLHA_2_EXPLOSOES[nome], lastro: e };

/**
 * SHEET 3 — THE COMMON ENEMIES AND THE HAZARDS (his choices, 16/11; `assets/raw/sons/inimigos/_escolhas.txt`). Their
 * deaths are sheet 2 (the material); here the SHOT, the WARNING (the telegraph, as long as the blink) and their own
 * moments. The enemy shot is the most repeated sound of the game: low, many voices, the widest variation — it warns,
 * it does not scare. The two takes he picked that measured bright (the jellyfish's crackle, the sensor waking) get a
 * low-pass of their own. `kamikaze.travar` and `acerto.indestrutivel` went back for a second round.
 */
const FOLHA_3_INIMIGOS: Record<string, DefSom> = {
  // (18/11: at the level of the ship's own gunfire, never over it)
  'inimigo.tiro': doMundo('inimigos/inimigo.tiro', 0.2, 4, 'inimigo', 0.05, 0.1),
  'inimigo.aviso': doMundo('inimigos/inimigo.aviso', 0.3, 3, 'inimigo', 0.03, 0.08),
  'aranha.tiro': doMundo('inimigos/aranha.tiro', 0.45, 2, 'inimigo', 0.04, 0.08),
  'aranha.aviso': doMundo('inimigos/aranha.aviso', 0.5, 1, 'inimigo', 0.02, 0.05),
  'aranha.salto': doMundo('inimigos/aranha.salto', 0.55, 1, 'inimigo', 0.02, 0.05),
  'aranha.pouso': doMundo('inimigos/aranha.pouso', 0.7, 1, 'inimigo', 0.02, 0.05),
  'aguaviva.estalo': { ...doMundo('inimigos/aguaviva.estalo', 0.25, 3, 'inimigo', 0.08, 0.15), passaBaixa: 4500 },
  'cargueiro.largar': doMundo('inimigos/cargueiro.largar', 0.3, 2, 'inimigo', 0.05, 0.1),
  'torre.aviso': doMundo('inimigos/torre.aviso', 0.3, 3, 'inimigo', 0.03, 0.08),
  'torre.tiro': doMundo('inimigos/torre.tiro', 0.4, 3, 'inimigo', 0.05, 0.1),
  'torre.missil': doMundo('inimigos/torre.missil', 0.5, 3, 'inimigo', 0.04, 0.08),
  'sensor.acordar': { ...doMundo('inimigos/sensor.acordar', 0.45, 2, 'inimigo', 0.03, 0.08), passaBaixa: 4500 },
  'sensor.pavio': doMundo('inimigos/sensor.pavio', 0.45, 3, 'inimigo', 0.02, 0.05),
  // under the ship's own "hit" (the rock colliding in the vacuum: only what comes through the hull)
  'perigo.impacto': doMundo('inimigos/perigo.impacto', 0.355, 1, 'jogador', 0.04, 0.08),
  'porta.romper': doMundo('inimigos/porta.romper', 0.6, 1, 'cena', 0.03, 0.08),
  'esfincter.gas': { arquivo: 'inimigos/esfincter.gas', camada: 'acao', volume: 0.6, vozes: 1, variacao: { tom: 0, vol: 0 }, prioridade: 'cena', laco: true },
  'esfincter.acender': doMundo('inimigos/esfincter.acender', 0.85, 1, 'cena', 0, 0),
  'esfincter.respingo': doMundo('inimigos/esfincter.respingo', 0.55, 1, 'cena', 0.03, 0.08),
  // round 3, in his direction: *"algo que dá lock em você, mas mais curto e agudo. Como algo sibilante que te marca"*
  'kamikaze.travar': doMundo('inimigos/kamikaze.travar', 0.35, 2, 'inimigo', 0.03, 0.08),
  // THE RICOCHET IS THE SHIP'S (16/11, his ask): the player's shot on what does not die sounds like THAT ship's
  // projectile bouncing off something harder. `nave.<nave>.ricochete*` — every name with that start is a variation,
  // drawn at random (`GameScene.ricochetear`). The Manta's: round 3's I. The TERMINUS's (5, drawn) and the X-AELO's are
  // HIS — he made them after the generated ones did not please (`assets/raw/sons/dele/`).
  'nave.charybdis.ricochete': daNave('inimigos/nave.charybdis.ricochete', 0.3, 3, 0.06, 0.12),
  'nave.terminus.ricochete1': daNave('dele/nave.terminus.ricochete1', 0.3, 3, 0.04, 0.1),
  'nave.terminus.ricochete2': daNave('dele/nave.terminus.ricochete2', 0.3, 3, 0.04, 0.1),
  'nave.terminus.ricochete3': daNave('dele/nave.terminus.ricochete3', 0.3, 3, 0.04, 0.1),
  'nave.terminus.ricochete4': daNave('dele/nave.terminus.ricochete4', 0.3, 3, 0.04, 0.1),
  'nave.terminus.ricochete5': daNave('dele/nave.terminus.ricochete5', 0.3, 3, 0.04, 0.1),
  'nave.xaelo.ricochete': daNave('dele/nave.xaelo.ricochete', 0.3, 3, 0.05, 0.1),
};

/** A loop of the world that lives under an entity while it is on screen (the drill, the wheel, the swarm). */
const lacoDoMundo = (arquivo: string, volume: number, passaBaixa?: number): DefSom => ({
  arquivo, camada: 'acao', volume, vozes: 1, variacao: { tom: 0, vol: 0 }, prioridade: 'inimigo', laco: true, ...(passaBaixa ? { passaBaixa } : {}),
});

/**
 * SHEET 4 — THE ELITES (his choices, 16/11; `assets/raw/sons/elites/_escolhas.txt`). Their deaths are sheet 2. His notes
 * are in the numbers: the drill *"com mais efeito de espaço, mais abafado"*, the alert *"mais baixo, esse efeito está bem
 * alto"*, the fuse *"modulado, e com o efeito abafado do espaço"* (the C2), the shield breaking *"mais abafado e mais
 * baixo"* — a low-pass of their own and a lower level. The ones he chose that measured bright (the swarm, the needles,
 * the lock, the pupa) get a low-pass too. `sentinela.sobrecarga` went back for a second round (sheet 4b).
 */
const FOLHA_4_ELITES: Record<string, DefSom> = {
  'drone.minerar': lacoDoMundo('elites/drone.minerar', 0.87, 1200),
  'drone.alerta': { ...doMundo('elites/drone.alerta', 0.28, 1, 'inimigo', 0.02, 0.05), passaBaixa: 1800 },
  'drone.tiro': doMundo('elites/drone.tiro', 0.3, 4, 'inimigo', 0.05, 0.1),
  'drone.pisca': { ...doMundo('elites/drone.pisca', 0.45, 1, 'inimigo', 0.02, 0.05), passaBaixa: 1600 },
  'sentinela.rolar': lacoDoMundo('elites/sentinela.rolar', 0.16),
  'sentinela.abrir': doMundo('elites/sentinela.abrir', 0.5, 1, 'inimigo', 0.02, 0.05),
  'sentinela.escudo': doMundo('elites/sentinela.escudo', 0.3, 3, 'inimigo', 0.06, 0.12),
  'sentinela.escudoQuebra': { ...doMundo('elites/sentinela.escudoQuebra', 0.42, 1, 'inimigo', 0.02, 0.05), passaBaixa: 1800 },
  'sentinela.balaco': doMundo('elites/sentinela.balaco', 0.45, 2, 'inimigo', 0.04, 0.08),
  'sentinela.minigun': doMundo('elites/sentinela.minigun', 0.3, 4, 'inimigo', 0.05, 0.1),
  'sentinela.fechar': doMundo('elites/sentinela.fechar', 0.5, 1, 'inimigo', 0.02, 0.05),
  // round 2's D, *"mais grave e bem mais abafado"* (the D2, lower) + a low-pass of 900 Hz
  'sentinela.sobrecarga': { ...doMundo('elites/sentinela.sobrecarga', 0.5, 1, 'inimigo', 0.02, 0.05), passaBaixa: 900 },
  'lula.surge': doMundo('elites/lula.surge', 0.5, 1, 'inimigo', 0.03, 0.08),
  'lula.mira': doMundo('elites/lula.mira', 0.4, 1, 'inimigo', 0.02, 0.05),
  'lula.trava': { ...doMundo('elites/lula.trava', 0.45, 1, 'inimigo', 0.02, 0.05), passaBaixa: 5000 },
  'lula.agulhas': { ...doMundo('elites/lula.agulhas', 0.4, 2, 'inimigo', 0.04, 0.08), passaBaixa: 4500 },
  'lula.tinta': doMundo('elites/lula.tinta', 0.55, 2, 'inimigo', 0.03, 0.08),
  'lula.fuga': doMundo('elites/lula.fuga', 0.6, 1, 'inimigo', 0.02, 0.05),
  'larva.perfura': doMundo('elites/larva.perfura', 0.55, 1, 'inimigo', 0.03, 0.08),
  'larva.sai': doMundo('elites/larva.sai', 0.5, 1, 'inimigo', 0.03, 0.08),
  'larva.tranco': doMundo('elites/larva.tranco', 0.5, 1, 'inimigo', 0.03, 0.08),
  'larva.poe': doMundo('elites/larva.poe', 0.5, 1, 'inimigo', 0.03, 0.08),
  'larva.mergulha': doMundo('elites/larva.mergulha', 0.5, 1, 'inimigo', 0.03, 0.08),
  'pupa.eclode': { ...doMundo('elites/pupa.eclode', 0.5, 3, 'inimigo', 0.06, 0.1), passaBaixa: 5000 },
  // ONE loop for the whole swarm, its level following how many flies are alive (`EnemySystem.somDoEnxame`)
  'mosca.zumbido': lacoDoMundo('elites/mosca.zumbido', 0.55, 3000),
  'tubo.incha': doMundo('elites/tubo.incha', 0.5, 2, 'inimigo', 0.02, 0.05),
  'tubo.pulso': doMundo('elites/tubo.pulso', 0.5, 2, 'inimigo', 0.04, 0.08),
  'esporo.grudar': doMundo('elites/esporo.grudar', 0.5, 2, 'jogador', 0.05, 0.1),
};

/**
 * SHEET 5a — THE MACHINE BOSSES (his choices, 16/11; `assets/raw/sons/chefes-maquinas/_escolhas.txt`): the F1 tower
 * (a metronome) and the Capitânia (a ship: salvo and silence). Their pain and death are sheet 2. The tower's engine loop
 * (*"um som mais de thrusters mesmo"*) and the flak's fuse went back for a round 2; the takeoff gets a rocket layer on
 * its B (round 2 too) — until then the B alone.
 */
const doChefe = (arquivo: string, volume: number, vozes = 1, tom = 0.02, vol = 0.05): DefSom => ({
  arquivo, camada: 'acao', volume, vozes, variacao: { tom, vol }, prioridade: 'chefe',
});
const FOLHA_5A_MAQUINAS: Record<string, DefSom> = {
  'chefe.torre.leque': doChefe('chefes-maquinas/chefe.torre.leque', 0.6, 2, 0.03, 0.08),
  'chefe.torre.mirado': doChefe('chefes-maquinas/chefe.torre.mirado', 0.379, 2, 0.04, 0.08),
  'chefe.torre.missilCarga': doChefe('chefes-maquinas/chefe.torre.missilCarga', 0.446),
  'chefe.torre.missil': doChefe('chefes-maquinas/chefe.torre.missil', 0.505),
  // the B + a rocket on top (round 2's BF1, *"adicionar uma geração de efeito de foguete em lançamento"*)
  'chefe.torre.decolagem': doChefe('chefes-maquinas/chefe.torre.decolagem', 0.85, 1, 0, 0),
  // round 2's G (Kenney `thrusterFire_003`), *"um som mais de thrusters mesmo"*; it lives under the fight
  // (17/11: re-levelled as ACTION — it had been installed at the engine's −24 LUFS and sat at −26 under the fight)
  'chefe.torre.motor': lacoDoMundo('chefes-maquinas/chefe.torre.motor', 0.337),
  'chefe.capitania.hangar': doChefe('chefes-maquinas/chefe.capitania.hangar', 0.437),
  'chefe.capitania.bordada': doChefe('chefes-maquinas/chefe.capitania.bordada', 0.437, 3, 0.04, 0.08),
  'chefe.capitania.flak': doChefe('chefes-maquinas/chefe.capitania.flak', 0.397, 2),
  // round 3's G, *"o som precisa ser de um click/estalo"*: two dry clicks (bright: a light low-pass; one per shell)
  // (17/11: 0.45 → 0.9 — a thin click, −25 LUFS even in the open air)
  'chefe.capitania.flakPavio': { ...doChefe('chefes-maquinas/chefe.capitania.flakPavio', 0.9, 3, 0.03, 0.08), passaBaixa: 5000 },
  'chefe.capitania.flakEstouro': doChefe('chefes-maquinas/chefe.capitania.flakEstouro', 0.437, 3, 0.05, 0.1),
  'chefe.capitania.mirado': doChefe('chefes-maquinas/chefe.capitania.mirado', 0.437, 2),
  'chefe.capitania.furia': doChefe('chefes-maquinas/chefe.capitania.furia', 0.675, 1, 0, 0),
};

/**
 * SHEET 5b — THE SERPENTE AND THE EEL (his choices, 16/11; `assets/raw/sons/chefes-serpente/_escolhas.txt`). The F3
 * fight, in the vacuum. The heads' skills reach the sound through the `CorpoSerpente` facade (`som` / `somLaco`, optional:
 * the oracles run them in Node); the eel's through what her worker sends (`emJogo.ts`). The four he chose that measured
 * bright (the lock, the geyser, the undoing, the convergence) get a low-pass. The rain's salvo went back (round 2).
 */
const S5B = (nome: string, volume: number, vozes = 1, tom = 0.02, vol = 0.05, passaBaixa?: number): DefSom => ({
  ...doChefe(`chefes-serpente/${nome}`, volume, vozes, tom, vol), ...(passaBaixa ? { passaBaixa } : {}),
});
const FOLHA_5B_SERPENTE: Record<string, DefSom> = {
  'serpente.chegada.tremor': S5B('serpente.chegada.tremor', 0.7, 1, 0, 0),
  'serpente.chegada.rompe': S5B('serpente.chegada.rompe', 0.95, 1, 0, 0),
  'serpente.gesto': S5B('serpente.gesto', 0.45, 3, 0.05, 0.1),
  'serpente.tiro': S5B('serpente.tiro', 0.5, 4, 0.05, 0.1),
  'serpente.dor': S5B('serpente.dor', 0.7),
  'serpente.cabecaMorre': S5B('serpente.cabecaMorre', 0.85, 1, 0, 0),
  // round 2's D, *"pense numa salva de mísseis descendo"* — ONE per head (*"cada cabeça lança uma salva"*), so 3 voices
  'serpente.chuva.salva': S5B('serpente.chuva.salva', 0.5, 3, 0.05, 0.1),
  // (17/11, round 4 on sheet 5c — him: *"o apito dos mísseis caindo parece fogos de artifício, quero o som de um míssil
  // no espaço"*; measured: the old one was a tone sliding 4.7 octaves up to 4.5 kHz; the E burns under 410 Hz)
  'serpente.chuva.onda': { ...doChefe('chefes-nucleo/serpente.chuva.onda', 0.5, 3, 0.04, 0.08) },
  // (17/11: 0.25 → 0.6 — it measured −30 LUFS even in the open air: inaudible)
  'serpente.chuva.impacto': S5B('serpente.chuva.impacto', 0.6, 4, 0.08, 0.15),
  'serpente.raio.leitura': S5B('serpente.raio.leitura', 0.35),
  'serpente.raio.trava': S5B('serpente.raio.trava', 0.45, 1, 0.02, 0.05, 5000),
  'serpente.raio.carga': S5B('serpente.raio.carga', 0.55),
  'serpente.raio.disparo': S5B('serpente.raio.disparo', 0.7, 2, 0.03, 0.05),
  'serpente.raio.recupera': S5B('serpente.raio.recupera', 0.5),
  // (17/11: the loops re-levelled as ACTION — installed at the engine's level they sat 9–14 dB under the fight; the
  // volumes come down so a held loop stays under the hits: the breath ~−17, the rumble under the hull ~−17 LUFS)
  'serpente.gas.sopro': { ...S5B('serpente.gas.sopro', 0.4, 1, 0, 0), laco: true },
  'serpente.gas.carga': S5B('serpente.gas.carga', 0.55),
  'serpente.gas.faisca': S5B('serpente.gas.faisca', 0.6, 3, 0.05, 0.1),
  'serpente.gas.retorno': S5B('serpente.gas.retorno', 0.85, 1, 0, 0),
  'serpente.fusao.afunda': S5B('serpente.fusao.afunda', 0.75, 1, 0, 0),
  'serpente.fusao.converge': S5B('serpente.fusao.converge', 0.7, 1, 0, 0, 5000),
  'enguia.sobCasco': { ...S5B('enguia.sobCasco', 0.238, 1, 0, 0), laco: true },
  // her body scraping the hull (*"uma estrutura enorme raspando em outra estrutura"*): A and B, *"variação é bom"* — one
  // of the two drawn at each scrape (`EnguiaEmJogo.soar`)
  'enguia.raspa': { ...S5B('enguia.raspa', 0.45, 1, 0, 0), laco: true },
  'enguia.raspa2': { ...S5B('enguia.raspa2', 0.45, 1, 0, 0), laco: true },
  'enguia.geiser': S5B('enguia.geiser', 0.49, 3, 0.05, 0.1, 5000),
  'enguia.canos.carga': S5B('enguia.canos.carga', 0.55),
  'enguia.canos.jato': S5B('enguia.canos.jato', 0.535, 3, 0.04, 0.08),
  'enguia.eco.leitura': S5B('enguia.eco.leitura', 0.45),
  'enguia.eco.estouro': S5B('enguia.eco.estouro', 0.446, 3, 0.05, 0.1),
  'enguia.anel': S5B('enguia.anel', 0.75, 2),
  'enguia.presa': S5B('enguia.presa', 0.553, 1, 0, 0),
  'enguia.desfaz': S5B('enguia.desfaz', 0.75, 1, 0, 0, 5000),
  'enguia.afunda': S5B('enguia.afunda', 0.447, 1, 0, 0),
};

/**
 * SHEET 5c — THE F4 CORE (his choices, 17/11; `assets/raw/sons/chefes-nucleo/_escolhas.txt`): the Guardião (the
 * globules, the telegraph with its lock, the lunge, the SAW — its warning, launch, spin loop, bite, jolts — and the shell
 * bursting) and the Predador (the landings, the ceiling grip, the warning, the chest charge, the slash — A when it HITS
 * the ship, B when it misses —, the lava, the rip with its molten metal, the dark and its heartbeat — two takes drawn in
 * turn —, the death). Inside the creature: the `interior` place, no vacuum containment. The roar and the gallop went
 * back for a round 2. The Serpente rain's wave was redone here too (*"míssil no espaço"*: no whistle).
 */
const S5C = (nome: string, volume: number, vozes = 1, tom = 0.02, vol = 0.05): DefSom => doChefe(`chefes-nucleo/${nome}`, volume, vozes, tom, vol);
const FOLHA_5C_NUCLEO: Record<string, DefSom> = {
  'guardiao.leque': S5C('guardiao.leque', 0.437, 2, 0.04, 0.08),
  // (the volumes measured in the game, `_medir-chefes.mjs`, 17/11: the interior's room swells the low ones — the
  // warnings sit ~−10 LUFS, a repeated one ~−11/−12, against the X-AELO shot at −15 and a big blast at −10)
  'guardiao.telegrafo': S5C('guardiao.telegrafo', 0.375),
  'guardiao.trava': S5C('guardiao.trava', 0.669),
  'guardiao.investida': S5C('guardiao.investida', 0.442),
  'guardiao.serra.aviso': S5C('guardiao.serra.aviso', 0.669),
  'guardiao.serra.lanca': S5C('guardiao.serra.lanca', 0.477),
  'guardiao.serra.giro': { ...S5C('guardiao.serra.giro', 0.318, 1, 0, 0), laco: true },
  'guardiao.serra.crava': S5C('guardiao.serra.crava', 0.556, 2, 0.03, 0.06),
  'guardiao.serra.tranco': S5C('guardiao.serra.tranco', 0.437, 2, 0.05, 0.1),
  'guardiao.casca': S5C('guardiao.casca', 0.9, 1, 0, 0),
  'predador.pouso': S5C('predador.pouso', 0.45, 2, 0.04, 0.08),
  'predador.agarra': S5C('predador.agarra', 0.65),
  'predador.aviso': S5C('predador.aviso', 0.5),
  'predador.carga': S5C('predador.carga', 0.42),
  'predador.golpe.acerta': S5C('predador.golpe.acerta', 0.75),
  'predador.golpe.erra': S5C('predador.golpe.erra', 0.65),
  'predador.lava.carga': S5C('predador.lava.carga', 0.4),
  'predador.lava.arremesso': S5C('predador.lava.arremesso', 0.412, 2, 0.03, 0.06),
  'predador.lava.impacto': S5C('predador.lava.impacto', 0.5, 4, 0.06, 0.12),
  // (his B is almost all above 5 kHz and the interior cuts at 4.5: at 0.5 it measured −26 LUFS)
  'predador.lava.estilhaco': S5C('predador.lava.estilhaco', 1, 4, 0.05, 0.1),
  'predador.rasgo': S5C('predador.rasgo', 0.75),
  'predador.metal': S5C('predador.metal', 0.6),
  'predador.breu': S5C('predador.breu', 0.9, 1, 0, 0),
  // (a beat every 2.4 s in the dark: felt, not on top — the A measured 3 dB over the B, so it sits lower)
  // 25/11, him on the dark: "como se os sentidos estivessem super aguçados... coração, sussurros, a risada diabólica no
  // início ficam mais fortes" — the heart (heard only in the dark) 0.27/0.35 → 0.6/0.75 (+7 dB)
  'predador.pulso': S5C('predador.pulso', 0.6, 1, 0.02, 0.05),
  'predador.pulso2': S5C('predador.pulso2', 0.75, 1, 0.02, 0.05),
  'predador.morte': S5C('predador.morte', 0.524, 1, 0, 0),
  // ROUND 2 (17/11, him: *"F para o urro, e E e D em outros momentos. Podem até entrar antes mesmo do encontro, para
  // mostrar que o jogador se aproxima de algo infernal"*): the F is his arrival; the E when he turns to phase 2, the D
  // when he leaves the screen; and the same D and E FAR AWAY on the way to the core (`StageDirector`, the `urro` event:
  // the background plane — the interior's 1.8 kHz and half the level — and louder each time, as the core comes near)
  'predador.urro': S5C('predador.urro', 0.85, 1, 0, 0),
  'predador.urro2': S5C('predador.urro2', 0.75, 1, 0.02, 0.05),
  'predador.urro3': S5C('predador.urro3', 0.75, 1, 0.02, 0.05),
  'predador.urroLonge': { ...S5C('predador.urroLonge', 0.8, 1, 0.03, 0.05), plano: 'fundo' },
  'predador.urroLonge2': { ...S5C('predador.urroLonge2', 0.8, 1, 0.03, 0.05), plano: 'fundo' },
  'predador.galope': { ...S5C('predador.galope', 0.5, 1, 0, 0), laco: true },
};

/**
 * SHEET 6 — THE INTERFACE (his choices, 17/11; `assets/raw/sons/interface/_escolhas.txt`): the screen, not the world —
 * the `interface` layer skips the place's acoustics (the same in the F1 and in space). Kenney (A), PixelLab (B) and the
 * RETRO touches synthesized here (C, `_sintetizar-folha6.mjs`). The navigation is shared by every list (the menu, the
 * pause, the settings, the Archive, the hangar); the pause's own sounds come from its state machine (`somDaPausa`).
 * The star climbs a step per star of the stage (`estrela.pegar1/2/3`). His "não": no alert on the banners.
 */
const DA_TELA = (nome: string, volume: number, vozes = 1, tom = 0, vol = 0): DefSom => ({
  arquivo: `interface/${nome}`, camada: 'interface', volume, vozes, variacao: { tom, vol }, prioridade: 'interface',
});
const FOLHA_6_INTERFACE: Record<string, DefSom> = {
  'ui.mover': DA_TELA('ui.mover', 0.45, 2, 0.02, 0.05),
  'ui.confirmar': DA_TELA('ui.confirmar', 0.55),
  'ui.voltar': DA_TELA('ui.voltar', 0.5),
  // (the volumes measured at the output, 17/11 — `_medir-chefes.mjs --interface`; the soundtrack sits ≈ −20 LUFS:
  // the confirm ~−16, the pause and the refusal under it, the stars over the music, the big stings ~−12)
  'ui.ajustar': DA_TELA('ui.ajustar', 0.55, 2, 0.02, 0.05),
  'ui.aba': DA_TELA('ui.aba', 0.45, 1, 0.02, 0.05),
  'ui.negar': DA_TELA('ui.negar', 0.32),
  'ui.pausa.abrir': DA_TELA('ui.pausa.abrir', 0.25),
  'ui.pausa.fechar': DA_TELA('ui.pausa.fechar', 0.3),
  'ui.captura': DA_TELA('ui.captura', 0.5),
  'ui.troca': DA_TELA('ui.troca', 0.5),
  'ui.comecar': DA_TELA('ui.comecar', 0.6),
  'cartas.mesa': DA_TELA('cartas.mesa', 0.55),
  'cartas.escolher': DA_TELA('cartas.escolher', 0.55),
  'cartas.raridade.comum': DA_TELA('cartas.raridade.comum', 0.45),
  'cartas.raridade.incomum': DA_TELA('cartas.raridade.incomum', 0.5),
  'cartas.raridade.rara': DA_TELA('cartas.raridade.rara', 0.55),
  'cartas.raridade.epica': DA_TELA('cartas.raridade.epica', 0.6),
  'estrela.pegar1': DA_TELA('estrela.pegar1', 0.7),
  'estrela.pegar2': DA_TELA('estrela.pegar2', 0.7),
  'estrela.pegar3': DA_TELA('estrela.pegar3', 0.7),
  'estrela.completa': DA_TELA('estrela.completa', 0.55),
  'vida.extra': DA_TELA('vida.extra', 0.55),
  'ui.navePerdida': DA_TELA('ui.navePerdida', 0.41),
  'resultado.fase': DA_TELA('resultado.fase', 0.6),
  'resultado.conta': { ...DA_TELA('resultado.conta', 0.35), laco: true },
  'resultado.medalha': DA_TELA('resultado.medalha', 0.6),
  'resultado.recorde': DA_TELA('resultado.recorde', 0.55),
};

/**
 * SHEET 7 — THE CUTSCENES (his choices, 17/11; `assets/raw/sons/cutscenes/_escolhas.txt`): the mechanical and story
 * beats (the explosions were sheet 2's). PER SHIP (him: *"D2 para X-aelo e D3 para terminus"*): the way out of the
 * atmosphere, the landing (descent, touch), the departure and the final flyover are `<nome>.<nave>` —
 * `naveDoSom` picks it (`somDaCutscene`); HIS flybys are the X-AELO's and the TERMINUS's. IN SEQUENCE (*"A e B na
 * sequência ficaram bons"*): `<nome>` then `<nome>2`. The final cutscene, mute until today, sounds chapter by chapter.
 */
/** (03/12: these were mono — a point in the middle; opened, and nothing else: `_montar-cena.py --abrir`) */
const DA_CENA = (nome: string, volume: number, vozes = 1, tom = 0, vol = 0): DefSom => ({
  arquivo: `cutscenes/${nome}`, camada: 'acao', volume, vozes, variacao: { tom, vol }, prioridade: 'cena',
});
// (the volumes measured in their places, 17/11 — `_medir-chefes.mjs --cena`: the beats ~-10/-13 LUFS, the big moments
// -7/-9, the wound "almost nothing" ~-15, the ships' versions matched to each other)
const FOLHA_7_CUTSCENES: Record<string, DefSom> = {
  'momento.f1.saida.xaelo': DA_CENA('momento.f1.saida.xaelo', 0.262),
  'momento.f1.saida.terminus': DA_CENA('momento.f1.saida.terminus', 0.353),
  'cut.piloto': DA_CENA('cut.piloto', 0.36),
  'cut.pouso.descida.xaelo': DA_CENA('cut.pouso.descida.xaelo', 0.226),
  'cut.pouso.descida.terminus': DA_CENA('cut.pouso.descida.terminus', 0.32),
  'cut.pouso.toque.xaelo': DA_CENA('cut.pouso.toque.xaelo', 0.317),
  'cut.pouso.toque.terminus': DA_CENA('cut.pouso.toque.terminus', 0.335),
  'cut.decolagem.xaelo': DA_CENA('cut.decolagem.xaelo', 0.412),
  'cut.decolagem.terminus': DA_CENA('cut.decolagem.terminus', 0.35),
  'cut.aurora.capitania': DA_CENA('cut.aurora.capitania', 0.251),
  'cut.doca.alarme': DA_CENA('cut.doca.alarme', 0.451),
  'cut.doca.cabos': DA_CENA('cut.doca.cabos', 0.653),
  'cut.doca.afunda': DA_CENA('cut.doca.afunda', 0.448),
  'cut.doca.afunda2': DA_CENA('cut.doca.afunda2', 0.382),
  // 20/11, him: *"um som agudo altissimo [...] Um assovio alto, quero que corte isso ou abafe ele"*: the alarm carries a
  // steady 3.8 kHz whistle (+27 dB over its spectrum, harmonics at 8 and 12 kHz); its own low-pass takes the whistle
  // down ~15 dB and the body ~1 dB (measured on the file)
  'cut.leviata.alerta': { ...DA_CENA('cut.leviata.alerta', 0.42), passaBaixa: 1800 },
  'cut.leviata.derrapagem': DA_CENA('cut.leviata.derrapagem', 0.531),
  'cut.leviata.colapso': DA_CENA('cut.leviata.colapso', 0.451),
  'cut.leviata.colapso2': DA_CENA('cut.leviata.colapso2', 0.562),
  'cut.leviata.engolida': DA_CENA('cut.leviata.engolida', 0.394),
  'cut.leviata.selar': DA_CENA('cut.leviata.selar', 0.55, 3, 0.05, 0.1),
  // 20/11, him: the first scene (the ship sucked out) *"muito altos, diminuir um pouco apenas, não muito"*: −1.7 dB
  'fim.rasgo': DA_CENA('fim.rasgo', 0.519),
  'fim.descompressao': DA_CENA('fim.descompressao', 0.518),
  'fim.ferida': DA_CENA('fim.ferida', 0.235),
  'fim.ferida2': DA_CENA('fim.ferida2', 0.264),
  'fim.queda': DA_CENA('fim.queda', 0.573),
  'fim.sobrevoo.xaelo': DA_CENA('fim.sobrevoo.xaelo', 0.422),
  'fim.sobrevoo.terminus': DA_CENA('fim.sobrevoo.terminus', 0.484),
  'fim.apaga': DA_CENA('fim.apaga', 0.34),
  'fim.apaga2': DA_CENA('fim.apaga2', 1),
  // ROUND 2 (17/11): the MANTA's own (*"falta a Manta"*) — its way out of the F1 is kept for later (him: *"ela só
  // aparece na doca da Fase 2. Mas deixe guardado"*: today it never plays) — and the fall redone (*"engine falhando"*)
  // (measured, matched to the X-AELO's and the TERMINUS's)
  'momento.f1.saida.charybdis': DA_CENA('momento.f1.saida.charybdis', 0.397),
  'fim.sobrevoo.charybdis': DA_CENA('fim.sobrevoo.charybdis', 0.366),
  'cut.pouso.descida.charybdis': DA_CENA('cut.pouso.descida.charybdis', 0.25),
  'cut.pouso.toque.charybdis': DA_CENA('cut.pouso.toque.charybdis', 0.331),
  'cut.decolagem.charybdis': DA_CENA('cut.decolagem.charybdis', 0.373),
  'cut.leviata.queda': DA_CENA('cut.leviata.queda', 0.482),
};

/**
 * SHEET 8 — THE AMBIENCE AND THE SOUNDS OF EACH STAGE (his choices, 18/11; `assets/raw/sons/ambiente/_escolhas-folha1.txt`
 * and `-folha2.txt`; spec §10.10). The beds ride the `ambiente` layer (low under the music, up without it). The effects
 * ride the action layer and take their place in the world from `distancia`: him, *"o laser e batidas do cinturao ficam
 * muito distantes, algumas outras coisas mais perto, as naves da F1 descendo na colonia ficam distantes"*.
 */
const FUNDO = (nome: string, volume: number): DefSom => ({
  arquivo: `ambiente/${nome}`, camada: 'ambiente', volume, vozes: 1, variacao: { tom: 0, vol: 0 }, prioridade: 'cena', laco: true,
});
const NO_MUNDO = (nome: string, volume: number, distancia?: Distancia, vozes = 2, tom = 0.04, vol = 0.12): DefSom => ({
  arquivo: `ambiente/${nome}`, camada: 'acao', volume, vozes, variacao: { tom, vol }, prioridade: 'inimigo', ...(distancia ? { distancia } : {}),
});
/** A moment of the stage: nothing pushes it out, it does not vary. */
const MOMENTO = (nome: string, volume: number, distancia?: Distancia): DefSom => ({
  ...NO_MUNDO(nome, volume, distancia, 1, 0, 0), prioridade: 'cena',
});
const FOLHA_8_AMBIENTE: Record<string, DefSom> = {
  // (the volumes are MEASURED at the end of the chain against THE SCALE of the game, WITHOUT the music — him: *"a ambientação
  // precisa funcionar perfeitamente antes mesmo da música entrar"*: `scripts/_som/_calibrar-escala.mjs`. Re-measure after
  // changing a take or a distance.)
  'amb.menu.noite': FUNDO('amb.menu.noite', 0.39),
  'amb.amanhecer': FUNDO('amb.amanhecer', 0.3),
  'amb.hangar': FUNDO('amb.hangar', 0.3),
  // HIS files (18/11, complements of what was already here): the rain heard from inside the hangar, over its room tone, and
  // the tension under the two space stages
  'amb.hangar.chuva': FUNDO('amb.hangar.chuva', 0.92),
  'amb.espaco.tensao': FUNDO('amb.espaco.tensao', 0.34),
  // 20/11 — HIS beds for the cutscenes between stages, which have no music (`scripts/_som/_ambiente-cutscenes.mjs`): the
  // deep space hum of cutscenes 1 and 2; the Leviathan's inside in cutscene 3, the two together — the heartbeats and
  // biomechanical sounds (a bed) over the continuous low complement (a tension layer, like the stages' pair); the levels
  // measured on the scale (`_calibrar-escala.mjs --so amb.cut`: −30 the space bed; the Leviathan's pair 4 dB over the
  // stages' beds — 20/11, him: *"não percebi tanto essa ambientação na cutscene 3, ela pode ser mais presente"*)
  'amb.cut.espaco': FUNDO('amb.cut.espaco', 0.35),
  'amb.cut.leviata': FUNDO('amb.cut.leviata', 0.7),
  'amb.cut.leviata2': FUNDO('amb.cut.leviata2', 0.57),
  'amb.f1.fora': FUNDO('amb.f1.fora', 0.39),
  'amb.f1.caverna': FUNDO('amb.f1.caverna', 0.32),
  'amb.f2': FUNDO('amb.f2', 0.31),
  'amb.f3.nebulosa': FUNDO('amb.f3.nebulosa', 0.4),
  'amb.f3.casco': FUNDO('amb.f3.casco', 0.31),
  'amb.f4.interior': FUNDO('amb.f4.interior', 0.35),
  'amb.f4.interior2': FUNDO('amb.f4.interior2', 0.31),
  'amb.f4.agua': FUNDO('amb.f4.agua', 0.27),
  // the storm: the bolt is close, the flash alone rolls far behind the clouds
  'fx.menu.trovao.perto': MOMENTO('fx.menu.trovao.perto', 0.27, 'medio'),
  'fx.menu.trovao.perto2': MOMENTO('fx.menu.trovao.perto2', 0.58, 'medio'),
  'fx.menu.trovao.longe': MOMENTO('fx.menu.trovao.longe', 0.79, 'muitoLonge'),
  'fx.menu.trovao.longe2': MOMENTO('fx.menu.trovao.longe2', 0.95, 'muitoLonge'),
  'fx.menu.trovao.longe3': MOMENTO('fx.menu.trovao.longe3', 1, 'muitoLonge'),
  'fx.menu.trovao.longe4': MOMENTO('fx.menu.trovao.longe4', 1, 'muitoLonge'),
  'fx.menu.trovao.longe5': MOMENTO('fx.menu.trovao.longe5', 0.84, 'muitoLonge'),
  // his rolling thunder again, this time heard through the hangar's walls (18/11)
  'fx.hangar.trovao': { ...MOMENTO('fx.menu.trovao.longe5', 0.51, 'longe'), passaBaixa: 1200 },
  // F1: the invasion is on the horizon; the spider is in the same cave as the ship
  'fx.f1.flyby': NO_MUNDO('fx.f1.flyby', 0.31, 'longe'),
  'fx.f1.flyby2': NO_MUNDO('fx.f1.flyby2', 0.63, 'longe'),
  'fx.f1.flyby3': NO_MUNDO('fx.f1.flyby3', 0.61, 'longe'),
  'fx.f1.artilharia': NO_MUNDO('fx.f1.artilharia', 0.86, 'muitoLonge'),
  'fx.f1.flak': NO_MUNDO('fx.f1.flak', 0.74, 'muitoLonge'),
  'fx.f1.flak2': NO_MUNDO('fx.f1.flak2', 0.5, 'muitoLonge'),
  'fx.f1.explosao': NO_MUNDO('fx.f1.explosao', 0.43, 'muitoLonge'),
  'fx.f1.explosao2': NO_MUNDO('fx.f1.explosao2', 0.37, 'muitoLonge'),
  'fx.f1.aranha': NO_MUNDO('fx.f1.aranha', 0.38, undefined, 1),
  // F2: the rigs are very far, the dead metal far, the cabin and the rocks right here
  'fx.f2.laser': NO_MUNDO('fx.f2.laser', 0.61, 'muitoLonge', 1),
  'fx.f2.martelo': NO_MUNDO('fx.f2.martelo', 0.75, 'muitoLonge', 1),
  'fx.f2.metal': NO_MUNDO('fx.f2.metal', 0.2, 'longe', 1),
  'fx.f2.rangido': NO_MUNDO('fx.f2.rangido', 0.7, undefined, 1),
  'fx.f2.rangido2': NO_MUNDO('fx.f2.rangido2', 0.29, undefined, 1),
  'fx.f2.cascalho': NO_MUNDO('fx.f2.cascalho', 0.56),
  'fx.f2.passa': NO_MUNDO('fx.f2.passa', 0.2, undefined, 2),
  // F3: the eel and the battle are far off; the Leviathan's tail is enormous and near; the hull is under the ship
  'fx.f3.enguia': NO_MUNDO('fx.f3.enguia', 0.33, 'longe', 1),
  'fx.f3.rabo': MOMENTO('fx.f3.rabo', 0.44, 'medio'),
  'fx.f3.vapor': NO_MUNDO('fx.f3.vapor', 0.56, 'medio'),
  'fx.f3.faiscas': { ...NO_MUNDO('fx.f3.faiscas', 0.72, 'medio'), passaBaixa: 3500 },
  'fx.f3.faiscas2': { ...NO_MUNDO('fx.f3.faiscas2', 0.66, 'medio'), passaBaixa: 3500 },
  'fx.f3.baque': NO_MUNDO('fx.f3.baque', 0.5, 'muitoLonge'),
  // F4: the creature is all around the ship; the others of the dolphin's kind are far behind the duel
  'fx.f4.coracao': NO_MUNDO('fx.f4.coracao', 0.26, 'medio', 1, 0.01, 0.05),
  'fx.f4.fornalha': NO_MUNDO('fx.f4.fornalha', 0.23, 'medio', 1),
  'fx.f4.agua.sobe': MOMENTO('fx.f4.agua.sobe', 0.34),
  'fx.f4.agua.desce': MOMENTO('fx.f4.agua.desce', 0.44),
  'fx.f4.golfinho': NO_MUNDO('fx.f4.golfinho', 0.33, 'longe', 1),
};

/**
 * THE BOSSES' LEVEL IN THE VACUUM (17/11, him: *"melhore e deixe perceptível os sons, mas eles não podem perder o efeito
 * do espaço"*). Measured one by one (`node scripts/_som/_medir-chefes.mjs --comparar --sugerir`): the containment
 * (`CHEFE_NO_VACUO`, the same 2.2 kHz cut and closed room) takes a different amount off each sound — the bright ones
 * lost 7–9 dB, the low-mid ones came out LOUDER than in the air. This × puts each one ~1.5 dB under the same sound in
 * the open air (contained, never louder). The few that peak past 0 dB (the break-out, a boss's end, the ring) lean on
 * the SAFETY LIMITER (`LIMITADOR`, at most ~6 dB shaved off a peak). Re-measure after changing a take or the containment.
 */
const NO_VACUO: Record<string, number> = {
  'explosao.chefeFim': 1.1,
  'chefe.capitania.bordada': 1.1, 'chefe.capitania.flak': 1.15, 'chefe.capitania.flakPavio': 1.35,
  'chefe.capitania.flakEstouro': 1.3, 'chefe.capitania.mirado': 1.3, 'chefe.capitania.furia': 0.9,
  'serpente.chegada.tremor': 1.1, 'serpente.chegada.rompe': 1.05, 'serpente.tiro': 1.15, 'serpente.cabecaMorre': 1.2,
  'serpente.chuva.salva': 1.2, 'serpente.chuva.onda': 0.8, 'serpente.raio.leitura': 1.1, 'serpente.raio.trava': 1.7,
  'serpente.raio.carga': 1.25, 'serpente.raio.disparo': 1.1, 'serpente.gas.sopro': 1.6, 'serpente.gas.carga': 1.4,
  'serpente.gas.faisca': 1.15, 'serpente.gas.retorno': 0.9,
  'enguia.raspa2': 1.2, 'enguia.canos.carga': 1.1, 'enguia.anel': 1.15, 'enguia.canos.jato': 0.9, 'enguia.eco.leitura': 1.1,
  'enguia.eco.estouro': 1.35, 'enguia.presa': 0.65, 'enguia.desfaz': 1.8,
};
const comVacuo = (sons: Record<string, DefSom>): Record<string, DefSom> =>
  Object.fromEntries(Object.entries(sons).map(([n, d]) => [n, NO_VACUO[n] ? { ...d, ganhoNoVacuo: NO_VACUO[n] } : d]));

/**
 * A sound too long to live decoded in memory: the player STREAMS it from its file (`Som.fluxo`) instead of loading it at the
 * boot. His six-minute storm of the night menu (18/11), which comes near and goes away: decoded it would take ~130 MB.
 */
export interface DefFluxo {
  arquivo: string;
  camada: Camada;
  volume: number;
}
export const FLUXOS: Record<string, DefFluxo> = {
  'amb.menu.tempestade': { arquivo: 'ambiente/amb.menu.tempestade', camada: 'ambiente', volume: 0.7 },
};

/**
 * SHEET 10, THE FINAL CUTSCENE (19/11). Him: *"não existe som do impacto quando o leviatã bate no solo da colonia"* and
 * *"as cutscenes finais precisam de uma melhor conexao, preenchimento entre as cenas, de ruidos [...] o que tem hoje em dia
 * são apenas sons esparsos"*. The IMPACT at the burst (`final/queda.ts`), and one BED per chapter crossing into the next
 * (`Interlude4Scene.somDoFinal`): inside (the F4 interior, carried from the fight), the wound in the vacuum, the fall, the
 * burning surface. The beds sit at the level of the stages' (their files measured against `amb.f4.interior`, 0.35), and
 * yield to his closing theme like every bed (spec §10.11). His choices (19/11): the impact C, the wound C, the fall A, the
 * surface A then C.
 */
const DO_FINAL = (nome: string, volume: number): DefSom => ({ ...DA_CENA(nome, volume), arquivo: `final/${nome}` });
const FUNDO_DO_FINAL = (nome: string, volume: number): DefSom => ({ ...FUNDO(nome, volume), arquivo: `final/${nome}` });
const FOLHA_10_FINAL: Record<string, DefSom> = {
  // 20/11, him: *"decente, um pouco alto, mas nada de mais"*: −1.4 dB
  'fim.impacto': DO_FINAL('fim.impacto', 0.596),
  'amb.fim.ferida': FUNDO_DO_FINAL('amb.fim.ferida', 0.27),
  'amb.fim.queda': FUNDO_DO_FINAL('amb.fim.queda', 0.26),
  // the surface, his "A e C": the colony burning from the impact, then the dawn's wind as the lava cools (the result
  // screen opens on the same bed)
  'amb.fim.superficie': FUNDO_DO_FINAL('amb.fim.superficie', 0.29),
  'amb.fim.superficie2': FUNDO_DO_FINAL('amb.fim.superficie2', 0.3),
};

/**
 * SHEET 15 — THE GUARDIAN ON THE LEASH (step 6 of spec 2026-11-22, his choices 23/11; `assets/raw/sons/chefes-coleira/`).
 * The new moments of the fight, in the interior. The starting volumes follow the sheet-5c neighbours (the warnings ~0.7,
 * the repeated ~0.4–0.6) — measured in the game with `_medir-chefes.mjs`. The aperto's wave: round 2 (the swell + one
 * distorted note per ring).
 */
/**
 * SHEET 18 — THE BEAST REMADE (step 10 of spec 2026-11-24, 25/11): the new signatures and THE DARK, HIS picks on sheets
 * 18 and 18b (`assets/raw/sons/besta/_escolhas.txt`): the laugh redone (C, deeper and rougher), the murmurs A+B in one
 * loop, the frozen heart A+C, the restart B then R. The volumes are still the first guess (to measure in the fight).
 * The murmurs are an ambience loop under the whole dark; the old Beast's library (5c) keeps everything else.
 */
const S18 = (nome: string, volume: number, vozes = 1, tom = 0.02, vol = 0.05): DefSom => doChefe(`besta/${nome}`, volume, vozes, tom, vol);
const FOLHA_18_BESTA: Record<string, DefSom> = {
  'besta.risada': S18('besta.risada', 1, 1, 0.04, 0.05),
  // 25/11, him: "os sussurros estão baixos demais, quero que o escuro seja amedrontador" — 0.5 → 1.4 (+9 dB). Sheet 18c,
  // his: the G ("ficou muito boa com o som 3D") under the whole dark; the F with it while the eyes blink, before you
  // know which one attacks; the E as the dark lifts at her death, before the light comes back.
  // 26/11, him again: *"ainda não consigo escutar os sussurros direito... quero mais deles, pouca coisa, não muito"* —
  // 1.4 → 1.75 (+2 dB). 02/12: NEITHER arrived (a voice stops at 1, and the layer yielded to a track that was gone). The files
  // have their peak at −1 dBFS now, the bed knows the track went (`Music.escuro`), and he chose the height by ear, *"entre 3 e 6"*:
  // +4.5 dB over what played, on top of the 6.4 the dark gives back.
  'besta.murmurio': { ...S18('besta.murmurio', 0.65, 1, 0, 0), camada: 'ambiente', laco: true },
  'besta.murmurio.olhos': { ...S18('besta.murmurio.olhos', 0.6, 1, 0, 0), camada: 'ambiente', laco: true },
  'besta.murmurio.saida': S18('besta.murmurio.saida', 0.45, 1, 0, 0),
  'besta.olhos.acende': S18('besta.olhos.acende', 0.5, 1, 0.03, 0.05),
  'besta.olhos.salto': S18('besta.olhos.salto', 0.7, 1, 0.04, 0.06),
  'besta.sede.abre': S18('besta.sede.abre', 0.6, 1, 0.02, 0.04),
  'besta.sede.gole': S18('besta.sede.gole', 0.3, 3, 0.08, 0.1),
  'besta.sede.tranco': S18('besta.sede.tranco', 0.75, 1, 0.02, 0.05),
  'besta.garras': S18('besta.garras', 0.5, 2, 0.05, 0.08),
  'besta.coracao.aperta': S18('besta.coracao.aperta', 0.85, 1, 0, 0),
  'besta.coracao.parado': S18('besta.coracao.parado', 0.5, 1, 0, 0),
  'besta.coracao.volta': S18('besta.coracao.volta', 0.9, 1, 0, 0),
  // 26/11: the heartbeat WITH BODY (his 5c take + harmonics 120–1400 Hz): the eyes' beat and the stopped heart's count
  // (02/12: the file was over the ceiling; the same beat whole, ~2 dB lower — the limiter worked a third of the 3rd phase for it)
  'besta.coracao.batida': S18('besta.coracao.batida', 0.75, 2, 0.01, 0.03),
};

const S15 = (nome: string, volume: number, vozes = 1, tom = 0.02, vol = 0.05): DefSom => doChefe(`chefes-coleira/${nome}`, volume, vozes, tom, vol);
const FOLHA_15_COLEIRA: Record<string, DefSom> = {
  'guardiao.tranco': S15('guardiao.tranco', 0.442, 1, 0.03, 0.06),
  // (the levels measured in the game, `_medir-chefes.mjs` 23/11, to the scale he approved for this fight: the warnings
  // ~−10 LUFS, the repeated ~−12. The pull and the pump came out over the lunge and the big blast (−5.9, −7.5): down. The
  // lock — the warning the player READS — and the drop and splash were transients at −19/−24/−29: the files got a light
  // compression (`acompressor` 5:1, +6 dB, the peak still −1 dB) and the volume up)
  'guardiao.serpente.sai': S15('guardiao.serpente.sai', 0.532, 2, 0.04, 0.06),
  'guardiao.serpente.trava': S15('guardiao.serpente.trava', 0.891, 2, 0.03, 0.05),
  'guardiao.serpente.bote': S15('guardiao.serpente.bote', 0.532, 2, 0.05, 0.08),
  'guardiao.aperto.puxao': S15('guardiao.aperto.puxao', 0.397),
  // THE WAVE (sheet 15b, his composition 23/11: *"E com B (nota grave) / D com B (nota alta)… Quem entende a preparação,
  // sabe qual nota vai sair"*): one ring per squeeze, so ONE distorted note, and the SWELL before it already tells which
  // — the darker E before the low note (the low gap), the brighter D before the high one, a tritone up (the high gap)
  'guardiao.aperto.inchaBaixo': S15('guardiao.aperto.inchaBaixo', 0.564, 1, 0, 0.03),
  'guardiao.aperto.inchaAlto': S15('guardiao.aperto.inchaAlto', 0.477, 1, 0, 0.03),
  'guardiao.aperto.notaBaixa': S15('guardiao.aperto.notaBaixa', 0.461, 1, 0, 0.03),
  'guardiao.aperto.notaAlta': S15('guardiao.aperto.notaAlta', 0.477, 1, 0, 0.03),
  'guardiao.teto.bombeia': S15('guardiao.teto.bombeia', 0.445),
  'guardiao.teto.gota': S15('guardiao.teto.gota', 0.8, 4, 0.08, 0.1),
  'guardiao.teto.respingo': S15('guardiao.teto.respingo', 1, 4, 0.08, 0.1),
};

/**
 * SHEET 19 — THE BOSSES' PRESENCE (02/12, `regrasPresenca.ts`): the bed of each one, what she calls, her pain, and the place answering.
 * Real throats and real ice slowed down to giants (U.S. National Park Service and NOAA PMEL recordings, `assets/raw/sons/publico`) and
 * what is built here (`scripts/_som/_sintetizar-presenca.py`), in the key of his track of each stage. A layer of its own (`presenca`):
 * it yields to the track and to her own attacks.
 */
const S19 = (nome: string, volume: number, o: Partial<DefSom> = {}): DefSom => ({
  // (03/12: opened to stereo, and the Capitânia's and the Tower's calls mastered like the voices — `_mestrar-vozes.py --so-abre / --leito`)
  arquivo: `presenca/presenca.${nome}`, camada: 'presenca', volume, vozes: 1, variacao: { tom: 0.03, vol: 0.06 }, prioridade: 'chefe', sobDemanda: true, ...o,
});
/** what she CALLS between the attacks, and her pain (03/12): on the voice's layer — it yields to nobody —, and the rest opens for it almost as for a line */
const CHAMA19 = (nome: string, volume: number, abre = 0.8): DefSom => S19(nome, volume, { camada: 'voz', abre });
const LEITO19 = (nome: string, volume: number): DefSom => S19(nome, volume, { laco: true, variacao: { tom: 0, vol: 0 } });
const LONGE19 = (de: string, volume: number, distancia: Distancia): DefSom => S19(de, volume, { distancia, variacao: { tom: 0.02, vol: 0.1 } });
const FOLHA_19_PRESENCA: Record<string, DefSom> = {
  'presenca.besta.dor1': CHAMA19('besta.dor1', 0.93),
  'presenca.besta.dor2': CHAMA19('besta.dor2', 0.9),
  'presenca.besta.espreita1': CHAMA19('besta.espreita1', 0.72),
  'presenca.besta.espreita2': CHAMA19('besta.espreita2', 0.6),
  'presenca.besta.espreita3': CHAMA19('besta.espreita3', 1),
  'presenca.besta.leito': LEITO19('besta.leito', 0.74),
  'presenca.capitania.buzina': CHAMA19('capitania.buzina', 0.615, 1),
  'presenca.capitania.dor1': CHAMA19('capitania.dor1', 0.62),
  'presenca.capitania.dor2': CHAMA19('capitania.dor2', 0.62),
  'presenca.capitania.gemido1': CHAMA19('capitania.gemido1', 0.6),
  'presenca.capitania.gemido2': CHAMA19('capitania.gemido2', 0.6),
  'presenca.capitania.gemido3': CHAMA19('capitania.gemido3', 0.64),
  'presenca.capitania.leito': LEITO19('capitania.leito', 0.4),
  'presenca.capitania.recarga': S19('capitania.recarga', 0.24),
  'presenca.capitania.recarga2': S19('capitania.recarga2', 0.24),
  'presenca.capitania.resposta': LONGE19('capitania.resposta', 0.55, 'muitoLonge'),
  'presenca.enguia.canto1': CHAMA19('enguia.canto1', 0.62),
  'presenca.enguia.canto2': CHAMA19('enguia.canto2', 0.7),
  'presenca.enguia.leito': LEITO19('enguia.leito', 0.2),
  'presenca.guardiao.cabo': CHAMA19('guardiao.cabo', 0.48),
  'presenca.guardiao.dentro': CHAMA19('guardiao.dentro', 0.47),
  'presenca.guardiao.dor1': CHAMA19('guardiao.dor1', 1),
  'presenca.guardiao.dor2': CHAMA19('guardiao.dor2', 0.83),
  'presenca.guardiao.gemido1': CHAMA19('guardiao.gemido1', 0.55),
  'presenca.guardiao.gemido2': CHAMA19('guardiao.gemido2', 0.86),
  'presenca.guardiao.leito': LEITO19('guardiao.leito', 0.26),
  'presenca.serpente.chamaCiano1': CHAMA19('serpente.chamaCiano1', 0.63),
  'presenca.serpente.chamaCiano2': CHAMA19('serpente.chamaCiano2', 0.62),
  'presenca.serpente.chamaLaranja1': CHAMA19('serpente.chamaLaranja1', 1),
  'presenca.serpente.chamaLaranja2': CHAMA19('serpente.chamaLaranja2', 1),
  'presenca.serpente.chamaVerde1': CHAMA19('serpente.chamaVerde1', 0.8),
  'presenca.serpente.chamaVerde2': CHAMA19('serpente.chamaVerde2', 0.86),
  'presenca.serpente.ciano': LEITO19('serpente.ciano', 0.25),
  'presenca.serpente.dor1': CHAMA19('serpente.dor1', 1),
  'presenca.serpente.dor2': CHAMA19('serpente.dor2', 1),
  'presenca.serpente.laranja': LEITO19('serpente.laranja', 0.22),
  'presenca.serpente.luto': CHAMA19('serpente.luto', 1, 1),
  'presenca.serpente.verde': LEITO19('serpente.verde', 0.49),
  'presenca.torre.chama1': CHAMA19('torre.chama1', 0.55),
  'presenca.torre.chama2': CHAMA19('torre.chama2', 0.55),
  'presenca.torre.dor1': CHAMA19('torre.dor1', 0.85),
  'presenca.torre.dor2': CHAMA19('torre.dor2', 1),
  'presenca.torre.leito': LEITO19('torre.leito', 0.3),
  'presenca.torre.sirene': LONGE19('torre.sirene', 0.46, 'longe'),
  'presenca.capitania.gemido1Longe': LONGE19('capitania.gemido1', 0.31, 'longe'),
  'presenca.capitania.gemido3Longe': LONGE19('capitania.gemido3', 0.26, 'longe'),
  'presenca.serpente.chamaVerde1Longe': LONGE19('serpente.chamaVerde1', 0.6, 'muitoLonge'),
};

/**
 * SHEET 20 — THE BOSSES' VOICES (02/12, him: *"um pequeno conjunto de 'vozes' para os chefoes"*; `scripts/_som/_sintetizar-vozes.py`), and the
 * nine takes generated beside them, that he liked too (03/12: *"todos os sons extras gerados fora do jogo ficaram bons, como variações em
 * determinados momentos da luta"*: `torre.anuncio2/3`, `serpente.conversa/grito`, `enguia.rosnado4/rugido2`, `guardiao.corpo4/urro2`,
 * `besta.provoca5`). All on the layer that yields to nobody (`voz`), all mastered to the same loudness (`_mestrar-vozes.py`): the volume here
 * says how loud she is, and nothing else.
 */
const VOZ = (nome: string, volume: number, abre = 1): DefSom => ({
  arquivo: `voz/voz.${nome}`, camada: 'voz', volume, vozes: 1, variacao: { tom: 0.012, vol: 0.03 }, prioridade: 'chefe', abre, sobDemanda: true,
});
const FOLHA_20_VOZES: Record<string, DefSom> = {
  // the second wave (03/12): more of each, and the Capitânia speaks — her bridge, her klaxon, her turrets
  'voz.torre.luta4': VOZ('torre.luta4', 0.62),
  'voz.torre.luta5': VOZ('torre.luta5', 0.62),
  'voz.torre.raiva2': VOZ('torre.raiva2', 0.72),
  'voz.serpente.conversa2': VOZ('serpente.conversa2', 0.62),
  'voz.serpente.conversa3': VOZ('serpente.conversa3', 0.62),
  'voz.serpente.raiva2': VOZ('serpente.raiva2', 0.72),
  'voz.enguia.rosnado5': VOZ('enguia.rosnado5', 0.62),
  'voz.enguia.rugido3': VOZ('enguia.rugido3', 0.72),
  'voz.guardiao.corpo5': VOZ('guardiao.corpo5', 0.72),
  'voz.guardiao.corpo6': VOZ('guardiao.corpo6', 0.72),
  'voz.guardiao.urro3': VOZ('guardiao.urro3', 0.72),
  'voz.besta.provoca6': VOZ('besta.provoca6', 0.72),
  'voz.besta.provoca7': VOZ('besta.provoca7', 0.72),
  // (a generated taunt that sounded like English, `provoca8`, gave its place to one more of her own language)
  'voz.besta.provoca9': VOZ('besta.provoca9', 0.72),
  'voz.besta.fase2b': VOZ('besta.fase2b', 0.72),
  'voz.capitania.klaxon': VOZ('capitania.klaxon', 0.45),
  'voz.capitania.ponte1': VOZ('capitania.ponte1', 0.477),
  'voz.capitania.ponte2': VOZ('capitania.ponte2', 0.477),
  'voz.capitania.torres': VOZ('capitania.torres', 0.62),
  'voz.capitania.casco4': VOZ('capitania.casco4', 0.58),
  'voz.besta.acerta': VOZ('besta.acerta', 0.72),
  'voz.besta.bote': VOZ('besta.bote', 0.72),
  'voz.besta.breu': VOZ('besta.breu', 0.5, 0.6),
  'voz.besta.chega': VOZ('besta.chega', 0.72),
  'voz.besta.coracao': VOZ('besta.coracao', 0.72),
  'voz.besta.fase2': VOZ('besta.fase2', 0.72),
  'voz.besta.morte': VOZ('besta.morte', 0.546),
  'voz.besta.olhos': VOZ('besta.olhos', 0.5, 0.6),
  'voz.besta.provoca1': VOZ('besta.provoca1', 0.72),
  'voz.besta.provoca2': VOZ('besta.provoca2', 0.72),
  'voz.besta.provoca3': VOZ('besta.provoca3', 0.72),
  'voz.besta.provoca4': VOZ('besta.provoca4', 0.72),
  'voz.besta.provoca5': VOZ('besta.provoca5', 0.72),
  'voz.besta.sede': VOZ('besta.sede', 0.72),
  'voz.enguia.morte': VOZ('enguia.morte', 0.546),
  'voz.enguia.rosnado1': VOZ('enguia.rosnado1', 0.62),
  'voz.enguia.rosnado2': VOZ('enguia.rosnado2', 0.62),
  'voz.enguia.rosnado3': VOZ('enguia.rosnado3', 0.62),
  'voz.enguia.rosnado4': VOZ('enguia.rosnado4', 0.62),
  'voz.enguia.rugido': VOZ('enguia.rugido', 0.72),
  'voz.enguia.rugido2': VOZ('enguia.rugido2', 0.72),
  'voz.guardiao.corpo1': VOZ('guardiao.corpo1', 0.72),
  'voz.guardiao.corpo2': VOZ('guardiao.corpo2', 0.72),
  'voz.guardiao.corpo3': VOZ('guardiao.corpo3', 0.72),
  'voz.guardiao.corpo4': VOZ('guardiao.corpo4', 0.72),
  'voz.guardiao.raiva': VOZ('guardiao.raiva', 0.72),
  'voz.guardiao.urro': VOZ('guardiao.urro', 0.72),
  'voz.guardiao.urro2': VOZ('guardiao.urro2', 0.72),
  'voz.serpente.chegada': VOZ('serpente.chegada', 0.72),
  'voz.serpente.ciano1': VOZ('serpente.ciano1', 0.62),
  'voz.serpente.ciano2': VOZ('serpente.ciano2', 0.62),
  'voz.serpente.conversa': VOZ('serpente.conversa', 0.62),
  'voz.serpente.grito': VOZ('serpente.grito', 0.72),
  'voz.serpente.laranja1': VOZ('serpente.laranja1', 0.62),
  'voz.serpente.laranja2': VOZ('serpente.laranja2', 0.62),
  'voz.serpente.raiva': VOZ('serpente.raiva', 0.72),
  'voz.serpente.selo': VOZ('serpente.selo', 0.72),
  'voz.serpente.verde1': VOZ('serpente.verde1', 0.62),
  'voz.serpente.verde2': VOZ('serpente.verde2', 0.62),
  'voz.torre.anuncio': VOZ('torre.anuncio', 0.72),
  'voz.torre.anuncio2': VOZ('torre.anuncio2', 0.72),
  'voz.torre.anuncio3': VOZ('torre.anuncio3', 0.72),
  'voz.torre.luta1': VOZ('torre.luta1', 0.62),
  'voz.torre.luta2': VOZ('torre.luta2', 0.62),
  'voz.torre.luta3': VOZ('torre.luta3', 0.62),
  'voz.torre.morte': VOZ('torre.morte', 0.559),
  'voz.torre.raiva': VOZ('torre.raiva', 0.72),
};

/**
 * SHEET 21 — THE LIVING WORLD (03/12, `regrasMundo.ts`; him: *"o meu problema não é apenas nos chefões, é também no ambiente"*). The air and the deep
 * of each place, wide; the three ships alive around the pilot; what happens far away and near. Takes of his PixelLab account
 * (`assets/raw/sons/mundo/_lista.json`) and the NOAA's blue whales, put together by `scripts/_som/_montar-mundo.py`. Every one is brought by its stage
 * (`sobDemanda`). The volumes are measured at the end of the chain, WITHOUT the music (`_calibrar-mundo.py`).
 */
const S21 = (nome: string, volume: number, distancia?: Distancia): DefSom => ({
  arquivo: `mundo/mundo.${nome}`, camada: 'acao', volume, vozes: 1, variacao: { tom: 0.05, vol: 0.1 }, prioridade: 'cena', sobDemanda: true, ...(distancia ? { distancia } : {}),
});
const AR21 = (nome: string, volume: number, camada: Camada = 'ambiente'): DefSom => ({
  arquivo: `mundo/mundo.${nome}`, camada, volume, vozes: 1, variacao: { tom: 0, vol: 0 }, prioridade: 'cena', laco: true, sobDemanda: true,
});
const FOLHA_21_MUNDO: Record<string, DefSom> = {
  // the second wave (03/12, his asks by stage): the sky of the F1, the radios with fear in them, the rigs of the belt, the nebula made of what NASA's
  // probes heard (University of Iowa, CC BY 4.0)
  'mundo.f3.nebCosmo': AR21('f3.nebCosmo', 0.118),
  'mundo.f1.caca1': S21('f1.caca1', 0.236, 'medio'),
  'mundo.f1.caca2': S21('f1.caca2', 0.297),
  'mundo.f1.caca3': S21('f1.caca3', 0.307, 'medio'),
  'mundo.f1.duelo': S21('f1.duelo', 0.28, 'medio'),
  'mundo.f1.esquadra': S21('f1.esquadra', 0.378, 'longe'),
  'mundo.f1.drones': S21('f1.drones', 0.443, 'medio'),
  'mundo.f1.alien1': S21('f1.alien1', 0.261),
  'mundo.f1.alien2': S21('f1.alien2', 0.241),
  'mundo.f1.missil': S21('f1.missil', 0.25, 'medio'),
  'mundo.f1.transporte': S21('f1.transporte', 0.344, 'medio'),
  'mundo.f1.rad1': S21('f1.rad1', 0.127),
  'mundo.f1.rad2': S21('f1.rad2', 0.136),
  'mundo.f1.rad3': S21('f1.rad3', 0.131),
  'mundo.f1.rad4': S21('f1.rad4', 0.187, 'longe'),
  'mundo.f1.rad5': S21('f1.rad5', 0.123),
  'mundo.f1.rad6': S21('f1.rad6', 0.196, 'longe'),
  'mundo.f2.rad1': S21('f2.rad1', 0.13),
  'mundo.f2.rad2': S21('f2.rad2', 0.119),
  'mundo.f2.rad3': S21('f2.rad3', 0.125),
  'mundo.f2.rad4': S21('f2.rad4', 0.115),
  'mundo.f2.rad5': S21('f2.rad5', 0.116),
  'mundo.f2.rad6': S21('f2.rad6', 0.147),
  'mundo.f2.minBroca': S21('f2.minBroca', 0.395, 'muitoLonge'),
  'mundo.f2.minFeixe': S21('f2.minFeixe', 0.387, 'muitoLonge'),
  'mundo.f2.minDesaba': S21('f2.minDesaba', 0.297, 'muitoLonge'),
  'mundo.f2.minGarra': S21('f2.minGarra', 0.405, 'muitoLonge'),
  'mundo.f2.minEsteira': S21('f2.minEsteira', 0.348, 'muitoLonge'),
  'mundo.f2.minBritador': S21('f2.minBritador', 0.434, 'muitoLonge'),
  'mundo.f2.minGuindaste': S21('f2.minGuindaste', 0.297, 'muitoLonge'),
  'mundo.f3.nebRad1': S21('f3.nebRad1', 0.185),
  'mundo.f3.nebRad2': S21('f3.nebRad2', 0.177),
  'mundo.f3.nebRad3': S21('f3.nebRad3', 0.145),
  'mundo.f3.nebRad4': S21('f3.nebRad4', 0.159),
  'mundo.f3.nebRad5': S21('f3.nebRad5', 0.152),
  'mundo.f3.nebCoro': S21('f3.nebCoro', 0.205),
  'mundo.f3.nebAbismo': S21('f3.nebAbismo', 0.173),
  'mundo.f3.nebPulsar': S21('f3.nebPulsar', 0.183),
  'mundo.f3.nebEstrela': S21('f3.nebEstrela', 0.184),
  'mundo.f3.nebSussurro': S21('f3.nebSussurro', 0.247),
  'mundo.f3.nebCriatura': S21('f3.nebCriatura', 0.18),
  'mundo.f3.nebVidro': S21('f3.nebVidro', 0.243),
  'mundo.f3.nebAssobio1': S21('f3.nebAssobio1', 0.185),
  'mundo.f3.nebAssobio2': S21('f3.nebAssobio2', 0.205),
  'mundo.f3.nebPires': S21('f3.nebPires', 0.177),
  'mundo.f3.nebCoroReal': S21('f3.nebCoroReal', 0.29),
  'mundo.f3.nebOndaReal': S21('f3.nebOndaReal', 0.225),
  'mundo.f1.ar': AR21('f1.ar', 0.172),
  'mundo.f1.grave': AR21('f1.grave', 0.418),
  'mundo.f1.cavAr': AR21('f1.cavAr', 0.185),
  'mundo.f2.ar': AR21('f2.ar', 0.140),
  'mundo.f2.grave': AR21('f2.grave', 0.243),
  'mundo.f3.nebAr': AR21('f3.nebAr', 0.138),
  'mundo.f3.nebGrave': AR21('f3.nebGrave', 0.178),
  'mundo.f3.ar': AR21('f3.ar', 0.255),
  'mundo.f3.grave': AR21('f3.grave', 0.303),
  'mundo.f4.ar': AR21('f4.ar', 0.564),
  'mundo.f4.grave': AR21('f4.grave', 0.364),
  'mundo.f4.aguaAr': AR21('f4.aguaAr', 0.207),
  'mundo.nave.xaelo': AR21('nave.xaelo', 0.086, 'motor'),
  'mundo.nave.terminus': AR21('nave.terminus', 0.235, 'motor'),
  'mundo.nave.charybdis': AR21('nave.charybdis', 0.131, 'motor'),
  'mundo.nave.rele1': S21('nave.rele1', 0.372),
  'mundo.nave.rele2': S21('nave.rele2', 0.394),
  'mundo.nave.servo1': S21('nave.servo1', 0.273),
  'mundo.nave.servo2': S21('nave.servo2', 0.078),
  'mundo.nave.bomba1': S21('nave.bomba1', 0.217),
  'mundo.nave.bomba2': S21('nave.bomba2', 0.082),
  'mundo.nave.casco1': S21('nave.casco1', 0.331),
  'mundo.nave.casco2': S21('nave.casco2', 0.152),
  'mundo.nave.casco3': S21('nave.casco3', 0.098),
  'mundo.nave.energia1': S21('nave.energia1', 0.083),
  'mundo.nave.energia2': S21('nave.energia2', 0.149),
  'mundo.nave.ar1': S21('nave.ar1', 0.082),
  'mundo.nave.ar2': S21('nave.ar2', 0.14),
  'mundo.nave.dano1': S21('nave.dano1', 0.267),
  'mundo.nave.dano2': S21('nave.dano2', 0.105),
  'mundo.nave.falha1': S21('nave.falha1', 0.443),
  'mundo.nave.falha2': S21('nave.falha2', 0.209),
  'mundo.nave.manta1': S21('nave.manta1', 0.104),
  'mundo.nave.manta2': S21('nave.manta2', 0.303),
  'mundo.nave.manta3': S21('nave.manta3', 0.238),
  'mundo.nave.manta4': S21('nave.manta4', 0.085),
  'mundo.nave.mantaDor': S21('nave.mantaDor', 0.252),
  'mundo.f1.sirene': S21('f1.sirene', 0.344, 'muitoLonge'),
  'mundo.f1.radio': S21('f1.radio', 0.201, 'longe'),
  'mundo.f1.predio1': S21('f1.predio1', 0.433, 'muitoLonge'),
  'mundo.f1.predio2': S21('f1.predio2', 0.382, 'muitoLonge'),
  'mundo.f1.combate1': S21('f1.combate1', 0.374, 'muitoLonge'),
  'mundo.f1.combate2': S21('f1.combate2', 0.656, 'muitoLonge'),
  'mundo.f1.invasor': S21('f1.invasor', 0.23, 'longe'),
  'mundo.f1.cabo': S21('f1.cabo', 0.321, 'medio'),
  'mundo.f1.rajada1': S21('f1.rajada1', 0.252),
  'mundo.f1.rajada2': S21('f1.rajada2', 0.307),
  'mundo.f1.mastro': S21('f1.mastro', 0.51, 'medio'),
  'mundo.f1.cavGota': S21('f1.cavGota', 0.318, 'medio'),
  'mundo.f1.cavPedra': S21('f1.cavPedra', 0.785, 'longe'),
  'mundo.f1.cavSopro': S21('f1.cavSopro', 0.225, 'longe'),
  'mundo.f1.cavBicho': S21('f1.cavBicho', 0.261, 'medio'),
  'mundo.f1.cavTremor': S21('f1.cavTremor', 0.475, 'longe'),
  'mundo.f2.sinal': S21('f2.sinal', 0.115, 'longe'),
  'mundo.f2.voz1': S21('f2.voz1', 0.105, 'longe'),
  'mundo.f2.voz2': S21('f2.voz2', 0.125, 'longe'),
  'mundo.f2.voz3': S21('f2.voz3', 0.086, 'longe'),
  'mundo.f2.casco1': S21('f2.casco1', 0.202, 'longe'),
  'mundo.f2.casco2': S21('f2.casco2', 0.277, 'longe'),
  'mundo.f2.batida1': S21('f2.batida1', 0.361),
  'mundo.f2.batida2': S21('f2.batida2', 0.244),
  'mundo.f2.colisao': S21('f2.colisao', 0.325, 'muitoLonge'),
  'mundo.f2.graos': S21('f2.graos', 0.238),
  'mundo.f2.reator': S21('f2.reator', 0.313, 'longe'),
  'mundo.f2.batalha': S21('f2.batalha', 0.271, 'muitoLonge'),
  'mundo.f3.nebDescarga1': S21('f3.nebDescarga1', 0.459, 'longe'),
  'mundo.f3.nebDescarga2': S21('f3.nebDescarga2', 0.255, 'medio'),
  'mundo.f3.nebOnda': S21('f3.nebOnda', 0.203),
  'mundo.f3.nebVulto': S21('f3.nebVulto', 0.293, 'medio'),
  'mundo.f3.nebLamento': S21('f3.nebLamento', 0.374, 'longe'),
  'mundo.f3.placa1': S21('f3.placa1', 0.353, 'longe'),
  'mundo.f3.placa2': S21('f3.placa2', 0.515, 'medio'),
  'mundo.f3.valvula': S21('f3.valvula', 0.277, 'longe'),
  'mundo.f3.tubo': S21('f3.tubo', 0.276, 'medio'),
  'mundo.f3.sino': S21('f3.sino', 0.341, 'longe'),
  'mundo.f3.garras': S21('f3.garras', 0.377, 'medio'),
  'mundo.f3.maquinas': S21('f3.maquinas', 0.418, 'longe'),
  'mundo.f4.fluido1': S21('f4.fluido1', 0.249, 'medio'),
  'mundo.f4.fluido2': S21('f4.fluido2', 0.382, 'longe'),
  'mundo.f4.valva': S21('f4.valva', 0.373, 'medio'),
  'mundo.f4.parasita1': S21('f4.parasita1', 0.357, 'medio'),
  'mundo.f4.parasita2': S21('f4.parasita2', 0.444, 'medio'),
  'mundo.f4.nervo': S21('f4.nervo', 0.410),
  'mundo.f4.osso1': S21('f4.osso1', 0.62, 'medio'),
  'mundo.f4.osso2': S21('f4.osso2', 0.487, 'longe'),
  'mundo.f4.garganta': S21('f4.garganta', 0.481, 'medio'),
  'mundo.f4.aguaBolhas': S21('f4.aguaBolhas', 0.283),
  'mundo.f4.aguaPressao': S21('f4.aguaPressao', 0.156, 'medio'),
  'mundo.f4.aguaCorrente': S21('f4.aguaCorrente', 0.111),
};

/**
 * SHEET 22 — THE CUTSCENES' LIVING WORLD (03/12, at night; `regrasMundo.ts` `CENAS`, and the scripts of the four `Interlude` scenes): the places, the radios, what is seen and had no sound.
 * Takes of his PixelLab account (`assets/raw/sons/cena/_lista.json`), put together by `scripts/_som/_montar-cena.py`; each cutscene brings its own.
 */
const S22 = (nome: string, volume: number, distancia?: Distancia): DefSom => ({ ...S21(nome, volume, distancia), arquivo: `cena/mundo.cut.${nome}`, variacao: { tom: 0.03, vol: 0.06 } });
const AR22 = (nome: string, volume: number): DefSom => ({ ...AR21(nome, volume), arquivo: `cena/mundo.cut.${nome}` });
const FOLHA_22_CENAS: Record<string, DefSom> = {
  'mundo.cut.aAr': AR22('aAr', 0.521),
  'mundo.cut.aSobe': S22('aSobe', 0.414),
  'mundo.cut.aTorre1': S22('aTorre1', 0.099),
  'mundo.cut.aTorre2': S22('aTorre2', 0.089),
  'mundo.cut.aTrava': S22('aTrava', 0.337),
  'mundo.cut.aOficina1': S22('aOficina1', 0.255),
  'mundo.cut.aOficina2': S22('aOficina2', 0.264),
  'mundo.cut.aOficina3': S22('aOficina3', 0.546),
  'mundo.cut.aOficina4': S22('aOficina4', 0.311, 'medio'),
  'mundo.cut.aSolda': S22('aSolda', 0.307),
  'mundo.cut.aAnuncio': S22('aAnuncio', 0.212, 'medio'),
  'mundo.cut.aPanico1': S22('aPanico1', 0.194),
  'mundo.cut.aPanico2': S22('aPanico2', 0.165),
  'mundo.cut.aRacha': S22('aRacha', 0.439),
  'mundo.cut.aDescomp': S22('aDescomp', 0.333),
  'mundo.cut.aDetritos': S22('aDetritos', 0.284),
  'mundo.cut.dAr': AR22('dAr', 0.47),
  'mundo.cut.dRadio1': S22('dRadio1', 0.184),
  'mundo.cut.dRadio2': S22('dRadio2', 0.144),
  'mundo.cut.dCabo1': S22('dCabo1', 0.264, 'medio'),
  'mundo.cut.dCabo2': S22('dCabo2', 0.29, 'medio'),
  'mundo.cut.dLuz': S22('dLuz', 0.687),
  'mundo.cut.dGuindaste': S22('dGuindaste', 0.527, 'medio'),
  'mundo.cut.dGerador': S22('dGerador', 0.228, 'medio'),
  'mundo.cut.dManta': S22('dManta', 0.201),
  'mundo.cut.dManta2': S22('dManta2', 0.277),
  'mundo.cut.dSobrecarga': S22('dSobrecarga', 0.352),
  'mundo.cut.dPanico': S22('dPanico', 0.191),
  'mundo.cut.dRacha': S22('dRacha', 0.395),
  'mundo.cut.lAr': AR22('lAr', 0.459),
  'mundo.cut.lNave': S22('lNave', 0.352),
  'mundo.cut.lRadio': S22('lRadio', 0.178),
  'mundo.cut.lBoca1': S22('lBoca1', 0.133),
  'mundo.cut.lBoca2': S22('lBoca2', 0.244),
  'mundo.cut.lBoca3': S22('lBoca3', 0.173),
  'mundo.cut.lCarcaca1': S22('lCarcaca1', 0.27, 'medio'),
  'mundo.cut.lCarcaca2': S22('lCarcaca2', 0.664, 'medio'),
  'mundo.cut.lFaisca1': S22('lFaisca1', 0.247),
  'mundo.cut.lFaisca2': S22('lFaisca2', 0.163),
  'mundo.cut.lParede': S22('lParede', 0.28),
  'mundo.cut.lDor': S22('lDor', 0.481),
  'mundo.cut.lFecha': S22('lFecha', 0.634),
  'mundo.cut.lDesaba': S22('lDesaba', 0.429),
  'mundo.cut.fUivo': S22('fUivo', 0.183),
  'mundo.cut.fRestos': S22('fRestos', 0.205),
  'mundo.cut.fCai': S22('fCai', 0.528),
  'mundo.cut.fOnda': S22('fOnda', 0.395),
  'mundo.cut.fDesmorona': S22('fDesmorona', 0.233, 'medio'),
  'mundo.cut.fEstala': S22('fEstala', 0.181),
  'mundo.cut.fRadio1': S22('fRadio1', 0.061),
  'mundo.cut.fRadio2': S22('fRadio2', 0.064),
  'mundo.cut.fSopro': S22('fSopro', 0.175),
  'mundo.cut.fCostela': S22('fCostela', 0.2),
};

/**
 * SHEET 23 — STAGE 5's PASS (04/12): the serpent dying into the eel (`serpente/cenaFusao.ts`), the blackout of the Guardian (`cenaBesta.ts`). Takes of his PixelLab account (`assets/raw/sons/passada`), put
 * together by `scripts/_som/_montar-passada.py`.
 */
const S23 = (nome: string, volume: number, vozes = 1, tom = 0.02, vol = 0.05): DefSom => doChefe(`passada/${nome}`, volume, vozes, tom, vol);
const FOLHA_23_PASSADA: Record<string, DefSom> = {
  'serpente.morre.agonia': S23('serpente.morre.agonia', 0.358),
  'serpente.morre.tranco1': S23('serpente.morre.tranco1', 0.600),
  'serpente.morre.tranco2': S23('serpente.morre.tranco2', 0.638),
  'serpente.morre.gases': S23('serpente.morre.gases', 0.291),
  'serpente.morre.silencio': S23('serpente.morre.silencio', 0.395),
  'serpente.morre.suga': S23('serpente.morre.suga', 0.614),
  'enguia.irrompe': S23('enguia.irrompe', 0.675),
  'besta.troca.apaga': S23('besta.troca.apaga', 0.607),
  'besta.troca.sirene': S23('besta.troca.sirene', 0.183),
  'besta.troca.giro': S23('besta.troca.giro', 0.082),
  'besta.troca.passos': S23('besta.troca.passos', 0.344),
  'besta.troca.osso': S23('besta.troca.osso', 0.436),
  'besta.troca.acende': S23('besta.troca.acende', 0.493),
};

export const SONS: Record<string, DefSom> = comVacuo({ ...FOLHA_23_PASSADA, ...FOLHA_21_MUNDO, ...FOLHA_22_CENAS, ...FOLHA_20_VOZES, ...FOLHA_19_PRESENCA, ...FOLHA_8_AMBIENTE, ...FOLHA_1_NAVE, ...FOLHA_2_EXPLOSOES, ...FOLHA_3_INIMIGOS, ...FOLHA_4_ELITES, ...FOLHA_5A_MAQUINAS, ...FOLHA_5B_SERPENTE, ...FOLHA_5C_NUCLEO, ...FOLHA_15_COLEIRA, ...FOLHA_18_BESTA, ...FOLHA_6_INTERFACE, ...FOLHA_7_CUTSCENES, ...FOLHA_10_FINAL });

/** Every problem of a catalogue, as text (empty = valid). `existe` receives a path under `public/sfx/`. */
export function validarCatalogo(sons: Record<string, DefSom>, existe: (caminho: string) => boolean, creditos: string): string[] {
  const erros: string[] = [];
  for (const [nome, d] of Object.entries(sons)) {
    if (!NOME_SOM.test(nome)) erros.push(`${nome}: the name is not grupo.dono.acao`);
    for (const ext of ['ogg', 'm4a']) if (!existe(`${d.arquivo}.${ext}`)) erros.push(`${nome}: missing public/sfx/${d.arquivo}.${ext}`);
    if (!creditos.includes(`\`${nome}\``)) erros.push(`${nome}: no line in docs/SONS.md`);
    if (!(d.volume > 0 && d.volume <= 1)) erros.push(`${nome}: volume ${d.volume} outside (0, 1]`);
    if (!(Number.isInteger(d.vozes) && d.vozes >= 1)) erros.push(`${nome}: voices ${d.vozes}`);
    if (d.variacao.tom < 0 || d.variacao.tom > 0.1) erros.push(`${nome}: pitch variation ${d.variacao.tom} outside [0, 0.1]`);
    if (d.variacao.vol < 0 || d.variacao.vol > 0.3) erros.push(`${nome}: volume variation ${d.variacao.vol} outside [0, 0.3]`);
    if (d.camada === 'interface' && d.plano === 'fundo') erros.push(`${nome}: the interface has no background`);
    if (d.passaBaixa !== undefined && !(d.passaBaixa >= 100 && d.passaBaixa <= 20000)) erros.push(`${nome}: low-pass ${d.passaBaixa} outside [100, 20000] Hz`);
    if (d.lastro !== undefined && !(d.lastro > 0 && d.lastro <= 2)) erros.push(`${nome}: lastro ${d.lastro} outside (0, 2]`);
  }
  return erros;
}
