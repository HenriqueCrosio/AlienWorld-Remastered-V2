import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config';
import { BOMBA, distanciaAoCorpo, lancamento, passo, type EstadoBomba, type ZonaBomba } from '../bombaRegras';
import { GROUND_Y } from './TerrainSystem';

type Corpo = Phaser.Physics.Arcade.Sprite;

/** O que as bombas pedem à cena — a mesma ideia do `HostCartas`: o sistema não conhece a `GameScene`. */
export interface HostBombas {
  readonly scene: Phaser.Scene;
  nave(): { x: number; y: number; vx: number; vy: number };
  zona(): ZonaBomba;
  inimigos(): Corpo[];
  /** As construções SÓLIDAS (a rocha entra: a bomba explode nela, e ela não se fere). */
  construcoes(): Corpo[];
  /** Os alvos do chefão vivo (`targets` ou o `sprite`); vazio sem chefão. */
  alvosDoChefe(): Corpo[];
  /** `de` = o ponto da explosão (o escudo de um elite decide por ele). */
  ferirInimigo(e: Corpo, dano: number, de?: { x: number; y: number }): void;
  ferirConstrucao(p: Corpo, dano: number): void;
  /** `de` = o ponto da explosão (a marca dela no casco: os destroços, 27/10). */
  ferirChefe(dano: number, de?: { x: number; y: number }): void;
  ferirGolfinho(x: number, y: number, raio: number, dano: number): void;
  explosao(x: number, y: number): void;
}

interface NoAr {
  img: Phaser.GameObjects.Image;
  e: EstadoBomba;
  explodeEm: number;
}

const TEXTURA = 'bomba';
/** A borda da tela onde ela explode em vez de sumir (px para dentro; 29/11: ela saía da tela e era tirada SEM explodir). */
const BORDA = 2;

/**
 * AS BOMBAS NO AR (spec `2026-10-03-bomba-de-queda-design.md`): a física é a do `bombaRegras` (parábola na atmosfera,
 * reta no vácuo); aqui ficam o sprite, o SOLO, o PAVIO, a ESPOLETA DE PROXIMIDADE (29/11), a BORDA DA TELA e a
 * explosão em raio.
 *
 * ⚠️ O RAIO MEDE ATÉ O CORPO, NÃO ATÉ O CENTRO. As construções são altas e ancoradas no PÉ (o `y` delas é o chão), e
 * o chefão é grande: medido até o centro, a bomba que explode no telhado de uma base "erraria" a base.
 */
export class Bombas {
  private readonly noAr: NoAr[] = [];
  /** The slow motion (`StageBoss.ritmoDoTiro`): the flight, the spin and the fuse. */
  ritmo = 1;

  constructor(private readonly h: HostBombas) {
    criarTextura(h.scene);
  }

  /** Quantas bombas estão no ar (a sonda lê). */
  get quantas(): number {
    return this.noAr.length;
  }

  /** Onde estão (a sonda lê). */
  get posicoes(): { x: number; y: number }[] {
    return this.noAr.map((b) => ({ x: b.e.x, y: b.e.y }));
  }

  lancar(agora: number): void {
    const n = this.h.nave();
    const l = lancamento(this.h.zona(), n.x, n.y, n.vx, n.vy);
    const img = this.h.scene.add.image(l.x, l.y, TEXTURA).setDepth(49);
    img.setRotation(Math.atan2(l.vy, l.vx));
    this.noAr.push({ img, e: l, explodeEm: l.pavioMs === null ? Infinity : agora + l.pavioMs });
  }

  tick(dtReal: number, agora: number): void {
    const dt = dtReal * this.ritmo;
    const atmosfera = this.h.zona() === 'atmosfera';
    for (let i = this.noAr.length - 1; i >= 0; i--) {
      const b = this.noAr[i];
      b.explodeEm += (dtReal - dt) * 1000;
      b.e = passo(b.e, dt);
      b.img.setPosition(b.e.x, b.e.y);
      // Na queda o NARIZ SEGUE A VELOCIDADE (vira de bico para o chão); no vácuo ela RODA.
      if (b.e.giro) b.img.rotation += Phaser.Math.DegToRad(b.e.giro) * dt;
      else b.img.setRotation(Math.atan2(b.e.vy, b.e.vx));

      // NA BORDA DA TELA ela explode ali, à vista (29/11 — saía da tela e era tirada sem explodir: a bomba gasta à toa)
      const naBorda = b.e.x < BORDA || b.e.x > GAME_WIDTH - BORDA || b.e.y < BORDA || b.e.y > GAME_HEIGHT - BORDA;
      const noSolo = atmosfera && b.e.y >= GROUND_Y;
      if (noSolo || naBorda || agora >= b.explodeEm || this.perto(b.e.x, b.e.y)) {
        this.explodir(
          Phaser.Math.Clamp(b.e.x, BORDA, GAME_WIDTH - BORDA),
          noSolo ? GROUND_Y : Phaser.Math.Clamp(b.e.y, BORDA, GAME_HEIGHT - BORDA),
        );
        this.tirar(i);
      }
    }
  }

  private tirar(i: number): void {
    this.noAr[i].img.destroy();
    this.noAr.splice(i, 1);
  }

  /** A ESPOLETA DE PROXIMIDADE (29/11): alguém a `BOMBA.proximidade` px dela, medidos até a borda do corpo. */
  private perto(x: number, y: number): boolean {
    const chegou = (o: Corpo): boolean => {
      const c = o.body as Phaser.Physics.Arcade.Body | null;
      return o.active && !!c && distanciaAoCorpo(x, y, c) <= BOMBA.proximidade;
    };
    return this.h.inimigos().some(chegou) || this.h.construcoes().some(chegou) || this.h.alvosDoChefe().some(chegou);
  }

  private explodir(x: number, y: number): void {
    const raio = BOMBA.raio;
    // Até o ponto MAIS PERTO do corpo (o retângulo), não até o centro — ver o cabeçalho.
    const noRaio = (o: Corpo): boolean => {
      if (!o.active) return false;
      const c = o.body as Phaser.Physics.Arcade.Body | null;
      if (!c) return (o.x - x) ** 2 + (o.y - y) ** 2 <= raio * raio;
      return distanciaAoCorpo(x, y, c) <= raio;
    };
    // Snapshot: ferir MATA, e matar tira do grupo no meio do laço.
    for (const e of [...this.h.inimigos()]) if (noRaio(e)) this.h.ferirInimigo(e, BOMBA.dano, { x, y });
    for (const p of [...this.h.construcoes()]) if (noRaio(p)) this.h.ferirConstrucao(p, BOMBA.dano);
    // O chefão leva UMA vez por explosão, mesmo com várias partes no raio.
    if (this.h.alvosDoChefe().some(noRaio)) this.h.ferirChefe(BOMBA.dano, { x, y });
    this.h.ferirGolfinho(x, y, raio, BOMBA.dano);
    this.h.explosao(x, y);
  }
}

/**
 * A bomba PROVISÓRIA (8×4, nariz para a direita): casco escuro, uma faixa quente perto do nariz e as aletas atrás —
 * dark sci-fi (luz só onde há energia). Só nasce se o `sprites/bomba.png` (a arte final de 03/10, 18×7, carregada pelo
 * `BootScene`) faltar.
 */
function criarTextura(scene: Phaser.Scene): void {
  if (scene.textures.exists(TEXTURA)) return;
  const g = scene.make.graphics({ x: 0, y: 0 }, false);
  g.fillStyle(0x15171c).fillRect(0, 0, 1, 1).fillRect(0, 3, 1, 1); // as aletas
  g.fillStyle(0x262a33).fillRect(0, 1, 8, 2).fillRect(1, 0, 5, 4); // o casco
  g.fillStyle(0x3b414d).fillRect(1, 0, 5, 1); // o brilho de cima
  g.fillStyle(0xff9a3c).fillRect(5, 1, 1, 2); // a faixa quente
  g.fillStyle(0x15171c).fillRect(7, 1, 1, 2); // o nariz
  g.generateTexture(TEXTURA, 8, 4);
  g.destroy();
}
