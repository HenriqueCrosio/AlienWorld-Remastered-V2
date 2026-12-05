/**
 * THE MIX of the sound effects (block SOUND, 15/11 — spec `specs/2026-11-15-bloco-som-design.md` §3.3). Pure.
 *
 * His rule: GERAL lowers everything, MÚSICA is only the soundtrack, EFEITOS is the action AND the ambience. And the
 * player chooses how to play — soundtrack + effects, or only one of them — so whoever turns the music off still has an
 * atmosphere: the ambience and the ship's engine sit low under the soundtrack and come up when MÚSICA is at 0. That
 * adjustment is invisible (no settings line).
 */
/** (`presenca`, 02/12: the boss being there — her bed, her calls; it yields to the track, and to her own attacks) */
/** (`voz`, 03/12: what a boss SAYS — her lines, her calls, her pain; it yields to nobody, and the rest opens for it: `ABRE`) */
export type Camada = 'acao' | 'interface' | 'ambiente' | 'motor' | 'presenca' | 'voz';

/**
 * How much of the ship's engine and of the AMBIENCE is left with the music at full volume. 1 = THE MUSIC MOVES NOTHING
 * (18/11, him: *"A musica que tem hoje em dia não é a trilha sonora [...] A ambientação precisa funcionar perfeitamente antes
 * mesmo da música entrar"*): the world has one scale, with or without the track. When the real soundtrack arrives, the
 * mix against it is decided here.
 */
export const PISO_PRESENCA = 0.7;
export const PISO_AMBIENTE = 0.5;
/** The boss's presence with the music at full volume: −4 dB (without it, it is what carries the fight). */
export const PISO_CHEFE = 0.63;

/**
 * 19/11, THE MIX PASS (spec §10.11): the real soundtrack arrived, so the bed gives way to it — the filler yields first.
 * With the music SOUNDING (the MÚSICA control × the track actually playing), the ambience goes −6 dB (`PISO_AMBIENTE`) and
 * opens a HOLE in the mids where the music lives (`BURACO`; the frequency sidechain of Baldur's Gate 3: cut only the band
 * where they fight), the engine −3 dB (`PISO_PRESENCA`). With no music (the control at 0, a cutscene with the track
 * stopped) both are back exactly where he approved them. The point events (thunder, flybys) are on the action layer.
 */
export const BURACO = { hz: 1600, q: 0.6, db: -4 } as const;

/** The depth of the hole (dB ≤ 0) for the music sounding at `musica` (0–1). */
export const buracoDoAmbiente = (musica: number): number => BURACO.db * Math.min(1, Math.max(0, musica));

/**
 * THE MASTER (19/11): the soundtrack and the effects meet in one safety limiter before the output — the sum of the two
 * must not clip (the effects' own limiter shaves at −3, the track joins after it). The true-peak ceiling of EBU R128 /
 * ASWG-R001 is −1 dBTP. Asleep under it; `compensacao` undoes Chrome's makeup, as in `LIMITADOR`.
 */
export const MESTRE = { limiar: -1, joelho: 0, razao: 20, ataque: 0.001, soltura: 0.1 } as const;
export const MAKEUP_DO_MESTRE = 0.6 * -(MESTRE.limiar - MESTRE.limiar / MESTRE.razao);

/**
 * THE SAFETY LIMITER at the end of the effects (17/11): the regulation measured peaks past 0 dB before the output (the
 * Serpente breaking out +2.3, a boss's last blast +2.6) and nothing held them — a chain of big blasts would clip. A
 * LIMITER, not a glue compressor (that one is the mix pass, later): it sleeps under `limiar` and only shaves the peaks
 * over it (ratio 20, 2 ms attack). Chrome's compressor adds its own makeup gain (≈0.6 × the gain it would take off a
 * full-scale signal); `compensacao` takes it back, so what passes under the threshold comes out at unity — measured by
 * `test-som-jogo`. The soundtrack does not pass here (it is his, and Phaser's own).
 */
export const LIMITADOR = { limiar: -3, joelho: 0, razao: 20, ataque: 0.002, soltura: 0.15 } as const;
/** dB: Chrome's automatic makeup for `LIMITADOR` (the gain at 0 dBFS in, × 0.6), undone after the node. */
export const MAKEUP_DO_LIMITADOR = 0.6 * -(LIMITADOR.limiar - LIMITADOR.limiar / LIMITADOR.razao);

/**
 * THE FLOOR IS HERS (03/12 — him, on the voices: *"consegui escutar de forma mais nítida quando toquei os sons individuais, no conjunto tudo
 * fica muito apagado ou baixo demais [...] de novo, temos um som de \"estudio\" sem conseguir distinguir sons e efeitos e ruídos"*). Measured in
 * the real fight (his track, the hand a run holds, the trigger down): hits and card blasts come eight a second, the voices sat 6–10 dB UNDER
 * the rest, and the ear could catch a tenth of what the Beast said. They were on layers that yield — to the track, to her own attacks —, and
 * nothing yielded to them. A dialogue is mixed the other way round: while a line lasts, everything else steps down, each thing as much as it
 * can afford (what repeats the most, the most; her attacks, that must be read, come up a little instead: measured, two bosses' warnings were going under their own words), and comes back as the line ends.
 * dB at a full line (`DefSom.abre` 1; a call asks for less). The floor is hers while she is SAYING it, not while its echo dies: until the
 * (The place, the engine and her bed −3 and not −6: measured, it costs a line 1–2 % of what is heard, and who plays without the music is not left
 * in a hole every time she speaks.) Until the
 * last moment within `cauda` dB of its loudest (measured on the sound itself: the calls are half echo, and held the rest down for half the fight).
 */
export type Grupo = 'golpes' | 'ataque' | 'ambiente' | 'motor' | 'presenca';
export const ABRE: { readonly db: Readonly<Record<Grupo | 'trilha', number>>; readonly desceMs: number; readonly voltaMs: number; readonly cauda: number } = {
  db: { golpes: -9, ataque: 2, ambiente: -3, motor: -3, presenca: -3, trilha: -6 },
  desceMs: 90, voltaMs: 600, cauda: -13,
};
/**
 * THE PLACE SPEAKS OVER THE GUN (03/12). Measured in the stages as they are played: the things that happen in the scenery — the ones he had
 * approved, alone, included — were heard for 10–18 % of their length: the held gun and the track sit on them. Louder for good, they would shout in
 * the silences; so they follow what covers them: nothing in the quiet, up to `max` with the gun and the track at once. `piso` = the level (dBFS) of
 * a quiet stage; `inclinacao` = dB given per dB of cover over it.
 *
 * (03/12, at night — him, playing with the MUSIC at 0: *"todos os sons agora estão muito altos"*, *"a F2 muito poluída"*. Measured like that, the place had
 * gone OVER his own gun: −16.5 LUFS against −18 in the F2. The climb is for the gun and the track
 * together; with the gun alone, `semTrilha` of it — at 0.3 the place was heard half as much as with the track on.)
 */
export const LUGAR = { piso: -31, inclinacao: 0.4, max: 5, semTrilha: 0.6, sobeMs: 350, desceMs: 1500, cada: 0.12 } as const;
export const realceDoLugar = (coberturaDb: number, musica: number): number =>
  Math.min(LUGAR.max, Math.max(0, (coberturaDb - LUGAR.piso) * LUGAR.inclinacao)) * (LUGAR.semTrilha + (1 - LUGAR.semTrilha) * Math.min(1, Math.max(0, musica)));

/**
 * THE HAND DOES NOT MAKE THE GAME LOUDER (04/12 — him: *"Testei a nave com tiro triplo, explosões ao acertar etc, coisas que fazem muito barulho, junto com os tiros, quase não se ouve mais nada do restante dos efeitos do ambiente"*).
 * Measured: the gun and what it does were the loudest layer of every stage (−18.7 LUFS with no card, −17.2 with his hand, against the track at −21 and the place at −24), all the time. So the weapons have a hand on them: the first
 * second of fire is whole — it is what makes a gun feel like one (he had missed the TERMINUS when it was simply lowered) —, and what is held recedes, more the more it fills: `inclinacao` dB back for each dB over `alvo`
 * (dBFS, the running mean of the weapons alone), never more than `max`. Let go, it is whole again in a moment. (Measured: a gun with no card runs at −20, any ship; the loud hand at −14: −2.5 dB for the first, −7 for the other,
 * and both end at the same place.)
 */
export const ARMAS = { alvo: -23, inclinacao: 0.85, max: 8, sobeS: 1.1, desceS: 0.35, cada: 0.1, rampaMs: 160 } as const;
export const recuoDasArmas = (db: number): number => Math.min(ARMAS.max, Math.max(0, (db - ARMAS.alvo) * ARMAS.inclinacao));
/** the running mean (power) of the weapons `dt` s later, hearing `p` now */
export const mediaDasArmas = (antes: number, p: number, dt: number): number => antes + (p - antes) * (1 - Math.exp(-dt / (p > antes ? ARMAS.sobeS : ARMAS.desceS)));

/**
 * A BOSS'S LINE WITH AND WITHOUT THE TRACK (03/12, at night), dB. They were mastered to stand over the music; with it off there is nothing to stand over —
 * the rest already steps down for her (`ABRE`) — and they were the loudest thing of the fight by 6 dB.
 * Part of it is paid by the hits, that step down 2 dB more (`ABRE.golpes` −7 → −9): lower and as clear, instead of louder.
 */
export const VOZ_DB = { comTrilha: -0.5, semTrilha: -3.5 } as const;

/** The gain of a group while a line that asks for `abre` (0–1) lasts. */
export const ganhoAberto = (g: Grupo, abre: number): number => 10 ** ((ABRE.db[g] * Math.min(1, Math.max(0, abre))) / 20);

const lim = (v: number): number => Math.min(1, Math.max(0, v));

/** The presence of the ambience and of the engine for a MÚSICA level `musica` (0–1): 1 at 0, the floor at 1. */
export const presenca = (musica: number, piso = PISO_PRESENCA): number => 1 - (1 - piso) * lim(musica);

/** The player's volumes, each 0–1 (the settings' 0–10 divided by 10). */
export interface Volumes {
  geral: number;
  efeitos: number;
  musica: number;
}

/**
 * THE BED UNDER THE CHAINS — the LASTRO (15/11, his note on composition: *"se os sons ficam isolados, fica estranho e
 * desconfortável de ouvir"*). Every explosion pours ENERGY into one shared low rumble loop; the energy drains with a
 * time constant, so a chain keeps the rumble rolling under the separate blasts and a lone one barely lifts it. That is
 * the glue: the blasts are the hits, the bed is the space they happen in.
 */
export const LASTRO = {
  /** s — how long the rumble takes to fall to 37% after the last blast. */
  tau: 1.4,
  /** energy at which the loop starts / under which it stops. */
  liga: 0.12,
  desliga: 0.02,
  /** gain of the loop per unit of energy (capped at 1). */
  ganhoPorEnergia: 0.45,
};

/** The energy `dt` seconds later (exponential drain). */
export const energiaDepois = (e: number, dt: number): number => e * Math.exp(-Math.max(0, dt) / LASTRO.tau);

/** The loop's gain for an energy. */
export const ganhoDoLastro = (e: number): number => Math.min(1, Math.max(0, e) * LASTRO.ganhoPorEnergia);

/** The gain of a layer's bus. */
export function ganhoDaCamada(c: Camada, v: Volumes): number {
  const base = lim(v.geral) * lim(v.efeitos);
  if (c === 'ambiente') return base * presenca(v.musica, PISO_AMBIENTE);
  if (c === 'presenca') return base * presenca(v.musica, PISO_CHEFE);
  if (c === 'voz') return base * 10 ** ((VOZ_DB.semTrilha + (VOZ_DB.comTrilha - VOZ_DB.semTrilha) * lim(v.musica)) / 20);
  return c === 'motor' ? base * presenca(v.musica) : base;
}
