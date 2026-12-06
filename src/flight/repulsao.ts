/**
 * THE EDGES PUSH BACK (04/12, stage 5; him: *"Quero que exista uma força que repulsa a nave para dentro da arena, como se fossem dois ímãs de mesma carga se repelindo. A nave não vai ser repelida de forma extrema, mas terá
 * uma leve força que joga ela de novo para longe da borda (borda de cima e de baixo). Para as bordas laterais [...] não precisa"*). Two magnets: nothing beyond `alcance`, then growing with the square of how close the
 * ship is. It is a drift added to the ship's flight, never a wall. What is up and down there is the edge of the place: the screen's, or the F4's walls where there are walls.
 *
 * AND THE KICK (2nd round, him: *"se o jogador fica tentando subir ela fica com aspecto de freezada na borda de cima. Quero algo que, se o jogador forçar muito, jogue ele para baixo levemente"*): pressed against the field, it
 * gives a little and then throws the ship back in — and again, if the player insists. The ship is never still there.
 * Pure: `scripts/test-passada.mjs` runs it in Node.
 */
export const REPULSAO = {
  /** px from the edge (of the ship's hull) where it starts */
  alcance: 30,
  /** px/s against the very edge. The ship flies at 110: holding the key it would stop ~6 px short of it */
  forca: 165,
  /** the line under the HUD: above it the ship hides behind the score */
  topo: 14,
  /** how long the key is forced against the field (closer than `perto` px) before the kick */
  aperta: 0.26, perto: 13,
  /** the kick: px/s at its first instant, and how fast it dies (1/s): about 20 px, the key still held */
  coice: 320, morre: 5.2,
} as const;
/** `meio`: where there are walls, the line is the MIDDLE of their visible metal band, not its inner face (the Beast's) */
export interface Ima { alcance: number; forca: number; coice: number; meio?: boolean }

/**
 * THE BEAST'S FIGHT IS LOOSER (06/12, the playtest; him: *"Na luta com a besta, a borda que repulsa (cima e baixo) não estão deixando a nave fazer aquele desvio de passar por cima da besta no avanço dela com o
 * slash + pulo no final...talvez seja interessante ser mais permissivo na parte da besta"*). That dodge is his (25/11: *"consigo passar para trás do boss, assim ele rasga a frente e eu escapo"*) and the field of 04/12
 * closed it: 30 px of reach and the kick threw the ship 20 px back down, into the height the slash had taken (his three slash hits of 06/12 were all high: y 50, 62, 63). Here the field is a cushion: 10 px
 * of reach and no kick — holding the key, the ship rests ~2 px from the line.
 * AND THE LINE IS THE MIDDLE OF THE METAL (06/12, 2nd; him, playing it: *"o problema é que você tá considerando a linha da borda de metal, pode colocar essa linha para o meio da borda de metal que já funciona"*):
 * the ceiling's band runs from the HUD's line (`REPULSAO.topo`) to its face, the floor's from its face to the screen's foot; the line sits halfway (~9 px into the ceiling, ~15 into the floor). Her walls never
 * bite (no duct here: `Placa.letal` 0), so the metal is only drawing under the ship.
 */
export const REPULSAO_BESTA: Ima = { alcance: 10, forca: REPULSAO.forca, coice: 0, meio: true };

/** px/s, positive = down. `topo` / `base`: how far the hull is from the edge above and from the one below */
export function repele(topo: number, base: number, R: { alcance: number; forca: number } = REPULSAO): number {
  const f = (d: number): number => { const u = 1 - Math.max(0, d) / R.alcance; return u <= 0 ? 0 : R.forca * u * u; };
  return f(topo) - f(base);
}

/** the field with its memory: how long it has been forced, and the kick still running */
export class CampoDaBorda {
  private carga = 0;
  private chute = 0;
  /** px/s now. `quer`: −1 the player holds up, 1 down, 0 neither */
  passo(dt: number, topo: number, base: number, quer: number, R: Ima = REPULSAO): number {
    const emCima = topo < base, d = emCima ? topo : base, forca = quer !== 0 && (quer < 0) === emCima && d < REPULSAO.perto;
    this.carga = forca && Math.abs(this.chute) < 30 ? this.carga + dt : Math.max(0, this.carga - 2 * dt);
    if (this.carga >= REPULSAO.aperta) { this.carga = 0; this.chute = emCima ? R.coice : -R.coice; }
    this.chute *= Math.exp(-REPULSAO.morre * dt); if (Math.abs(this.chute) < 4) this.chute = 0;
    return repele(topo, base, R) + this.chute;
  }
  get coiceando(): boolean { return Math.abs(this.chute) > 30; }
}
