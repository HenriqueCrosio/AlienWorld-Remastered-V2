/**
 * A BOMBA DE QUEDA (spec `2026-10-03-bomba-de-queda-design.md`) — os números e a física, sem Phaser (testável em node).
 *
 * Na ATMOSFERA ela se SOLTA da barriga e cai em parábola, herdando a velocidade da nave; o ar freia o `vx` e ela fica
 * para trás aos poucos, como a de avião. No VÁCUO é ARREMESSADA para a frente e segue reta até o pavio (*"explode no
 * sentido que for jogada"*). Quem decide é a ZONA, não a condução (era assim também no flap o jogo todo, que saiu em 06/12).
 */
export type ZonaBomba = 'atmosfera' | 'vacuo';

export const BOMBA = {
  raio: 36,
  dano: 12,
  /** A mesma do flap (`FlapController.GRAVITY`): a bomba cai no mesmo mundo que a nave. */
  gravidade: 420,
  /**
   * Na atmosfera, a bomba sai um pouco para a FRENTE (px/s, somado à velocidade da nave) — 03/10, ele: *"pode ser solta
   * um pouco mais para frente, quase não vi parábola nela"*. Com 80 e o freio de 0,5, parada ela avança ~45px antes de
   * cair 120px (a altura de voo típica da F1): o arco aparece.
   */
  soltura: 80,
  /** O ar leva o `vx` (px/s, na tela) até aqui: a bomba vai ficando para trás da nave enquanto cai. */
  freioAlvo: -30,
  /** Fração por segundo que o `vx` anda até o `freioAlvo` (era 1,5 — matava o arco antes de ele aparecer). */
  freio: 0.5,
  /** No vácuo, o empurrão para a frente (px/s), somado à velocidade da nave. */
  arremesso: 120,
  /** No vácuo ela sai RODANDO (graus/s) — *"fica um visual melhor"* (03/10). Na atmosfera o nariz segue a queda. */
  giro: 540,
  pavioMs: 1500,
  /**
   * A ESPOLETA DE PROXIMIDADE (29/11, spec `2026-11-29-teto-de-dano-e-bomba-design.md` §3 — ele: *"muitas vezes ela
   * passa os inimigos e explode fora da tela"*): ela explode quando um alvo chega a esta distância (px), medida até a
   * BORDA do corpo, como a explosão mede. Era o CENTRO dela dentro do corpo (folga 3×2), e o desenho tem 18×7: passava
   * por cima de um drone sem detonar. Bem dentro do `raio` (36): quem a dispara leva o dano inteiro.
   */
  proximidade: 12,
};

/** A distância de um ponto até a BORDA de um retângulo (0 = dentro) — a conta da espoleta e a do raio da explosão. */
export function distanciaAoCorpo(x: number, y: number, c: { left: number; right: number; top: number; bottom: number }): number {
  const dx = Math.max(c.left - x, 0, x - c.right);
  const dy = Math.max(c.top - y, 0, y - c.bottom);
  return Math.hypot(dx, dy);
}

export interface EstadoBomba {
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravidade: number;
  freia: boolean;
  /** Graus por segundo: 0 = o nariz segue a velocidade (a queda); > 0 = rodando (o arremesso no vácuo). */
  giro: number;
}

/** Onde e como a bomba nasce: da barriga na atmosfera (sem pavio — explode no solo); à frente no vácuo (com pavio). */
export function lancamento(
  zona: ZonaBomba,
  x: number,
  y: number,
  vx: number,
  vy: number,
): EstadoBomba & { pavioMs: number | null } {
  if (zona === 'atmosfera') {
    return { x, y: y + 6, vx: vx + BOMBA.soltura, vy, gravidade: BOMBA.gravidade, freia: true, giro: 0, pavioMs: null };
  }
  return { x: x + 10, y, vx: vx + BOMBA.arremesso, vy, gravidade: 0, freia: false, giro: BOMBA.giro, pavioMs: BOMBA.pavioMs };
}

/** Um passo da física (Euler semi-implícito: a velocidade primeiro, a posição com a velocidade nova). */
export function passo(b: EstadoBomba, dt: number): EstadoBomba {
  const vy = b.vy + b.gravidade * dt;
  const vx = b.freia ? b.vx + (BOMBA.freioAlvo - b.vx) * Math.min(1, BOMBA.freio * dt) : b.vx;
  return { ...b, x: b.x + vx * dt, y: b.y + vy * dt, vx, vy };
}
