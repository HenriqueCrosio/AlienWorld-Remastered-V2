/**
 * THE LOCK PER FORM (30/11, spec `2026-11-30-trava-serpente-enguia-design.md` §4.1 — him: *"a serpente, principalmente,
 * não consegue usar as skills pois as cabeças explodem rapido"*; the path A he chose). Pure, without Phaser: a form's
 * head falls only after every skill of that form has ENDED once (not started: the dying head's skill dissolves in 0.5 s).
 * The Guardian's model (`BossNucleo`, 23/11): the floor, the blocked hit on the hull, the missing skill pulled now.
 */
import type { FormaHab } from './tipos';

/**
 * THE SKILLS THE HEAD THAT FALLS TAKES PART IN (30/11, night — him, playing: *"depois que a primeira cabeça passa o radar
 * e atira os raios, ela normalmente cairia. Agora ela se 'cala' e entra a segunda e terceira cabeça com o gás e o fogo.
 * Mas o ciclo da primeira cabeça é quando ela termina sua skill, o gás e fogo são das duas últimas"*). The rain is every
 * living head's; the beam is the cyan's; the gas + spark the green's (she breathes it) and the orange's (she strikes it).
 * A: the CYAN falls → the rain and her beam (the gas comes back in the B); B: the GREEN falls → the rain and the gas.
 */
const DA_CABECA_QUE_CAI: Record<'A' | 'B', readonly string[]> = { A: ['chuva', 'raio'], B: ['chuva', 'gas'] };

/** what a form must show before its head may fall: A/B the falling head's skills that are in the cycle (the dev's
 * filtered list), C its two patterns, the fusion nothing (the eel has her own lock) */
export function exigidasDaForma(forma: FormaHab, ciclo: readonly string[]): string[] {
  if (forma === 'C') return ['rajada', 'leque'];
  if (forma === 'fusao') return [];
  return DA_CABECA_QUE_CAI[forma].filter((h) => ciclo.includes(h));
}

/** the first required one not seen yet (the one the lock pulls), or null */
export function faltando(exigidas: readonly string[], vistas: ReadonlySet<string>): string | null {
  return exigidas.find((h) => !vistas.has(h)) ?? null;
}

/** the life the form keeps while something is missing: 1 (the head stays), else 0 */
export function pisoDaForma(exigidas: readonly string[], vistas: ReadonlySet<string>): number {
  return faltando(exigidas, vistas) ? 1 : 0;
}

/** how much of a hit takes life (0…golpe): never below the floor, and a life already under it is never pulled back */
export function cortaPeloPiso(hp: number, golpe: number, piso: number): number {
  return Math.max(0, Math.min(golpe, hp - piso));
}
