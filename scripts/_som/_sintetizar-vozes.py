# THE BOSSES' VOICES (02/12, him, with the presence approved: *"Quero que faça um pequeno conjunto de 'vozes' para os chefoes [...] elas não são
# necessariamente vozes, mas sons caracteristicos de cada chefão"*). The announcement, the variations of the fight, the rage, the death:
#   THE TOWER   *"parecido com o som dos tripods do filme war of the worlds de 2005. Algo anunciando"* — that horn was ONE didgeridoo through
#               processors ("a solo instrument", its maker says, better than 50 sounds). Here one is built: the lips, the tube, the player's
#               mouth moving, the growl he sings into it — in D, the stage's key. One instrument for everything she says.
#   THE SERPENT *"Sons de dragoes, algo se comunicando entre eles, algo que marque quem escuta"* — three throats with words of their own: one
#               asks, one answers, one orders; and a SEAL, three notes falling together, always the same, that closes what they say.
#   THE EEL     *"pode ter algum rosnado extra, como o T-Rex tem seu rosnado"* — an alligator under, a snarl in the middle, a squeal on top.
#   THE GUARDIAN *"barulhos bio mecanicos, sons de algo grande"* — pistons, a ratchet, steam and wet flesh; a roar through a steel throat.
#   THE BEAST   *"grite ou fale coisas [...] numa lingua desconhecida"* — lines in a language that does not exist (`assets/raw/sons/voz-besta`:
#               a CC0 voice with an angry and a whispering style reading `_frases.json`), and the mouth of that speech put on the growl of a
#               bison and an alligator: the animal articulates. A second voice a fifth under; the whisper is breath.
#   python scripts/_som/_sintetizar-vozes.py <pasta-saida> [prefixo]
import importlib.util, os, subprocess, sys
import numpy as np
from scipy import signal
from scipy.io import wavfile
_e = importlib.util.spec_from_file_location('presenca', os.path.join(os.path.dirname(__file__), '_sintetizar-presenca.py'))
P = importlib.util.module_from_spec(_e); _e.loader.exec_module(P)
SR, ler, n1, rms1, lento, dobra, lp, hp, bp, formantes, sat, env, suave, sala, por, fechar, metal, ruido_de, garganta = (P.SR, P.ler, P.n1, P.rms1, P.lento, P.dobra, P.lp, P.hp, P.bp, P.formantes, P.sat, P.env, P.suave, P.sala, P.por, P.fechar, P.metal, P.ruido_de, P.garganta)
trecho, VAPOR, LAMA = P._trecho, P.VAPOR, P.LAMA
rng = np.random.default_rng(19)
S = {}
def curva(n, pts):
    x = np.linspace(0, n / SR, n); y = np.interp(x, [p[0] for p in pts], [p[1] for p in pts]); k = int(.035 * SR); return np.convolve(np.pad(y, (k, k), mode='edge'), np.ones(2 * k + 1) / (2 * k + 1), mode='valid')

# ─── THE INSTRUMENT OF THE TOWER ───────────────────────────────────────────────────────────────────────────────────────────────
def varre(x, hz, q):
    """a resonance that MOVES (the player's mouth): a state-variable filter following `hz`"""
    f = 2 * np.sin(np.pi * np.clip(hz, 60, 5000) / (SR * 2)); lo = b = 0.0; y = np.empty(len(x)); d = 1 / q
    for i in range(len(x)):
        for _ in (0, 1): lo += f[i] * b; hi = x[i] - lo - d * b; b += f[i] * hi
        y[i] = b
    return y
def didge(dur, nota, boca, rugido, forca, sujo=8):
    """`nota` Hz (the lips), `boca` Hz (the mouth), `rugido` 0–1 (the voice sung into the tube), `forca` 0–1: curves of (s, value)"""
    n = int(dur * SR); f = curva(n, nota) * (1 + .004 * lp(rng.standard_normal(n), 14) * 25); ph = 2 * np.pi * np.cumsum(f) / SR
    lab = np.maximum(0, np.sin(ph)) ** 3 + .5 * signal.sawtooth(ph, .12) + .015 * rng.standard_normal(n)   # the lips: short puffs, some air
    g = curva(n, rugido); voz = np.sin(ph * 1.4992) * .45 + np.sin(ph * .4994) * .7                          # what the player sings against it: a fifth over, an octave under (slowly beating)
    x = lab * (1 + g * .75 * voz); m = curva(n, boca)
    tubo = formantes(x, [(73 * 2.8, 5, 7), (73 * 4.9, 5, 6), (73 * 7.2, 6, 5)]); y = .7 * rms1(tubo) + .85 * rms1(varre(x, m, 5)) + .5 * rms1(varre(x, m * 2.35, 7))
    casco = y.copy()                                                                                       # the machine's own body: a steel shell ringing with it
    for d, a in ((.0031, .42), (.0053, .34), (.0117, .26)): k = int(d * SR); casco[k:] += a * casco[:-k]
    return n1(hp(sat(rms1(casco, .22), sujo), 42) * curva(n, forca))
def cidade(x, mist=.55): y = por(x.copy(), lp(x, 1500), .38, .28); y = por(y, lp(x, 900), .83, .16); return sala(n1(y), 2.6, mist * .7, 2000, .05)
RE, FA, LA = 73.42, 87.31, 110.0
S['voz.torre.anuncio'] = lambda: cidade(por(didge(2.3, [(0, 58), (.28, RE), (1.8, RE), (2.3, 66)], [(0, 300), (.5, 900), (1.4, 620), (2.3, 260)], [(0, .9), (.5, .35), (2.3, .8)], [(0, 0), (.09, .7), (.4, 1), (1.9, .9), (2.3, 0)]),
    didge(4.0, [(0, RE), (.55, RE), (.78, LA), (2.7, LA), (3.4, FA), (4.0, 62)], [(0, 280), (.6, 500), (1.1, 1500), (2.4, 1000), (4.0, 240)], [(0, .6), (.9, .25), (2.6, .5), (4, 1)], [(0, 0), (.1, .8), (.7, .9), (1, 1), (3.0, .95), (4.0, 0)], 11), 2.65))
S['voz.torre.luta1'] = lambda: cidade(didge(1.5, [(0, 60), (.16, RE), (1.1, RE), (1.5, 68)], [(0, 320), (.35, 1100), (1.5, 300)], [(0, .9), (.3, .3), (1.5, .8)], [(0, 0), (.06, .9), (.3, 1), (1.1, .9), (1.5, 0)]), .4)
S['voz.torre.luta2'] = lambda: cidade(por(didge(.85, [(0, 62), (.1, RE), (.85, RE)], [(0, 400), (.4, 800), (.85, 320)], [(0, .7), (.85, .6)], [(0, 0), (.05, 1), (.6, .9), (.85, 0)]), didge(1.35, [(0, 78), (.12, FA), (.9, FA), (1.35, 70)], [(0, 500), (.4, 1400), (1.35, 300)], [(0, .4), (1.35, .9)], [(0, 0), (.06, 1), (.9, .9), (1.35, 0)]), .98), .4)
S['voz.torre.luta3'] = lambda: cidade(didge(2.0, [(0, LA), (.5, LA), (1.3, RE), (2.0, 55)], [(0, 1300), (.8, 700), (2, 220)], [(0, .2), (1, .7), (2, 1)], [(0, 0), (.08, 1), (1.3, .9), (2, 0)]), .4)
S['voz.torre.raiva'] = lambda: cidade(didge(3.6, [(0, RE), (.5, LA), (1.5, 116.5), (2.6, 146.8), (3.2, 146.8), (3.6, 120)], [(0, 400), (.8, 1500), (2.4, 2300), (3.6, 700)], [(0, .5), (1, .9), (2.6, 1), (3.6, 1)], [(0, 0), (.06, 1), (3.1, 1), (3.6, 0)], 15) * (.72 + .28 * np.sign(np.sin(2 * np.pi * 8.5 * np.arange(int(3.6 * SR)) / SR))), .5)
def _morteTorre():
    d = 5.2; y = didge(d, [(0, LA), (.7, LA), (2.2, RE), (3.6, 48), (5.2, 27)], [(0, 1400), (1.5, 800), (3.5, 350), (5.2, 160)], [(0, .6), (2, .9), (5.2, 1)], [(0, 0), (.08, 1), (2.6, .95), (4.4, .6), (5.2, 0)], 11); t = np.arange(len(y)) / SR
    falha = np.ones(len(y)); i = int(1.9 * SR)
    while i < len(y): k = int(rng.uniform(.02, .07 + .10 * i / len(y)) * SR); falha[i:i + k] = .08; i += k + int(rng.uniform(.10, .34) * SR)
    return cidade(y * np.convolve(falha, np.ones(220) / 220, 'same'), .6)
S['voz.torre.morte'] = _morteTorre

# ─── THE THREE THROATS ─────────────────────────────────────────────────────────────────────────────────────────────────────────
GROU, BOCA, CORVO = 'yell-YELLFLBCSACR20075171', 'yell-DragonsMouth', 'yell-RavenBlackSandBasin'
BIS, JAC, URSO, ALCE = 'nri-BisonYELL', 'nri-AlligatorEVER1', 'yell-YELLgrizzlyC20160626SM303143', 'yell-ElkBugle1'
def junta(ps, seg=1.3, mist=.32, corte=3600): return P._voz(ps, seg, mist, corte)
def estalos(dur, de, ate, corpo, sem):
    """a croak: separate knocks in a big throat, faster or slower along it"""
    r = np.random.default_rng(sem); y = np.zeros(int((dur + .3) * SR)); t = 0.0
    while t < dur: k = int(.05 * SR); c = rms1(r.standard_normal(k) * np.exp(-np.arange(k) / (.006 * SR)), .3); y = por(y, c, t, 1 - .35 * t / dur); t += 1 / (de + (ate - de) * t / dur) * r.uniform(.88, 1.12)
    return n1(sat(rms1(formantes(y, corpo), .15), 12))
cia = lambda a, b, r, x=40: trecho(GROU, a, b, r, 10, [(523, 3, 7), (1180, 3, 7), (2100, 4, 5)], x, .02, .25)
S['voz.serpente.ciano1'] = lambda: junta([(cia(9.1, 10.2, [.5, .66, .86]), 0, 1), (trecho(ALCE, 3.0, 3.7, [.4, .62], 8, [(784, 3, 6)], 0, .05, .2), .9, .6)])          # it asks: up at the end
S['voz.serpente.ciano2'] = lambda: junta([(cia(11.5, 12.1, [.7, .58]), 0, .9), (cia(9.5, 10.6, [.55, .8, .95]), .75, 1)])
S['voz.serpente.verde1'] = lambda: junta([(estalos(1.1, 34, 15, [(196, 3, 9), (470, 3, 10), (1000, 3, 8)], 3), 0, 1), (trecho(JAC, 7.9, 9.4, [1.5, 1.1], 22, [(196, 3, 7), (620, 3, 8)], 0, .1, .4), .35, .8)])        # it answers: down
S['voz.serpente.verde2'] = lambda: junta([(estalos(.45, 22, 30, [(233, 3, 9), (560, 3, 10), (1200, 3, 8)], 5), 0, .9), (estalos(.9, 30, 12, [(175, 3, 9), (420, 3, 10), (900, 3, 8)], 6), .6, 1), (trecho(CORVO, 7.4, 8.6, [.34, .3], 10, [(470, 3, 7)], 0), .55, .35)])
lar = lambda a, b, r, x=0: trecho(BIS, a, b, r, 14, [(131, 3, 6), (392, 3, 8), (980, 3, 7)], x, .02, .3)
S['voz.serpente.laranja1'] = lambda: junta([(lar(3.3, 4.05, [.72, .6]), 0, .9), (lar(.9, 2.1, [.62, .5, .4], 46), .85, 1), (trecho(BOCA, 47.4, 48.3, [.8, .6], 12, [(262, 3, 7), (700, 3, 7)], 0), .85, .6)], 1.5)          # it orders: two blows
S['voz.serpente.laranja2'] = lambda: junta([(lar(.9, 2.15, [.5, .64, .42], 34), 0, 1), (trecho(BOCA, 43.9, 45.2, [.7, .55], 12, [(262, 3, 7), (700, 3, 7)], 0), .1, .7)], 1.5)
def _selo(fim=0.0):
    """THE SEAL: C — A flat — F, the three together, each in its octave; the last note held and rough. What you remember of them."""
    y = np.zeros(SR); notas = [(0, 1.0, .62), (.72, .7937, .62), (1.44, .6674, 1.9 + fim)]
    for t, r, d in notas:
        v = ler(ALCE, 3.6, 5.0, 12); k = 523.25 / 1978 * r; a = dobra(v, [k * .94, k, k]); m = int(d * SR); a = np.resize(a, m) if len(a) < m else a[:m]
        g = dobra(ler(BIS, .95, 2.1, 12), [196 / 174 * r * .95, 196 / 174 * r]); g = np.concatenate([g] * int(np.ceil(m / len(g))))[:m]; b = dobra(ler('nri-WolfDENA', .5, 2.4, 14), [130.8 / 400 * r, 130.8 / 400 * r]); b = np.resize(b, m)
        ult = r < .7; e = suave(m, .035, .12 if not ult else 1.1)
        y = por(y, rms1(sat(rms1(formantes(a, [(1046 * r, 3, 5)]), .2), 8)) * e, t, .75); y = por(y, rms1(garganta(sat(rms1(formantes(g, [(392 * r, 3, 7), (980, 3, 6)]), .2), 14), 44, .4)) * e, t, 1); y = por(y, rms1(sat(b, 6)) * e, t, .6)
    return sala(n1(y), 2.4, .5, 3000, .04)
S['voz.serpente.selo'] = _selo
S['voz.serpente.chegada'] = lambda: por(junta([(lar(.9, 2.15, [.46, .62, .5], 40), 0, 1), (cia(9.1, 11.0, [.5, .7, .6]), .25, .8), (trecho(BOCA, 46.2, 48.3, [.75, .6], 14, [(262, 3, 7), (700, 3, 7)], 0), 0, .8)], 1.4) * .9, _selo() , 2.0, 1)
S['voz.serpente.raiva'] = lambda: junta([(trecho(URSO, 9.3, 11.6, [.8, 1.0, .7], 16, [(392, 2, 6), (1200, 3, 7)], 62, .01, .5), 0, 1), (cia(9.1, 11.0, [.9, 1.15, .8], 70), .05, .8), (lar(.9, 2.1, [.7, .8, .5], 50), .02, .9)], 1.6)

# ─── THE EEL'S GROWL ───────────────────────────────────────────────────────────────────────────────────────────────────────────
def gorgolejo(dur, sem): w = ler(LAMA, 30 + sem * 7, 30 + sem * 7 + dur * .9, 8); return rms1(sat(formantes(hp(lento(w, .9), 160), [(300, 3, 9), (720, 3, 8)]), 10)) * env(int(len(w) / .9), [(0, 0), (.2, 1), (.8, .8), (1, 0)])[:int(len(w) / .9)]
def rosnado(ja, jb, rj, ua, ub, ru, rug, sem): return junta([(trecho(JAC, ja, jb, rj, 22, [(98, 3, 5), (262, 3, 9), (560, 3, 8)], 27, .12, .5), 0, 1), (trecho(URSO, ua, ub, ru, 14, [(330, 3, 7), (880, 3, 7), (1700, 4, 6)], rug, .1, .5), .12, .9), (gorgolejo(1.6, sem), .3, .45)], 1.4, .34)
S['voz.enguia.rosnado1'] = lambda: rosnado(7.9, 10.4, [1.25, 1.05, .9], 9.3, 11.4, [.7, .86, .66], 33, 0)
S['voz.enguia.rosnado2'] = lambda: rosnado(15.2, 17.5, [1.0, 1.2, .95], 25.6, 27.4, [.62, .74, .6], 29, 1)
S['voz.enguia.rosnado3'] = lambda: rosnado(22.2, 24.3, [1.4, 1.1, 1.0], 47.4, 49.2, [.8, .95, .7], 38, 2)
def _rugido(fim):
    guincho = trecho('yell-ElkBugle2', 2.4, 4.7, [.75, 1.12, 1.05, .6], 14, [(1400, 2, 7), (2600, 3, 6)], 58, .05, .6); peito = trecho(JAC, 7.9, 10.4, [1.5, 1.3, .95], 24, [(110, 3, 6), (300, 3, 9), (640, 3, 8)], 30, .03, .7); fera = trecho(URSO, 25.0, 28.2, [.9, 1.05, .8], 16, [(392, 2, 7), (1050, 3, 7)], 48, .03, .8)
    ps = [(peito, 0, 1), (fera, .04, 1), (guincho, .18, .8), (gorgolejo(1.8, 3), 1.8, .5)]
    if fim: c = 130.8 / 177; ps += [(trecho('atlblue_512_64_0-50_10x', 8.8, 12.3, [c, c * .95, c * .7], 14, [(262, 4, 8), (523, 3, 7)], 0, .5, 1.5), 2.3, .95)]
    return junta(ps, 2.4 if fim else 1.8, .42)
S['voz.enguia.rugido'] = lambda: _rugido(False)
S['voz.enguia.morte'] = lambda: _rugido(True)

# ─── THE GUARDIAN'S BODY ───────────────────────────────────────────────────────────────────────────────────────────────────────
def vapor(dur, corte=3800): x = ruido_de(VAPOR, max(1.3, dur))[:int(dur * SR)]; n = len(x); return rms1(lp(hp(x, 500), corte)) * env(n, [(0, 0), (.03, 1), (.3, .5), (1, 0)])
def pistao(dur, a, b):
    n = int(dur * SR); f = np.interp(np.linspace(0, 1, n), [0, .15, .85, 1], [a, b, b * 1.05, a]); ph = 2 * np.pi * np.cumsum(f) / SR; return rms1(formantes(lp(signal.sawtooth(ph) + .6 * signal.sawtooth(ph * 2.01) + .25 * rng.standard_normal(n), 2400), [(349, 3, 8), (880, 3, 9), (2100, 3, 8)])) * env(n, [(0, 0), (.06, 1), (.9, .9), (1, 0)])
def catraca(n, de, ate, r):
    """a ratchet as tall as a building: teeth that fall one by one"""
    y = np.zeros(SR); t = 0.0
    for k in range(n): y = por(y, lp(metal(k % 4, r * (1 + .03 * (k % 3))), 4600)[:int(.4 * SR)], t, .7 + .3 * (k == n - 1)); t += de + (ate - de) * k / max(1, n - 1)
    return n1(y)
def carne(dur, a): w = ler(LAMA, a, a + dur, 8); y = rms1(sat(formantes(hp(lento(w, .8), 120), [(220, 3, 8), (700, 3, 9), (1700, 3, 8)]), 10)); return y * suave(len(y), .15, .4)
gem = lambda a, b, r: trecho('tremorx16', a, b, r, 12, [(175, 4, 7), (440, 4, 8), (1050, 3, 7)], 0, .25, .5)
S['voz.guardiao.corpo1'] = lambda: junta([(pistao(1.5, 40, 87), 0, .8), (catraca(5, .30, .20, .5), .15, .9), (carne(1.6, 12), .4, .6), (vapor(1.1), 1.5, .5), (sat(lp(metal(4, .5), 3600), 12), 1.5, 1)], 1.6, .4)
S['voz.guardiao.corpo2'] = lambda: junta([(gem(44.6, 47.4, [1.1, .85]), 0, 1), (carne(2.2, 44), .1, .8), (catraca(3, .5, .35, .38), .5, .8), (vapor(.9), 2.3, .45)], 1.8, .42)
S['voz.guardiao.corpo3'] = lambda: junta([(vapor(1.4), 0, .6), (pistao(.8, 87, 44), .3, .8), (pistao(1.1, 44, 131), 1.15, .9), (carne(1.4, 80), .6, .6), (catraca(7, .11, .16, .62), 1.2, .6), (sat(lp(metal(2, .55), 3600), 12), 2.2, 1)], 1.6, .4)
def aco(x, f=58.27):
    """a steel throat: the cry beaten against a tone and ringing in a pipe"""
    t = np.arange(len(x)) / SR; y = .6 * x + .6 * x * np.sign(np.sin(2 * np.pi * f * t));
    for d, a in ((1 / 174.6, .55), (1 / 233.1, .35)): k = int(d * SR); y[k:] += a * y[:-k]
    return n1(sat(rms1(y, .2), 10))
def _urro(r, fim=False): b = trecho(BIS, .85, 2.15, r, 12, [(175, 3, 6), (523, 3, 7), (1300, 3, 6)], 0, .03, .5); u = trecho(URSO, 9.3, 11.6, [k * 1.35 for k in r], 12, [(440, 3, 6), (1100, 3, 6)], 0, .05, .5); ps = [(aco(b), 0, 1), (aco(u, 43.65), .05, .8), (vapor(1.6), .1, .45), (sat(lp(metal(4, .5), 1800), 6), 0, .6)]; return ps
S['voz.guardiao.urro'] = lambda: junta(_urro([.52, .66, .5]), 1.8, .42)
S['voz.guardiao.raiva'] = lambda: junta([(catraca(6, .16, .06, .55), 0, .8), (pistao(.9, 44, 175), 0, .7)] + [(x, t + .85, g) for x, t, g in _urro([.62, .85, .6])] + [(vapor(1.6, 5000), 2.2, .6)], 1.9, .42)

# ─── THE BEAST SPEAKS ──────────────────────────────────────────────────────────────────────────────────────────────────────────
def frase(*palavras):
    """a line made of WORDS of the others, in another order (a language says its words again): (recording, from, to) and the silence after each"""
    ps = []
    for nome, a, b, pausa in palavras: sr, x = wavfile.read(f'assets/raw/sons/voz-besta/{nome}.wav'); x = signal.resample_poly(x[int(a * sr):int(b * sr)] / 32768, 2, 1); ps += [rms1(x * suave(len(x), .004, .03), .12), np.zeros(int(pausa * SR))]
    return np.concatenate(ps)
def fala(nome):
    if not isinstance(nome, str): return frase(*nome)
    sr, x = wavfile.read(f'assets/raw/sons/voz-besta/{nome}.wav'); x = signal.resample_poly(x / 32768, 2, 1); i = np.nonzero(np.abs(x) > .02)[0]; return x[max(0, i[0] - 600):i[-1] + 3000]
def baixa(x, st):
    """lower by `st` semitones, throat and all, at the same pace"""
    r = 2 ** (st / 12); wavfile.write('_t.wav', SR, (n1(x) * 32000).astype(np.int16))
    b = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '_t.wav', '-af', f'rubberband=pitch={r:.4f}:formant=shifted:transients=crisp', '-f', 'f32le', '-ac', '1', '-'], capture_output=True).stdout; os.remove('_t.wav'); return np.frombuffer(b, dtype=np.float32).astype(float)
def boca(voz, bicho, q=46):
    """the MOUTH of `voz` on the throat of `bicho`: each instant keeps the animal's sound and takes the speech's shape (its vowels, its stops)"""
    N, H = 1536, 256; n = min(len(voz), len(bicho)); V = signal.stft(voz[:n], SR, nperseg=N, noverlap=N - H)[2]; B = signal.stft(bicho[:n], SR, nperseg=N, noverlap=N - H)[2]
    def forma(Z): c = np.fft.irfft(np.log(np.abs(Z) + 1e-6), axis=0); c[q:-q] = 0; return np.exp(np.fft.rfft(c, axis=0).real)
    y = signal.istft(B / forma(B) * forma(V), SR, nperseg=N, noverlap=N - H)[1]; return np.pad(y, (0, max(0, n - len(y))))[:n]
def bicho(dur, gir=.42, rug=41):
    g = fechar(dobra(ler(BIS, .95, 2.05, 12), [gir, gir * 1.04]), max(1.0, min(2.4, 1.05 / gir))); g = np.resize(g, int(dur * SR) + SR); j = np.resize(dobra(ler(JAC, 15.4, 17.2, 10), [1.0, 1.1]), len(g)); return garganta(sat(rms1(g) + .6 * rms1(j) + .03 * rng.standard_normal(len(g)), 8), rug, .5)
def puxa(x, seg=.9, g=.35):
    """the room breathing in before the word (its own echo, backwards)"""
    n = int(seg * SR); ir = rng.standard_normal(n) * np.exp(-5 * np.arange(n) / n); r = signal.fftconvolve(x[:int(.5 * SR)][::-1], lp(ir, 2200))[::-1]; r = n1(r) * np.linspace(0, 1, len(r)) ** 2 * g; k = len(r) - int(.5 * SR); y = np.zeros(k + len(x)); y[:len(r)] += r[:len(y)]; y[k:] += x; return y
# (03/12, him: *"a Besta foi a pior delas na questão de não escutar"* — the consonants .10 → .26 and from 1.9 kHz: they are what makes a growl a WORD)
def diz(nome, st=-7, gir=.42, rug=41, swell=False, limpo=.5, mist=.4):
    v = fala(nome); v = np.concatenate([rms1(v, .12), np.zeros(int(.15 * SR))]); a = baixa(v, st); b = baixa(v, st - 7); m = boca(a, bicho(len(a) / SR, gir, rug))
    y = rms1(formantes(m, [(175, 3, 4), (900, 2, 4), (2300, 2, 5)])); y = por(y, rms1(sat(rms1(a, .2), 14)), 0, limpo); y = por(y, rms1(sat(b, 10)), .021, .5); y = por(y, rms1(hp(v, 1900)), .0, .26); y = sat(rms1(y, .24), 9); y = hp(y, 60) * suave(len(y), .004, .12)
    return sala(n1(puxa(y) if swell else y), 1.7, mist, 2800, .03)
def sussurra(nome, vezes=3):
    v = fala(nome); v = rms1(np.concatenate([v, np.zeros(int(.3 * SR))]), .12); y = np.zeros(int((len(v) / SR + 1.2) * SR)); ar = rms1(ruido_de(VAPOR, 3.2))
    for k, (st, t, g) in enumerate([(-3, 0, 1), (-8, .11, .8), (2, .23, .45)][:vezes]): a = baixa(v, st); y = por(y, rms1(.7 * rms1(a) + .7 * rms1(boca(a, np.resize(ar, len(a))))), t, g)
    g = boca(baixa(v, -9), bicho(len(v) / SR + .2, .34, 30)); y = por(y, rms1(g), .04, .4); return sala(n1(puxa(sat(rms1(hp(y, 110), .2), 6), 1.1, .3)), 2.0, .5, 4200, .05)
S['voz.besta.chega'] = lambda: diz('chega', -8, .38, 36, True)
S['voz.besta.provoca1'] = lambda: diz('provoca1')
S['voz.besta.provoca2'] = lambda: diz('provoca2', -8, .38, 33)
S['voz.besta.provoca3'] = lambda: diz('provoca3', -6, .46, 47)
S['voz.besta.provoca4'] = lambda: diz('provoca4', -9, .36, 30)
# (03/12, at night — him, on a generated taunt, `provoca8`: *"a besta diz algo 'YOU/WILL DIE', soa como ingles e a voz foge um pouco das outras falas guturais e sem referencia
# com linguas comuns"*. Out; in its place, one more of hers: "Schorrgath! Choruum... goorsch.")
S['voz.besta.provoca9'] = lambda: diz([('provoca4', 0, .66, .12), ('chega', 1.73, 2.53, .2), ('coracao', 0, .56, .05)], -8, .37, 34)
S['voz.besta.sede'] = lambda: diz('sede', -7, .42, 44, True)
S['voz.besta.bote'] = lambda: diz('bote', -5, .5, 58, mist=.3)
S['voz.besta.fase2'] = lambda: diz('fase2', -6, .46, 52, True)
S['voz.besta.breu'] = lambda: sussurra('breu')
S['voz.besta.olhos'] = lambda: sussurra('olhos')
S['voz.besta.coracao'] = lambda: diz('coracao', -10, .33, 26, True, .4, .55)
S['voz.besta.acerta'] = lambda: diz('acerta', -8, .38, 30)
S['voz.besta.morte'] = lambda: (lambda y: y * np.linspace(1, .55, len(y)))(diz('morte', -10, .32, 24, False, .35, .6))

if __name__ == '__main__':
    saida = sys.argv[1]; pre = sys.argv[2] if len(sys.argv) > 2 else ''; os.makedirs(saida, exist_ok=True)
    for nome, f in S.items():
        if not nome.startswith(pre): continue
        y = n1(hp(np.nan_to_num(f()), 32), .89); k = np.nonzero(np.abs(y) > .0012)[0]; y = y[:k[-1] + 1]; y[-400:] *= np.linspace(1, 0, 400)
        wavfile.write(os.path.join(saida, nome + '.wav'), SR, (y * 32767).astype(np.int16)); print(f'{nome:26s} {len(y)/SR:5.2f} s')
