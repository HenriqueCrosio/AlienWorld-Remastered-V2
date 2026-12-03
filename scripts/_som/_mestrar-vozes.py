# THE VOICES' MASTER (03/12, him: *"consegui escutar de forma mais nítida quando toquei os sons individuais, no conjunto tudo fica muito apagado ou
# baixo demais"*). Measured: the synthesized lines had 5–6 dB less in the same peak than the generated ones he hears well (−12…−14 LUFS against
# −7), and almost nothing from 1 to 5 kHz — under the wall of hits of a real hand, 10–15 dB over them right there. What a dialogue gets in a
# film's mix, per line, without changing what it is:
#   1. CLARITY: the octaves from 600 Hz to 8 kHz brought up to a minimum against its own body (never down), and a little of its own harmonics
#      where it has nothing to bring up (an exciter: the growl's overtones, from its own growl);
#   2. DENSITY: a compressor lifts the quiet syllables and the tail of the word; a limiter with look-ahead holds the peak;
#   3. LEVEL: every line to the same loudest 400 ms (`ALVO`), so the volumes of the catalogue say how loud she is and nothing else.
#   4. WIDTH (03/12, the bosses brought to the standard of the living world): every voice was mono — a point in the middle of the head. Its body goes
#      out to both sides (a short dense reflection, different in each ear, from 220 Hz up); the word itself stays in the middle, as clear as it was.
#      `--so-abre`: only this (a call he approved, as it is). `--leito`: a bed, opened the same way and still closed on itself (nothing else is done to it).
#   python scripts/_som/_mestrar-vozes.py <pasta-wav> <pasta-saida> [prefixo]        (a generated take: `--de <nome>=<arquivo>` …)
import glob, os, sys
import numpy as np
from scipy import signal
from scipy.io import wavfile
from scipy.ndimage import maximum_filter1d, uniform_filter1d
SR = 44100
ALVO = -8.5        # LUFS, the loudest 400 ms
PICO = 10 ** (-1.0 / 20)
OITAVAS = [(800, -7, 5), (1600, -10, 7), (3200, -14, 8), (6400, -21, 7)]   # Hz, the least it may have under its loudest octave (dB), the most it gets
CORPO = [100, 200, 400]
EXCITA = {'torre': .12, 'serpente': .12, 'enguia': .26, 'guardiao': .2, 'besta': .16}
db = lambda p: 10 * np.log10(p + 1e-14)
def lufs(x):
    from math import tan, pi
    f0, G, Q = 1681.974450955533, 3.999843853973347, 0.7071752369554196; K = tan(pi * f0 / SR); Vh = 10 ** (G / 20); Vb = Vh ** 0.4996667741545416; a0 = 1 + K / Q + K * K
    y = signal.lfilter([(Vh + Vb * K / Q + K * K) / a0, 2 * (K * K - Vh) / a0, (Vh - Vb * K / Q + K * K) / a0], [1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0], x)
    f0, Q = 38.13547087602444, 0.5003270373238773; K = tan(pi * f0 / SR); a0 = 1 + K / Q + K * K; y = signal.lfilter([1, -2, 1], [1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0], y)
    w = int(.4 * SR); s = np.concatenate([[0], np.cumsum(y * y)]); return -.691 + db(max((s[i + w] - s[i]) / w for i in range(0, max(1, len(y) - w), w // 8)) if len(y) > w else np.mean(y * y))
def oitava(x, hz):
    f, _, Z = signal.stft(x, SR, nperseg=2048, noverlap=1024); P = np.abs(Z) ** 2; return db(np.percentile(P[(f >= hz / 1.414) & (f < hz * 1.414)].sum(0), 80))
def eq(x, pts):
    """a smooth gain curve over log-frequency (dB at each Hz), zero phase"""
    n = len(x) + 4096; X = np.fft.rfft(x, n); f = np.maximum(20, np.fft.rfftfreq(n, 1 / SR)); g = np.interp(np.log2(f), [np.log2(h) for h, _ in pts], [d for _, d in pts]); return np.fft.irfft(X * 10 ** (g / 20), n)[:len(x)]
def comprime(x, abaixo=9, razao=3.0, ataque=.006, solta=.13):
    e = np.maximum(signal.lfilter([1 - np.exp(-1 / (.01 * SR))], [1, -np.exp(-1 / (.01 * SR))], x * x), 1e-12); d = db(e); lim = np.percentile(d[d > d.max() - 40], 97) - abaixo; alvo = np.minimum(0, -(d - lim) * (1 - 1 / razao)); g = np.empty(len(x)); v = 0.0; a, s = np.exp(-1 / (ataque * SR)), np.exp(-1 / (solta * SR))
    for i, t in enumerate(alvo): k = a if t < v else s; v = k * v + (1 - k) * t; g[i] = v
    return x * 10 ** (g / 20)
def limita(x, teto=PICO, olha=.004, solta=.06):
    m = int(olha * SR); p = np.abs(x)
    g = np.minimum(1, teto / np.maximum(maximum_filter1d(p, 2 * m + 1), 1e-9)); s = np.exp(-1 / (solta * SR)); v = 1.0; h = np.empty(len(g))
    for i, t in enumerate(g): v = t if t < v else s * v + (1 - s) * t; h[i] = v
    return np.clip(x * uniform_filter1d(h, m), -teto, teto)
def abre(x, quanto=.34, seg=.42, volta=False, sem=4):
    """stereo: the same in the middle, its reflections apart"""
    r = np.random.default_rng(sem); n = int(seg * SR); t = np.arange(n) / SR; b, a = signal.butter(2, 220 / (SR / 2), 'high'); h = signal.lfilter(b, a, x); env = np.minimum(1, t / .006) * np.exp(-t / (seg * .28)); lado = []
    for _ in (0, 1):
        ir = r.standard_normal(n) * env; b2, a2 = signal.butter(2, 5200 / (SR / 2)); ir = signal.lfilter(b2, a2, ir)
        if volta: m = len(x); y = np.fft.irfft(np.fft.rfft(h) * np.fft.rfft(ir, m), m)
        else: y = signal.fftconvolve(h, ir)[:len(x)]
        lado.append(y)
    s = (lado[0] - lado[1]) / 2; s *= quanto * np.sqrt(np.mean(x * x)) / (np.sqrt(np.mean(s * s)) + 1e-9); return np.stack([x + s, x - s], 1)
def mestre(x, quem):
    x = x / (np.abs(x).max() + 1e-9); corpo = max(oitava(x, h) for h in CORPO)
    pts = [(20, 0), (450, 0)] + [(h, float(np.clip(corpo + falta - oitava(x, h), 0, mx))) for h, falta, mx in OITAVAS]; pts.append((12000, pts[-1][1] * .4)); y = eq(x, pts)
    k = EXCITA.get(quem, .12); b, a = signal.butter(2, 500 / (SR / 2), 'high'); r = signal.lfilter(b, a, y); r = r / (np.sqrt(np.mean(r * r)) + 1e-9); h = np.tanh(2.2 * r) - .35 * np.tanh(r) ** 2; b, a = signal.butter(3, [1500 / (SR / 2), 7000 / (SR / 2)], 'band'); h = signal.lfilter(b, a, h); h *= np.sqrt(np.mean(y * y)) / (np.sqrt(np.mean(h * h)) + 1e-9); y = y + k * h
    y = comprime(y); y /= np.abs(y).max()
    g = 0.0
    for _ in range(8): z = limita(np.tanh(y * 10 ** (g / 20) * .9) / .9); g += ALVO - lufs(z)  # (a soft clip before the limiter, so it works less)
    return limita(np.tanh(y * 10 ** (min(g, 14) / 20) * .9) / .9), pts
if __name__ == '__main__':
    leito = '--leito' in sys.argv; de, para = sys.argv[1:3]; pre = next((a for a in sys.argv[3:] if not a.startswith('--') and '=' not in a), ''); os.makedirs(para, exist_ok=True); itens = [(os.path.basename(f)[:-4], f) for f in sorted(glob.glob(f'{de}/*.wav'))]
    if '--de' in sys.argv: itens = [a.split('=') for a in sys.argv if '=' in a]; itens = [(n, f'{de}/{f}') for n, f in itens]
    for nome, f in itens:
        if not nome.startswith(pre): continue
        if f.endswith('.flac'): import subprocess; sr, x = SR, np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 's16le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True).stdout, np.int16).reshape(-1, 2)
        else: sr, x = wavfile.read(f)
        x = x.astype(float) / (32768 if x.dtype == np.int16 else 1); x = x.mean(1) if x.ndim > 1 else x
        if sr != SR: x = signal.resample_poly(x, SR, sr)
        if 'ponte' in nome:  # the warship's loudspeaker: the order is heard, the words are not (the syllables change places, `_montar-mundo.py`)
            import importlib.util; _e = importlib.util.spec_from_file_location('mundo', os.path.join(os.path.dirname(__file__), '_montar-mundo.py')); _m = importlib.util.module_from_spec(_e); _e.loader.exec_module(_m); x = _m.troca(x, 7)
        x0 = x; on = np.nonzero(np.abs(x) > .0015 * np.abs(x).max())[0]; x = x[max(0, on[0] - 200):on[-1] + 1]; antes = lufs(x / np.abs(x).max() * PICO)
        if '--so-abre' in sys.argv: y = abre(x0 / np.abs(x0).max()); y *= np.abs(x0).max() / np.abs(y).max(); wavfile.write(f'{para}/{nome}.wav', SR, (y * 32767).astype(np.int16)); print(nome, 'aberto'); continue
        if leito: y = abre(x0, .5, .5, True); y *= min(1, .97 / np.abs(y).max()); wavfile.write(f'{para}/{nome}.wav', SR, (y * 32767).astype(np.int16)); print(nome, 'leito aberto'); continue
        y, pts = mestre(x, nome.split('.')[1]); y[:66] *= np.linspace(0, 1, 66); k = min(len(y), int(.06 * SR)); y[-k:] *= np.linspace(1, 0, k) ** 2
        z = abre(y); z *= PICO / np.abs(z).max(); wavfile.write(f'{para}/{nome}.wav', SR, (z * 32767).astype(np.int16)); print(f'{nome:28s} {len(y) / SR:4.1f} s  {antes:6.1f} → {lufs(y):5.1f} LUFS   clareza +{"/+".join(f"{d:.0f}" for _, d in pts[2:-1])}')
