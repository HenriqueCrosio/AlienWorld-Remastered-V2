/**
 * ONLY WHAT IS ON THE SCREEN CAN BE HIT (04/12, stage 5; him: *"os tiros passam da tela direita e acertam, muitas vezes, inimigos que nem entraram na tela. Quero que os tiros parem na 'parede' da tela direita → O jogador
 * precisa acertar o que aparece na tela, isso ocorreu com as portas (esfíncteres) antes do boss final da F4"*). A shot lived 8 px past the edge, and an enemy's body reaches its own width further: the swarm was being cut
 * down before it arrived. Pure: `scripts/test-tela-visivel.mjs` runs it in Node.
 */
export interface Caixa { left: number; right: number; top: number; bottom: number }
const W = 384, H = 216;

/** nothing of it is on the screen */
export const foraDaTela = (c: Caixa, w = W, h = H): boolean => c.left >= w || c.right <= 0 || c.top >= h || c.bottom <= 0;
/** where the two touch, at least a pixel of it is on the screen */
export const contatoNaTela = (a: Caixa, b: Caixa, w = W, h = H): boolean => {
  const l = Math.max(a.left, b.left), r = Math.min(a.right, b.right), t = Math.max(a.top, b.top), m = Math.min(a.bottom, b.bottom);
  return l < w && r > 0 && t < h && m > 0;
};
