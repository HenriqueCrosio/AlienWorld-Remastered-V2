# THE LIVING WORLD, FROM THE TAKES TO THE GAME (03/12, him: *"o meu problema não é apenas nos chefões, é também no ambiente [...] preciso saber se
# conseguimos deixar mais imersivo ao ponto de sumir essa minha sensação"*). Measured first: eight of the nine beds are mono in all but name (the
# side 34–45 dB under the middle: they sit in the centre of the head), they do not move (1.1 dB), and have next to nothing over 1 kHz.
#   THE AIR     (loops, stereo): each place's take opened around the ship, its gusts kept, closed on itself with a long seam;
#   THE DEEP    (loops, stereo): the low textures moving — a real colossal sound stretched until it is a place (a bell, a whale, bowed metal), on
#               the key of his track of the stage, beating slowly;
#   THE SHIP    (loops + small ones): each of the three, alive around the pilot;
#   THE EVENTS  (mono; the game gives them the side, the distance and the tail): trimmed, at the same peak; the dead fleet's radio shuffled in
#               pieces so it is never words.
#   THE SECOND WAVE (03/12, his asks by stage): the sky of the F1 full of things that pass; radios with fear in them (the syllables change places, forwards:
#               the voice keeps its panic and loses its words); the colossal rigs of the belt; and the nebula made of the real thing — plasma waves picked
#               up by NASA's probes (Polar, Van Allen, Juno; University of Iowa, CC BY 4.0), slowed down until they are something that lives out there.
#   python scripts/_som/_montar-mundo.py <pasta-saida> [prefixo]
import os, sys
import numpy as np
from scipy import signal
from scipy.io import wavfile
SR = 44100; RAW = 'assets/raw/sons/mundo'; PUB = 'assets/raw/sons/publico'; rng = np.random.default_rng(3)
db = lambda d: 10 ** (d / 20)


def ler(n):
    import subprocess
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{RAW}/{n}.flac', '-f', 's16le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True).stdout, np.int16).reshape(-1, 2).astype(float) / 32768


def lerpub(n, a, b):
    import subprocess
    r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(a), '-t', str(b - a), '-i', f'{PUB}/{n}', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(r, np.float32).astype(float)


def f_(x, tipo, hz, o=2): return signal.sosfiltfilt(signal.butter(o, hz, tipo, fs=SR, output='sos'), x, axis=0)
def lp(x, hz, o=2): return f_(x, 'low', hz, o)
def hp(x, hz, o=2): return f_(x, 'high', hz, o)
def rms(x): return np.sqrt(np.mean(x ** 2) + 1e-14)
def norma(x, alvo=.1): return x * (alvo / rms(x))
def corta(x, lim=-46):
    e = np.abs(x).max(1) if x.ndim > 1 else np.abs(x); e = signal.lfilter(np.ones(441) / 441, 1, e); on = np.nonzero(e > e.max() * db(lim))[0]; return x[max(0, on[0] - 600):on[-1] + 200]


def largo(m, atraso):
    """a mono texture opened: each ear hears another moment of it (what is noise or drops has no reason to be the same on both sides); the weight
    under 160 Hz stays in the middle"""
    k = int(atraso * SR); r = np.roll(m, k); return np.stack([hp(m, 160) * .95 + hp(r, 160) * .18, hp(r, 160) * .95 + hp(m, 160) * .18], 1) + lp(m, 160)[:, None]


def laco(x, dur, emenda=3.0):
    """closed on itself: the last `emenda` s cross into the first, equal power"""
    n = int(dur * SR); k = int(emenda * SR); x = x[:n + k] if len(x) >= n + k else np.concatenate([x, x])[:n + k]; u = np.linspace(0, 1, k)[:, None]
    y = x[:n].copy(); y[:k] = x[:k] * np.sin(u * np.pi / 2) + x[n:n + k] * np.cos(u * np.pi / 2); return y


def nivela(x, seg=2.5, q=.5):
    """a slow hand on the level: `q` of the way to flat — the gusts stay gusts, nothing disappears"""
    m = x.mean(1) if x.ndim > 1 else x; e = np.sqrt(signal.fftconvolve(m * m, np.hanning(int(seg * SR)) / np.hanning(int(seg * SR)).sum(), 'same').clip(1e-12)); g = (e / np.median(e)) ** -q; g = np.clip(g, .25, 4); return x * (g[:, None] if x.ndim > 1 else g)


def estica(m, vezes, jan=.28, sem=1):
    """paulstretch: the sound becomes a place — same colour, no events, always moving"""
    r = np.random.default_rng(sem); N = int(jan * SR) // 2 * 2; w = (1 - np.linspace(-1, 1, N) ** 2) ** 1.25; H = N // 2; out = np.zeros(int(len(m) * vezes) + N); p = 0.0; o = 0
    while p < len(m) - N and o < len(out) - N:
        F = np.abs(np.fft.rfft(m[int(p):int(p) + N] * w)); y = np.fft.irfft(F * np.exp(2j * np.pi * r.random(len(F)))) * w; out[o:o + N] += y; o += H; p += H / vezes
    return out[:o]


def afina(m, para):
    """transposed so its strongest partial (60–700 Hz) falls on the nearest octave of `para` Hz"""
    F = np.abs(np.fft.rfft(m * np.hanning(len(m)))); f = np.fft.rfftfreq(len(m), 1 / SR); F = signal.fftconvolve(F, np.ones(9) / 9, 'same'); k = (f > 60) & (f < 700); p = f[k][F[k].argmax()]
    o = round(np.log2(p / para)); r = para * 2 ** o / p; n = int(len(m) / r); return np.interp(np.linspace(0, len(m) - 1, n), np.arange(len(m)), m)


def fundo_grave(dur, raiz, notas, sem, sujo=.12):
    """the deep: partials of the key that come and go on their own, each ear a little apart — heard on a small speaker too (up to ~500 Hz)"""
    r = np.random.default_rng(sem); n = int(dur * SR); t = np.arange(n) / SR; y = np.zeros((n, 2))
    for i, (k, g) in enumerate(notas):
        hz = round(raiz * k * dur) / dur; c = r.integers(1, 4); env = (.55 + .45 * np.sin(2 * np.pi * (c * t / dur + r.random()))) * (.75 + .25 * np.sin(2 * np.pi * (r.integers(4, 9) * t / dur + r.random())))
        for l in (0, 1): b = round((hz + (.11 + .05 * i) * (1 if l else -1)) * dur) / dur; y[:, l] += g * env * np.sin(2 * np.pi * b * t + r.random() * 6)
    s = np.tanh(y * 1.6); a = lp(np.stack([np.resize(r.standard_normal(n), n), r.standard_normal(n)], 1), 300); return .8 * s + sujo * norma(a, rms(s)) * (.6 + .4 * np.sin(2 * np.pi * 2 * t / dur))[:, None]


def graos(m, dur, quantos, sem=3):
    """small pieces of a sound scattered in time and on both sides: dust, grit, things that tick against the hull"""
    r = np.random.default_rng(sem); n = int(dur * SR); y = np.zeros((n, 2))
    for _ in range(quantos):
        k = int(r.uniform(.04, .22) * SR); i = r.integers(0, max(1, len(m) - k)); s = m[i:i + k] * np.hanning(k) * r.uniform(.2, 1) ** 2; j = r.integers(0, n - k); p = r.random() * np.pi / 2; y[j:j + k] += s[:, None] * np.array([np.cos(p), np.sin(p)])
    return y


def mistura(*p): n = min(len(x) for x, _ in p); return sum(norma(x[:n]) * g for x, g in p)


def embaralha(m, sem=5, a=.14, b=.26):
    """never words: the voice in short pieces, each one played backwards, the breath between them kept"""
    r = np.random.default_rng(sem); y = np.zeros(len(m)); i = 0; f = int(.018 * SR)
    while i < len(m) - f * 3: k = int(r.uniform(a, b) * SR); s = m[i:i + k + f][::-1].copy(); u = np.linspace(0, 1, min(f, len(s))); s[:len(u)] *= u; s[-len(u):] *= u[::-1]; y[i:i + len(s)] += s; i += k
    return y


def troca(m, sem=5, a=.10, b=.19, janela=4):
    """never words, but every bit of the fear: the syllables change places with their neighbours, forwards — the attacks, the breath and the cries stay"""
    r = np.random.default_rng(sem); ps = []; i = 0
    while i < len(m): k = int(r.uniform(a, b) * SR); ps.append(m[i:i + k]); i += k
    for j in range(0, len(ps) - janela + 1, janela): o = r.permutation(janela); o = np.roll(np.arange(janela), 1 + r.integers(janela - 1)) if (o == np.arange(janela)).any() else o; ps[j:j + janela] = [ps[j + q] for q in o]
    f = int(.008 * SR); y = np.zeros(len(m) + SR); p = 0
    for s in ps:
        if len(s) < 3 * f: continue
        s = s.copy(); s[:f] *= np.linspace(0, 1, f); s[-f:] *= np.linspace(1, 0, f); y[p:p + len(s)] += s; p += len(s) - f
    return y[:p]


def espaco(n, a, b):
    import subprocess
    r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(a), '-t', str(b - a), '-i', f'assets/raw/sons/espaco/{n}.flac', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(r, np.float32).reshape(-1, 2).astype(float)


def lento(x, k): n = int(len(x) / k); t = np.linspace(0, len(x) - 1, n); return np.stack([np.interp(t, np.arange(len(x)), x[:, c]) for c in range(x.shape[1])], 1) if x.ndim > 1 else np.interp(t, np.arange(len(x)), x)


def picado(m, sem, vivo=.6):
    """the nebula eats the transmission: pieces missing, pieces crushed, a squeal that drifts, and the storm itself (the auroral radiation of the Polar) in the holes"""
    r = np.random.default_rng(sem); x = radio(troca(m, sem, .07, .15), 420, 3000); n = len(x); t = np.arange(n) / SR; g = np.zeros(n); i = 0
    while i < n: k = int(r.uniform(.05, .30) * SR); g[i:i + k] = 1 if r.random() < vivo else r.choice([0, 0, .12]); i += k
    g = np.convolve(g, np.ones(120) / 120, 'same'); h = int(SR / 6500); c = np.round(x[::h].repeat(h)[:n] * 10) / 10; c = np.pad(c, (0, n - len(c))); m1_ = .5 + .5 * np.sign(np.sin(2 * np.pi * .9 * t + r.random() * 6)); x = x * (1 - .6 * m1_) + c * .6 * m1_
    f = 900 + 700 * np.sin(2 * np.pi * .31 * t + r.random() * 6) + 60 * np.sin(2 * np.pi * 5.1 * t); sq = np.sin(2 * np.pi * np.cumsum(f) / SR) * .10; akr = np.resize(espaco('polar-akr', 14, 29).mean(1), n); akr = norma(hp(lp(akr, 5200), 500), rms(x[np.abs(x) > 0]) if (np.abs(x) > 0).any() else .1)
    return x * g + (akr * .55 + sq) * (1 - .75 * g)


def radio(m, lo=380, hi=2700): x = hp(lp(m, hi, 4), lo, 4); x = norma(x, .2); return np.tanh(x * 2.2)
def pontas(x, a=.02, b=.25): x = x.copy(); i, j = int(a * SR), int(b * SR); x[:i] *= np.linspace(0, 1, i); x[-j:] *= np.linspace(1, 0, j) ** 1.5; return x


# the keys of his tracks: F1 D minor, F2 G minor, F3 C minor, F4 F minor
RE, SOL, DO, FA = 73.42, 49.0, 65.41, 43.65
MENOR = lambda g3=.35: [(1, 1), (1.498, .55), (2, .7), (2.378, g3), (2.997, .4), (4, .32), (4.757, .18), (5.993, .14)]
S = {}
m1 = lambda n: ler(n).mean(1)
S['f1.ar'] = lambda: laco(nivela(hp(ler('f1.ar'), 60), q=.45), 21)
S['f1.grave'] = lambda: mistura((fundo_grave(19, RE / 2, MENOR(), 1), 1), (laco(largo(lp(afina(estica(corta(m1('f1.invasor')), 7), RE), 900), 3), 19), .7))
S['f1.cavAr'] = lambda: laco(mistura((largo(nivela(ler('f1cav.ar')).mean(1), 7.3), 1), (largo(lp(estica(m1('f1cav.sopro'), 6), 1400), 4.1), .45)), 20)
S['f2.ar'] = lambda: laco(mistura((hp(largo(lp(afina(estica(corta(m1('f2.brilho'))[:int(9 * SR)], 5, .4), 392), 5200), 5.7), 180), 1), (ler('f2.ar')[:int(24.5 * SR)], .5), (graos(lp(hp(m1('f2.graos')[int(.6 * SR):int(3.2 * SR)], 900), 6000), 24.5, 150), .16)), 21)
S['f2.grave'] = lambda: mistura((fundo_grave(19, SOL, MENOR(.45), 2), 1), (laco(largo(lp(afina(estica(m1('f2.casco1'), 6, .35), SOL * 2), 700), 4), 19), .8))
S['f3.nebAr'] = lambda: laco(mistura((largo(nivela(m1('f3neb.ar')), 8.1), 1), (largo(afina(estica(corta(m1('f3neb.lamento')), 5, .35), DO * 4), 6.2), .6)), 21)
# (the Leviathan is there, under the gas: blue whales of the NOAA, stretched)
S['f3.nebGrave'] = lambda: mistura((fundo_grave(19, DO / 2, MENOR(.4), 3), .8), (laco(largo(lp(afina(estica(lerpub('atlblue_512_64_0-50_10x.flac', 8, 13), 5, .4), DO), 900), 5), 19), 1))
S['f3.ar'] = lambda: laco(mistura((nivela(hp(ler('f3.ar'), 60)), 1), (largo(hp(afina(estica(m1('f3.placa1'), 6), DO * 2), 250), 5), .4)), 20)
S['f3.grave'] = lambda: mistura((fundo_grave(19, DO / 2, MENOR(.3), 4), .7), (laco(largo(lp(afina(estica(m1('f3.sino'), 6, .4), DO), 800), 4.4), 19), 1))
S['f4.ar'] = lambda: laco(mistura((largo(nivela(m1('f4.ar')), 9.1), .9), (largo(nivela(m1('f4.ar2')), 6.6), .7), (largo(estica(m1('f4.garganta'), 5), 3.8), .5)), 20)
S['f4.grave'] = lambda: mistura((fundo_grave(19, FA, MENOR(.4), 5), .8), (laco(largo(lp(afina(estica(m1('f4.osso1'), 7, .35), FA * 2), 800), 4.2), 19), .9))
S['f4.aguaAr'] = lambda: laco(mistura((largo(nivela(m1('f4agua.ar')), 7.7), 1), (largo(estica(m1('f4agua.pressao'), 6), 5.1), .6)), 19)
# THE SHIP: what hums around the pilot
# the belt works day and night behind the dead fleet
S['f2.obra'] = lambda: laco(mistura((largo(nivela(m1('f2.obra')), 7.9), 1), (largo(lp(estica(m1('f2.minEsteira'), 3), 2200), 4.3), .35)), 18.5)
# THE NEBULA, the real thing: the chorus of the Van Allen belts and the waves round Europa, three to five times slower, over everything the gas already was
S['f3.nebCosmo'] = lambda: laco(mistura((lento(hp(espaco('rbsp-chorus', .2, 11.4), 500), .34)[:int(26 * SR)], 1), (lento(hp(espaco('rbsp-plasmachorus', .1, 10.8), 500), .30)[:int(26 * SR)], .7), (largo(lento(hp(espaco('juno-europa', .1, 11.5).mean(1), 300), .40)[:int(26 * SR)], 5.2), .45)), 21)
S['nave.xaelo'] = lambda: laco(mistura((largo(nivela(m1('nave.xaelo')), 8.3), 1), (largo(hp(estica(m1('nave.energia2'), 7), 200), 4), .35)), 18)
S['nave.terminus'] = lambda: laco(mistura((largo(nivela(m1('nave.terminus')), 8.3), 1), (largo(hp(estica(m1('nave.energia1'), 10), 200), 5), .3)), 18)
S['nave.charybdis'] = lambda: laco(mistura((largo(nivela(m1('nave.charybdis'), q=.7), 8.3), 1), (largo(estica(m1('nave.manta4'), 7), 4), .5)), 18)

AEREO = {'f1.caca1', 'f1.caca2', 'f1.caca3', 'f1.duelo', 'f1.esquadra', 'f1.drones', 'f1.alien1', 'f1.alien2', 'f1.missil', 'f1.transporte'}
def rapida(x, k): return np.interp(np.linspace(0, len(x) - 1, int(len(x) / k)), np.arange(len(x)), x)
REAIS = {  # what the probes heard, as events: name -> (file, from, to, speed)
    'f3.nebAssobio1': ('polar-whistler2', 13.2, 18.5, .42), 'f3.nebAssobio2': ('polar-whistler3', 17.5, 22.5, .40), 'f3.nebPires': ('polar-saucer', 17.0, 23.5, .5), 'f3.nebCoroReal': ('rbsp-chorus', 3.0, 5.6, .30), 'f3.nebOndaReal': ('rbsp-plasmachorus', .4, 4.0, .36)}
def limpa(x, k=1.7, piso=.06):
    """the instrument's own hiss out: what stays in every instant of a band is not the wave"""
    f, t, Z = signal.stft(x, SR, nperseg=2048, noverlap=1536); A = np.abs(Z); m = np.median(A, 1, keepdims=True); G = np.clip((A - k * m) / (A + 1e-12), piso, 1); G = signal.convolve2d(G, np.ones((3, 5)) / 15, 'same'); return signal.istft(Z * G, SR, nperseg=2048, noverlap=1536)[1][:len(x)]
def real(n): f, a, b, k = REAIS[n]; x = limpa(espaco(f, a, b).mean(1)); x = lento(hp(x, 900), k); d = estica(x, 1.0, .35); return pontas(norma(x, .1) + .5 * norma(d[:len(x)] if len(d) >= len(x) else np.pad(d, (0, len(x) - len(d))), .1), .5, 1.2)
VOZES = {'f2.voz1', 'f2.voz2', 'f2.voz3', 'f1.radio'}
def evento(n):
    x = corta(m1(n))
    if n.startswith('f3neb.rad'): return pontas(hp(picado(x, len(n) + int(n[-1])), 60), .01, .12)
    if '.rad' in n and n not in VOZES:
        x = rapida(x, 1.07 if n.startswith('f1') else 1.0); x = troca(x, 3 + int(n[-1])); x = np.tanh(norma(hp(x, 220), .2) * 1.7) if n in ('f1.rad4', 'f1.rad6') else radio(x, 330, 3100)
    if n in AEREO: return pontas(hp(x, 32), .35 if n not in ('f1.drones', 'f1.missil') else .12, 1.3)
    if n in VOZES: x = rapida(x, 1.14) if n == 'f1.radio' else x; x = embaralha(x, len(n)); x = radio(x) if n.startswith('f2') else np.tanh(norma(hp(x, 250), .2) * 1.6)
    x = hp(x, 32); return pontas(x)
def sinal():
    """the beacon of the dead fleet: the same three tones in every wreck — G, G, D — through the weather of a failing radio"""
    n = int(4.6 * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for i, hz in enumerate((783.99, 783.99, 587.33)): a = (t > .35 + i * 1.05) & (t < .35 + i * 1.05 + .62); e = signal.fftconvolve(a.astype(float), np.hanning(2205) / np.hanning(2205).sum(), 'same'); y += e * (np.sin(2 * np.pi * hz * t) + .25 * np.sin(4 * np.pi * hz * t)) * (.8 + .2 * np.sin(2 * np.pi * 7.3 * t))
    c = np.resize(m1('f2.sinal'), n); c = signal.sosfiltfilt(signal.butter(2, [600, 2400], 'bandstop', fs=SR, output='sos'), c); d = .45 + .55 * np.clip(lp(rng.standard_normal(n), 3) * 60 + .6, 0, 1); return pontas(radio(y * d + .35 * norma(c, rms(y))), .1, .5)
import json
LISTA = [n for n, v in json.load(open(f'{RAW}/_lista.json', encoding='utf-8')).items() if isinstance(v, list)]
LACOS_CRUS = {'f2.obra', 'nave.xaelo', 'nave.terminus', 'nave.charybdis', 'f1.ar', 'f1cav.ar', 'f2.ar', 'f2.brilho', 'f3neb.ar', 'f3.ar', 'f4.ar', 'f4.ar2', 'f4agua.ar'}
NOME = lambda n: n.replace('f1cav.', 'f1.cav@').replace('f3neb.', 'f3.neb@').replace('f4agua.', 'f4.agua@')
def jogo(n): n = NOME(n); i = n.find('@'); return n if i < 0 else n[:i] + n[i + 1].upper() + n[i + 2:]
for _n in LISTA:
    if _n not in LACOS_CRUS and _n != 'f2.sinal': S[jogo(_n)] = (lambda n: lambda: evento(n))(_n)
S['f2.sinal'] = sinal
S.update({n: (lambda n: lambda: real(n))(n) for n in REAIS})
E_LACO = {'f2.obra', 'f3.nebCosmo', 'f1.ar', 'f1.grave', 'f1.cavAr', 'f2.ar', 'f2.grave', 'f3.nebAr', 'f3.nebGrave', 'f3.ar', 'f3.grave', 'f4.ar', 'f4.grave', 'f4.aguaAr', 'nave.xaelo', 'nave.terminus', 'nave.charybdis'}

if __name__ == '__main__':
    saida = sys.argv[1]; pre = sys.argv[2] if len(sys.argv) > 2 else ''; os.makedirs(saida, exist_ok=True)
    for n, f in S.items():
        if not n.startswith(pre): continue
        y = np.nan_to_num(f())
        if n in E_LACO: y = lp(y, 9000, 1) if not n.startswith('f1') else y; y = norma(y, .063); p = np.abs(y).max(); y = np.tanh(y / max(.5, p * .7)) * max(.5, p * .7) if p > .7 else y
        else: y = y / np.abs(y).max() * .89
        s = y if y.ndim > 1 else np.stack([y, y], 1); l = 10 * np.log10(((s[:, 0] - s[:, 1]) ** 2).mean() / ((s.sum(1) ** 2).mean() + 1e-12) + 1e-9)
        wavfile.write(f'{saida}/mundo.{n}.wav', SR, (np.clip(y, -1, 1) * 32767).astype(np.int16)); print(f'{n:18s} {len(y) / SR:5.1f} s  {"laço" if n in E_LACO else ""} largura {l:.0f} dB  pico {20 * np.log10(np.abs(y).max()):.1f}')
