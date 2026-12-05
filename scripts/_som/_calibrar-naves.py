# The alien ships' sounds to their step (04/12; LUFS at the end of the chain, the loudest 400 ms — `_medir-mundo.mjs --so rasante`). The dive is a threat: a little over what passes in the F1's sky (−21). The flight is the place: at it, and
# lower in the F2, the dead fleet he asked to be quiet. (Measured with the gun held and the track: at −23 and −21.5 the flights of the F2 and the F3 were lost under the fight half of the time; the stages whole stayed within 0.7 dB.) One bolt sits at the held gun's side (−22).
#   python scripts/_som/_calibrar-naves.py <niveis.json> <catalogoSons.ts>
import json, re, sys
ALVO = {'desce1': -19.5, 'desce2': -20, 'desce3': -18.7, 'vai1': -20.5, 'vai2': -21, 'vai3': -19.8, 'laser1': -22, 'laser2': -23, 'laser3': -21.5}
p = sys.argv[2]; s = open(p, encoding='utf-8', newline='').read()
for l in json.load(open(sys.argv[1], encoding='utf-8')):
    alvo = ALVO[re.search(r'(desce|vai|laser)\d', l['nome'])[0]]; v = round(min(1, l['volume'] * 10 ** ((alvo - l['lufs']) / 20)), 3); s, k = re.subn(rf"('{re.escape(l['nome'])}': \w+\('[\w.]+', )[0-9.]+", rf"\g<1>{v:.3f}", s); assert k == 1, l['nome']; print(f"{l['nome']:24s} {l['lufs']:6.1f} → {alvo:6.1f}  vol {l['volume']:.3f} → {v:.3f}{'  NO TETO' if v >= 1 else ''}")
open(p, 'w', encoding='utf-8', newline='').write(s)
