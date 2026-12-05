# THE CUTSCENES' SOUNDS, FROM THE TAKES TO THE GAME (03/12, him: *"vamos focar nas cutscenes, para que elas reflitam essa melhoria que implementamos"*). Measured first: 79 of their 80
# point sounds were mono, only the bed played for 30 to 48 % of the time, and at the card table — where the player stays longest — there was a rumble at −31 LUFS with nothing over 1 kHz.
#   the PLACES (loops, stereo) · the COLOSSAL things (the take's own stereo, opened) · the RADIOS (the syllables change places: never words) · the SMALL ones (mono: the game puts each where it is seen)
#   python scripts/_som/_montar-cena.py <pasta-saida> [prefixo]          (takes: assets/raw/sons/cena, `_lista.json`)
#   python scripts/_som/_montar-cena.py --abrir <pasta-saida>            (the cutscenes' approved mono sounds opened to stereo, and nothing else done to them)
import glob, importlib.util, json, os, subprocess, sys
import numpy as np
from scipy import signal
from scipy.io import wavfile
def _mod(n, f): e = importlib.util.spec_from_file_location(n, os.path.join(os.path.dirname(__file__), f)); m = importlib.util.module_from_spec(e); e.loader.exec_module(m); return m
W = _mod('mundo', '_montar-mundo.py'); V = _mod('vozes', '_mestrar-vozes.py'); W.RAW = 'assets/raw/sons/cena'; SR = W.SR; ler, hp, lp, norma, laco, largo, nivela, estica, mistura, corta, radio, troca = W.ler, W.hp, W.lp, W.norma, W.laco, W.largo, W.nivela, W.estica, W.mistura, W.corta, W.radio, W.troca
m1 = lambda n: ler(n).mean(1)
def pontas(x, a=.02, b=.25):
    x = x.copy(); i, j = int(a * SR), int(b * SR); e = np.ones(len(x)); e[:i] *= np.linspace(0, 1, i); e[-j:] *= np.linspace(1, 0, j) ** 1.5; return x * (e[:, None] if x.ndim > 1 else e)
def aberto(n, quanto=.5):
    """the take's own two sides, its weight in the middle, and as much width again as it was born without"""
    x = ler(n); e = np.abs(x).max(1); on = np.nonzero(np.convolve(e, np.ones(441) / 441, 'same') > e.max() * 10 ** (-46 / 20))[0]; x = x[max(0, on[0] - 600):on[-1] + 200]; m = x.mean(1); s = hp((x[:, 0] - x[:, 1]) / 2, 180)
    falta = max(0, quanto * np.sqrt((m ** 2).mean()) - np.sqrt((s ** 2).mean())); y = V.abre(m, 1) if falta > 0 else None; s2 = (y[:, 0] - y[:, 1]) / 2 if y is not None else 0 * m; s2 = s2 * falta / (np.sqrt((s2 ** 2).mean()) + 1e-9); return pontas(hp(np.stack([m + s + s2, m - s - s2], 1), 28), .01, .35)
# --- THE RADIOS, ONE PER PLACE (03/12, him: *"os rádios de chegada na aurora, doca e hangar são muito similares, pode ser diferente e com a falha ficando maior na cutscene da doca e quase imperceptível
# no hangar do leviatã"*; and of the end: *"mais baixos, e falhos, mas ir dissipando antes da cena fechar"*). They were alike because all seven went through the same band, at the same level. Now each is
# another WAY TO FAIL.
# 04/12, his ruling after hearing the first try (other voices in every place): the ORIGINAL voices stay. The Aurora as it was (*"ela ainda está próxima do planeta, da frota, então o rádio pega bem"*); the
# dock: *"aplique falha e estática nos originais antigos"*; the hangar: the original call *"bem falhado e estático, com o novo som no final, indicando que o que tinha ali foi interceptado"*; the end stays.
L = [n for n, v in json.load(open('assets/raw/sons/cena/_lista.json', encoding='utf-8')).items() if isinstance(v, list)]
ss = lambda a, b, x: (lambda u: u * u * (3 - 2 * u))(np.clip((x - a) / (b - a), 0, 1))
def ruido(n, sem, lo, hi): return norma(hp(lp(np.random.default_rng(sem).standard_normal(n), hi, 2), lo, 2), 1)
def silabas(m, sem=5, jan=3, pausa=.2):
    """never words, and clean: the voice is cut where it is quiet (between syllables) and the syllables of a phrase change places with their neighbours; the pauses stay where they are, none over `pausa`"""
    r = np.random.default_rng(sem); e = np.maximum(lp(np.abs(m), 14), 0); vale = signal.find_peaks(-e, distance=int(.11 * SR))[0]; c = np.concatenate([[0], vale, [len(m)]]); ps = [m[a:b] for a, b in zip(c[:-1], c[1:]) if b - a > 400]; lim = .10 * max(np.sqrt((p ** 2).mean()) for p in ps); out = []; frase = []
    def solta():
        for j in range(0, len(frase), jan):
            g = frase[j:j + jan]; o = np.roll(np.arange(len(g)), 1 + r.integers(max(1, len(g) - 1))); out.extend(g[q] for q in o)
        frase.clear()
    q = 0
    for p in ps:
        if np.sqrt((p ** 2).mean()) > lim: frase.append(p); q = 0; continue
        solta(); p = p[:max(0, int(pausa * SR) - q)]; q += len(p)
        if len(p) > 300: out.append(p)
    solta(); f = int(.006 * SR); y = np.zeros(sum(map(len, out)) + SR); i = 0
    for p in out: p = p.copy(); p[:f] *= np.linspace(0, 1, f); p[-f:] *= np.linspace(1, 0, f); y[i:i + len(p)] += p; i += len(p) - f
    return y[:i]
def original(n):
    """the radio as he approved it: the take's syllables in other places, the band of a military set, the saturation"""
    return pontas(hp(radio(troca(corta(m1(n)), 11 + L.index(n), .12, .22), 360, 3000), 80), .02, .3)
def falha(x, sem, v0, v1, chia, escorrega=.0):
    """failure and static over a radio that was fine: pieces missing (`v0` to `v1` of it alive, start to end), the storm in the holes (`chia`) and under everything, crackle; `escorrega`: the set slides off its
    frequency now and then, and comes back"""
    n = len(x); t = np.arange(n) / SR; u = t / t[-1]; r = np.random.default_rng(sem); x = norma(x, .2)
    if escorrega: d = sum(escorrega * r.choice([-1, 1]) * np.exp(-((t - c * t[-1]) / .16) ** 2) for c in (r.uniform(.2, .4), r.uniform(.5, .7), r.uniform(.8, .95))); x = np.real(signal.hilbert(x) * np.exp(2j * np.pi * np.cumsum(d) / SR))
    g = np.ones(n); i = 0; deve = 0.0; e = np.sqrt(np.maximum(lp(hp(x, 500) ** 2, 12), 0)); fala = e > .45 * np.percentile(e, 92)   # (the holes are dealt over the SPEECH, evenly: what is owed is always paid, so no draw leaves the voice whole)
    while i < n: k = int(r.uniform(.06, .22) * SR); f_ = fala[i:i + k].mean(); deve += f_ * (1 - (v0 + (v1 - v0) * u[i])) if f_ > .3 else 0; mata = (deve > r.uniform(.25, .95)) if f_ > .3 else r.random() > v0; g[i:i + k] = r.choice([0, 0, .10]) if mata else 1; deve -= f_ if mata and f_ > .3 else 0; i += k
    falha.ultima = float((fala * (g < .5)).sum() / fala.sum()); g = np.convolve(g, np.ones(160) / 160, 'same'); am = np.abs(lp(r.standard_normal(n), 8)); est = ruido(n, sem, 650, 4300) * (.55 + .45 * am / am.mean()).clip(0, 2); q = int(22 * n / SR); tic = np.zeros(n); tic[r.integers(0, n, q)] = r.uniform(-1, 1, q); tic = hp(lp(np.convolve(tic, np.exp(-np.arange(300) / 60), 'same'), 3800), 420)
    return x * g + est * (.035 + .02 * u + chia * (1 - g)) + tic * .5
def interceptado(n, outro, sem):
    """the Leviathan's hangar (04/12, him: *"o som original do rádio bem falhado e estático, com o novo som no final, indicando que o que tinha ali foi interceptado"*): somebody calls for help through a storm; the
    voice is dragged down, the hiss closes as if a mouth shut on it, and on the same channel something else is calling"""
    x = original(n)[:int(3.5 * SR)]; k = int(.55 * SR); v = np.ones(len(x)); v[-k:] = 1 - .6 * ss(0, 1, np.arange(k) / k); x = np.interp(np.cumsum(v), np.arange(len(x)), x); x = falha(x, sem, .62, .30, .12, 60); m = len(x); u = np.arange(m) / m; w = ss(.5, .82, u); w2 = ss(.80, 1, u); x = x * (1 - w) + lp(x, 1500) * w * (1 - w2) + lp(x, 700) * w * w2; x *= 1 - ss(.80, 1, u)
    y = engolido(m1(outro), 2); a = int(2.62 * SR); z = np.zeros(a + len(y)); z[:m] += x; y = y * .2 / np.sqrt((y[int(.5 * SR):int(1.3 * SR)] ** 2).mean()) * 10 ** (-1.5 / 20); z[a:] += y; return z
def engolido(m, sem):
    """the Leviathan's hangar: the body eats the signal. A dull hiss that swells and sinks, and twice, less the second time, the shadow of somebody calling, from the other side of the flesh"""
    x = silabas(corta(m), sem); n = int(3.8 * SR); x = np.resize(x, n); t = np.arange(n) / SR; r = np.random.default_rng(sem); x = norma(hp(lp(x, 1500, 2), 380, 2), .2); v = sum(a * np.exp(-((t - c) / w) ** 2) for c, w, a in ((.85, .34, 1), (1.72, .24, .5))); s = x * v; k = int(2.0 * SR); ir = r.standard_normal(k) * np.exp(-np.arange(k) / (.42 * SR)); ir = lp(ir, 1000) / np.sqrt((ir ** 2).sum())
    cauda = signal.fftconvolve(s, ir)[:n]; return s * .5 + cauda * .9 + ruido(n, sem, 260, 1300) * (.020 + .016 * np.sin(2 * np.pi * t / 3.1 - 1.2) ** 2) * ss(0, .5, t)
def levado(m, sem, dur, v0, v1, queda):
    """the end: the voices come from far, broken, and go — fewer pieces, narrower, lower, until there is only the wind (he: *"ir dissipando antes da cena fechar"*)"""
    x = radio(troca(m, sem, .08, .17), 430, 2500)[:int(dur * SR)]; n = len(x); u = np.arange(n) / n; r = np.random.default_rng(sem); g = np.zeros(n); i = 0
    while i < n: k = int(r.uniform(.07, .26) * SR); g[i:i + k] = 1 if r.random() < v0 + (v1 - v0) * u[i] else r.choice([0, .10]); i += k
    g = np.convolve(g, np.ones(260) / 260, 'same'); w = ss(.25, 1, u); x = x * (1 - w) + lp(x, 1100) * w; est = ruido(n, sem, 500, 3000) * .022 * (1 + .9 * (1 - g)); return (x * g + est) * 10 ** (-queda * ss(0, 1, u) ** 1.2 / 20)
RADIOS = {
    'd.radio1': lambda: falha(original('d.radio1'), 21, .84, .50, .10, 45), 'd.radio2': lambda: falha(original('d.radio2'), 34, .80, .46, .10, 70),
    'l.radio': lambda: interceptado('l.radio', 'l.longe2', 17),
    'f.radio1': lambda: levado(corta(m1('f.radio1')), 63, 4.8, .78, .38, 15), 'f.radio2': lambda: levado(corta(m1('f.radio2')), 64, 3.6, .82, .2, 30),
}
PONTAS = {'d': (.01, .06), 'l': (.02, 1.2), 'f': (.12, .9)}
TAKES = ('l.longe',)   # (a dry voice: never a sound by itself)
S = {k: (lambda k, f: lambda: pontas(hp(f(), 80), *PONTAS[k[0]]))(k, f) for k, f in RADIOS.items()}
for k, n, d in (('a.ar', 8.3, .4), ('d.ar', 7.1, .5), ('l.ar', 9.1, .5)):
    S[k] = (lambda k, n, d: lambda: laco(mistura((hp(nivela(ler(k)), 55), 1), (largo(nivela(m1(k)), n), .7), (largo(estica(m1({'a.ar': 'a.oficina4', 'd.ar': 'd.cabo1', 'l.ar': 'l.boca3'}[k]), 6, .35), 5.3), d)), 19.5))(k, n, d)
COLOSSAIS = ('a.sobe', 'a.racha', 'a.descomp', 'a.detritos', 'd.sobrecarga', 'd.racha', 'l.dor', 'l.desaba', 'l.fecha', 'f.uivo', 'f.restos', 'f.cai', 'f.onda', 'f.sopro')
PANICO = ('a.panico1', 'a.panico2', 'd.panico')
for i, n in enumerate(L):
    if n in S or n.startswith(TAKES): continue
    if n in COLOSSAIS: S[n] = (lambda n: lambda: aberto(n))(n)
    elif n in ('a.torre1', 'a.torre2'): S[n] = (lambda n: lambda: original(n))(n)
    elif n in PANICO: S[n] = (lambda n, i: lambda: pontas(hp(radio(troca(corta(m1(n)), 11 + i), 320, 3300), 80), .01, .12))(n, i)
    elif n == 'a.anuncio': S[n] = lambda: pontas(hp(troca(corta(m1('a.anuncio')), 5, .14, .24), 200), .02, .6)
    else: S[n] = (lambda n: lambda: pontas(hp(corta(m1(n)), 40)))(n)
jogo = lambda n: f'mundo.cut.{n[0]}{n[2].upper()}{n[3:]}'
if __name__ == '__main__':
    if sys.argv[1] == '--abrir':
        para = sys.argv[2]; os.makedirs(para, exist_ok=True)
        for f in sorted(glob.glob('public/sfx/cutscenes/*.ogg') + glob.glob('public/sfx/momentos/momento.aurora.fim.ogg') + glob.glob('public/sfx/final/fim.impacto.ogg')):
            n = os.path.basename(f)[:-4]
            if n in ('cut.piloto', 'cut.leviata.selar', 'cut.leviata.alerta'): continue   # (a signal of the cockpit, and what falls each in its own place)
            x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True).stdout, np.float32).reshape(-1, 2).astype(float); s = np.sqrt(((x[:, 0] - x[:, 1]) ** 2).mean()) / (np.sqrt((x ** 2).mean()) + 1e-9)
            if s > .05: print('já é estéreo:', n); continue
            m = x.mean(1); y = V.abre(m, .42); p = np.abs(y).max(1)   # (the middle is the same sound, at the same level: only the rare peak over full scale is held)
            if p.max() > .985:
                g = np.minimum(1, .985 / np.maximum(V.maximum_filter1d(p, 353), 1e-9)); a = np.exp(-1 / (.06 * SR)); v = 1.0; h = np.empty(len(g))
                for i, t in enumerate(g): v = t if t < v else a * v + (1 - a) * t; h[i] = v
                y = np.clip(y * V.uniform_filter1d(h, 176)[:, None], -.99, .99)
            wavfile.write(f'{para}/{n}.wav', SR, (y * 32767).astype(np.int16)); print('aberto', n, f'{len(y) / SR:.1f} s')
    else:
        saida = sys.argv[1]; pre = sys.argv[2] if len(sys.argv) > 2 else ''; os.makedirs(saida, exist_ok=True)
        for n, f in S.items():
            if not n.startswith(pre): continue
            y = np.nan_to_num(f()); y = norma(lp(y, 9500, 1), .063) if n.endswith('.ar') else y / np.abs(y).max() * .89; p = np.abs(y).max(); y = y / p * .95 if p > .95 else y
            l = 20 * np.log10(np.sqrt(((y[:, 0] - y[:, 1]) ** 2).mean()) / np.sqrt((y.sum(1) ** 2).mean()) + 1e-5) if y.ndim > 1 else -99; wavfile.write(f'{saida}/{jogo(n)}.wav', SR, (y * 32767).astype(np.int16)); print(f'{jogo(n):24s} {len(y) / SR:5.1f} s  largura {l:.0f} dB')
