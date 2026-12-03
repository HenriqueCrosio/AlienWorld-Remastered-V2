# THE SHEET OF THE LEVELS (03/12, at night; him, playing without the track: *"todos os sons agora estão muito altos"*, the F2 *"muito poluída"*): the same
# stages and fights with the effects only, as he had heard them and as they are now.
#   python scripts/_som/_folha-volume.py <pasta com v0-*.mp3 e agora-*.mp3> <pasta-da-folha>
import os, shutil, sys
de, saida = sys.argv[1:3]; os.makedirs(f'{saida}/sons', exist_ok=True)
L = [('f2', 'F2 · Frota morta', 'A sirene com a detonação saiu. A mineração ficou ao longe e rara, os rádios tocam menos e mais baixo, e há silêncio entre as coisas.'),
     ('capitania1', 'Capitânia', 'As falas, a buzina e os tiros dela mais baixos.'), ('guardiao1', 'Guardião', 'As falas, a investida e as serras mais baixas.'),
     ('f1', 'F1 · A decolagem', 'O mesmo céu e os mesmos rádios, atrás do seu tiro.'), ('f3', 'F3 · Nebulosa e casco', 'Os mesmos sons, mais baixos.'), ('f4', 'F4 · O interior', 'Os mesmos sons. Só deixaram de subir tanto com o tiro.'),
     ('torre1', 'Torre', ''), ('serpenteA', 'Serpente', ''), ('enguia', 'Enguia', ''), ('besta1', 'Besta', '')]
c = ''
for k, t, x in L:
    for v in ('v0', 'agora'): shutil.copy(f'{de}/{v}-{k}.mp3', f'{saida}/sons/{k}-{v}.mp3')
    c += f'<section><h2>{t}</h2>' + (f'<p>{x}</p>' if x else '') + f'<div class="par"><div class="t"><span>Como você ouviu</span><audio controls preload="metadata" src="sons/{k}-v0.mp3"></audio></div><div class="t n"><span>Agora</span><audio controls preload="metadata" src="sons/{k}-agora.mp3"></audio></div></div></section>'
CSS = ':root{--f:#0c0e14;--p:#151925;--l:#262d3f;--t:#dfe4ee;--m:#8d97ad;--v:#5fd0a5}*{box-sizing:border-box}body{margin:0;background:var(--f);color:var(--t);font:16px/1.55 "Segoe UI",system-ui,sans-serif}main{max-width:900px;margin:0 auto;padding:40px 20px 80px}h1{font-size:30px;margin:0 0 8px}.ab,p{color:var(--m);max-width:70ch}section{background:var(--p);border:1px solid var(--l);border-radius:10px;padding:18px 22px;margin:0 0 16px}h2{font-size:20px;margin:0}p{margin:6px 0 12px}.par{display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:12px;margin-top:10px}.t{border:1px solid var(--l);border-radius:8px;padding:10px 12px;background:#10131c}.n{border-color:var(--v)}.t span{display:block;font-size:14px;margin:0 0 6px}.n span{color:var(--v)}audio{width:100%;height:34px;display:block}'
JS = "document.querySelectorAll('audio').forEach(a=>a.onplay=()=>document.querySelectorAll('audio').forEach(o=>{if(o!==a)o.pause()}))"
open(f'{saida}/index.html', 'w', encoding='utf-8', newline='\n').write(f'<!doctype html><html lang="pt-br"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Os volumes, sem a trilha</title><style>{CSS}</style><main><h1>Os volumes, sem a trilha</h1><p class="ab">As mesmas fases e lutas só com os efeitos, como você jogou. Deixe o volume do computador igual nos dois lados.</p>{c}</main><script>{JS}</script></html>')
print(saida, round(sum(os.path.getsize(os.path.join(d, f)) for d, _, fs in os.walk(saida) for f in fs) / 1e6), 'MB')
