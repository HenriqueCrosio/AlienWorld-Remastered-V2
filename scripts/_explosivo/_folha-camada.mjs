// The layer sheet of the explosive on the boss (01/12): the with/without crops of `_probe-explosivo-chefe.mjs --fotos <dir>`, side by side.
//   node scripts/_explosivo/_folha-camada.mjs <dir>
import sharp from 'sharp';
import path from 'node:path';
const dir = process.argv[2];
const chefes = ['torre1', 'capitania1', 'serpenteA', 'enguia', 'guardiao1', 'besta1'];
const W = 240, G = 8;
const comps = [];
chefes.forEach((c, i) => {
  comps.push({ input: path.join(dir, `${c}-com.png`), left: G, top: G + i * (W + G) });
  comps.push({ input: path.join(dir, `${c}-sem.png`), left: 2 * G + W, top: G + i * (W + G) });
});
await sharp({ create: { width: 3 * G + 2 * W, height: G + chefes.length * (W + G), channels: 3, background: '#202020' } })
  .composite(comps).png().toFile(path.join(dir, 'camada.png'));
console.log('ok');
