// FILMS A STRETCH OF A FIGHT WITH A SCRIPT OF ITS OWN (05/12, stage 5's 4th round: the eel's last breath, her way into the hole, the F1's climb), picture and sound at real speed. The ship cannot die; the hand is empty
// unless the URL says. `s` = the GameScene, `b` = its boss; `--quando` starts the film (polled), `--sempre` runs every 100 ms while filming, `--nave` holds the ship (x,y) or leaves it free (`livre`), `--teclas` holds keys.
//   node scripts/_transicao/_filmar-roteiro.mjs --url "?serpente=fusao&vida=6" --saida x.mp4 [--porta 5174] [--seg 14] [--quando "b?.emEnguia"] [--sempre "js"] [--antes "js once, when it starts"] [--nave 70,100|livre]
//        [--trilha] [--quadros pasta --cada 300]
import { execFileSync } from 'node:child_process'; import { mkdirSync, unlinkSync, writeFileSync } from 'node:fs'; import { dirname } from 'node:path'; import { chromium } from 'playwright';
const arg = (n, d) => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : d);
const porta = arg('--porta', '5174'), url = arg('--url', '?fase=enguia&mao=nenhuma'), saida = arg('--saida', 'x.mp4'), seg = Number(arg('--seg', '14')), quando = arg('--quando', 'true'), sempre = arg('--sempre', ''), antes = arg('--antes', '');
const nave = arg('--nave', '70,100'), trilha = process.argv.includes('--trilha'), quadros = arg('--quadros', ''), cada = Number(arg('--cada', '300')); mkdirSync(dirname(saida), { recursive: true });
const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] }); const page = await browser.newPage({ viewport: { width: 1152, height: 648 } }); const erros = []; page.on('pageerror', (e) => erros.push(String(e)));
await page.addInitScript(() => { navigator.getGamepads = () => []; });
await page.goto(`http://localhost:${porta}/${url}`, { waitUntil: 'domcontentloaded' }); await page.keyboard.press('Shift');
await page.waitForFunction(() => { const g = window.__game?.scene; if (!g) return false; if (g.isActive('Cartas')) { g.stop('Cartas'); g.resume('Game'); } const s = g.getScene('Game'); return g.isActive('Game') && s.ship?.active; }, null, { timeout: 240000, polling: 100 });
await page.evaluate(() => { const s = window.__game.scene.getScene('Game'); s.damageShip = () => {}; if (s.cartas) s.cartas.h.semMesas = true; });
await page.waitForFunction((q) => { const g = window.__game.scene; if (g.isActive('Cartas')) { g.stop('Cartas'); g.resume('Game'); } const s = g.getScene('Game'), b = s.boss; s.lives = 3; try { return !!new Function('s', 'b', `return (${q})`)(s, b); } catch { return false; } }, quando, { timeout: 240000, polling: 50 });
const r = await page.evaluate(async ({ seg, trilha, nave, quadros, cada, sempre, antes }) => {
  const g = window.__game, S = window.__som, M = window.__music, ctx = S.contexto(), s = g.scene.getScene('Game'), esp = (ms) => new Promise((ok) => setTimeout(ok, ms)); await ctx.resume();
  if (!trilha) { S.volumes = () => ({ geral: 1, efeitos: 1, musica: 0 }); M.fator = () => 0; S.atualizarVolume(); M.atualizarVolume(); }
  const xy = nave === 'livre' ? null : nave.split(',').map(Number); let vivo = true;
  const prende = setInterval(() => { if (!vivo) return; if (g.scene.isActive('Cartas')) { g.scene.stop('Cartas'); g.scene.resume('Game'); } if (xy && s.ship?.body) s.ship.body.reset(xy[0], xy[1]); s.lives = 3; }, 15);
  const roda = (c) => { try { new Function('s', 'b', c)(s, s.boss); } catch (e) { console.warn(String(e)); } };
  const L = []; const voz = S.voz.bind(S); let t0 = null; S.voz = (n, d, b, e, x, l) => { const v = voz(n, d, b, e, x, l); if (v && t0 !== null) L.push([+(ctx.currentTime - t0).toFixed(2), n]); return v; };
  const d = ctx.createMediaStreamDestination(); S.fimNo.connect(d); if (trilha) M.saidaNo.connect(d); const v = g.canvas.captureStream(60); for (const a of d.stream.getAudioTracks()) v.addTrack(a);
  const rec = new MediaRecorder(v, { mimeType: 'video/webm;codecs=vp9,opus', videoBitsPerSecond: 14e6, audioBitsPerSecond: 256000 }); const B = []; rec.ondataavailable = (e) => B.push(e.data);
  rec.start(1000); t0 = ctx.currentTime; if (antes) roda(antes); const ini = performance.now(), Q = []; let prox = 0, proxS = 0;
  while (performance.now() - ini < seg * 1000) {
    const agora = performance.now() - ini;
    if (sempre && agora >= proxS) { roda(sempre); proxS += 100; }
    if (quadros && agora >= prox) { Q.push([Math.round(agora), await new Promise((ok) => g.renderer.snapshot((im) => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0); ok(c.toDataURL()); }))]); prox += cada; }
    await esp(8);
  }
  vivo = false; clearInterval(prende); await new Promise((ok) => { rec.onstop = ok; rec.stop(); });
  const a = new Uint8Array(await new Blob(B).arrayBuffer()); let t = ''; for (let k = 0; k < a.length; k += 32768) t += String.fromCharCode(...a.subarray(k, k + 32768));
  return { b64: btoa(t), L, Q, cenas: g.scene.getScenes(true).map((x) => x.scene.key) };
}, { seg, trilha, nave, quadros, cada, sempre, antes });
await browser.close(); if (quadros) { mkdirSync(quadros, { recursive: true }); for (const [t, d] of r.Q) writeFileSync(`${quadros}/${String(t).padStart(5, '0')}.png`, Buffer.from(d.split(',')[1], 'base64')); }
writeFileSync(`${saida}.webm`, Buffer.from(r.b64, 'base64')); execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', `${saida}.webm`, '-vf', 'fps=60,scale=1152:648:flags=neighbor', '-c:v', 'libx264', '-crf', '19', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', saida]); unlinkSync(`${saida}.webm`);
writeFileSync(saida.replace(/mp4$/, 'json'), JSON.stringify({ sons: r.L, cenas: r.cenas })); console.log(saida, '·', r.Q.length, 'quadros · no fim:', r.cenas.join(','), erros.length ? erros : '');
