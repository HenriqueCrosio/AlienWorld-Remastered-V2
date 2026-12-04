# Each sound of the living world to its step (LUFS at the end of the chain, without the music: the loudest 400 ms; a loop, its mean). The anchors are the
# ones he approved (`_calibrar-escala.mjs`): the held gun −22, the engine −29, a bed −30. The air and the deep sit at the bed's side (together they bring the
# place up ~3 dB and open it), the ship under its own engine; what is far reaches the gun's level at its loudest, or it is never heard; aboard, softer.
#   python scripts/_som/_calibrar-mundo.py <niveis.json> <catalogoSons.ts> [--so <regex>] [--so-ver]
import json, re, sys
# (the second wave: what passes overhead is an event of the sky, over the gun; the rig is the mark of the F2; the radios, aboard, just over it)
ALVO = [(r'f1\.(caca|alien|drones|duelo|missil)', -18.5), (r'f1\.(esquadra|transporte)', -19), (r'(^|\.)(rad\d|nebRad\d)$', -20.5), (r'f2\.min', -25),  (r'f3\.nebCosmo', -33),
        (r'f3\.neb(Coro|Abismo|Pulsar|Estrela|Sussurro|Criatura|Vidro|Assobio|Pires|CoroReal|OndaReal)', -20),
        (r'^nave\.(xaelo|terminus|charybdis)$', -32.5), (r'^nave\.(dano|mantaDor)', -21), (r'^nave\.falha', -23.5), (r'^nave\.(rele|ar)', -28), (r'^nave\.', -25.5),
        (r'\.(ar|cavAr|nebAr|aguaAr)$', -30.5), (r'\.(grave|nebGrave)$', -31),
        (r'f1\.(rajada|mastro|cabo)', -21.5), (r'f1\.cav(Gota|Bicho)', -23), (r'f2\.(graos|batida)', -22), (r'f[12]\.(voz|radio|sinal)', -22.5), (r'(Onda|tubo|Corrente|Bolhas|fluido1|nervo)$', -21.5), (r'(Vulto|sino|garganta|invasor|maquinas)$', -20), (r'', -21)]
# 03/12, at night (him, playing without the track: *"todos os sons agora estão muito altos"*, the F2 *"muito poluída"*): the F2 steps back, its rigs far under the
# gun; the F1 and the F3 a little; the F4 he had said is good as it is. (The beds stay.)
DESCE = [(r'f2\.min', 0), (r'^f2\.rad', -3), (r'^f2\.', -4.5), (r'^f[13]\.', -2.5), (r'', 0)]
PERTO = 3
# THE CUTSCENES (03/12): composed, so every sound is brought exactly to its step. No music under the first three: the bed around −28, what works around the player −24, a radio −20.5 (he has
# to catch the voice, never the words), what is colossal −13 to −16 (the old chain peaked at −10 and stays the loudest thing)
CUT = [(r'[adl]Ar$', -28), (r'Panico', -17), (r'Torre|dRadio|lRadio', -22.5), (r'fRadio1', -29), (r'fRadio2', -31), (r'aOficina4|aAnuncio|dCabo|dGuindaste|dGerador|Carcaca', -25), (r'aOficina|aSolda|aTrava', -24), (r'dLuz|Faisca', -26.5), (r'dManta$', -22.5), (r'dManta2', -20),
       (r'Boca', -26.5), (r'lParede', -24), (r'lNave', -20), (r'aSobe', -19), (r'[ad]Racha|lDesaba', -15.5), (r'aDescomp', -18), (r'aDetritos', -19), (r'dSobrecarga', -17), (r'lDor', -13.5), (r'lFecha', -14), 
       # (the end has his track: what is new goes round it)
       (r'fUivo', -22.5), (r'fRestos', -26), (r'fCai|fOnda', -17), (r'fDesmorona|fCostela', -25), (r'fEstala', -26), (r'fSopro', -24)]
so = re.compile(sys.argv[sys.argv.index('--so') + 1]) if '--so' in sys.argv else re.compile('')
L = json.load(open(sys.argv[1], encoding='utf-8')); p = sys.argv[2]; s = open(p, encoding='utf-8', newline='').read()
for l in L:
    if 'erro' in l: print(l); continue
    if not so.search(l['nome']): continue
    c = l['nome'].split('.', 1)[1]; corte = c.startswith('cut.'); alvo = next(v for r, v in CUT if re.search(r, c)) if corte else next(v for r, v in ALVO if re.search(r, c)) + next(v for r, v in DESCE if re.search(r, c))
    # (the menu's thunder had got into every measurement of 03/12: the sounds were up to 15 dB apart. What is over its step comes down to it; what is under is
    # only brought within `PERTO` of it — he had heard them quieter, and asked for less, not more. The beds stay as he heard them.)
    if not corte and re.search(r'\.(ar|grave|cavAr|nebAr|nebGrave|aguaAr)$', c): continue
    if not corte and l['lufs'] < alvo: alvo = max(l['lufs'], alvo - PERTO)
    v = l['volume'] * 10 ** ((alvo - l['lufs']) / 20); teto = v > 1; v = round(min(1, max(.02, v)), 3)
    print(f"{c:18s} {l['lufs']:6.1f} → {alvo:6.1f}   vol {l['volume']:.2f} → {v:.3f}{'  NO TETO' if teto else ''}")
    if '--so-ver' not in sys.argv: s, k = re.subn(rf"('{re.escape(l['nome'])}': \w+\('[\w.]+', )[0-9.]+", rf"\g<1>{v:g}", s); assert k == 1, (l['nome'], k)
if '--so-ver' not in sys.argv: open(p, 'w', encoding='utf-8', newline='').write(s)
