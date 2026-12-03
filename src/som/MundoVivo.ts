import { Som, type Laco } from './Som';
import type { NaveSom } from './somDaNave';
import { LUGARES_DA_FASE, MUNDOS, NAVE, RITMO, RelogioDoMundo, deriva, sonsDoMundo, type CamadaViva, type LugarVivo } from './regrasMundo';

/**
 * PLAYS THE LIVING WORLD (03/12, `regrasMundo.ts`): the layers of the place wandering on their own clocks, the ship alive around the pilot, and what
 * happens — far, near, aboard — one thing at a time. `AmbienteDaFase` owns one and tells it where the ship is.
 */
export class MundoVivo {
  private readonly relogio = new RelogioDoMundo(Math.random);
  private readonly camadas = new Map<string, { def: CamadaViva; laco: Laco; ate: number }>();
  private daNave: Laco | null = null;
  private t = 0;
  private fator = 1;
  private golpeEm: number | null = null;

  constructor(fase: number, private readonly nave: NaveSom) {
    Som.trazer(sonsDoMundo(LUGARES_DA_FASE[fase] ?? [], nave));
  }

  /** The place holds its breath around a boss (× on its layers). */
  recuar(k: number): void {
    if (k === this.fator) return;
    this.fator = k;
    for (const c of this.camadas.values()) c.ate = 0;
  }

  quadro(dt: number, q: { lugar: LugarVivo | null; chefe: boolean; avariada: boolean; golpeEm: number }): void {
    this.t += dt;
    Som.seguirLugar(dt);
    const quer = q.lugar ? MUNDOS[q.lugar].camadas : [];
    for (const [nome, c] of this.camadas) {
      if (quer.some((x) => x.nome === nome)) continue;
      c.laco.parar(RITMO.saiMs);
      this.camadas.delete(nome);
    }
    for (const def of quer) {
      const c = this.camadas.get(def.nome);
      if (!c) {
        // (brought from the server when the stage opened: the place comes in as its layers arrive)
        if (!Som.tem(def.nome)) continue;
        const laco = Som.laco(def.nome, 0);
        if (!laco) continue;
        laco.volume(def.nivel * this.fator, RITMO.entraMs);
        this.camadas.set(def.nome, { def, laco, ate: this.t + RITMO.entraMs / 1000 });
      } else if (this.t >= c.ate) {
        const d = deriva(Math.random, def);
        c.laco.volume(d.nivel * this.fator, d.ms);
        c.ate = this.t + d.ms / 1000;
      }
    }
    if (!this.daNave && Som.tem(NAVE[this.nave].laco)) {
      this.daNave = Som.laco(NAVE[this.nave].laco, 0);
      this.daNave?.volume(1, RITMO.entraMs);
    }
    const golpe = this.golpeEm !== null && q.golpeEm !== this.golpeEm;
    this.golpeEm = q.golpeEm;
    for (const x of this.relogio.passo(dt, { lugar: q.lugar, nave: this.nave, chefe: q.chefe, ocupado: Som.ocupado(), cheio: Som.mundoSoando() >= ((q.lugar && MUNDOS[q.lugar].ritmo?.juntos) || RITMO.juntos), avariada: q.avariada, golpe })) Som.tocar(x.nome, { x: x.x, xFim: x.xFim, forca: x.forca });
  }

  calar(ms: number): void {
    for (const c of this.camadas.values()) c.laco.parar(ms);
    this.camadas.clear();
    this.daNave?.parar(ms);
    this.daNave = null;
  }
}
