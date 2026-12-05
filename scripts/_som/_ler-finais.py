# Reads `_medir-finais.mjs`: the loudness second by second (BS.1770, 400 ms windows: the mean and the loudest), against the fight it comes from, and what started in each second.
#   python scripts/_som/_ler-finais.py <x.wav> [...]
import json, sys, numpy as np
from scipy import signal
from scipy.io import wavfile
def k(x, sr):
    f = lambda f0, G, Q: (lambda K, Vh: (lambda Vb, a0: ([(Vh + Vb * K / Q + K * K) / a0, 2 * (K * K - Vh) / a0, (Vh - Vb * K / Q + K * K) / a0], [1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0]))(Vh ** .4996667741545416, 1 + K / Q + K * K))(np.tan(np.pi * f0 / sr), 10 ** (G / 20)); b, a = f(1681.974450955533, 3.999843853973347, .7071752369554196); x = signal.lfilter(b, a, x, axis=0); K = np.tan(np.pi * 38.13547087602444 / sr); Q = .5003270373238773; a0 = 1 + K / Q + K * K; return signal.lfilter([1, -2, 1], [1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0], x, axis=0)
for p in sys.argv[1:]:
    J = json.load(open(p[:-4] + '.json', encoding='utf-8')); sr, x = wavfile.read(p); x = x.astype(float) / 32768; e = (k(x, sr) ** 2).sum(1); c = np.concatenate([[0], np.cumsum(e)]); w, h = int(.4 * sr), int(.1 * sr); M = np.array([-.691 + 10 * np.log10((c[i + w] - c[i]) / w + 1e-12) for i in range(0, len(x) - w, h)]); t = np.arange(len(M)) * .1 + .2; g = J['golpe']; luta = M[(t > 1.5) & (t < g - .2)]; base = 10 * np.log10((10 ** (luta / 10)).mean())
    print(f"\n== {p.replace(chr(92), '/').split('/')[-1]}  a luta: {base:.1f} LUFS (o mais alto {luta.max():.1f}); golpe {g:.1f}s, cutscene {J['cut']}")
    for s in range(int(g) - 1, min(int(t[-1]) + 1, int(g) + 34)):
        q = (t >= s) & (t < s + 1)
        if not q.any(): continue
        n = [f"{b}{'' if v == 1 else f'({v})'}" for a, b, v in J['log'] if s <= a < s + 1]; u = []; [u.append(z) for z in n if z not in u]; print(f"{s - g:5.1f}s {10 * np.log10((10 ** (M[q] / 10)).mean()):6.1f} máx {M[q].max():6.1f} ({M[q].max() - base:+5.1f})  {' '.join(u)[:230]}")
