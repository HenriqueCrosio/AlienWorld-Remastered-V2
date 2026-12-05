# THE ALIEN SHIPS THAT PASS (04/12, 3rd round). Him: *"precisa fazer sentir o efeito de vir de trás da cabeça, passar e sumir ao longe"*, and *"precisam ser de naves, sem barulho de jatos, caças etc....algo mais puxado para star wars"*.
# The method of those films, with our own takes: a HOWL held (an animal's, a metal creature's), the hiss of a wet road, an electric hum; nothing that roars wide like a jet. Then the passage is physics: the path around the head gives
# the fall of the pitch (Doppler), the level, how dark it is (behind the head, far away) and what each ear hears (`_espaco.mjs`, the browser's measured ears). Each stage's ship has ONE voice, in its dive and in its flights.
#   python scripts/_som/_voo-nave.py <pasta-saida>     → rasante.desce{1,2,3}{a,b}.wav, rasante.vai{1,2,3}{e,d}.wav, rasante.laser{1,2,3}.wav
import importlib.util, json, os, subprocess, sys, tempfile
import numpy as np
from scipy import signal
from scipy.io import wavfile
e = importlib.util.spec_from_file_location('mundo', os.path.join(os.path.dirname(__file__), '_montar-mundo.py')); W = importlib.util.module_from_spec(e); e.loader.exec_module(W); W.RAW = 'assets/raw/sons/passada'; SR = W.SR; lp, hp, norma = W.lp, W.hp, W.norma
C = 64.0  # the speed of sound in units of the path: a ship at 22 falls about an octave as it passes
def segura(nome, a, b, dur, tom=1.0, sem=1):
    """one steady stretch of a take held for `dur` s at another pitch, its roughness kept (WSOLA: grains that meet in phase, read forward and back)"""
    x = W.ler(nome).mean(1)[int(a * SR):int(b * SR)]; x = np.interp(np.arange(0, len(x) - 1, tom), np.arange(len(x)), x); N, H, B = int(.09 * SR), int(.045 * SR), int(.012 * SR); w = np.hanning(N); r = np.random.default_rng(sem); fim = len(x) - N - B - H - 2; n = int(dur * SR); out = np.zeros(n + N); p, v = float(B), 1.0; ant = None
    for o in range(0, n, H):
        q = int(np.clip(p, B, fim))
        if ant is not None: alvo = x[ant + H:ant + H + N // 2]; c = signal.correlate(x[q - B:q + B + N // 2], alvo, 'valid', 'fft'); q = q - B + int(np.argmax(c))
        out[o:o + N] += x[q:q + N] * w; ant = min(q, fim); p += v * H * r.uniform(.5, .9)
        if p >= fim: v = -1.0
        if p <= B: v = 1.0
    return norma(out[:n], .1)
def faixa(x, lo, hi): return norma(hp(lp(x, hi), lo), .1)
def brilha(x, hz, db): return x + (10 ** (db / 20) - 1) * hp(x, hz, 1)
def vivo(n, sem, hz, quanto): r = np.random.default_rng(sem).standard_normal(n // 400 + 8); return 1 + quanto * np.interp(np.arange(n) / 400, np.arange(len(r)), norma(lp(np.pad(r, 60, 'reflect'), hz * 400 * 2 / 2 * .9 if hz * 400 < SR / 2 else 900)[60:-60], 1))
DUR = 9.0; t_ = np.arange(int(DUR * SR)) / SR
def voz(f):
    n = len(t_)
    if f == 1:  # a heavy bomber: an animal too big, three thrusters that beat
        y = segura('nave.uivo1', 3.4, 4.6, DUR, .5) + .55 * segura('nave.uivo1', 3.5, 4.5, DUR, 1.0, 6) + .6 * segura('nave.uivo3', .5, 2.2, DUR, 1.25) + .5 * segura('nave.zumbe', .5, 5, DUR, .85) + .24 * faixa(segura('nave.molhado', 3, 4.9, DUR, .9), 900, 4200); return brilha(np.tanh(norma(brilha(y, 700, 7) * (1 + .28 * np.sin(2 * np.pi * 15 * t_)), .17) * 2.4), 900, 6)
    if f == 2:  # a shard: it shrieks, and the air tears behind it
        y = segura('nave.uivo1', 3.4, 4.6, DUR, 1.0) + .5 * segura('nave.uivo1', 3.5, 4.5, DUR, 1.49, 4) + .34 * segura('nave.uivo2', 1, 3.8, DUR, 1.2) + .5 * faixa(segura('nave.molhado', 3, 4.9, DUR, 1.2), 1400, 7000) + .2 * segura('nave.zumbe', .5, 5, DUR, 1.3); return brilha(np.tanh(norma(brilha(y, 900, 9), .18) * 2.8), 1200, 7)
    # a moth of metal: a hollow wail that wavers, beaten by the membranes
    q = np.arange(n) + .0042 * SR * np.sin(2 * np.pi * 4.6 * t_) * .9; bate = .5 + .5 * np.sin(2 * np.pi * 21 * t_ + 1.2 * np.sin(2 * np.pi * .7 * t_))
    y = np.interp(q, np.arange(n), segura('nave.uivo2', 1, 3.8, DUR, .66) + .55 * segura('nave.uivo1', 3.4, 4.6, DUR, .74, 3)) * (.55 + .6 * bate) + .6 * segura('nave.uivo3', .5, 2.2, DUR, 1.1) + .42 * faixa(segura('nave.membrana', .5, 5.5, DUR, .45), 260, 3000) * bate ** 2; return brilha(np.tanh(norma(brilha(y, 800, 10), .18) * 2.8), 1000, 9)
def passa(src, P, dur, r0=3.0, cai=.95, sem=0):
    """`src` along the path `P(t)` → what arrives at the head (mono), its path there, and how much of it is far"""
    te = np.linspace(-1.5, dur + 1, 4000); p = np.stack(P(te), 1); r = np.linalg.norm(p, axis=1); tr = te + r / C; tr -= r.min() / C; t = np.arange(int(dur * SR)) / SR; em = np.interp(t, tr, te); q = np.stack([np.interp(em, te, p[:, i]) for i in range(3)], 1); d = np.linalg.norm(q, axis=1)
    y = np.interp((em + 1.8) * SR, np.arange(len(src)), src) * (r0 / (r0 + d)) ** np.where(q[:, 2] < 0, cai * .8, cai)
    tras = np.clip(-q[:, 2] / d, 0, 1); corte = 11000 / (1 + d / 9) * (1 - .74 * tras ** .7); corte = np.clip(corte, 500, 11000); B = np.geomspace(500, 11000, 7); Y = np.stack([lp(y, b) for b in B]); k = np.interp(np.log(corte), np.log(B), np.arange(7)); i = np.clip(k.astype(int), 0, 5); f = k - i; y = Y[i, np.arange(len(y))] * (1 - f) + Y[i + 1, np.arange(len(y))] * f
    return y, q, d
def espaco(vozes, dur, ar):
    """to two ears; the weight in the middle; and the place answering, more and more of it as the ship goes"""
    n = int(dur * SR); pasta = tempfile.mkdtemp(); J = {'sr': SR, 'n': n, 'saida': f'{pasta}/o.f32', 'vozes': []}; seco = np.zeros(n); wet = np.zeros(n)
    for i, (y, q, d) in enumerate(vozes): y.astype(np.float32).tofile(f'{pasta}/{i}.f32'); g = np.arange(0, n, SR // 100); J['vozes'].append({'arquivo': f'{pasta}/{i}.f32', 'passo': .01, **{c: q[g, j].round(4).tolist() for j, c in enumerate('xyz')}}); seco += y; wet += y * np.clip(d / 16, .12, 2.4)
    json.dump(J, open(f'{pasta}/j.json', 'w')); subprocess.run(['node', 'scripts/_som/_espaco.mjs', f'{pasta}/j.json'], check=True); o = np.fromfile(J['saida'], np.float32).reshape(-1, 2).astype(float)
    pan = np.clip(sum(q[:, 0] / (d + 2) for _, q, d in vozes) / len(vozes), -1, 1); baixo = lp(seco, 200); o = hp(o, 200) + np.stack([baixo * np.sqrt((1 - pan * .6) / 2), baixo * np.sqrt((1 + pan * .6) / 2)], 1) * 1.25
    seg = 2.2 if ar else 1.1; m = int(seg * SR); R = np.random.default_rng(7).standard_normal((m, 2)) * np.exp(-np.arange(m) / SR * (3.0 if ar else 5.0))[:, None]; R = lp(hp(R, 160), 2600 if ar else 1700); R /= np.sqrt((R ** 2).sum(0)); atraso = int(.045 * SR); cauda = np.stack([signal.fftconvolve(np.pad(wet, (atraso, 0))[:n], R[:, c])[:n] for c in (0, 1)], 1); return o + (.34 if ar else .22) * cauda
def fecha(y, a=.12, b=.9): i, j = int(a * SR), int(b * SR); g = np.ones(len(y)); g[:i] = np.linspace(0, 1, i) ** 2; g[-j:] = np.linspace(1, 0, j) ** 2; return hp(y * g[:, None], 35)
PASSA = {'vai': 1.0, 'desce': 1.72}  # s from the start of the file to the ship at the head (the game starts the picture by it)
def vai(f, lado, ar):
    """a flight: from behind the head, over it, and gone ahead — the leader and two wingmen, each on its own line"""
    s = voz(f); v = 22.0; tp = PASSA['vai']; out = []
    for i, (dx, dt, g, tom) in enumerate([(1.6, 0, 1, 1), (-5.5, .17, .55, .95), (7.5, .30, .5, 1.06)]):
        src = s if tom == 1 else np.interp(np.arange(len(s)) * tom % (len(s) - 1), np.arange(len(s)), s); P = lambda t, dx=dx, dt=dt: (lado * (dx + 2.6 * np.clip(-(t - tp - dt), -2, 1.2)), 2.0 + 0 * t, v * (t - tp - dt)); y, q, d = passa(np.roll(src, i * 9000), P, 4.4, cai=1.25); out.append((y * g, q, d))
    return fecha(espaco(out, 4.4, ar), .15, 1.4)
def desce(f, k, ar):
    """the dive: from over and behind the right shoulder, past the ship, down to the left and gone"""
    s = voz(f); s = np.interp(np.arange(0, len(s) - 1, 1.12 if k == 'a' else 1.03), np.arange(len(s)), s); s = np.pad(s, (0, len(t_) - len(s)), 'wrap') if len(s) < len(t_) else s; u = np.array([-.50, -.58, .64]); u /= np.linalg.norm(u); v = 21.0; tp = PASSA['desce']; perto = np.array([1.9, 0.6, 2.0]); P = lambda t: tuple(perto[i] + u[i] * v * (t - tp) for i in range(3)); y, q, d = passa(s, P, 4.2, cai=1.15); return fecha(espaco([(y, q, d)], 4.2, ar), .25, 1.2)
def laser(f):
    """ONE bolt (the game plays one per volley, when it leaves the gun): a struck steel cable — the high notes arrive before the low ones — over the body of a take"""
    de, ate, tau, dur, nome, a, b, corpo = {1: (3000, 150, .040, .42, 'laser.f1a', .13, .55, .9), 2: (5200, 360, .024, .28, 'laser.f2a', .0, .30, .6), 3: (3800, 210, .055, .44, 'laser.f3b', .33, .80, .75)}[f]
    n = int((dur + .25) * SR); t = np.arange(n) / SR; out = []
    for c, d in ((0, 1), (1, 1.013)):
        fr = ate + (de * d - ate) * (1 + t / tau) ** -2; w = 2 * np.pi * np.cumsum(fr) / SR; y = np.sin(w) + .45 * np.sin(2 * w + .4) + .22 * np.sin(3.01 * w); y *= np.exp(-t / (dur * .34))
        if f == 3: y *= .6 + .5 * np.sin(2 * np.pi * 74 * t)
        x = W.ler(nome)[int(a * SR):int(b * SR), c]; x = np.pad(hp(x, 70), (0, max(0, n - len(x))))[:n]; x = norma(x, .1) * np.exp(-t / (dur * .45)); est = np.random.default_rng(3 + c).standard_normal(n) * np.exp(-t / .004); y = np.tanh(norma(y, .12) * 2.2) * .5 + corpo * x * .8 + .05 * est
        i = np.random.default_rng(11 + c).standard_normal(int(.5 * SR)) * np.exp(-np.arange(int(.5 * SR)) / SR * 11); i = lp(i, 2600); i /= np.sqrt((i ** 2).sum()); out.append(y + .16 * signal.fftconvolve(y, i)[:n])
    y = np.stack(out, 1); g = np.ones(n); g[-int(.2 * SR):] = np.linspace(1, 0, int(.2 * SR)) ** 2; return hp(y * g[:, None], 45)
if __name__ == '__main__':
    saida = sys.argv[1]; so = sys.argv[2] if len(sys.argv) > 2 else ''; os.makedirs(saida, exist_ok=True)
    for f in (1, 2, 3):
        for nome, fn in ((f'rasante.desce{f}a', lambda: desce(f, 'a', f == 1)), (f'rasante.desce{f}b', lambda: desce(f, 'b', f == 1)), (f'rasante.vai{f}e', lambda: vai(f, -1, f == 1)), (f'rasante.vai{f}d', lambda: vai(f, 1, f == 1)), (f'rasante.laser{f}', lambda: laser(f))):
            if so not in nome: continue
            y = np.nan_to_num(fn()); y = y / np.abs(y).max() * .9; wavfile.write(f'{saida}/{nome}.wav', SR, (y * 32767).astype(np.int16)); print(f'{nome:18s} {len(y) / SR:4.2f} s', flush=True)
