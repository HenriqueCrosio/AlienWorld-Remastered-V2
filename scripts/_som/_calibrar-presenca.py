# The presence's levels: from the measure (`_varrer-niveis.mjs --so presenca`, the track playing = −4 dB on the layer) to the target each
# kind has WITHOUT the track (LUFS, loudest 400 ms; a bed is judged the same). Rewrites the volumes in the catalogue.
#   python scripts/_som/_calibrar-presenca.py <niveis.json> <catalogoSons.ts> [--so-ver]
import json, re, sys
VOZ = [(r'torre.(anuncio|raiva|morte)', -13.5), (r'torre', -16), (r'serpente.(chegada|raiva|selo)', -14.5), (r'serpente', -16.5), (r'enguia.(rugido|morte)', -13), (r'enguia', -16.5), (r'guardiao.raiva', -13.5), (r'guardiao.urro', -15), (r'guardiao', -17.5), (r'besta.(breu|olhos)', -19), (r'besta.(morte|acerta)', -16.5), (r'besta.(chega|sede|fase2|bote|coracao)', -13), (r'besta', -14.5)]
ALVO = [  # (regex, LUFS)
    (r'^torre\.leito', -22.5), (r'^capitania\.leito', -22), (r'^serpente\.(ciano|verde|laranja)$', -24.5), (r'^enguia\.leito', -22), (r'^guardiao\.leito', -22), (r'^besta\.leito', -21),
    (r'Longe$', -23), (r'resposta$', -21), (r'sirene$', -22), (r'buzina$', -14.5), (r'luto$', -15), (r'recarga$', -18), (r'dor\d$', -14.5), (r'gemido\d$', -18), (r'cabo$', -19), (r'dentro$', -19),
    (r'canto\d$', -17.5), (r'espreita\d$', -16), (r'torre\.chama', -18), (r'chama', -16.5),
]
L = {l['nome']: l for l in json.load(open(sys.argv[1], encoding='utf-8'))['out']}; p = sys.argv[2]; s = open(p, encoding='utf-8', newline='').read()
for n, l in sorted(L.items()):
    if not n.startswith(('presenca.', 'voz.')): continue
    c = n.split('.', 1)[1]; alvo = next(v for r, v in (VOZ if n[0] == 'v' else ALVO) if re.search(r, c)) - (4 if l['camada'] == 'presenca' else 0); v = l['volume'] * 10 ** ((alvo - l['lufs']) / 20); teto = v > 1; v = round(min(1, v), 2)
    print(f"{c:26s} {l['lufs']:6.1f} → {alvo:6.1f}  vol {l['volume']:.2f} → {v:.2f}{'  NO TETO' if teto else ''}   oitavas vs trilha {' '.join(f'{d + (alvo - l['lufs'] if not teto else 20 * __import__('math').log10(1 / l['volume'])):+.0f}' for d in l['dif'])}")
    if '--so-ver' not in sys.argv: s, k = re.subn(rf"('{re.escape(n)}': \w+\('[\w.]+', )[0-9.]+", rf"\g<1>{v}", s); assert k == 1, (n, k)
if '--so-ver' not in sys.argv: open(p, 'w', encoding='utf-8', newline='').write(s)
