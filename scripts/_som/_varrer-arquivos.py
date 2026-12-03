# THE SWEEP, PART 2 — EVERY SOUND FILE OF THE CATALOGUE (02/12, him: *"faça uma varredura completa"*). Decodes each file as
# the game does and looks for the small defects an ear catches without knowing what they are:
#   - LATE: silence before the sound (a shot or a click that starts 40 ms late feels soft and out of sync);
#   - CUT: the file ends (or starts) in the middle of the sound → a click;
#   - SEAM: a loop whose end does not meet its start (a click or a step at every lap);
#   - STEREO: one side louder than the other, or the two sides out of phase (it vanishes on a mono speaker);
#   - DC, clipped samples, dead silence at the tail (it holds one of the 24 voices for nothing);
#   - the M4A against the OGG (Safari hears the other file): level and length.
#   node --experimental-transform-types scripts/_som/_exportar-catalogo.mts > <catalogo.json>
#   python scripts/_som/_varrer-arquivos.py <catalogo.json> [saida.json]
import json, subprocess, sys
import numpy as np

cat = json.load(open(sys.argv[1], encoding='utf-8-sig'))
SR = 44100

def ler(p):
    info = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=channels,sample_rate,duration', '-of', 'json', p], capture_output=True, text=True).stdout)['streams'][0]
    ch = int(info['channels'])
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ar', str(SR), '-'], capture_output=True).stdout
    x = np.frombuffer(raw, dtype=np.float32)
    return x.reshape(-1, ch).astype(np.float64), int(info['sample_rate'])

db = lambda v: 20 * np.log10(max(float(v), 1e-7))
out = []
cache = {}
for nome, d in cat.items():
    arq = d['arquivo']
    if arq in cache:
        r = dict(cache[arq]); r['nome'] = nome; r['laco'] = bool(d.get('laco')); out.append(r); continue
    x, sr = ler(f'public/sfx/{arq}.ogg')
    y, _ = ler(f'public/sfx/{arq}.m4a')
    m = x.mean(axis=1)
    env_abs = np.abs(x).max(axis=1)
    pico = env_abs.max()
    r = dict(nome=nome, arquivo=arq, laco=bool(d.get('laco')), dur=len(x) / SR, sr=sr, canais=x.shape[1], pico=db(pico))
    acima = np.nonzero(env_abs > pico * 10 ** (-40 / 20))[0]
    r['inicioMs'] = acima[0] / SR * 1000
    # when it reaches what an ear calls "it started": 12 dB under its loudest 10 ms
    w = int(SR * 0.005)
    rms = np.sqrt(np.convolve(m ** 2, np.ones(w) / w, mode='same'))
    alto = np.nonzero(rms > rms.max() * 10 ** (-12 / 20))[0]
    r['ataqueMs'] = alto[0] / SR * 1000
    r['caudaMudaMs'] = (len(x) - 1 - acima[-1]) / SR * 1000
    # cuts: the level of the first / last 1 ms against the peak
    k = int(SR * 0.001)
    r['bordaIni'] = db(env_abs[:k].max() / pico)
    r['bordaFim'] = db(env_abs[-k:].max() / pico)
    r['dc'] = db(np.abs(x.mean(axis=0)).max())
    r['clipadas'] = int((env_abs >= 0.9995).sum())
    if x.shape[1] == 2:
        eL, eR = np.sqrt((x[:, 0] ** 2).mean()), np.sqrt((x[:, 1] ** 2).mean())
        r['balanco'] = db(eL) - db(eR)
        den = np.sqrt((x[:, 0] ** 2).sum() * (x[:, 1] ** 2).sum()) + 1e-12
        r['corr'] = float((x[:, 0] * x[:, 1]).sum() / den)
        r['monoPerde'] = db(np.sqrt((m ** 2).mean())) - db(np.sqrt((x ** 2).mean()))
    if r['laco']:
        # the seam: the high-passed click at the join against the same measure everywhere else in the loop
        j = np.concatenate([m[-SR // 5:], m[:SR // 5]])
        dif = np.abs(np.diff(m, n=2)); difJ = np.abs(np.diff(j, n=2))
        c = len(difJ) // 2
        r['emendaClique'] = db(difJ[c - 4:c + 4].max() / (np.percentile(dif, 99.9) + 1e-9))
        a = int(SR * 0.25)
        r['emendaDegrau'] = db(np.sqrt((m[:a] ** 2).mean())) - db(np.sqrt((m[-a:] ** 2).mean()))
        e = np.array([np.sqrt((m[i:i + a] ** 2).mean()) for i in range(0, len(m) - a, a)])
        r['ondula'] = db(e.max()) - db(e.min())
        # (what the loop's own level does from one quarter second to the next: the step of the seam against its normal steps)
        passos = np.abs(np.diff(20 * np.log10(e + 1e-7)))
        r['passoP95'] = float(np.percentile(passos, 95)) if len(passos) else 0
    r['m4aDurMs'] = (len(y) - len(x)) / SR * 1000
    r['m4aDb'] = db(np.sqrt((y ** 2).mean())) - db(np.sqrt((x ** 2).mean()))
    cache[arq] = r
    out.append(r)

if len(sys.argv) > 2:
    json.dump(out, open(sys.argv[2], 'w'), indent=1)

def mostra(titulo, lista, f, n=60):
    print(f'\n== {titulo}: {len(lista)}')
    for r in lista[:n]:
        print('  ' + f(r))

tiros = [r for r in out if not r['laco']]
mostra('ATRASADOS (o som só começa depois de 25 ms de silêncio)', sorted([r for r in tiros if r['inicioMs'] > 25], key=lambda r: -r['inicioMs']), lambda r: f"{r['nome']:34s} começa em {r['inicioMs']:5.0f} ms · cheio em {r['ataqueMs']:5.0f} ms · dura {r['dur']:.2f} s")
mostra('CORTADOS NO FIM (acaba a menos de 40 dB do pico: estalo)', sorted([r for r in tiros if r['bordaFim'] > -40], key=lambda r: -r['bordaFim']), lambda r: f"{r['nome']:34s} o último ms a {r['bordaFim']:5.1f} dB do pico")
mostra('CORTADOS NO COMEÇO (a primeira amostra já alta: estalo)', sorted([r for r in tiros if r['bordaIni'] > -14], key=lambda r: -r['bordaIni']), lambda r: f"{r['nome']:34s} o primeiro ms a {r['bordaIni']:5.1f} dB do pico")
mostra('EMENDA DO LAÇO (clique > 0 dB do p99,9 do próprio som, ou degrau maior que o passo normal dele)', [r for r in out if r['laco'] and (r['emendaClique'] > 3 or abs(r['emendaDegrau']) > max(3, r['passoP95']))], lambda r: f"{r['nome']:34s} clique {r['emendaClique']:5.1f} dB · degrau {r['emendaDegrau']:+5.1f} dB (passo normal p95 {r['passoP95']:.1f}) · ondula {r['ondula']:.1f} dB · {r['dur']:.1f} s")
mostra('ESTÉREO TORTO (um lado > 3 dB)', [r for r in out if abs(r.get('balanco', 0)) > 3], lambda r: f"{r['nome']:34s} E−D {r['balanco']:+.1f} dB")
mostra('FORA DE FASE (some em mono: perde > 4 dB)', [r for r in out if r.get('monoPerde', 0) < -4], lambda r: f"{r['nome']:34s} corr {r['corr']:+.2f} · em mono perde {-r['monoPerde']:.1f} dB")
mostra('CLIPADOS', [r for r in out if r['clipadas'] > 8], lambda r: f"{r['nome']:34s} {r['clipadas']} amostras no teto")
mostra('DC', [r for r in out if r['dc'] > -46], lambda r: f"{r['nome']:34s} {r['dc']:.1f} dBFS")
mostra('CAUDA MUDA > 400 ms (segura uma voz à toa)', sorted([r for r in tiros if r['caudaMudaMs'] > 400], key=lambda r: -r['caudaMudaMs']), lambda r: f"{r['nome']:34s} {r['caudaMudaMs']:.0f} ms mudos de {r['dur']:.2f} s")
mostra('M4A ≠ OGG (> 1 dB ou > 60 ms; laço > 5 ms)', [r for r in out if abs(r['m4aDb']) > 1 or abs(r['m4aDurMs']) > (5 if r['laco'] else 60)], lambda r: f"{r['nome']:34s} nível {r['m4aDb']:+.1f} dB · duração {r['m4aDurMs']:+.0f} ms{' · LAÇO' if r['laco'] else ''}")
mostra('PICO BAIXO (arquivo > 6 dB sob −1: sobra de cabeça que o volume ≤ 1 não devolve)', sorted([r for r in out if r['pico'] < -7], key=lambda r: r['pico']), lambda r: f"{r['nome']:34s} pico {r['pico']:.1f} dBFS")
