# THE GREAT MOMENTS TO THE SCALE OF THE LIVING WORLD (04/12 — him: *"nos finais de fases (logo após derrotar os bosses), na transição para as cutscenes, os sons estão muito altos. Além disso, os efeitos da explosão das naves, quando eu perco a
# nave"*). They were still where November had put them (−9 to −12 LUFS, the loudest 400 ms), and the world made on 03/12 lives around −20: every one of them came as a jump of 10 dB over the scene around it. Each keeps its order — the boss's
# last blast is the loudest thing of the game, the ship that lands is a ship that lands — in half the distance. What he had approved as a composition (the hangar that comes down) moves the least.
#   python scripts/_som/_calibrar-momentos.py <niveis.json de _medir-mundo.mjs> <catalogoSons.ts>
import json, re, sys
ALVO = [(r'^explosao\.chefeFim', -15), (r'^explosao\.implosao', -15.5), (r'^explosao\.biomec', -16), (r'^explosao\.(metalGrande|luz)', -16.5), (r'^explosao\.perigo', -18), (r'^voz\..*\.morte', -14.5),
        # what wounds the ship, and what kills her: it comes ON TOP of the fight, that goes on (−15.5): alone it is under it, together they are +2
        (r'^nave\..*\.morte', -16.5), (r'^nave\..*\.atingida', -18), (r'^nave\..*\.vida', -20.5), (r'^perigo\.impacto', -17.5), (r'^ui\.navePerdida', -19),
        # the deaths that have a sound of their own
        (r'^predador\.morte', -14.5), (r'^enguia\.afunda', -14.5), (r'^enguia\.presa', -15.5), (r'^enguia\.irrompe', -12.5),
        (r'^momento\.f1\.saida', -18), (r'^momento\.f1\.estrondo', -14.5), (r'^momento\.aurora\.fim', -14.5),
        (r'^cut\.decolagem', -16.5), (r'^cut\.pouso\.descida', -20.5), (r'^cut\.pouso\.toque', -19), (r'^cut\.aurora\.capitania', -19), (r'^cut\.doca\.afunda', -16), (r'^cut\.doca\.alarme', -18), (r'^cut\.doca\.cabos', -17),
        (r'^cut\.leviata\.(derrapagem|queda|engolida)', -15), (r'^cut\.leviata\.colapso', -13.5),
        # the end, all of it by the same step (its composition is his)
        (r'^fim\.descompressao', -14.1), (r'^fim\.impacto', -14.4), (r'^fim\.sobrevoo', -15.3), (r'^fim\.(queda|rasgo)', -15.6)]
p = sys.argv[2]; s = open(p, encoding='utf-8', newline='').read()
for l in sorted(json.load(open(sys.argv[1], encoding='utf-8')), key=lambda l: l.get('lufs', 0)):
    if 'erro' in l: continue
    alvo = next((v for r, v in ALVO if re.search(r, l['nome'])), None)
    if alvo is None or l['lufs'] <= alvo + .3: continue
    v = round(l['volume'] * 10 ** ((alvo - l['lufs']) / 20), 3); s, k = re.subn(rf"('{re.escape(l['nome'])}': (?:(?:\{{ \.\.\.)?\w+\('[^']+', |\{{ arquivo: '[^']+', camada: '\w+', volume: ))[0-9.]+", rf"\g<1>{v:g}", s); print(f"{l['nome']:32s} {l['lufs']:6.1f} → {alvo:6.1f}   vol {l['volume']:.3f} → {v:.3f}{'' if k == 1 else f'   ✘ {k} lugares'}")
open(p, 'w', encoding='utf-8', newline='').write(s)
