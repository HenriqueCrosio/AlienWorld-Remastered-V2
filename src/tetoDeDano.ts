/**
 * O TETO DE DANO POR SEGUNDO nos chefões (spec `2026-11-29-teto-de-dano-e-bomba-design.md`; o passo 2 do rumo do
 * chefão, decisão dele de 28/11) — puro, sem Phaser (testável em node).
 *
 * O de Enter the Gungeon: o dano somado numa JANELA de 3 s não passa do teto do chefão; o que sobra se perde. A janela é
 * o que faz o teto virar liberdade, não lentidão: a mão forte enche o teto em 1 s de tiro e desvia nos outros 2.
 * Invisível: quem chama continua com a fagulha, o som e a marca do golpe — só a vida não desce.
 */
export const TETO_DANO = {
  janelaS: 3,
  /** O tiro base das duas naves: 1 de dano × 4,5 tiros/s (`WeaponSystem`, `baseHumana`/`baseAlien`). */
  tiroBase: 4.5,
  /**
   * O teto SOBE com a campanha (a escolha dele, 29/11), em múltiplos do tiro base; o golfinho não está aqui. O GUARDIÃO
   * ×5 → ×4 (01/12, ele, com o robô na frente: com o Explosivo no chefão a mão real colava no teto ×5 e o degrau 2 caía
   * de 21,7 para ~14 s; com ×4 a luta volta aos tempos aprovados, 21/22/33 s — *"Isso, pode aplicar"*). A Besta fica ×5
   * (o tempo dela é das travas).
   */
  multiplo: { torre: 2, capitania: 3, serpente: 4, guardiao: 4, predador: 5 } as Record<string, number>,
};

/** O teto em dano por segundo do chefão (`destrocos.quem`); `null` = sem teto. */
export function tetoPorSegundo(quem: string): number | null {
  const m = TETO_DANO.multiplo[quem];
  return m ? m * TETO_DANO.tiroBase : null;
}

/** A janela de um chefão em luta: quanto de cada golpe ainda cabe nos últimos `janelaS` segundos. */
export class JanelaDeDano {
  private readonly golpes: { t: number; v: number }[] = [];
  private soma = 0;
  readonly orcamento: number;

  constructor(
    readonly porSegundo: number,
    private readonly janelaMs = TETO_DANO.janelaS * 1000,
  ) {
    this.orcamento = porSegundo * (janelaMs / 1000);
  }

  /** O TIRO: devolve o que cabe (0…golpe) e o guarda na janela. `agora` em ms (o relógio da cena). */
  tiro(golpe: number, agora: number): number {
    this.esvaziar(agora);
    const cabe = Math.max(0, Math.min(golpe, this.orcamento - this.soma));
    if (cabe > 0) this.guardar(cabe, agora);
    return cabe;
  }

  /** A BOMBA (A′, a escolha dele): entra SEMPRE inteira, e ocupa a janela — o tiro logo depois é que é cortado. */
  bomba(golpe: number, agora: number): number {
    this.esvaziar(agora);
    this.guardar(golpe, agora);
    return golpe;
  }

  /** Quanto já está na janela (a sonda lê). */
  ocupado(agora: number): number {
    this.esvaziar(agora);
    return this.soma;
  }

  private guardar(v: number, t: number): void {
    this.golpes.push({ t, v });
    this.soma += v;
  }

  private esvaziar(agora: number): void {
    while (this.golpes.length && agora - this.golpes[0].t >= this.janelaMs) this.soma -= this.golpes.shift()!.v;
    if (!this.golpes.length) this.soma = 0;
  }
}
