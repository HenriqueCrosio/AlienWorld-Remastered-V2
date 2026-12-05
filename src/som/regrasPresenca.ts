/**
 * THE BOSS IS THERE (02/12 — him: *"sinto que os efeitos de ataque estão bons, mas sinto falta de sons de bosses em cada luta. Eu joguei
 * sem a trilha e me senti bem solitário, sem emoção, é um monte de efeito sendo usado"*). Measured without the music: in the first phase
 * of every fight nothing of the boss sounds for 37–62 % of the time, and everything that does is an attack. Pure: no Phaser, no audio
 * (`PresencaDoChefe.ts` plays what this says). Four layers, each with its job:
 *
 *  1. THE BED (`leito`): her breath, her engine — always, while she is on screen. Tonal and continuous, the opposite of the attacks, so the
 *     two are told apart (Murch: five layers hold when they are of different kinds; two and a half when they are of the same).
 *  2. THE CALL (`chama`): what she says in the SILENCES between the attacks, never over one, never the same one twice.
 *  3. THE PAIN (`dor`): the fight is heard turning — at 75, 50 and 25 % of each form's life.
 *  4. THE PLACE (`lugar`): what answers her from afar.
 *
 * Her bed gives way while an attack is being read and comes back in the gap: the attack owns the moment, she owns the silence. What she SAYS
 * (2, 3 and the voices) gives way to nobody: while it lasts, the rest steps down for it (`ABRE` in `mixagem.ts`, 03/12).
 */
export type QuemFala = 'torre' | 'torreAr' | 'capitania' | 'capitaniaFuria' | 'serpenteChega' | 'serpente3' | 'serpente2' | 'serpente1' | 'enguia' | 'guardiao' | 'besta' | 'bestaBreu';

/** What a boss tells the sound about herself, every frame (`StageBoss.voz`). */
export interface VozDoChefe {
  quem: QuemFala;
  x: number;
  /** the life of the form that is taking the hits (0–1) */
  vida: number;
  /** false = a scripted beat has the floor (the entrance, a take-off): the bed stays, she says nothing new */
  livre: boolean;
  /** × on the bed: how near she is (the Beast off the screen, in the walls) */
  perto?: number;
}

export interface Presenca {
  leito: readonly { nome: string; nivel: number; taxa?: number }[];
  chama?: { nomes: readonly string[]; espera: readonly [number, number]; primeira: number };
  dor?: readonly string[];
  /**
   * THE CONVERSATION (02/12, the Serpent — him: *"sons de dragoes, algo se comunicando entre eles"*): what is said one after the other, `em` s
   * from the first. An attack in the middle does not end it: the next line waits for the gap (and is given up after `FALA.esperaFala`).
   */
  conversas?: readonly (readonly { nome: string; em: number }[])[];
  /** what is heard when this voice takes the floor, `em` s after (a list = one of them, another each fight) */
  chega?: readonly { nome: string | readonly string[]; em: number }[];
  lugar?: { nomes: readonly string[]; espera: readonly [number, number]; primeira: number };
}

const P = 'presenca.';
/** THE VOICES (02/12): what each one SAYS — the announcement, the fight, the rage, the death (`scripts/_som/_sintetizar-vozes.py`) */
const V = 'voz.';
const fala = (...f: [string, number][]): { nome: string; em: number }[] => f.map(([n, em]) => ({ nome: `${V}serpente.${n}`, em }));
const TORRE = { nomes: [`${P}torre.chama1`, `${P}torre.chama2`], dor: [`${P}torre.dor1`, `${P}torre.dor2`] };
const SERP_DOR = [`${P}serpente.dor1`, `${P}serpente.dor2`];
const CASCO = { nomes: [`${P}capitania.gemido1`, `${P}capitania.gemido3`].map((n) => `${n}Longe`), espera: [17, 28], primeira: 9 } as const;

export const PRESENCAS: Record<QuemFala, Presenca> = {
  // F1 — a machine that counts: a relay on the beat of her own fan, a sonar looking for you, the colony's siren behind her
  torre: {
    leito: [{ nome: `${P}torre.leito`, nivel: 1 }],
    // her horn first: the announcement
    chega: [{ nome: [`${V}torre.anuncio`, `${V}torre.anuncio3`], em: 0.7 }],
    chama: { nomes: [...TORRE.nomes, `${V}torre.luta1`, `${V}torre.luta4`, `${V}torre.luta2`, `${V}torre.luta5`, `${V}torre.luta3`], espera: [6, 10], primeira: 12 }, dor: TORRE.dor,
    lugar: { nomes: [`${P}torre.sirene`], espera: [24, 38], primeira: 8 },
  },
  torreAr: {
    leito: [{ nome: `${P}torre.leito`, nivel: 0.85, taxa: 1.122 }],
    // up there, after the rage of the take-off, she announces herself again: another call, longer (`raiva` is hers, in `Boss`)
    chega: [{ nome: `${V}torre.anuncio2`, em: 9 }],
    chama: { nomes: [TORRE.nomes[1], `${V}torre.luta1`, `${V}torre.luta4`, `${V}torre.luta2`, `${V}torre.luta5`, `${V}torre.luta3`], espera: [5, 8], primeira: 17 }, dor: TORRE.dor,
    lugar: { nomes: [`${P}torre.sirene`], espera: [20, 32], primeira: 8 },
  },
  // F2 — a warship: the pistons, the hull groaning in the silences; her horn, and one of the dead fleet answering it
  capitania: {
    leito: [{ nome: `${P}capitania.leito`, nivel: 1 }],
    // (03/12: her bridge gives orders, her turrets turn — a ship with someone in it)
    chega: [{ nome: `${P}capitania.buzina`, em: 1 }, { nome: `${P}capitania.resposta`, em: 6.4 }, { nome: `${V}capitania.ponte1`, em: 7.6 }],
    chama: { nomes: [`${P}capitania.gemido1`, `${V}capitania.torres`, `${P}capitania.gemido2`, `${V}capitania.ponte2`, `${V}capitania.casco4`, `${V}capitania.ponte1`, `${P}capitania.gemido3`], espera: [7, 11], primeira: 14 },
    dor: [`${P}capitania.dor1`, `${P}capitania.dor2`],
    lugar: { nomes: [`${P}capitania.resposta`], espera: [34, 50], primeira: 30 },
  },
  capitaniaFuria: {
    leito: [{ nome: `${P}capitania.leito`, nivel: 1.1, taxa: 1.189 }],
    chega: [{ nome: `${V}capitania.klaxon`, em: 0.9 }, { nome: `${P}capitania.buzina`, em: 5.2 }],
    chama: { nomes: [`${P}capitania.gemido2`, `${V}capitania.ponte2`, `${V}capitania.torres`, `${P}capitania.gemido1`, `${V}capitania.casco4`, `${V}capitania.ponte1`], espera: [6, 9], primeira: 11 },
    dor: [`${P}capitania.dor1`, `${P}capitania.dor2`],
    lugar: { nomes: [`${P}capitania.resposta`], espera: [26, 40], primeira: 7 },
  },
  // under the hull, before she breaks out: it groans where she passes, and something answers from below
  serpenteChega: { leito: [], chega: [{ nome: `${P}capitania.gemido3Longe`, em: 0.2 }, { nome: `${P}serpente.chamaVerde1Longe`, em: 2.3 }, { nome: `${P}capitania.gemido1Longe`, em: 3.4 }] },
  // F3 — three throats, three breaths out of step. A head that dies takes hers with it, and the others mourn: the fight empties
  serpente3: {
    leito: [{ nome: `${P}serpente.ciano`, nivel: 0.8 }, { nome: `${P}serpente.verde`, nivel: 0.8 }, { nome: `${P}serpente.laranja`, nivel: 0.8 }],
    chega: fala(['chegada', 0.8]),
    // one asks, one answers, one orders; the seal closes
    conversas: [fala(['ciano1', 0], ['verde1', 1.9], ['laranja1', 3.4]), fala(['verde2', 0], ['ciano2', 2.3], ['laranja2', 4.2]), fala(['ciano2', 0], ['verde1', 1.9], ['selo', 3.5]), fala(['conversa', 0]), fala(['conversa2', 0]), fala(['conversa3', 0])],
    chama: { nomes: ['Ciano1', 'Verde1', 'Laranja1', 'Ciano2', 'Verde2', 'Laranja2'].map((n) => `${P}serpente.chama${n}`), espera: [6, 10], primeira: 9 },
    dor: SERP_DOR, lugar: CASCO,
  },
  serpente2: {
    leito: [{ nome: `${P}serpente.verde`, nivel: 0.95, taxa: 1.06 }, { nome: `${P}serpente.laranja`, nivel: 0.95, taxa: 1.06 }],
    chega: [{ nome: `${P}serpente.luto`, em: 1.5 }, { nome: [`${V}serpente.raiva`, `${V}serpente.raiva2`], em: 7.5 }],
    conversas: [fala(['verde1', 0], ['laranja1', 1.6]), fala(['verde2', 0], ['laranja2', 2.3], ['selo', 4.4]), fala(['conversa2', 0]), fala(['conversa3', 0])],
    chama: { nomes: ['Verde1', 'Laranja1', 'Verde2', 'Laranja2'].map((n) => `${P}serpente.chama${n}`), espera: [6, 9], primeira: 11 },
    dor: SERP_DOR, lugar: CASCO,
  },
  serpente1: {
    leito: [{ nome: `${P}serpente.laranja`, nivel: 1.15, taxa: 1.14 }],
    // (the last one: not the rage of two, a scream)
    chega: [{ nome: `${P}serpente.luto`, em: 1.5 }, ...fala(['grito', 7.5])],
    // she calls, and waits: nobody answers
    conversas: [fala(['laranja1', 0], ['laranja2', 4.6]), fala(['selo', 0])],
    chama: { nomes: [`${P}serpente.chamaLaranja1`, `${P}serpente.chamaLaranja2`], espera: [5, 8], primeira: 11 },
    dor: SERP_DOR, lugar: CASCO,
  },
  // under the hull, a song
  enguia: {
    leito: [{ nome: `${P}enguia.leito`, nivel: 1 }],
    chega: [{ nome: `${V}enguia.rugido`, em: 0.9 }],
    chama: { nomes: [`${P}enguia.canto1`, `${V}enguia.rosnado1`, `${P}enguia.canto2`, `${V}enguia.rosnado2`, `${V}enguia.rosnado3`, `${V}enguia.rosnado4`, `${V}enguia.rosnado5`], espera: [6, 10], primeira: 7 },
    lugar: CASCO,
  },
  // F4 — something in pain inside an armour, on a leash. (And what is inside it, scratching to get out: `DENTRO`)
  guardiao: {
    leito: [{ nome: `${P}guardiao.leito`, nivel: 1 }],
    chega: [{ nome: [`${V}guardiao.urro`, `${V}guardiao.urro2`, `${V}guardiao.urro3`], em: 1.2 }],
    chama: { nomes: [`${V}guardiao.corpo1`, `${P}guardiao.gemido1`, `${V}guardiao.corpo2`, `${P}guardiao.cabo`, `${V}guardiao.corpo3`, `${P}guardiao.gemido2`, `${V}guardiao.corpo5`, `${V}guardiao.corpo4`, `${V}guardiao.corpo6`, `${V}guardiao.urro`], espera: [5, 9], primeira: 7 },
    dor: [`${P}guardiao.dor1`, `${P}guardiao.dor2`],
    lugar: { nomes: ['fx.f4.fornalha'], espera: [14, 24], primeira: 8 },
  },
  // out of the shell, hunting: a wet breath, and what stalks you between the attacks
  besta: {
    leito: [{ nome: `${P}besta.leito`, nivel: 1 }],
    // she SPEAKS (him: *"como alguns chefoes falam com os jogadores em jogos arcade, mas é uma lingua desconhecida"*): the taunts here; the
    // lines tied to what she does (the thirst, the leap, the eyes, the heart) are said by her, in `Predador`
    chega: [{ nome: `${V}besta.chega`, em: 1.4 }],
    chama: { nomes: [`${V}besta.provoca1`, `${P}besta.espreita1`, `${V}besta.provoca2`, `${V}besta.provoca3`, `${P}besta.espreita2`, `${V}besta.provoca4`, `${V}besta.provoca6`, `${P}besta.espreita3`, `${V}besta.provoca5`, `${V}besta.provoca7`, `${V}besta.provoca9`], espera: [5, 9], primeira: 8 },
    dor: [`${P}besta.dor1`, `${P}besta.dor2`],
  },
  // the dark belongs to the whispers and the heart: only her breath, close
  bestaBreu: { leito: [{ nome: `${P}besta.leito`, nivel: 0.45, taxa: 0.9 }], chega: [{ nome: `${V}besta.breu`, em: 5.5 }], chama: { nomes: [`${V}besta.breu`], espera: [17, 26], primeira: 20 }, dor: [`${P}besta.dor1`, `${P}besta.dor2`] },
};

/** The Guardian under this life: what is inside him answers too (he dies, and the Beast comes out). */
export const DENTRO = { nome: `${P}guardiao.dentro`, vida: 0.45 } as const;

/** a bed breathes on its own: ± dB, and how long (s) each way takes (03/12: it was a loop standing still) */
export const VIVO = { deriva: 3, cada: [4, 9] as const } as const;
/** which bosses each stage brings the sounds of (`Som.trazer`) */
export const CHEFES_DA_FASE: Record<number, readonly string[]> = { 1: ['torre'], 2: ['capitania'], 3: ['serpente', 'enguia', 'capitania'], 4: ['guardiao', 'besta'] };

export const FALA = {
  /** × on the whole layer while an attack of hers is being read; ms down, ms back */
  cede: 0.5, desceMs: 120, voltaMs: 700,
  /** s without an attack before she may speak */
  silencio: 0.55,
  /** ms: a voice that takes the floor, one that loses it (a head dying: her breath stops) */
  entraMs: 1800, saiMs: 450,
  marcas: [0.75, 0.5, 0.25] as const,
  /** the last stretch: the bed faster and louder, the calls closer together */
  fim: { vida: 0.35, taxa: 1.07, nivel: 1.15, espera: 0.65 },
  /** s after a pain before a call */
  depoisDaDor: 3,
  /** s a line of a conversation waits for its gap before it is given up */
  esperaFala: 7,
  /** how often a call is a whole conversation, where there is one */
  conversa: 0.65,
  /** × the shortest wait: the least silence after anything she says */
  respiro: 0.5,
  /** s between two pains */
  entreDores: 2.5,
} as const;

export interface Ordem {
  /** the loops that must be sounding now */
  leitos: { nome: string; nivel: number; taxa: number }[];
  /** × on the layer */
  cede: number;
  tocar: string[];
  /** the first of `tocar` cuts what she was still saying (another voice took the floor) */
  corta: boolean;
}

type Rnd = () => number;
const entre = (rnd: Rnd, [a, b]: readonly [number, number]): number => a + (b - a) * rnd();

export class FalaDoChefe {
  private quem: QuemFala | null = null;
  /** s since the fight began, and since this voice took the floor */
  private relogio = 0;
  private t = 0;
  private quieto = 0;
  private proxima = Infinity;
  private lugarEm = Infinity;
  private pendentes: { nome: string; em: number; corta: boolean }[] = [];
  /** what is left of the conversation: each line so many s after the one before it */
  private fila: { nome: string; depois: number }[] = [];
  private falouEm = -Infinity;
  private readonly sacolas = new Map<string, string[]>();
  private marca = 0;
  private doeuEm = -Infinity;
  private readonly ultimos = new Map<string, string>();
  private readonly rnd: Rnd;

  constructor(rnd: Rnd) {
    this.rnd = rnd;
  }

  private sorteia(grupo: string, nomes: readonly string[]): string {
    // a BAG: each one is heard before any comes back, and a new bag never opens with the last of the old one
    const chave = `${grupo}:${this.quem}`;
    const ultimo = this.ultimos.get(grupo);
    let saco = (this.sacolas.get(chave) ?? []).filter((n) => nomes.includes(n));
    if (!saco.length) saco = [...nomes];
    const opcoes = saco.length > 1 || nomes.length === 1 ? saco.filter((n) => n !== ultimo || nomes.length === 1) : saco;
    const n = opcoes[Math.min(opcoes.length - 1, Math.floor(this.rnd() * opcoes.length))];
    this.sacolas.set(chave, saco.filter((x) => x !== n));
    this.ultimos.set(grupo, n);
    return n;
  }

  /** One frame: `ataque` = an attack of hers is sounding; `falando` = a line of hers still is (two voices never cover each other). */
  passo(dt: number, voz: VozDoChefe | null, ataque: boolean, falando = false): Ordem {
    const tocar: string[] = [];
    if (!voz) {
      this.quem = null;
      this.pendentes = [];
      this.fila = [];
      return { leitos: [], cede: 1, tocar, corta: false };
    }
    const p = PRESENCAS[voz.quem];
    if (voz.quem !== this.quem) {
      this.quem = voz.quem;
      this.t = 0;
      this.quieto = 0;
      this.marca = FALA.marcas.filter((m) => voz.vida <= m).length;
      this.proxima = p.chama?.primeira ?? Infinity;
      this.lugarEm = p.lugar?.primeira ?? Infinity;
      this.pendentes = (p.chega ?? []).map((c, i) => ({ corta: i === 0, nome: typeof c.nome === 'string' ? c.nome : c.nome[Math.min(c.nome.length - 1, Math.floor(this.rnd() * c.nome.length))], em: c.em }));
      this.fila = [];
    }
    this.t += dt;
    this.relogio += dt;
    this.quieto = ataque ? 0 : this.quieto + dt;
    // the conversation goes on in the gaps
    if (this.fila.length) {
      const passou = this.t - this.falouEm;
      if (passou > this.fila[0].depois + FALA.esperaFala) this.fila = [];
      else if (passou >= this.fila[0].depois && this.quieto >= FALA.silencio / 2) {
        tocar.push(this.fila.shift()!.nome);
        this.falouEm = this.t;
        this.proxima = Math.max(this.proxima, this.t + 3);
      }
    }
    let corta = false;
    this.pendentes = this.pendentes.filter((c) => {
      if (this.t < c.em) return true;
      // (the first words of who takes the floor cut the old ones short; what comes after waits for them, a little)
      if (!c.corta && falando && this.t < c.em + FALA.esperaFala / 2) return true;
      corta ||= c.corta;
      if (c.corta) tocar.unshift(c.nome);
      else tocar.push(c.nome);
      return false;
    });
    // the silence after a line is hers too: the wait for the next call counts from the end of this one
    if (falando && p.chama) this.proxima = Math.max(this.proxima, this.t + p.chama.espera[0] * FALA.respiro);
    const fim = voz.vida <= FALA.fim.vida;
    // the pain: each mark once, whatever the size of the hit that crossed it
    const cruzadas = FALA.marcas.filter((m) => voz.vida <= m).length;
    // (a roar of hers already answering the blow — the Guardian's, at each step — is her pain)
    if (cruzadas > this.marca && p.dor && !falando && this.relogio - this.doeuEm >= FALA.entreDores) {
      this.doeuEm = this.relogio;
      tocar.push(this.sorteia('dor', p.dor));
      this.proxima = Math.max(this.proxima, this.t + FALA.depoisDaDor);
    }
    this.marca = Math.max(this.marca, cruzadas);
    if (p.chama && voz.livre && this.t >= this.proxima && this.quieto >= FALA.silencio && !falando && !this.fila.length) {
      const nomes = voz.quem === 'guardiao' && voz.vida <= DENTRO.vida ? [...p.chama.nomes, DENTRO.nome] : p.chama.nomes;
      let dura = 0;
      if (p.conversas && this.rnd() < FALA.conversa) {
        const k = this.sorteia('conversa', p.conversas.map((_, i) => String(i)));
        const c = p.conversas[Number(k)];
        tocar.push(c[0].nome);
        this.fila = c.slice(1).map((f, i) => ({ nome: f.nome, depois: f.em - c[i].em }));
        this.falouEm = this.t;
        dura = c[c.length - 1].em;
      } else tocar.push(this.sorteia('chama', nomes));
      this.proxima = this.t + dura + entre(this.rnd, p.chama.espera) * (fim ? FALA.fim.espera : 1);
    }
    if (p.lugar && this.t >= this.lugarEm) {
      tocar.push(this.sorteia('lugar', p.lugar.nomes));
      this.lugarEm = this.t + entre(this.rnd, p.lugar.espera);
    }
    const k = (fim ? FALA.fim.nivel : 1) * (voz.perto ?? 1);
    const r = fim ? FALA.fim.taxa : 1;
    return { leitos: p.leito.map((l) => ({ nome: l.nome, nivel: Math.min(1.5, l.nivel * k), taxa: (l.taxa ?? 1) * r })), cede: ataque ? FALA.cede : 1, tocar, corta };
  }
}
