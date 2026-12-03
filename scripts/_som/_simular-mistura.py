# THE RULES OF THE MIX APPLIED AFTERWARDS, on the same play (`_gravar-camadas.mjs`): today's, the document's, and what lies between — how much of
# each thing the ear can catch (cells of 1/3 octave × 20 ms where it stands over everything else), how long the track stays down, and why.
#   python scripts/_som/_simular-mistura.py <pasta>
import glob, json, os, sys
import numpy as np
from scipy.signal import lfilter
pasta = sys.argv[1]; _c = open(os.path.join(os.path.dirname(__file__), '_medir-vozes.py'), encoding='utf-8').read(); import scipy.signal as _s; stft = _s.stft; exec(_c[_c.index('BANDAS ='):_c.index('def analisa')])
NOMES = ['voz', 'ataque', 'golpes', 'ambiente', 'motor', 'presenca', 'trilha']
fb = np.array(BANDAS); A = 20 * np.log10((12194 ** 2 * fb ** 4) / ((fb ** 2 + 20.6 ** 2) * np.sqrt((fb ** 2 + 107.7 ** 2) * (fb ** 2 + 737.9 ** 2)) * (fb ** 2 + 12194 ** 2))) + 2
g = lambda d: 10 ** (d / 20)
def pico(sr, hz, q, d):
    a = 10 ** (d / 40); w = 2 * np.pi * hz / sr; al = np.sin(w) / (2 * q); a0 = 1 + al / a; return np.array([1 + al * a, -2 * np.cos(w), 1 - al * a]) / a0, np.array([1, -2 * np.cos(w) / a0, (1 - al / a) / a0])
def fala_env(m, n, sr, dbmax):
    """the gain of a group for the lines of the play (ABRE: 90 ms down, until it has been said, 600 ms back), in dB, per sample at 1 kHz"""
    k = int(n / sr * 1000); e = np.zeros(k)
    for l in m['log']:
        if not l.get('abre'): continue
        a, b = int(l['t'] * 1000), int((l['t'] + l['dito']) * 1000); t = np.arange(max(0, a), min(k, b + 600)); v = np.clip((t - a) / 90, 0, 1) * np.clip(1 - (t - b) / 600, 0, 1); e[t] = np.maximum(e[t], v * l['abre'])
    return np.interp(np.arange(n) / sr * 1000, np.arange(k), e) * dbmax
def duck_trilha(m, mundo, sr, fala=-6, solta=2.5, solta_fala=None):
    """`Music.passo`: every 40 ms, the world's short RMS over −15 dBFS × 0.5, at most −4; a line −6; 40 dB/s down, `solta` back (a line's own, if given)"""
    p = int(.04 * sr); out = []; d = 0.0; falou = False; F = [(l['t'], l['t'] + l['dito'], l['abre']) for l in m['log'] if l.get('abre')]; porque = {'fala': 0, 'mundo': 0, 'volta': 0}
    for i in range(2048, len(mundo), p):
        t = i / sr; r = 10 * np.log10(np.mean(mundo[i - 2048:i] ** 2) + 1e-12); w = max(-4, min(0, -(r + 15) * .5)); f = fala * max([a for s, e, a in F if s <= t < e] or [0]); alvo = min(w, f)
        if f < 0: falou = True
        elif d >= -0.05: falou = False
        s = solta_fala if solta_fala and falou and f == 0 else solta; d = max(alvo, d - 40 * .04) if alvo < d else min(alvo, d + s * .04); out.append(d)
        if d < -1: porque['fala' if f <= d + .3 and f < 0 else 'mundo' if w <= d + .3 and w < 0 else 'volta'] += 1
    r = np.repeat(out, p); r = np.concatenate([np.zeros(2048), r])[:len(mundo)]; return np.pad(r, (0, len(mundo) - len(r)), mode='edge'), {k: 100 * v / len(out) for k, v in porque.items()}
VAR = {'hoje': dict(amb=0, mot=0, pre=0, hz=1600, bur=-4), 'documento': dict(amb=4.08, mot=1.69, pre=2.07, hz=1800, bur=-1.5), 'meio': dict(amb=2, mot=0, pre=0, hz=1600, bur=-2.5)}
def monta(x, v, sr):
    y = x.copy(); b, a = pico(sr, 1600, .6, -4); y[3] = lfilter(a, b, y[3]) if v['bur'] != -4 or v['hz'] != 1600 else y[3]   # the hole it was recorded with, undone
    if v['bur'] != -4 or v['hz'] != 1600: b2, a2 = pico(sr, v['hz'], .6, v['bur']); y[3] = lfilter(b2, a2, y[3])
    y[3] *= g(v['amb']); y[4] *= g(v['mot']); y[5] *= g(v['pre']); return y
def visto(E, i, lim=0):
    """% of the cells where the thing lives (within 25 dB of its loudest, as the ear weighs them) in which it stands `lim` dB over all the rest"""
    P = E[i]; R = sum(E[j] for j in range(len(E)) if j != i); va = db(P) + A[:, None]; onde = va > np.percentile(va.max(0), 95) - 25; return 100 * (db(P) > db(R) + lim)[onde].mean()
def cada(m, y, sr):
    """median glimpse of the lines"""
    L = []; resto = y.sum(0) - y[0]
    for l in m['log']:
        if not l.get('abre') or l['dito'] < .25: continue
        a, b = int(l['t'] * sr), int((l['t'] + l['dito']) * sr)
        if a < 0 or b > y.shape[1] or b - a < 4096: continue
        V, R = espectro(y[0][a:b], sr), espectro(resto[a:b], sr); va = db(V) + A[:, None]; L.append(100 * (db(V) > db(R) + 3)[va > va.max() - 25].mean())
    return np.median(L) if L else np.nan, len(L)
for j in sorted(glob.glob(f'{pasta}/*.json')):
    m = json.load(open(j, encoding='utf-8')); sr = int(m['sr']); nome = m['onde']; x = np.fromfile(j[:-5] + '.f32', np.float32).reshape(-1, m.get('canais', 7)).T.astype(float)[:7]; n = x.shape[1]; boss = not nome.startswith('f')
    L = lambda c: db(np.mean(k_filtro(c, sr)[sr:] ** 2)) - .7
    print(f'\n### {nome} · {n / sr:.0f} s   níveis (LUFS): ' + ' · '.join(f'{k} {L(x[i]):.1f}' for i, k in enumerate(NOMES) if np.abs(x[i]).max() > 1e-4))
    if not boss:
        for v, p in VAR.items():
            y = monta(x, p, sr); d, pq = duck_trilha(m, y[:6].sum(0), sr); y[6] *= g(d); E = [espectro(c, sr) for c in y]; o = [db(np.mean(espectro(y[3], sr)[:, :].mean(1)[a:b]) / np.mean(E[6].mean(1)[a:b])) for a, b in ((4, 7), (7, 10), (10, 13), (13, 16))]
            print(f'  {v:10s} o cenário aparece {visto(E, 3):4.1f} % (percebido, −6 dB: {visto(E, 3, -6):4.1f} %) · a trilha {visto(E, 6):4.1f} % · os golpes {visto(E, 2):4.1f} %   cenário sobre a trilha em 315/630/1,2k/2,5k: {" ".join(f"{q:+.0f}" for q in o)} dB   pico {20 * np.log10(np.abs(y.sum(0)).max()):+.1f}')
        sem = x[:6].sum(0); d1, p1 = duck_trilha(m, sem, sr); d2, p2 = duck_trilha(m, x[0] + x[1] + x[2], sr); fundo = x[3] + x[4] + x[5]; r = [10 * np.log10(np.mean(fundo[i:i + 2048] ** 2) + 1e-12) for i in range(0, n - 2048, 2048)]
        print(f'  o sidechain: o fundo sozinho (cenário + motor) no máximo a {max(r):.1f} dBFS (o limiar é −15) · trilha abaixada mais de 1 dB: {sum(p1.values()):.1f} % do tempo; ouvindo só golpes: {sum(p2.values()):.1f} %; diferença máxima {np.abs(d1 - d2).max():.2f} dB')
    else:
        casos = {'sem abrir nada': (0, 0, 0, 0, 0, 0), 'hoje': (-7, -1, -6, -5, -6, -6), 'cenário/motor/leito só −3': (-7, -1, -3, -3, -3, -6), 'cenário/motor/leito sem ceder': (-7, -1, 0, 0, 0, -6), 'só golpes e trilha, trilha −4': (-7, -1, 0, 0, 0, -4)}
        for v in ('hoje', 'documento'):
            b0 = monta(x, VAR[v], sr)
            for c, (go, at, am, mo, pr, tr) in casos.items():
                if v == 'documento' and c not in ('hoje', 'cenário/motor/leito sem ceder'): continue
                y = b0.copy()
                for i, q in ((2, go), (1, at), (3, am), (4, mo), (5, pr)): y[i] *= g(fala_env(m, n, sr, q)) if q else 1
                d, pq = duck_trilha(m, y[:6].sum(0), sr, tr); y[6] *= g(d); z, k = cada(m, y, sr); print(f'  pisos de {v:9s} · {c:32s} as falas ouvidas {z:3.0f} % ({k})')
        y = x.copy()
        for i, q in ((2, -7), (1, -1), (3, -6), (4, -5), (5, -6)): y[i] *= g(fala_env(m, n, sr, q))
        W = y[:6].sum(0); F = np.mean(fala_env(m, n, sr, 1) > .5) * 100
        for rot, s in (('2,5 dB/s (hoje)', None), ('5 dB/s (1,2 s)', 5), ('10 dB/s (0,6 s)', 10)):
            d, pq = duck_trilha(m, W, sr, solta_fala=s); print(f'  a volta da trilha depois da fala a {rot:16s}: abaixada mais de 1 dB {sum(pq.values()):4.1f} % do tempo (falando {pq["fala"]:.0f}, golpe grande {pq["mundo"]:.0f}, só voltando {pq["volta"]:.0f}) · a média perde {-(db(np.mean((x[6] * g(d)) ** 2)) - db(np.mean(x[6] ** 2))):.1f} dB')
        print(f'  alguém fala {F:.0f} % do tempo')
