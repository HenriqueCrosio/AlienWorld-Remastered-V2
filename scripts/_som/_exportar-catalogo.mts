// The catalogue as JSON (for the Python sweeps): node --experimental-transform-types scripts/_som/_exportar-catalogo.mts > x.json
import { SONS } from '../../src/som/catalogoSons.ts';
process.stdout.write(JSON.stringify(SONS));
