# THE DIVERS, FROM THE 128 px DRAWING TO THE GAME (04/12): every angle of the dive and every size of the pass comes from the SAME drawing, turned and reduced in one step (never turned by the engine, never enlarged).
# What a plain reduction loses is kept by hand: the lights (a cell with light in it stays lit), the few tones of the drawing (back to its own palette), the edge.
#   import: `reduz(img, giro, lado)` → RGBA at the game's size
import numpy as np
from PIL import Image
def carrega(p): im = Image.open(p).convert('RGBA'); return im.crop(im.getbbox())
def paleta(im, n=28): a = np.array(im); op = a[..., 3] > 128; q = Image.fromarray(a[op][:, :3].reshape(1, -1, 3)).quantize(n, Image.MEDIANCUT); return np.array(q.getpalette()[:3 * n]).reshape(-1, 3).astype(float)
def exposicao(im, alvo=64, de=1.35, ate=2.2):
    """how much to lighten a drawing so that it reads over the stages' backgrounds: the mean of its hull (not of its lights) up to `alvo` — he chose some that were nearly black (04/12)"""
    c = np.array(im).astype(float); mx, mn = c[..., :3].max(-1), c[..., :3].min(-1); h = (c[..., 3] > 128) & ~(((mx > 150) & (mx - mn > 70)) | (mx > 215)) & (mx > 18); return float(np.clip(alvo / max(1, (c[h][:, :3] @ [.2126, .7152, .0722]).mean()), de, ate))
def reduz(im, giro, lado, claro=1.3, pal=None, aro=None):
    """`giro` in degrees (+ = anticlockwise), `lado` = how many px the drawing's longer side gets"""
    pal = paleta(im) if pal is None else pal; k = lado / max(im.size); D = int(np.ceil(np.hypot(*im.size))) + 4; t = Image.new('RGBA', (D, D)); t.paste(im, ((D - im.width) // 2, (D - im.height) // 2)); t = t.resize((D * 2, D * 2), 0).rotate(giro, Image.BICUBIC); a = np.array(t).astype(float); al = a[..., 3:] / 255; a[..., :3] *= al; n = max(1, round(D * k)); R = lambda c, f: np.array(Image.fromarray(c.astype(np.float32), 'F').resize((n, n), f))
    A = R(a[..., 3] / 255, Image.BOX); C = np.dstack([R(a[..., c], Image.BOX) for c in range(3)]) / np.maximum(A, .05)[..., None]; mx, mn = a[..., :3].max(-1), a[..., :3].min(-1); luz = (mx > 150) & (mx - mn > 70) | (mx > 215); L = R(luz.astype(float), Image.BOX); CL = np.dstack([R(a[..., c] * luz, Image.BOX) for c in range(3)]) / np.maximum(L, .02)[..., None]
    lum = C @ [.2126, .7152, .0722]; C = C * (1 + (claro - 1) * np.clip(lum / 26, 0, 1) * np.clip(1.5 - lum / 120, 0, 1))[..., None]; op = A > .46; P = pal * 1.0; P = np.concatenate([P, np.clip(P * claro, 0, 255)]); d = ((C[..., None, :] - P) ** 2).sum(-1); C = P[d.argmin(-1)]; C = np.where((L > .16)[..., None], np.clip(CL * 1.05, 0, 255), C)
    b = op & ~(np.roll(op, 1, 0) & np.roll(op, -1, 0) & np.roll(op, 1, 1) & np.roll(op, -1, 1)); cima = op & ~np.roll(op, 1, 0); C = np.where((b & (L <= .16))[..., None], C * .55, C)
    if aro is not None: C = np.where((cima & (L <= .16))[..., None], C / .55 * .62 + np.array(aro, float) * .42, C)   # the stage's light along its top edge: dark over dark, the shape still reads
    o = np.dstack([np.clip(C, 0, 255), op * 255]).astype(np.uint8); return Image.fromarray(o, 'RGBA')
