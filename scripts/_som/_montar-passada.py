# STAGE 5's SOUNDS, FROM THE TAKES TO THE GAME (04/12): the serpent into the eel, the blackout of the Guardian, the divers. The take's own two sides, opened (`aberto`); what is a blow starts AT the blow; what came thin
# and high is slowed down until it weighs; the beacon's motor is a loop.
#   python scripts/_som/_montar-passada.py <pasta-saida> [prefixo]          (takes: assets/raw/sons/passada, `_lista.json`)
import importlib.util, os, sys
import numpy as np
from scipy.io import wavfile
e = importlib.util.spec_from_file_location('cena', os.path.join(os.path.dirname(__file__), '_montar-cena.py')); C = importlib.util.module_from_spec(e); e.loader.exec_module(C); W = C.W; W.RAW = 'assets/raw/sons/passada'; SR = W.SR
aberto, lp, hp, pontas, laco, norma = C.aberto, C.lp, C.hp, C.pontas, C.laco, C.norma
def no_golpe(x, antes=.03, parte=.45): e = W.signal.lfilter(np.ones(882) / 882, 1, np.abs(x).max(1)); i = int(np.nonzero(e > parte * e.max())[0][0]); return pontas(x[max(0, i - int(antes * SR)):], .004, .4)
lento = W.lento
S = {
    'serpente.morre.agonia': lambda: pontas(lp(hp(lento(aberto('serp.agonia'), .5), 70), 3600), .02, .8),
    'serpente.morre.tranco1': lambda: no_golpe(aberto('serp.tranco1')), 'serpente.morre.tranco2': lambda: no_golpe(aberto('serp.tranco2')),
    'serpente.morre.gases': lambda: pontas(lp(aberto('serp.gases', .8), 5200), .25, .5), 'serpente.morre.silencio': lambda: pontas(lento(aberto('serp.silencio', .6), .85), .3, .5),
    'serpente.morre.suga': lambda: pontas(lp(aberto('serp.suga', .7), 6500)[-int(.62 * SR):], .12, .02), 'enguia.irrompe': lambda: pontas(aberto('enguia.irrompe', .6), .002, .9),
    'besta.troca.apaga': lambda: pontas(lp(aberto('guar.apaga', .6), 6000), .002, .6), 'besta.troca.sirene': lambda: pontas(lp(lento(aberto('guar.sirene', .8), .78), 1500), .3, 1.2),
    'besta.troca.giro': lambda: laco(lp(lento(aberto('guar.giro', .4), .62), 2400), 4.2, 1.2), 'besta.troca.passos': lambda: pontas(lp(lento(aberto('guar.passos', .5), .85), 3500), .05, .8),
    'besta.troca.osso': lambda: pontas(lp(lento(aberto('guar.osso', .5), .82), 4200), .01, .7), 'besta.troca.acende': lambda: pontas(lp(aberto('guar.acende', .6), 5200), .002, .6),
    'rasante.aviso': lambda: pontas(lp(aberto('rasante.aviso', .4), 4200), .05, .3), 'rasante.passa1': lambda: pontas(lp(aberto('rasante.passa1', .5), 5600), .05, .4), 'rasante.passa2': lambda: pontas(aberto('rasante.passa2', .5), .05, .4), 'rasante.passa3': lambda: pontas(lp(aberto('rasante.passa3', .5), 5200), .05, .4), 'rasante.tiro': lambda: no_golpe(aberto('rasante.tiro', .2), .004)[:int(.55 * SR)],
}
if __name__ == '__main__':
    saida = sys.argv[1]; pre = sys.argv[2] if len(sys.argv) > 2 else ''; os.makedirs(saida, exist_ok=True)
    for n, f in S.items():
        if not n.startswith(pre): continue
        y = np.nan_to_num(f()); y = y / np.abs(y).max() * .9; wavfile.write(f'{saida}/{n}.wav', SR, (y * 32767).astype(np.int16)); print(f'{n:26s} {len(y) / SR:5.2f} s')
