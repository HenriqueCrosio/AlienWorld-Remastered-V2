# THE CREDITS of the living world, of the bosses' voices (03/12) and of stage 5's pass (04/12), in `docs/SONS.md`: one line per sound of the catalogue, from the lists that made them. Run again
# after adding a sound: the three sections are rewritten whole.
#   python scripts/_som/_creditos-mundo.py
import json, re
J = lambda p: json.load(open(p, encoding='utf-8')); RAW = 'assets/raw/sons/'; cat = open('src/som/catalogoSons.ts', encoding='utf-8').read(); nomes = re.findall(r"^  '((?:voz|mundo)\.[\w.]+)':", cat, re.M)
K = J(RAW + 'cena/_lista.json'); M, V, P = J(RAW + 'mundo/_lista.json'), J(RAW + 'voz-gerada/_lista.json'), {v[0]: v[2] for k, v in J(RAW + 'voz-gerada/_pedidos.json').items() if isinstance(v, list)}
NASA = 'NASA / University of Iowa'; CC = 'CC BY 4.0 (crédito obrigatório)'; IOWA = 'https://space.physics.uiowa.edu/space-audio'; NPS = 'U.S. National Park Service'; PX = ('gerado na conta dele', 'PixelLab (conta dele)', '—')
chave = lambda n: re.sub(r'^(f\d)\.(cav|neb|agua)([A-Z])', lambda m: f'{m[1]}{m[2]}.{m[3].lower()}', n)
REAIS = {'f3.nebAssobio1': 'sonda Polar, assobio', 'f3.nebAssobio2': 'sonda Polar, assobio', 'f3.nebPires': 'sonda Polar, pires auroral', 'f3.nebCoroReal': 'sondas Van Allen, coro', 'f3.nebOndaReal': 'sondas Van Allen, coro de plasma', 'f3.nebCosmo': 'sondas Van Allen e Juno (perto de Europa)'}
GRAVES = {'f1.grave': 'f1.invasor', 'f2.grave': 'f2.casco1', 'f3.grave': 'f3.sino', 'f4.grave': 'f4.osso1'}
def mundo(n):
    c = n[6:]
    if c.startswith('cut.'):
        k = f'{c[4]}.{c[5].lower()}{c[6:]}'; dois = f' + "{K["l.longe2"][1]}"' if k == 'l.radio' else ''; feito = 'as sílabas trocam de lugar: nunca vira palavra' + ('; falha e estática' if k in ('d.radio1', 'd.radio2', 'l.radio') else '; some aos pedaços' if k.startswith('f.radio') else '') if re.search('radio|torre|panico|anuncio', k) else 'aberto em estéreo e fechado em laço' if k.endswith('.ar') else 'aparado e nivelado'
        return ('PixelLab `create_sound_effect`', *PX, f'prompt: "{K[k][1]}"{dois}; {feito} (`_montar-cena.py`)')
    if c in REAIS: return f'ondas de plasma do espaço: {REAIS[c]}', NASA, CC, IOWA, 'limpo por espectro e desacelerado 2 a 3,5 vezes (`_montar-mundo.py`)'
    if c == 'f3.nebGrave': return 'NOAA PMEL · baleia-azul (`atlblue`) + tons do projeto', 'NOAA PMEL Acoustics Program · o projeto', 'informação pública, citar a fonte', 'https://www.pmel.noaa.gov/acoustics/multimedia.html', 'esticado até virar lugar, no tom da trilha da fase (`_montar-mundo.py`)'
    if c in GRAVES: return f'tons do projeto + PixelLab (`{GRAVES[c]}`)', 'o projeto · gerado na conta dele', 'próprio · PixelLab (conta dele)', '—', 'o som esticado até virar lugar, no tom da trilha da fase (`_montar-mundo.py`)'
    k = chave(c)
    if c == 'f2.sinal': return 'sintetizado no projeto + PixelLab (chiado)', 'o projeto · gerado na conta dele', 'próprio · PixelLab (conta dele)', '—', 'três notas (sol, sol, ré) pelo rádio que falha (`_montar-mundo.py`)'
    assert k in M, (n, k); feito = 'aberto em estéreo e fechado em laço' if "'ambiente'" in (re.search(rf"^  '{re.escape(n)}': (\w+)", cat, re.M)[1]) or re.search(rf"^  '{re.escape(n)}': AR21", cat, re.M) else 'aparado e nivelado'
    if re.match(r'f3\.nebRad', c): return f'PixelLab `create_sound_effect` + sonda Polar (a radiação auroral, nos buracos)', f'gerado na conta dele · {NASA}', f'PixelLab (conta dele) · {CC}', IOWA, f'prompt: "{M[k][1]}"; as sílabas trocadas, picado e esmagado (`picado`)'
    if 'rad' in c.lower() or 'voz' in c: feito = 'as sílabas trocam de lugar: nunca vira palavra'
    return ('PixelLab `create_sound_effect`', *PX, f'prompt: "{M[k][1]}"; {feito} (`_montar-mundo.py`)')
SINT = {'torre': ('sintetizado no projeto (um didgeridoo construído)', 'o projeto', 'próprio', '—'), 'serpente': ('NPS · jacaré, alce, orca, bisão, urso-pardo', NPS + ' · o projeto', 'domínio público', 'https://www.nps.gov/subjects/sound/gallery.htm'), 'enguia': ('NPS · jacaré, bisão, urso-pardo, lobo', NPS + ' · o projeto', 'domínio público', 'https://www.nps.gov/subjects/sound/gallery.htm'),
        'guardiao': ('NPS · bisão, urso-pardo, fumarola e lama; NOAA · tremor', NPS + ' · NOAA PMEL Acoustics Program · o projeto', 'domínio público · informação pública, citar a fonte', 'https://www.nps.gov/subjects/sound/gallery.htm · https://www.pmel.noaa.gov/acoustics/multimedia.html'),
        'besta': ('uma língua inventada lida pela voz Thorsten-Voice (piper `de_DE-thorsten_emotional`) + NPS · bisão e jacaré', 'Thorsten Müller (Thorsten-Voice) · ' + NPS + ' · o projeto', 'CC0 · domínio público', 'https://www.thorsten-voice.de · https://www.nps.gov/subjects/sound/gallery.htm')}
def voz(n):
    c = n[4:]; p = P.get(n) or (V[c][1] if isinstance(V.get(c), list) else None); m = 'masterizado e aberto em estéreo (`_mestrar-vozes.py`)'
    if p: return ('PixelLab `create_sound_effect`', *PX, f'prompt: "{p}"; {m}')
    return (*SINT[c.split('.')[0]], f'`_sintetizar-vozes.py`; {m}')
CAB = '| nome | arquivo | fonte | autor | licença | link | o que foi feito |\n|---|---|---|---|---|---|---|\n'
tab = lambda pre, f: CAB + ''.join(f"| `{n}` | `{'cena' if '.cut.' in n else pre}/{n}` | {' | '.join(x.replace('|', '/') for x in f(n))} |\n" for n in nomes if n.startswith(pre + '.'))
texto = ('\n## As vozes dos chefões (02–03/12)\n\n> Pedidos e ids em `assets/raw/sons/voz-gerada/`; as frases da Besta em `assets/raw/sons/voz-besta/_frases.json`. (A presença, acima, foi aberta em estéreo em 03/12, e o `presenca.torre.chama1` refeito a meia velocidade.)\n\n' + tab('voz', voz)
         + '\n## O mundo vivo (03/12)\n\n> Os originais em `assets/raw/sons/mundo/` (pedidos em `_lista.json`, ids em `_origem.json`), `assets/raw/sons/cena/` (as cutscenes, 03–04/12) e `assets/raw/sons/espaco/`. Os 30 sons antigos das cutscenes foram só abertos em estéreo, com o mesmo meio (`_montar-cena.py --abrir`). **Crédito obrigatório nos créditos do jogo: "Space sounds: NASA / University of Iowa (CC BY 4.0)".**\n\n' + tab('mundo', mundo))
# SHEET 23 (04/12, stage 5's pass): the serpent dying into the eel and the Guardian's blackout, from the takes in `assets/raw/sons/passada` (the ships' takes stay there: dropped on 05/12)
L23 = J(RAW + 'passada/_lista.json'); n23 = re.findall(r"^  '([\w.]+)': S23\(", cat, re.M); toma = lambda n: re.sub(r'^serpente\.morre\.', 'serp.', re.sub(r'^besta\.troca\.', 'guar.', n))
F23 = {'serpente.morre.agonia': 'à metade da velocidade, abafado', 'serpente.morre.tranco1': 'cortado no golpe', 'serpente.morre.tranco2': 'cortado no golpe', 'serpente.morre.gases': 'abafado',
       'serpente.morre.silencio': 'um pouco mais lento', 'serpente.morre.suga': 'só o fim, que para seco', 'enguia.irrompe': 'aparado no ataque', 'besta.troca.apaga': 'abafado', 'besta.troca.sirene': 'mais lento e muito abafado (longe)',
       'besta.troca.giro': 'mais lento, abafado, em laço', 'besta.troca.passos': 'mais lento, abafado', 'besta.troca.osso': 'mais lento, abafado', 'besta.troca.acende': 'abafado'}
assert set(n23) == set(F23), set(n23) ^ set(F23)
texto += ('\n## A passada da etapa 5 (04/12)\n\n> A Serpente morrendo até a Enguia (`serpente/cenaFusao.ts`) e o apagão do Guardião (`cenaBesta.ts`). Pedidos em `assets/raw/sons/passada/_lista.json`, montados por `_montar-passada.py`. (As tomadas das naves alienígenas ficam lá: as naves saíram em 05/12.)\n\n'
          + CAB + ''.join(f"| `{n}` | `passada/{n}` | PixelLab `create_sound_effect` | {' | '.join(PX)} | prompt: \"{L23[toma(n)][1]}\"; aberto em estéreo, {F23[n]} (`_montar-passada.py`) |\n" for n in n23))
d = open('docs/SONS.md', encoding='utf-8', newline='').read(); crlf = '\r\n' in d; d = d.replace('\r\n', '\n'); i = d.find('\n## As vozes dos chefões (02–03/12)'); d = (d[:i] if i >= 0 else d.rstrip('\n') + '\n') + texto; open('docs/SONS.md', 'w', encoding='utf-8', newline='').write(d.replace('\n', '\r\n') if crlf else d); print(len(nomes), 'linhas')
