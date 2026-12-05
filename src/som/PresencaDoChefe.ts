import { Som, type Laco } from './Som';
import { FALA, FalaDoChefe, PRESENCAS, VIVO, type VozDoChefe } from './regrasPresenca';

/**
 * PLAYS THE BOSS'S PRESENCE (02/12): `GameScene` owns one and hands it, every frame, what the boss says of herself (`StageBoss.voz`). The
 * rules are in `regrasPresenca.ts`; here the beds are started, followed and let go, and the layer gives way to the attacks.
 */
export class PresencaDoChefe {
  private readonly fala = new FalaDoChefe(Math.random);
  private readonly leitos = new Map<string, { laco: Laco; nivel: number; taxa: number; vaga: number; ate: number }>();
  private t = 0;
  /** s waited for her sounds to arrive (they come with the stage; only a jump straight into a fight can be early) */
  private espera = 0;
  private cede = 1;

  quadro(dt: number, voz: VozDoChefe | null): void {
    this.t += dt;
    if (voz) Som.acompanhar(voz.x);
    if (voz && this.espera < 5 && !PRESENCAS[voz.quem].leito.every((l) => Som.tem(l.nome))) {
      this.espera += dt;
      return;
    }
    this.espera = voz ? 5 : 0;
    const o = this.fala.passo(dt, voz, !!voz && Som.ataqueDoChefe(), !!Som.falando());
    for (const [nome, l] of this.leitos) {
      if (o.leitos.some((x) => x.nome === nome)) continue;
      l.laco.parar(FALA.saiMs);
      this.leitos.delete(nome);
    }
    for (const x of o.leitos) {
      const l = this.leitos.get(x.nome);
      if (!l) {
        const laco = Som.laco(x.nome, 0, { x: voz!.x, taxa: x.taxa });
        if (!laco) continue;
        laco.volume(x.nivel, FALA.entraMs);
        this.leitos.set(x.nome, { laco, nivel: x.nivel, taxa: x.taxa, vaga: 1, ate: this.t + FALA.entraMs / 1000 });
        continue;
      }
      if (Math.abs(l.nivel - x.nivel) > 0.02) {
        l.nivel = x.nivel;
        l.laco.volume(x.nivel * l.vaga, 900);
        l.ate = this.t + 0.9;
      } else if (this.t >= l.ate) {
        const s = VIVO.cada[0] + Math.random() * (VIVO.cada[1] - VIVO.cada[0]);
        l.vaga = 10 ** (((Math.random() * 2 - 1) * VIVO.deriva) / 20);
        l.laco.volume(l.nivel * l.vaga, s * 1000);
        l.ate = this.t + s;
      }
      if (Math.abs(l.taxa - x.taxa) > 0.005) {
        l.taxa = x.taxa;
        l.laco.tom(x.taxa, 1500);
      }
    }
    if (o.cede !== this.cede) {
      this.cede = o.cede;
      Som.ceder(o.cede, o.cede < 1 ? FALA.desceMs : FALA.voltaMs);
    }
    o.tocar.forEach((nome, i) => {
      const op = { x: nome.includes('Longe') || nome.endsWith('resposta') || nome.endsWith('sirene') ? 60 + Math.random() * 264 : voz!.x };
      if (i === 0 && o.corta) Som.falar(nome, op);
      else Som.tocar(nome, op);
    });
  }

  /** The scene is going: the beds go with every other voice (`Som.trocarDeCena`); the layer opens. */
  calar(): void {
    for (const l of this.leitos.values()) l.laco.parar(FALA.saiMs);
    this.leitos.clear();
    this.cede = 1;
    Som.ceder(1, 0);
  }
}
