import { Som, type Laco } from './Som';
import type { NaveSom } from './somDaNave';
import { CENAS, MUNDOS, NAVE, RITMO, RelogioDoMundo, deriva, sonsDaCena, sonsDoMundo, type CamadaViva, type LugarDaCena, type LugarVivo } from './regrasMundo';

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

  /** `sobe`: what happens in the place climbs over the guns and the track (`LUGAR`); a cutscene is composed: there it stays where it was put */
  constructor(lugares: readonly LugarVivo[], private readonly nave: NaveSom, private readonly sobe = true) {
    Som.trazer(sonsDoMundo(lugares, nave));
  }

  /** The place holds its breath around a boss (× on its layers). */
  recuar(k: number): void {
    if (k === this.fator) return;
    this.fator = k;
    for (const c of this.camadas.values()) c.ate = 0;
  }

  quadro(dt: number, q: { lugar: LugarVivo | null; chefe: boolean; avariada: boolean; golpeEm: number }): void {
    this.t += dt;
    if (this.sobe) Som.seguirLugar(dt);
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

/**
 * A CUTSCENE'S WORLD (03/12, `CENAS`): the place on the way in, the place while the player chooses, and silence for what the script is about to do. The scene says where it is (`vai`),
 * calls `quadro` every frame, and `calar` when the place dies.
 */
export class CenaViva {
  private readonly mundo: MundoVivo;
  private lugar: LugarDaCena | null;
  /** the ship limps in the Leviathan */
  avariada = false;

  constructor(cena: keyof typeof CENAS, nave: NaveSom) {
    this.mundo = new MundoVivo(CENAS[cena].lugares, nave, false);
    this.lugar = CENAS[cena].lugares[0] ?? null;
    Som.trazer(sonsDaCena(cena, nave));
  }

  vai(lugar: LugarDaCena): void {
    this.lugar = lugar;
  }

  quadro(dt: number): void {
    if (this.lugar) this.mundo.quadro(dt, { lugar: this.lugar, chefe: false, avariada: this.avariada, golpeEm: 0 });
  }

  /** The place is going: its layers leave and nothing new happens in it. */
  calar(ms: number): void {
    this.lugar = null;
    this.mundo.calar(ms);
  }
}
