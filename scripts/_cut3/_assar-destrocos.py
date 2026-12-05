# THE HANGAR THAT COMES DOWN (03/12, him, on the debris of cutscene 3: *"Os destroços que caem quando explode tudo são totalmente fora do que o visual do jogo representa [...] tome a liberdade
# para criar os destroços certos"*). The old four were generated apart: thick outline, bone colour, round engines — another game's. What falls now is the hangar ITSELF: pieces of his own
# painting, from the 1672 px original (never from the reduced one), broken where metal breaks:
#   1. a region of the painting that is already a THING (a column, the window's arch, a root, the nerves of the ceiling, the deck with its hazard strip): its window side keeps the painted edge;
#   2. the other sides break in cells (Voronoi), angular, never a straight cut;
#   3. turned and brought to the game's size in ONE step, half again as big as on the wall (it fell in front of it) — once per FRAME OF THE FALL, so it turns without the engine bending a pixel;
#   4. in pixels: the break shows its thickness, torn tubes hang from it, a few embers where the energy ran; the lamps it carried are out (the scene makes them flicker and die).
#   python scripts/_cut3/_assar-destrocos.py <pasta-saida> <manifesto.ts> <prefixo-das-urls> [--folha x.png]
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import binary_dilation, binary_erosion, label
from scipy.spatial import cKDTree
src = Image.open('assets/raw/paint-bg-cut3-vazada.png').convert('RGBA'); A = np.array(src); H, W = A.shape[:2]; UM = W / 384   # px of the painting per game px on the wall
saida, manifesto, prefixo = sys.argv[1:4]; os.makedirs(saida, exist_ok=True)
QUEDA = [26, 17, 9, 3, 0]   # degrees still to turn, frame by frame; the last one is how it lies
# name: (polygon in the painting, turn in degrees, × the wall's size, cell in painting px, lamps [(x, y, r)], the side it turns to)
P = {
    'coluna': ([(150, 118), (345, 118), (300, 190), (272, 250), (272, 470), (300, 520), (330, 560), (330, 606), (150, 606), (180, 560), (212, 500), (212, 260), (190, 190)], 62, 1.2, 17, [], 1),
    'arco': ([(556, 345), (548, 250), (590, 170), (650, 120), (720, 100), (770, 110), (770, 200), (690, 200), (620, 250), (590, 330), (590, 372)], 14, 1.5, 17, [(692, 164, 22)], -1),
    'mastro': ([(428, 120), (520, 130), (560, 230), (590, 360), (590, 400), (545, 400), (540, 500), (440, 500), (440, 400), (455, 300), (410, 200)], 112, 1.4, 17, [(463, 203, 18), (477, 431, 16)], 1),
    'raiz': ([(445, 560), (560, 440), (600, 520), (700, 565), (775, 575), (775, 655), (440, 662)], 4, 1.45, 18, [(631, 636, 18)], -1),
    'nervos': ([(345, 60), (420, 34), (500, 48), (560, 26), (640, 44), (680, 70), (650, 140), (560, 205), (500, 190), (430, 150), (360, 110)], -12, 1.5, 18, [], 1),
    'cabeca': ([(690, 60), (742, 24), (800, 30), (850, 20), (905, 28), (960, 50), (985, 90), (930, 150), (900, 208), (760, 208), (735, 150), (690, 100)], 23, 1.4, 18, [(804, 49, 14), (868, 49, 14)], -1),
    'conves': ([(290, 655), (600, 655), (620, 700), (600, 772), (330, 775), (280, 740)], -16, 1.5, 20, [(382, 668, 78)], 1),
    'peitoril': ([(60, 480), (110, 545), (330, 545), (345, 600), (290, 655), (60, 655), (40, 560)], 8, 1.4, 18, [(136, 639, 26)], -1),
    'viga': ([(120, 40), (345, 40), (350, 120), (300, 135), (130, 120)], -30, 1.55, 16, [(196, 82, 26)], -1),
}
def celulas(shape, passo, r):
    h, w = shape; n = int(h * w / passo ** 2); p = np.stack([r.uniform(0, h, n), r.uniform(0, w, n)], 1); y, x = np.mgrid[0:h, 0:w]; return cKDTree(p).query(np.stack([y.ravel(), x.ravel()], 1))[1].reshape(h, w), p
def maior(m): lb, n = label(m); return lb == (1 + np.argmax([(lb == i).sum() for i in range(1, n + 1)]))
def quebrada(pol, passo, lamps, r):   # the piece as it left the wall, still at the painting's size
    x0, y0 = [max(0, int(min(q[i] for q in pol)) - 30) for i in (0, 1)]; x1, y1 = min(W, max(q[0] for q in pol) + 30), min(H, max(q[1] for q in pol) + 30); R = A[y0:y1, x0:x1].astype(float); h, w = R.shape[:2]
    m = Image.new('L', (w, h)); ImageDraw.Draw(m).polygon([(a - x0, b - y0) for a, b in pol], fill=255); dentro = np.array(m) > 0; cel, pts = celulas((h, w), passo, r)
    fica = np.bincount(cel.ravel(), dentro.ravel(), minlength=len(pts)) / np.maximum(1, np.bincount(cel.ravel(), minlength=len(pts))) > .5; pintado = R[..., 3] > 128; forma = maior(fica[cel] & pintado); natural = binary_dilation(~pintado, iterations=5)   # (the window's own edge)
    for lx, ly, rr in lamps:   # the lamp is out: what was light becomes its own dull glass
        yy, xx = np.mgrid[0:h, 0:w]; k = np.clip(1.25 - np.hypot(xx - (lx - x0), yy - (ly - y0)) / (rr * 1.6), 0, 1)[..., None]; C = R[..., :3].copy(); cz = C.min(-1, keepdims=True)
        novo = C * np.where(C.max(-1, keepdims=True) > 110, .22, .62) if rr < 40 else cz * 1.5 + np.array([6, 5, 4]); R[..., :3] = C * (1 - k) + k * novo
    return np.dstack([R[..., :3] * forma[..., None], forma * 255.0]), natural * 255.0, (x0, y0, w, h)
def girada(img, nat, giro, esc, sem):   # one frame: turned and reduced in one step, then finished in pixels
    r = np.random.default_rng(sem); k = esc / UM; L = int(np.ceil(np.hypot(*img.shape[:2]))) + 4; tela = lambda a, modo: (lambda t: (t.paste(a, ((L - a.width) // 2, (L - a.height) // 2)), t)[1])(Image.new(modo, (L, L)))
    big = tela(Image.fromarray(np.clip(img, 0, 255).astype(np.uint8), 'RGBA'), 'RGBA').rotate(giro, Image.BICUBIC); nb = tela(Image.fromarray(nat.astype(np.uint8)), 'L').rotate(giro, Image.BICUBIC); t = round(L * k); f = np.array(big).astype(float); f[..., :3] *= f[..., 3:] / 255
    pre = np.dstack([np.array(Image.fromarray(f[..., c].astype(np.float32), 'F').resize((t, t), Image.LANCZOS)) for c in range(4)]); a = pre[..., 3] / 255; cor = np.clip(pre[..., :3] / np.maximum(a, .05)[..., None], 0, 255); op = maior(a > .5); nt = np.array(nb.resize((t, t), Image.BOX)) > 60
    lum = cor @ [.2126, .7152, .0722]; cor *= (1 + .6 * np.clip(lum / 40, 0, 1) * np.clip(1.6 - lum / 90, 0, 1))[..., None]   # a hair nearer than the wall: middle tones up, blacks kept
    pad = 16; op = np.pad(op, pad); cor = np.pad(cor, ((pad, pad), (pad, pad), (0, 0))); nt = np.pad(nt, pad); hh, ww = op.shape; borda = op & ~binary_erosion(op); quebra = borda & ~nt; cima = op & ~np.roll(op, 1, 0); baixo = op & ~np.roll(op, -1, 0)
    cor[binary_erosion(op) & binary_dilation(quebra)] *= .66; luz = quebra & cima; cor[luz] = cor[luz] * .75 + np.array([80, 56, 45]) * .34; cor[quebra & baixo] *= .3
    ys, xs = np.nonzero(quebra & ~cima)
    for i in r.permutation(len(ys))[:3]:   # embers: a point and its glow, where the energy ran
        y, x = ys[i], xs[i]; cor[y, x] = (196, 84, 38)
        for dy, dx in ((0, 1), (-1, 0), (0, -1), (1, 0)):
            if op[y + dy, x + dx]: cor[y + dy, x + dx] = cor[y + dy, x + dx] * .5 + np.array([120, 40, 22]) * .5
    by, bx = np.nonzero(quebra & baixo)
    for i in r.permutation(len(by))[:3 + len(by) // 45]:   # torn tubes hang from the break
        y, x, vx = float(by[i]), float(bx[i]), r.uniform(-.5, .5); n = int(r.integers(5, 12)); tom = np.array([[48, 34, 28], [60, 42, 33], [54, 26, 23]][r.integers(3)], float)
        for j in range(n):
            yy, xx = int(round(y)) + 1, int(round(x))
            if not (0 <= yy < hh - 1 and 0 <= xx < ww - 1): break
            if not op[yy, xx]: op[yy, xx] = True; cor[yy, xx] = tom * (1 - .45 * j / n)
            if j < n * .6 and not op[yy, xx + 1]: op[yy, xx + 1] = True; cor[yy, xx + 1] = tom * .5
            y += 1; vx += r.uniform(-.22, .22); x += np.clip(vx, -.8, .8)
    # its shadow on what is behind it: without it the wall's own matter over the wall does not come off
    sb = (np.roll(op, (3, 2), (0, 1)) | np.roll(op, (2, -1), (0, 1))) & ~op; cor[sb] = 0
    return np.dstack([np.clip(cor, 0, 255), op * 255 + sb * 120]).astype(np.uint8), pad + t / 2
D, ims = {}, []
for i, (nome, (pol, giro, esc, passo, lamps, lado)) in enumerate(P.items()):
    img, nat, (x0, y0, w, h) = quebrada(pol, passo, lamps, np.random.default_rng(40 + i)); F = [girada(img, nat, giro + lado * g, esc, 400 + i) for g in QUEDA]; c = F[-1][1]; op = np.any([f[0][..., 3] > 0 for f in F], 0); ys, xs = np.nonzero(op); ry, rx = int(max(c - ys.min(), ys.max() + 1 - c)) + 1, int(max(c - xs.min(), xs.max() + 1 - c)) + 1; C = int(round(c))
    q = [f[0][C - ry:C + ry, C - rx:C + rx] for f in F]; Image.fromarray(np.concatenate(q, 1), 'RGBA').save(f'{saida}/hangar-{nome}.png'); ims.append(Image.fromarray(q[-1], 'RGBA')); th = np.deg2rad(giro); L = []
    for lx, ly, rr in lamps:
        if rr < 40: cx, cy = lx - x0 - w / 2, ly - y0 - h / 2; k = esc / UM; L.append([round(float((cx * np.cos(th) + cy * np.sin(th)) * k)), round(float((-cx * np.sin(th) + cy * np.cos(th)) * k))])
    y, x = np.nonzero(q[-1][..., 3] > 200); D[nome] = dict(w=2 * rx, h=2 * ry, caixa=[int(x.min()) - rx, int(y.min()) - ry, int(x.max()) + 1 - rx, int(y.max()) + 1 - ry], lampadas=L); print(nome, D[nome])
# the rubble: cells of the same painting, 4 to 10 px
r = np.random.default_rng(5); N = 12; folha = np.zeros((12, 12 * N, 4), np.uint8); fontes = [(470, 300), (240, 400), (600, 200), (500, 640), (235, 130), (440, 120), (560, 590), (300, 580), (800, 120), (110, 600), (650, 150), (520, 470)]
for i, (cx, cy) in enumerate(fontes):
    t = int(r.integers(24, 44)); R = A[cy - t:cy + t, cx - t:cx + t].astype(float); cel, pts = celulas(R.shape[:2], t * .5, r); f = maior((np.hypot(*(pts - t).T) < t * .55)[cel] & (R[..., 3] > 128)); ys, xs = np.nonzero(f); R, f = R[ys.min():ys.max() + 1, xs.min():xs.max() + 1], f[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    g = 1.25 / UM; tam = (min(10, max(4, round(f.shape[1] * g))), min(10, max(4, round(f.shape[0] * g)))); pr = np.dstack([np.array(Image.fromarray((R[..., c] * f).astype(np.float32), 'F').resize(tam, Image.BOX)) for c in range(3)] + [np.array(Image.fromarray(f.astype(np.float32), 'F').resize(tam, Image.BOX))]); a = pr[..., 3] > .5; c = np.clip(pr[..., :3] / np.maximum(pr[..., 3:], .05) * 1.3, 0, 130); y0, x0 = (12 - tam[1]) // 2, (12 - tam[0]) // 2; folha[y0:y0 + tam[1], 12 * i + x0:12 * i + x0 + tam[0]] = np.dstack([c, a * 255]).astype(np.uint8)
Image.fromarray(folha, 'RGBA').save(f'{saida}/hangar-cascalho.png'); ims.append(Image.fromarray(folha, 'RGBA'))
T = "// GENERATED by scripts/_cut3/_assar-destrocos.py — do not edit by hand. The pieces of the Leviathan's hangar that fall in cutscene 3, cut out of his own painting: a strip of `quadros` frames\n// per piece (the turn of the fall; the last one is how it lies), `caixa` = [left, top, right, bottom] of how it lies, from its centre, and the lamps it carried.\nexport interface DestrocoHangar { chave: string; arq: string; w: number; h: number; caixa: [number, number, number, number]; lampadas: [number, number][] }\n" + f"export const QUADROS_DA_QUEDA = {len(QUEDA)};\nexport const CASCALHO_HANGAR = {{ chave: 'hangar-cascalho', arq: '{prefixo}hangar-cascalho.png', cel: 12, quadros: {N} }};\nexport const DESTROCOS_HANGAR: Record<string, DestrocoHangar> = {{\n" + ''.join(f"  {n}: {{ chave: 'hangar-{n}', arq: '{prefixo}hangar-{n}.png', w: {d['w']}, h: {d['h']}, caixa: {d['caixa']}, lampadas: {d['lampadas']} }},\n" for n, d in D.items()) + '};\n'
open(manifesto, 'w', encoding='utf-8', newline='').write(T.replace('\n', '\r\n'))
if '--folha' in sys.argv:
    Z = 4; W2 = 1600; x = y = lh = 0; c = Image.new('RGBA', (W2, 2400), (38, 34, 58, 255))
    for im in ims:
        b = im.resize((im.width * Z, im.height * Z), 0)
        if x + b.width > W2: x = 0; y += lh + 8; lh = 0
        c.alpha_composite(b, (x, y)); x += b.width + 8; lh = max(lh, b.height)
    c.crop((0, 0, W2, y + lh)).convert('RGB').save(sys.argv[sys.argv.index('--folha') + 1])
