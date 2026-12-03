# THE BOSSES' PRESENCE (02/12, him: *"sinto que os efeitos de ataque estão bons, mas sinto falta de sons de bosses em cada luta. Eu joguei
# sem a trilha e me senti bem solitário, sem emoção, é um monte de efeito sendo usado"*). What says SHE IS THERE: a living bed (her breath,
# her engine), what she calls out in the silences, her pain — and the place answering. Real throats and real ice, slowed down to giants:
# the U.S. National Park Service and NOAA PMEL recordings in `assets/raw/sons/publico` (public domain / freely distributable), plus what is
# built here. Each boss lives in the key of HIS track of that stage (measured: F1 D minor, F2 G minor, F3 C minor, F4 F minor), so it can
# sound with the music or instead of it. Writes 44.1 kHz WAVs; `_instalar-presenca.mjs` treats them.
#   python scripts/_som/_sintetizar-presenca.py <pasta-saida> [prefixo]
import subprocess, sys, os
import numpy as np
from scipy import signal
from scipy.io import wavfile
SR = 44100
PUB = 'assets/raw/sons/publico/'
KEN = 'assets/raw/sons/_kenney/'
rng = np.random.default_rng(20261202)
_c = {}

def ler(nome, a=0.0, b=None, limpar=0):
    k = (nome, limpar)
    if k not in _c:
        p = nome if os.path.exists(nome) else next(PUB + nome + e for e in ('.mp3', '.flac', '.wav') if os.path.exists(PUB + nome + e))
        x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, dtype=np.float32).astype(float)
        _c[k] = so_a_voz(x) if limpar else x
    x = _c[k]
    return x[int(a * SR):int((b or len(x) / SR) * SR)].copy()
def so_a_voz(x, k=2.6):
    """the voice without the air of the place it was recorded in: each frequency keeps only what rises over its own quiet level —
    before a saturation, which would bring the wind and the sea up with the animal"""
    f, t, Z = signal.stft(x, SR, nperseg=4096, noverlap=3072); M = np.abs(Z); piso = np.percentile(M, 22, axis=1, keepdims=True)
    G = np.clip((M - k * piso) / (M + 1e-12), 0, 1); G = signal.convolve2d(G, np.ones((3, 5)) / 15, mode='same', boundary='symm')
    return signal.istft(Z * G ** 1.3, SR, nperseg=4096, noverlap=3072)[1][:len(x)]
def n1(x, p=0.9): return x * (p / (np.abs(x).max() + 1e-9))
def rms1(x, r=0.1): return x * (r / (np.sqrt((x ** 2).mean()) + 1e-9))
def lento(x, r):
    """plays it at `r` of its speed: lower and longer (a throat `1/r` times bigger)"""
    return np.interp(np.arange(int(len(x) / r)) * r, np.arange(len(x)), x)
def dobra(x, curva):
    """the same, with the speed moving along the sound (`curva`: points of speed) — a voice that falls or rises"""
    v = np.interp(np.linspace(0, 1, int(len(x) * 3)), np.linspace(0, 1, len(curva)), curva); p = np.cumsum(v); p = p[p < len(x) - 1]
    return np.interp(p, np.arange(len(x)), x)
def lp(x, f, o=4): return signal.sosfiltfilt(signal.butter(o // 2, f / (SR / 2), 'low', output='sos'), x)
def hp(x, f, o=4): return signal.sosfiltfilt(signal.butter(o // 2, f / (SR / 2), 'high', output='sos'), x)
def bp(x, a, b): return hp(lp(x, b), a)
def sino(x, f, q, g):
    A = 10 ** (g / 40); w = 2 * np.pi * f / SR; al = np.sin(w) / (2 * q); c = np.cos(w)
    return signal.lfilter([1 + al * A, -2 * c, 1 - al * A], [1 + al / A, -2 * c, 1 - al / A], x)
def formantes(x, fs):
    """a cavity: what makes a noise a THROAT (the resonances of a chest, a mouth) — fs = [(Hz, Q, dB)]"""
    for f, q, g in fs: x = sino(x, f, q, g)
    return x
def sat(x, d): return np.tanh(x * 10 ** (d / 20)) / np.tanh(10 ** (d / 20) * 0.9 + 0.1)
def env(n, pts):
    t = np.linspace(0, 1, n); e = np.interp(t, [p[0] for p in pts], [p[1] for p in pts]); k = max(3, n // 200); return signal.filtfilt(np.ones(k) / k, 1, e) if n > 3 * k * 3 else e
def suave(n, at, re):
    e = np.ones(n); a = min(n, int(at * SR)); r = min(n, int(re * SR)); e[:a] *= 0.5 - 0.5 * np.cos(np.pi * np.arange(a) / max(1, a)); e[-r:] *= 0.5 + 0.5 * np.cos(np.pi * np.arange(r) / max(1, r)); return e
def sala(x, seg, mist, corte=2500, pre=0.02):
    n = int(seg * SR); ir = rng.standard_normal(n) * np.exp(-6.9 * np.arange(n) / n); ir = lp(ir, corte); ir /= np.sqrt((ir ** 2).sum())
    y = np.zeros(len(x) + n + int(pre * SR)); y[:len(x)] += x * (1 - mist * 0.4); w = signal.fftconvolve(x, ir); y[int(pre * SR):int(pre * SR) + len(w)] += w[:len(y) - int(pre * SR)] * mist; return y
def por(y, x, t, g=1.0):
    i = int(t * SR)
    if i + len(x) > len(y): y = np.concatenate([y, np.zeros(i + len(x) - len(y))])
    y[i:i + len(x)] += x * g; return y
def roda(dur, partes):
    """a LOOP of `dur` s: what passes the end comes back at the start (no seam to hide)"""
    n = int(dur * SR); y = np.zeros(n)
    for x, t, g in partes:
        i = int(t * SR) % n; k = 0
        while k < len(x): m = min(len(x) - k, n - i); y[i:i + m] += x[k:k + m] * g; k += m; i = 0
    return y
def ruido_de(nome, dur, **k):
    """`dur` s of a real steady noise, closed on itself"""
    x = ler(nome, **k); n = int(dur * SR); f = int(0.6 * SR); a = int(len(x) * 0.25); s = x[a:a + n + f] if a + n + f < len(x) else np.resize(x, n + f)
    u = np.linspace(0, 1, f); y = s[:n].copy(); y[:f] = s[:f] * np.sqrt(u) + s[n:n + f] * np.sqrt(1 - u); return y
def fechar(x, dur, f=0.6):
    """`dur` s of `x`, its start crossed with what comes after its end"""
    n, k = int(dur * SR), int(f * SR); x = np.resize(x, n + k + 8); u = np.linspace(0, 1, k); y = x[:n].copy(); y[:k] = x[:k] * np.sqrt(u) + x[n:n + k] * np.sqrt(1 - u); return y
def ciclos(f, dur): return round(f * dur) / dur
def tom(f, dur, harm, desaf=0.0, fase=0.0):
    t = np.arange(int(dur * SR)) / SR; return sum(a * np.sin(2 * np.pi * ciclos(f * h * (1 + desaf), dur) * t + fase * h) for h, a in harm)
def am(x, hz, fundo, forma=1.0):
    t = np.arange(len(x)) / SR; return x * (fundo + (1 - fundo) * (0.5 - 0.5 * np.cos(2 * np.pi * hz * t)) ** forma)
VAPOR = 'yell-NorrisPorcelainBasinFumerole'; LAMA = 'yell-FountainPaintPot'
def sopro(dur, fs, sobe, desce=None, claro=1.0):
    """one breath of real steam through a cavity: in (short, brighter) or out (long, darker)"""
    x = ruido_de(VAPOR, max(1.2, dur))[:int(dur * SR)]; x = formantes(hp(x, 120), fs); return rms1(lp(x, 3200 * claro)) * env(len(x), sobe)
def garganta(x, hz, fundo=0.45):
    """roughness: the 30–150 Hz flutter of a scream, what the ear hears as danger"""
    t = np.arange(len(x)) / SR; j = np.cumsum(hz * (1 + 0.12 * lp(rng.standard_normal(len(x)), 9) * 12)) / SR; return x * (fundo + (1 - fundo) * (0.5 + 0.5 * np.sin(2 * np.pi * j)))
def metal(n, r): return lento(ler(KEN + f'sci-fi-sounds/Audio/impactMetal_00{n}.ogg'), r)

S = {}
def som(nome):
    def d(f): S[nome] = f; return f
    return d

# ─── F1 · THE TOWER — a machine that counts. D. Its generator, a relay that keeps the time of its fan (1.9 s), a servo that looks for you ───
@som('presenca.torre.leito')
def _():
    D = 7.6; g = tom(36.71, D, [(1, .15), (2, .5), (3, .4), (4, .5), (5, .36), (6, .42), (8, .36), (10, .2), (12, .2), (16, .1)]) + .6 * tom(73.42, D, [(1, .4), (2, .5), (3, .4), (5, .2), (6, .14)], .0035)
    g = am(rms1(sat(g * .25, 8)), 1 / 1.9, .62); quinta = am(rms1(tom(110.0, D, [(1, 1), (2, .5), (3, .3)])), 1 / 3.8, .2)
    ar = am(rms1(bp(ruido_de(VAPOR, D), 260, 1500)), 1 / 1.9, .5, 2)
    rele = lp(metal(0, 1.5)[:int(.16 * SR)], 2600) * suave(int(.16 * SR), .001, .12); rele2 = lp(metal(2, .8)[:int(.3 * SR)], 1500) * suave(int(.3 * SR), .001, .25)
    y = formantes(g, [(294, 2, 5), (660, 2.5, 5)]) * .5 + .34 * quinta + .55 * ar
    return y + roda(D, [(n1(rele), k * .95, .16) for k in range(8)] + [(n1(rele2), k * 1.9 + .475, .2) for k in range(4)])
@som('presenca.torre.chama1')
def _():
    t = np.arange(int(1.6 * SR)) / SR; p = lambda f, d: (np.sin(2 * np.pi * f * t) + .35 * np.sin(2 * np.pi * f * 2.01 * t) + .15 * np.sin(2 * np.pi * f * 3.02 * t)) * np.exp(-t / d) * (1 - np.exp(-t / .004))
    y = np.zeros(int(3.2 * SR)); y = por(y, p(587.3, .16), 0, .8); y = por(y, p(587.3, .14), .28, .5); y = por(y, p(440.0, .34), .62, 1)
    # (03/12, at night, him: *"a buzina/sino, pode ser mais grave e em velocidade 0.5"* — half the speed, an octave down; the room stays the room)
    return sala(lp(lento(sat(y, 3), .5), 3000), 2.0, .5, 2600)
@som('presenca.torre.chama2')
def _():
    n = int(1.5 * SR); f = np.interp(np.linspace(0, 1, n), [0, .2, .55, .62, .9, 1], [70, 210, 225, 120, 150, 60]); ph = 2 * np.pi * np.cumsum(f) / SR
    m = signal.sawtooth(ph) * .5 + signal.sawtooth(ph * 2.003) * .3 + .5 * bp(rng.standard_normal(n), 500, 2400) * (f / 225); y = formantes(lp(m, 2600), [(420, 3, 7), (1150, 3, 6)]) * env(n, [(0, 0), (.06, 1), (.55, 1), (.6, .35), (.66, .8), (.9, .7), (1, 0)])
    y = por(n1(y, .6), lp(metal(1, .7), 2600), 1.42, .9); return sala(y, 1.2, .3)
def _falha(sem):
    r = np.random.default_rng(sem); n = int(1.5 * SR); z = np.zeros(n); i = 0
    while i < n * .75: d = int(r.uniform(.02, .11) * SR); t = np.arange(d) / SR; z[i:i + d] += (signal.square(2 * np.pi * 60 * t) * .4 + bp(r.standard_normal(d), 900, 4200) * .9)[:len(z[i:i + d])] * suave(d, .002, .01)[:len(z[i:i + d])]; i += d + int(r.uniform(.015, .13) * SR)
    gem = dobra(ler('tremorx16', 18 + sem, 20.4 + sem, 10), [2.2, 1.5]); gem = n1(sat(rms1(formantes(gem, [(240, 2, 6), (700, 3, 8)]), .2), 10)) * suave(len(gem), .02, .5)
    y = por(n1(lp(z, 4500), .42), gem, 0, .9); return sala(por(y, lp(metal(3, .5), 2200), .03, .8), 1.4, .3)
S['presenca.torre.dor1'] = lambda: _falha(0)
S['presenca.torre.dor2'] = lambda: _falha(3)
@som('presenca.torre.sirene')
def _():
    x = ler('nri-SirenGRTE', 0.2, 8.6, 12); y = lento(hp(x, 250), .62)[:int(10 * SR)]; y = n1(lp(y, 2300)) * suave(len(y), 1.2, 3.5); return sala(y, 3.2, .85, 1700, .12)

# ─── F2 · THE FLAGSHIP — a warship: salvo and silence. G. Pistons under a hull of ice, the rails loading in the silence, the horn ───
@som('presenca.capitania.leito')
def _():
    D = 9.6; g = tom(49.0, D, [(1, .25), (2, .6), (3, .45), (4, .55), (5, .3), (6, .4), (8, .3), (9, .16), (12, .14), (16, .08)]) + .5 * tom(49.0, D, [(2, .5), (3, .4), (4, .4), (6, .3)], .004)
    g = am(rms1(sat(g * .25, 7)), 1 / 1.6, .28, 1.5); q = am(rms1(tom(73.42, D, [(2, 1), (4, .35), (6, .12)])), 1 / 4.8, .15)
    # (the iceberg's harmonic tremor, its 37.5 Hz brought to the G of the engine)
    hh = fechar(lento(ler('HarmonicTremor2006_215_09_20UsedOnBloopWebsite', 58, 80), 49.0 / 37.5), D)
    hh = rms1(sat(rms1(formantes(hh, [(196, 3, 9), (392, 3, 11), (740, 3, 10)]), .18), 12)); ag = rms1(bp(ruido_de('A53JD33Calving_3x', D, a=90, b=130), 140, 900))
    return formantes(g, [(240, 2, 5), (560, 2.5, 6)]) * .5 + .3 * q + .5 * hp(am(hh, 1 / 9.6, .35), 130) + .3 * am(ag, 1 / 4.8, .3)
def _gemido(de, a, b, r, fs, d=9, fim=1.4): y = dobra(ler(de, a, b, 10), r); y = n1(sat(rms1(formantes(hp(y, 60), fs), .2), d)) * suave(len(y), .5, fim); return sala(y, 1.6, .4, 1800, .05)
S['presenca.capitania.gemido1'] = lambda: _gemido('tremorx16', 4.0, 8.6, [1.25, 1.0, .8], [(196, 3, 6), (392, 4, 7), (820, 3, 6)])
S['presenca.capitania.gemido2'] = lambda: _gemido('tremorx16', 57.6, 61.4, [.8, 1.0, 1.15], [(147, 3, 6), (294, 4, 7), (700, 3, 7)], 8)
@som('presenca.capitania.gemido3')
def _():
    return _gemido('tremorx16', 28.4, 31.4, [.6, .7, .8], [(147, 4, 5), (294, 3, 7), (587, 3, 6)], 10)
def _buzina(f, dur, escuro):
    n = int(dur * SR); t = np.arange(n) / SR; vib = 1 + .0025 * np.sin(2 * np.pi * 4.1 * t); cai = np.interp(t, [0, .12, dur - .5, dur], [.965, 1, 1, .95]); ph = 2 * np.pi * np.cumsum(f * vib * cai) / SR
    y = sum(signal.sawtooth(ph * m + p) * a for m, a, p in [(1, 1, 0), (1.004, .8, 1), (1.4983, .75, 2), (1.5045, .5, .4), (2, .45, 3)]); y = formantes(lp(y, escuro), [(260, 2, 6), (560, 2.5, 8), (1100, 3, 5)])
    y = sat(rms1(y, .2), 8) * env(n, [(0, 0), (.05, .7), (.14, 1), (.82, .92), (1, 0)]) + .12 * bp(rng.standard_normal(n), 300, 1600) * env(n, [(0, .8), (.1, .3), (.9, .2), (1, 0)]); return n1(y)
S['presenca.capitania.buzina'] = lambda: sala(_buzina(98.0, 2.6, 2400), 2.6, .5, 1900, .04)
S['presenca.capitania.resposta'] = lambda: sala(_buzina(73.42, 3.4, 900), 4.0, 1.0, 900, .25)
def _recarga(batidas, passo):
    y = np.zeros(int(1.7 * SR)); n = int(1.45 * SR); f = np.interp(np.linspace(0, 1, n), [0, .85, 1], [48, 96, 98]); ph = 2 * np.pi * np.cumsum(f) / SR; m = lp(signal.sawtooth(ph) + .6 * signal.sawtooth(ph * 3.01), 900) + .4 * bp(rng.standard_normal(n), 300, 1500)
    y = por(y, n1(m) * env(n, [(0, 0), (.2, .5), (.9, 1), (1, 0)]), 0, .38)
    for k, t in enumerate(batidas): y = por(y, lp(metal((k + passo) % 4, .62 + .045 * k), 3000)[:int(.5 * SR)], t, .55 + .05 * k)
    return sala(por(y, sat(lp(metal(4, .45), 1800), 6), 1.42, 1.0), .9, .25)
S['presenca.capitania.recarga'] = lambda: _recarga([.05, .42, .74, 1.0, 1.2], 0)
S['presenca.capitania.recarga2'] = lambda: _recarga([.1, .36, .62, 1.08], 2)
def _dorNave(k): b = ler(KEN + 'sci-fi-sounds/Audio/explosionCrunch_00%d.ogg' % (1 + k)); y = n1(lp(lento(b, .6), 2400)); y = y * suave(len(y), .002, 1.0); g = _gemido('tremorx16', 10.4 + 34 * k, 12.6 + 34 * k, [1.6, 1.0], [(196, 3, 7), (520, 3, 8)], 12, .8); return por(y * .8, n1(g), .1, .9)
S['presenca.capitania.dor1'] = lambda: _dorNave(0)
S['presenca.capitania.dor2'] = lambda: _dorNave(1)

# ─── F3 · THE SERPENT — three throats, three breaths. C. A head that dies takes its breath with it: the fight is heard emptying ───
@som('presenca.serpente.ciano')
def _():
    D = 4.3; v = lento(ler('yell-ElkBugle1', 3.5, 5.0, 14), 523.25 / 1978); v = v[:int(2.3 * SR)]; v = rms1(lp(formantes(v, [(523, 5, 4), (1046, 5, 4)]), 2400)) * env(len(v), [(0, 0), (.25, .8), (.6, 1), (1, 0)])
    i = sopro(1.35, [(780, 3, 10), (1900, 4, 9)], [(0, 0), (.7, 1), (1, 0)], claro=1.3); o = sopro(2.2, [(620, 3, 9), (1500, 4, 8)], [(0, 0), (.2, 1), (1, 0)]); return roda(D, [(i, .1, .8), (o, 1.75, .8), (v, 1.8, .55)])
@som('presenca.serpente.verde')
def _():
    D = 5.3; b = ler(LAMA, 20, 24.6, 8); b = rms1(formantes(hp(lento(b, .62), 110), [(210, 3, 8), (480, 3, 9), (900, 3, 6)])); b = b[:int(3.1 * SR)] * env(int(3.1 * SR), [(0, 0), (.2, 1), (.7, .9), (1, 0)])
    f = lento(ler('nri-PigFrogEvergladesNP', .7, 1.25, 10), .36); f = rms1(sat(f, 8)) * suave(len(f), .15, .5); i = sopro(1.5, [(340, 3, 10), (850, 3, 9)], [(0, 0), (.75, 1), (1, 0)]); o = sopro(2.6, [(240, 3, 10), (620, 3, 8)], [(0, 0), (.15, 1), (1, 0)], claro=.6)
    return roda(D, [(i, .1, .7), (o, 1.9, .7), (b, 1.8, .8), (f, 2.0, .5)])
@som('presenca.serpente.laranja')
def _():
    D = 6.1; r = lento(ler('nri-BisonYELL', .9, 2.15, 12), 65.4 / 174); r = rms1(sat(formantes(r, [(131, 4, 5), (262, 3, 6), (640, 3, 6)]), 8)); r = r[:int(3.3 * SR)] * env(min(len(r), int(3.3 * SR)), [(0, 0), (.15, .8), (.5, 1), (1, 0)])
    i = sopro(1.7, [(280, 3, 10), (700, 3, 9), (1600, 4, 6)], [(0, 0), (.75, 1), (1, 0)]); o = sopro(3.2, [(190, 3, 10), (460, 3, 9)], [(0, 0), (.12, 1), (1, 0)], claro=.7); return roda(D, [(i, .1, .8), (o, 2.0, .7), (r, 2.0, .9)])
def _voz(partes, seg=1.2, mist=.3, corte=3200):
    y = np.zeros(SR)
    for x, t, g in partes: y = por(y, x, t, g)
    return sala(n1(y), seg, mist, corte, .03)
def _trecho(nome, a, b, curva, d, fs, rugoso=0, at=.03, re=.4, limpar=12):
    y = dobra(ler(nome, a, b, limpar), curva); y = sat(rms1(formantes(hp(y, 45), fs), .18), d); y = garganta(y, rugoso) if rugoso else y; return n1(y) * suave(len(y), at, re)
S['presenca.serpente.chamaCiano1'] = lambda: _voz([(_trecho('yell-ElkBugle2', 2.1, 5.0, [.42, .62, .6, .4], 9, [(523, 3, 6), (1200, 3, 6)], 62), 0, 1), (_trecho('nri-KillerWhaleGLBA', 3.9, 6.6, [.5, .6], 5, [(900, 2, 5)], 0), .2, .25)])
S['presenca.serpente.chamaCiano2'] = lambda: _voz([(_trecho('yell-ElkBugle1', 2.9, 5.6, [.34, .5, .52, .3], 7, [(523, 3, 6), (1046, 4, 5)], 48), 0, 1)])
S['presenca.serpente.chamaVerde1'] = lambda: _voz([(_trecho('nri-AlligatorEVER1', 7.9, 10.4, [1.6, 1.35, 1.1], 22, [(130, 3, 4), (330, 3, 9), (760, 3, 9)], 0), 0, 1), (_trecho('nri-PigFrogEvergladesNP', .65, 1.9, [.5, .4], 8, [(330, 3, 6)], 0), .1, .5)])
S['presenca.serpente.chamaVerde2'] = lambda: _voz([(_trecho('nri-AlligatorEVER1', 22.2, 24.3, [1.2, 1.5, 1.2], 24, [(262, 3, 8), (620, 3, 9), (1200, 3, 6)], 38), 0, 1)])
S['presenca.serpente.chamaLaranja1'] = lambda: _voz([(_trecho('nri-BisonYELL', .85, 2.15, [.5, .58, .44], 10, [(131, 3, 5), (392, 3, 7), (1000, 3, 6)], 0), 0, 1), (_trecho('yell-YELLgrizzlyC20160626SM303143', 9.3, 11.2, [.62, .7, .55], 10, [(392, 3, 5), (1100, 3, 5)], 0), .05, .7)])
S['presenca.serpente.chamaLaranja2'] = lambda: _voz([(_trecho('nri-BisonYELL', 3.25, 4.15, [.4, .52, .46], 12, [(131, 3, 5), (392, 3, 7), (900, 3, 7)], 55), 0, 1), (_trecho('yell-YELLgrizzlyC20160626SM303143', 26.0, 27.6, [.55, .62, .5], 10, [(330, 3, 6), (1000, 3, 5)], 0), .1, .7)])
@som('presenca.serpente.luto')
def _():
    w = _trecho('nri-WolfDENA', .15, 2.6, [.42, .5, .47, .38], 5, [(262, 4, 5), (523, 4, 4)], 0, .25, 1.6, 14); w2 = _trecho('nri-WolfDENA', .15, 2.0, [.32, .37, .35, .29], 4, [(196, 4, 5)], 0, .5, 1.6, 14); b = _trecho('nepblue24s10x', 10.0, 11.7, [.42, .40, .37], 8, [(65, 4, 4), (131, 4, 6)], 0, .4, 1.2)
    return _voz([(w, 0, 1), (w2, .9, .6), (b, .5, .5)], 2.4, .6, 2400)
S['presenca.serpente.dor1'] = lambda: _voz([(_trecho('yell-ElkBugle2', 2.5, 3.6, [1.0, .8, .6], 14, [(700, 2, 6)], 70, .01), 0, 1), (_trecho('nri-BisonYELL', 3.3, 4.1, [.85, .7], 12, [(400, 3, 5)], 0, .01), 0, .8)], 1.2, .25)
S['presenca.serpente.dor2'] = lambda: _voz([(_trecho('yell-YELLGrizzlyBearVocalizations20160520Android1', 64.7, 66.2, [.95, .75], 12, [(600, 2, 6)], 60, .01), 0, 1), (_trecho('nri-BisonYELL', 5.3, 5.95, [.75, .6], 12, [(400, 3, 5)], 0, .01), .04, .8)], 1.2, .25)

# ─── F3 · THE EEL — under the hull, a song. C. A whale's two notes and the current in her body ───
@som('presenca.enguia.leito')
def _():
    D = 11.0; c = lambda a, b, r: hp(_trecho('nepblue24s10x', a, b, r, 18, [(262, 3, 9), (523, 3, 9), (920, 3, 6)], 0, .35, .7), 110); k = 130.8 / 162
    e = tom(65.4, D, [(1, .15), (2, .5), (3, .5), (4, .4), (5, .45), (7, .4), (9, .3), (11, .2), (14, .12)]); t = np.arange(len(e)) / SR; e = rms1(sat(e * .3, 12)) * (.55 + .45 * np.sin(2 * np.pi * ciclos(31, D) * t)) * (.35 + .65 * (.5 - .5 * np.cos(2 * np.pi * t / D * 2)))
    a1, a2 = sala(c(14.7, 16.4, [k, k * .98]), 2.6, .6, 2000, .06), sala(c(5.1, 6.9, [k * .89, k * .84]), 2.6, .6, 2000, .06); return .55 * e + roda(D, [(rms1(a1, .12), .4, 1), (rms1(a2, .1), 5.6, 1)])
S['presenca.enguia.canto1'] = lambda: _voz([(_trecho('atlblue_512_64_0-50_10x', 8.7, 12.4, [.80, .74, .70, .56], 10, [(131, 4, 5), (262, 4, 8), (523, 3, 6)], 0, .5, 1.2), 0, 1)], 3.0, .65, 2000)
S['presenca.enguia.canto2'] = lambda: _voz([(_trecho('noise97139', 2.4, 10.5, [1.5, 1.25, 1.0], 8, [(262, 3, 6), (700, 3, 6)], 0, .6, 1.5), 0, 1), (_trecho('atlblue_512_64_0-50_10x', 1.6, 3.8, [.74, .6], 10, [(262, 4, 7)], 0, .4, 1), 1.0, .8)], 3.0, .6, 2000)

# ─── F4 · THE GUARDIAN — something in pain inside an armour, on a leash. F. Its breath through the plates, its heart, the cables straining ───
@som('presenca.guardiao.leito')
def _():
    D = 5.6; t = np.arange(int(.5 * SR)) / SR; b = lambda f, d: np.sin(2 * np.pi * np.cumsum(np.interp(t, [0, .06, .5], [f * 1.8, f, f * .9])) / SR) * np.exp(-t / d) * (1 - np.exp(-t / .006)); lub = sat(b(43.65, .12) + .5 * b(87.3, .09) + .3 * b(174.6, .06), 10)
    i = sopro(1.9, [(175, 4, 9), (415, 4, 10), (880, 4, 7)], [(0, 0), (.8, 1), (1, 0)], claro=.9); o = sopro(2.9, [(233, 4, 10), (466, 4, 10), (980, 4, 7)], [(0, 0), (.15, 1), (1, 0)], claro=.7)
    m = dobra(ler('nri-WolfDENA', .3, 2.6, 14), [.26, .28, .25]); m = rms1(lp(formantes(m, [(175, 4, 5)]), 700)); m = m[:int(2.8 * SR)] * env(min(len(m), int(2.8 * SR)), [(0, 0), (.3, 1), (1, 0)]); c = rms1(bp(ler('tremorx16', 27, 30.5, 10), 180, 1300)); c = c * suave(len(c), .8, 1.2)
    return roda(D, [(hp(i, 170), .1, 1.1), (hp(o, 140), 2.3, 1.1), (hp(m, 120), 2.35, .6), (c, 1.0, .3)] + [(n1(lub, .22), k * 2.8 + d, g) for k in range(2) for d, g in ((.25, .8), (.58, .55))])
S['presenca.guardiao.gemido1'] = lambda: _voz([(lp(_trecho('nri-WolfDENA', .15, 2.0, [.34, .42, .38, .28], 8, [(175, 4, 6), (349, 3, 7), (800, 3, 4)], 0, .3, 1.2, 14), 1500), 0, 1), (_trecho('nri-AlligatorEVER1', 15.2, 17.4, [.9, .8], 16, [(131, 3, 5), (349, 3, 6)], 0), .3, .5)], 2.2, .5, 1600)
S['presenca.guardiao.gemido2'] = lambda: _voz([(lp(_trecho('nri-ElkBuglingGRSA', 8.6, 9.7, [.2, .25, .21], 8, [(349, 3, 6), (700, 3, 5)], 34, .3, 1.2), 1700), 0, 1), (_trecho('nri-BisonYELL', .9, 2.1, [.34, .3], 10, [(131, 3, 5)], 0), .5, .5)], 2.2, .5, 1600)
@som('presenca.guardiao.cabo')
def _():
    x = ler('tremorx16', 44.5, 49.5, 12); y = dobra(x, [1.0, 1.25, 1.5]); y = n1(sat(formantes(bp(y, 150, 2600), [(440, 4, 8), (1150, 4, 7)]), 12)) * suave(len(y), .9, .12); return sala(por(y, lp(metal(2, .9), 2800), len(y) / SR - .06, .9), 1.2, .3)
@som('presenca.guardiao.dentro')
def _():
    a = _trecho('nri-AlligatorEVER1', 7.9, 10.4, [1.0, .9], 18, [(110, 3, 5), (262, 3, 6)], 0); b = _trecho('nri-BisonYELL', .9, 2.1, [.42, .36], 10, [(131, 3, 5)], 48); y = np.zeros(int(4 * SR)); y = por(y, a, 0, .8); y = por(y, b, .7, .9)
    for t, r in ((.3, .7), (.52, .62), (.7, .75), (2.5, .6), (2.72, .7)): y = por(y, lp(metal(3, r), 1400)[:int(.35 * SR)], t, .5)
    return sala(lp(n1(y), 620), 1.6, .4, 700)
S['presenca.guardiao.dor1'] = lambda: _voz([(lp(_trecho('yell-YELLGrizzlyBearVocalizations20160520Android1', 80.3, 82.0, [.75, .6], 12, [(349, 3, 6), (900, 3, 5)], 45, .02), 2000), 0, 1), (_trecho('nri-BisonYELL', 3.3, 4.1, [.55, .45], 12, [(175, 3, 5)], 0, .02), 0, .8)], 1.6, .4, 1800)
S['presenca.guardiao.dor2'] = lambda: _voz([(lp(_trecho('nri-ElkBuglingGRSA', 12.6, 14.0, [.4, .3], 12, [(523, 3, 6)], 55, .02), 2000), 0, 1), (_trecho('nri-BisonYELL', .9, 1.9, [.5, .4], 12, [(175, 3, 5)], 0, .02), 0, .8)], 1.6, .4, 1800)

# ─── F4 · THE BEAST — out of the shell, hunting. F. A wet breath, a growl under it, what stalks you between the attacks ───
@som('presenca.besta.leito')
def _():
    D = 6.4; i = sopro(1.5, [(440, 3, 10), (1050, 3, 10), (2300, 4, 7)], [(0, 0), (.8, 1), (1, 0)], claro=1.2); o = sopro(3.0, [(262, 3, 10), (700, 3, 9)], [(0, 0), (.1, 1), (.6, .7), (1, 0)], claro=.8)
    g = dobra(ler('nri-AlligatorEVER1', 15.2, 17.6, 10), [.95, .8]); g = rms1(sat(formantes(g, [(87, 3, 4), (175, 3, 6), (420, 3, 8)]), 20)); g = hp(g[:int(3.0 * SR)] * env(min(len(g), int(3.0 * SR)), [(0, 0), (.15, 1), (.7, .8), (1, 0)]), 90)
    b = lento(ler('nri-BisonYELL', .95, 2.0, 12), .36); b = rms1(sat(b, 8)) * suave(len(b), .4, 1.0); w = ler(LAMA, 60, 63, 8); w = rms1(formantes(hp(lento(w, 1.1), 300), [(900, 3, 8), (1900, 3, 7)])); w = w * env(len(w), [(0, 0), (.3, 1), (1, 0)])
    return roda(D, [(i, .1, .8), (w, .5, .35), (o, 2.0, .7), (g, 2.0, .8), (b, 2.3, .5)])
S['presenca.besta.espreita1'] = lambda: _voz([(_trecho('yell-YELLgrizzlyC20160626SM303143', 9.3, 12.2, [.5, .62, .5], 12, [(175, 3, 5), (440, 3, 6), (1300, 3, 5)], 38), 0, 1), (_trecho('nri-AlligatorEVER1', 7.9, 10.3, [1.1, .9], 20, [(349, 3, 6)], 0), 0, .6)], 1.8, .35)
S['presenca.besta.espreita2'] = lambda: _voz([(_trecho('nri-BisonYELL', .85, 2.15, [.36, .48, .34], 12, [(175, 3, 5), (523, 3, 6), (1500, 3, 5)], 32), 0, 1), (_trecho('yell-YELLGrizzlyBearVocalizations20160520Android1', 41.5, 44.0, [.6, .5], 12, [(700, 3, 6)], 0), .2, .6)], 1.8, .35)
S['presenca.besta.espreita3'] = lambda: _voz([(_trecho('nri-AlligatorEVER1', 22.2, 24.3, [1.3, 1.0, .85], 24, [(175, 3, 5), (440, 3, 8), (1100, 3, 7)], 44), 0, 1), (_trecho('yell-YELLgrizzlyC20160626SM303143', 47.4, 49.6, [.55, .5], 12, [(523, 3, 6)], 0), .3, .6)], 1.8, .35)
S['presenca.besta.dor1'] = lambda: _voz([(_trecho('yell-YELLGrizzlyBearVocalizations20160520Android1', 82.6, 84.4, [.95, .7], 14, [(523, 2, 6), (1400, 3, 5)], 66, .01), 0, 1), (_trecho('nri-BisonYELL', 3.3, 4.1, [.75, .55], 14, [(350, 3, 5)], 0, .01), 0, .8)], 1.3, .3)
S['presenca.besta.dor2'] = lambda: _voz([(_trecho('yell-ElkBugle2', 2.6, 3.8, [.7, .55], 16, [(440, 2, 6), (1200, 3, 5)], 72, .01), 0, .8), (_trecho('yell-YELLgrizzlyC20160626SM303143', 27.8, 29.2, [.85, .65], 14, [(400, 3, 5)], 0, .01), 0, 1)], 1.3, .3)

if __name__ == '__main__':
    saida = sys.argv[1]; pre = sys.argv[2] if len(sys.argv) > 2 else ''; os.makedirs(saida, exist_ok=True)
    for nome, f in S.items():
        if not nome.startswith(pre): continue
        y = f(); y = y - y.mean() if nome.endswith('leito') else hp(y, 28); y = n1(np.nan_to_num(y), .89)
        wavfile.write(os.path.join(saida, nome + '.wav'), SR, (y * 32767).astype(np.int16)); print(f'{nome:34s} {len(y)/SR:5.2f} s')
