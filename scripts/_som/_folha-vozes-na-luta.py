# THE SHEET OF THE VOICES IN THE FIGHT (03/12): the same measured fights (`_medir-vozes.mjs`), before and now, as he plays them — his track, the
# hand a run holds at that boss, the trigger held — plus every line of each boss in the middle of the fight, each with a button that goes to it.
#   python scripts/_som/_folha-vozes-na-luta.py <pasta-antes> <pasta-agora> <pasta-da-folha>
import json, os, subprocess, sys, html
import numpy as np
antes, agora, saida = sys.argv[1:4]
os.makedirs(f'{saida}/lutas', exist_ok=True)
ROT = {
    'torre.anuncio': 'anúncio', 'torre.anuncio2': 'anúncio A (gerado)', 'torre.anuncio3': 'anúncio B (gerado)', 'torre.luta1': 'na luta 1', 'torre.luta2': 'na luta 2', 'torre.luta3': 'na luta 3', 'torre.raiva': 'raiva', 'torre.morte': 'morte',
    'serpente.chegada': 'chegada', 'serpente.ciano1': 'ciano 1', 'serpente.ciano2': 'ciano 2', 'serpente.verde1': 'verde 1', 'serpente.verde2': 'verde 2', 'serpente.laranja1': 'laranja 1', 'serpente.laranja2': 'laranja 2', 'serpente.selo': 'o selo', 'serpente.raiva': 'raiva', 'serpente.conversa': 'conversa (gerada)', 'serpente.grito': 'grito (gerado)',
    'enguia.rosnado1': 'rosnado 1', 'enguia.rosnado2': 'rosnado 2', 'enguia.rosnado3': 'rosnado 3', 'enguia.rosnado4': 'rosnado (gerado)', 'enguia.rugido': 'rugido', 'enguia.rugido2': 'rugido (gerado)', 'enguia.morte': 'morte',
    'guardiao.corpo1': 'corpo 1', 'guardiao.corpo2': 'corpo 2', 'guardiao.corpo3': 'corpo 3', 'guardiao.corpo4': 'corpo (gerado)', 'guardiao.urro': 'urro', 'guardiao.urro2': 'urro (gerado)', 'guardiao.raiva': 'raiva',
    'besta.chega': 'chegada', 'besta.provoca1': 'provocação 1', 'besta.provoca2': 'provocação 2', 'besta.provoca3': 'provocação 3', 'besta.provoca4': 'provocação 4', 'besta.provoca5': 'provocação (gerada)', 'besta.sede': 'a sede', 'besta.bote': 'o bote', 'besta.fase2': 'segunda fase', 'besta.breu': 'o breu', 'besta.olhos': 'os olhos', 'besta.coracao': 'o coração', 'besta.acerta': 'quando acerta você', 'besta.morte': 'últimas palavras',
    'capitania.buzina': 'buzina', 'capitania.gemido1': 'gemido 1', 'capitania.gemido2': 'gemido 2', 'capitania.gemido3': 'gemido 3', 'capitania.resposta': 'a resposta, longe',
}
CHEFES = [
    ('Torre', ['torre1'], 'Os dois anúncios gerados entraram: um divide a chegada com o primeiro, o outro toca lá em cima, depois da raiva da decolagem.'),
    ('Capitânia', ['capitania1'], 'Nenhum som novo, como você pediu. Os gemidos e a buzina dela também passaram a abrir espaço.'),
    ('Serpente', ['serpenteA'], 'A conversa gerada entra entre as outras conversas. O grito gerado é da última cabeça, quando ela fica sozinha.'),
    ('Enguia', ['enguia'], 'O rosnado gerado entra com os outros três. O rugido gerado alterna com o primeiro a cada anel arrancado.'),
    ('Guardião', ['guardiao1'], 'O corpo gerado entra com os outros três. O urro gerado alterna com a raiva a cada degrau da vida, e às vezes é o da chegada.'),
    ('Besta', ['besta1', 'besta3'], 'A provocação gerada entra com as outras quatro. As consoantes da fala dela foram trazidas para a frente. A palavra presa a um ataque agora corta a provocação e sai junto com o ataque.'),
]
PARTE = {'besta1': 'Primeira fase', 'besta3': 'O breu'}


def le(pasta, b):
    m = json.load(open(f'{pasta}/{b}.json', encoding='utf-8')); x = np.fromfile(f'{pasta}/{b}.f32', np.float32).reshape(-1, 5).T
    return m, int(m['sr']), x


def grava(nome, y, sr):
    f = f'{saida}/lutas/{nome}.mp3'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-af', 'alimiter=limit=0.89:level=false:attack=2:release=80', '-c:a', 'libmp3lame', '-b:a', '112k', f], input=y.astype(np.float32).tobytes(), check=True)
    return f'lutas/{nome}.mp3'


def tocador(rot, arq, marcas=()):
    chips = ''.join(f'<button type="button" data-t="{t:.2f}">{html.escape(r)}</button>' for t, r in marcas)
    return f'<div class="t"><h3>{rot}</h3><audio controls preload="metadata" src="{arq}"></audio>{f"<div class=chips>{chips}</div>" if chips else ""}</div>'


corpo = ''
for nome, bs, txt in CHEFES:
    partes = ''
    for b in bs:
        ma, sr, xa = le(antes, b); mn, srn, xn = le(agora, b); n = int(ma['natural'])
        A = grava(f'{b}-antes', (xa[3] + xa[4])[:n * sr], sr); N = grava(f'{b}-agora', (xn[3] + xn[4])[:n * srn], srn); S = grava(f'{b}-agora-sem', xn[3][:n * srn], srn)
        # the second half: every line in turn, over the fight
        ini = n * srn; y = (xn[3] + xn[4])[ini:]; T = grava(f'{b}-todas', y, srn)
        quem = next(k for k in ('torre', 'capitania', 'serpente', 'enguia', 'guardiao', 'besta') if b.startswith(k)); vistas = set(); marcas = []
        for l in mn['log']:
            c = l['nome'].split('.', 1)[1]
            if l['natural'] or l['tipo'] != 0 or not c.startswith(quem) or c not in ROT or c in vistas or (quem != 'capitania' and not l['nome'].startswith('voz.')): continue
            vistas.add(c); marcas.append((max(0, l['t'] - n - .15), ROT[c]))
        if len(bs) > 1: partes += f'<h4>{PARTE[b]}</h4>'
        partes += f'<div class="lutas">{tocador("Antes", A)}{tocador("Agora", N)}{tocador("Agora, sem a trilha", S)}</div>{tocador("Agora: cada voz no meio da luta", T, marcas)}'
    corpo += f'<section><h2>{nome}</h2><p class="txt">{txt}</p>{partes}</section>'
CSS = ':root{--f:#0c0e14;--p:#151925;--l:#262d3f;--t:#dfe4ee;--m:#8d97ad;--v:#5fd0a5}*{box-sizing:border-box}body{margin:0;background:var(--f);color:var(--t);font:16px/1.55 "Segoe UI",system-ui,sans-serif}main{max-width:1040px;margin:0 auto;padding:40px 20px 80px}h1{font-size:30px;margin:0 0 8px}.ab{color:var(--m);max-width:70ch;margin:0 0 28px}section{background:var(--p);border:1px solid var(--l);border-radius:10px;padding:20px 22px;margin:0 0 18px}h2{font-size:21px;margin:0}h3{font-size:15px;margin:0 0 8px;color:var(--v)}h4{font-size:15px;margin:20px 0 8px}.txt{margin:6px 0 14px;max-width:74ch;color:var(--m)}.lutas{display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:12px;margin-bottom:12px}.t{border:1px solid var(--l);border-radius:8px;padding:12px;background:#10131c}audio{width:100%;height:36px;display:block}.chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}button{font:inherit;font-size:14px;color:var(--t);background:var(--p);border:1px solid var(--l);border-radius:6px;padding:4px 10px;cursor:pointer}button:hover,button.on{border-color:var(--v);color:var(--v)}button:focus-visible{outline:2px solid var(--v);outline-offset:2px}'
JS = "document.querySelectorAll('.t').forEach(t=>{const a=t.querySelector('audio');const bs=[...t.querySelectorAll('button')];bs.forEach(b=>b.onclick=()=>{a.currentTime=+b.dataset.t;a.play()});a.ontimeupdate=()=>{let on=null;bs.forEach(b=>{if(+b.dataset.t<=a.currentTime+.05)on=b});bs.forEach(b=>b.classList.toggle('on',b===on))};a.onplay=()=>document.querySelectorAll('audio').forEach(o=>{if(o!==a)o.pause()})})"
open(f'{saida}/index.html', 'w', encoding='utf-8', newline='\n').write(f'<!doctype html><html lang="pt-br"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>As vozes dentro da luta</title><style>{CSS}</style><main><h1>As vozes dentro da luta</h1><p class="ab">Gravado do jogo como você joga: a sua trilha, as cartas que uma campanha costuma ter naquele chefão e o tiro segurado o tempo todo. “Antes” é a versão que você ouviu apagada. No último tocador de cada chefão, clique no nome de uma voz para ir direto a ela.</p>{corpo}</main><script>{JS}</script></html>')
print(saida, sum(os.path.getsize(f'{saida}/lutas/{f}') for f in os.listdir(f'{saida}/lutas')) // 1024, 'KB')
