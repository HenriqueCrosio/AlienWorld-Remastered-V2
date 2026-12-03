# Reads what `_medir-vozes.mjs` recorded (03/12). For each line: its level and the level of everything else while it lasts (dB, K-weighted),
# and the GLIMPSES (Cooke 2006): of the spectro-temporal area where the line lives, how much stands at least 3 dB over everything else — what
# the ear can grab. Speech is followed from ~30 % on; what he says he hears well (her attacks) is measured by the same ruler, as the reference.
#   python scripts/_som/_medir-vozes.py <pasta> [--cada] [arquivos…]
import glob, json, os, sys
import numpy as np
from scipy.signal import lfilter, stft
pasta = sys.argv[1]; cada = '--cada' in sys.argv; so = [a for a in sys.argv[2:] if not a.startswith('--')]
BANDAS = [100 * 2 ** (i / 3) for i in range(20)]  # 100 Hz … 8 kHz
def k_filtro(x, sr):
    # BS.1770: the head's shelf, and the low cut
    from math import tan, pi, sqrt
    f0, G, Q = 1681.974450955533, 3.999843853973347, 0.7071752369554196; K = tan(pi * f0 / sr); Vh = 10 ** (G / 20); Vb = Vh ** 0.4996667741545416; a0 = 1 + K / Q + K * K
    x = lfilter([(Vh + Vb * K / Q + K * K) / a0, 2 * (K * K - Vh) / a0, (Vh - Vb * K / Q + K * K) / a0], [1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0], x)
    f0, Q = 38.13547087602444, 0.5003270373238773; K = tan(pi * f0 / sr); a0 = 1 + K / Q + K * K
    return lfilter([1, -2, 1], [1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0], x)
def espectro(x, sr):
    f, t, Z = stft(x, sr, nperseg=2048, noverlap=2048 - 882, window='hann', boundary=None); P = np.abs(Z) ** 2
    return np.array([P[(f >= b / 2 ** (1 / 6)) & (f < b * 2 ** (1 / 6))].sum(0) for b in BANDAS]) + 1e-14
db = lambda p: 10 * np.log10(p + 1e-14)
def analisa(v, resto, sr):
    V, R = espectro(v, sr), espectro(resto, sr); Vd, Rd = db(V), db(R)
    # the ear's weight, so the rumble does not count as the line: A-weighting per band
    fb = np.array(BANDAS); A = 20 * np.log10((12194 ** 2 * fb ** 4) / ((fb ** 2 + 20.6 ** 2) * np.sqrt((fb ** 2 + 107.7 ** 2) * (fb ** 2 + 737.9 ** 2)) * (fb ** 2 + 12194 ** 2))) + 2
    va = Vd + A[:, None]; onde = va > va.max() - 25
    g = 100 * (Vd > Rd + 3)[onde].mean()
    kv, kr = k_filtro(v, sr), k_filtro(resto, sr); w = int(sr * 0.4); n = max(1, (len(kv) - w) // (w // 4) + 1)
    lv = np.array([np.mean(kv[i * (w // 4):i * (w // 4) + w] ** 2) for i in range(n)]); lr = np.array([np.mean(kr[i * (w // 4):i * (w // 4) + w] ** 2) for i in range(n)])
    forte = lv > lv.max() / 10
    return g, db(lv.max()) - 0.7, db(lr[forte].mean()) - 0.7, db(lv[forte].mean()) - db(lr[forte].mean())
for j in sorted(glob.glob(f'{pasta}/*.json')):
    nome = os.path.basename(j)[:-5]
    if so and nome not in so: continue
    m = json.load(open(j, encoding='utf-8')); sr = int(m['sr'])
    x = np.fromfile(f'{pasta}/{nome}.f32', np.float32).reshape(-1, 5).T; voz, atq, tiro, mundo, trilha = x
    linhas = {0: [], 1: []}
    for k, canal in ((0, voz), (1, atq)):
        for l in [l for l in m['log'] if l['tipo'] == k and l['dur'] > 0.25]:
            if l['nome'].endswith('Longe') or l['nome'].endswith(('resposta', 'sirene')): continue
            a, b = int(l['t'] * sr), int((l['t'] + min(l['dur'], 6)) * sr)
            if a < 0 or b > len(canal) or b - a < 4096: continue
            v = canal[a:b]
            if np.abs(v).max() < 1e-4: continue
            # (what else of the same kind sounds with it cannot be told apart: it counts with it)
            g, lv, lr, d = analisa(v, (mundo - canal + trilha)[a:b], sr); linhas[k].append((l['nome'], l['natural'], g, lv, lr, d))
    nat = [l for l in m['log'] if l['tipo'] == 0 and l['natural']]
    med = lambda L, i: float(np.median([l[i] for l in L])) if L else float('nan')
    print(f"\n### {nome}  ({m['lugar']}, trilha {m['musica']})  falas sozinhas em {m['natural']:.0f} s: {len(nat)}")
    for k, t in ((0, 'as vozes '), (1, 'os ataques')):
        L = linhas[k]; print(f"  {t}  n={len(L):3d}  ouvido {med(L, 2):3.0f} %   nível {med(L, 3):6.1f}   o resto {med(L, 4):6.1f}   a voz sobre o resto {med(L, 5):+5.1f} dB")
    if cada:
        por = {}
        for l in linhas[0]: por.setdefault(l[0], []).append(l)
        for n, L in sorted(por.items()): print(f"     {n:30s} ×{len(L)}  ouvido {med(L, 2):3.0f} %   nível {med(L, 3):6.1f}   resto {med(L, 4):6.1f}   {med(L, 5):+5.1f} dB")
