// RECORDS A BOSS FIGHT AS IT SOUNDS (02/12): the end of the world's chain (and the track's, with --trilha), N seconds, the ship flying and
// firing in bursts, to an MP3 — so he hears the same fight with and without something, side by side, without playing it.
//   npm run dev, then  node scripts/_som/_gravar-luta.mjs --boss capitania1 --saida x.mp3 [--seg 35] [--porta 5173] [--trilha] [--mao real --segura: the hand a run holds there, the trigger down, the boss hard to kill]
import { execFileSync } from 'node:child_process';
import { unlinkSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
const arg = (n, d) => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : d);
const porta = arg('--porta', '5173'); const boss = arg('--boss', 'capitania1'); const seg = Number(arg('--seg', '35')); const saida = arg('--saida', 'luta.mp3'); const trilha = process.argv.includes('--trilha'); const espera = Number(arg('--espera', '0')); const matar = Number(arg('--matar', '0')); const vida = arg('--vida', ''); const mao = arg('--mao', 'nenhuma'); const segura = process.argv.includes('--segura');
const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 768, height: 432 } });
await page.goto(`http://localhost:${porta}/?fase=${boss}&mao=${mao}`, { waitUntil: 'domcontentloaded' });
await page.keyboard.press('Shift');
await page.waitForFunction(() => { const g = window.__game?.scene; if (!g) return false; if (g.isActive('Cartas')) { g.stop('Cartas'); g.resume('Game'); } const sc = g.getScene('Game'); return g.isActive('Game') && !!sc?.boss && sc.ship?.active; }, null, { timeout: 240000, polling: 100 });
const gravando = page.evaluate(async ({ seg, trilha, espera, matar, vida, segura }) => {
  const S = window.__som; const M = window.__music; const ctx = S.contexto(); await ctx.resume(); const s = window.__game.scene.getScene('Game');
  if (s.cartas) s.cartas.h.semMesas = true; s.damageShip = () => {}; s.invulnerableUntil = Number.MAX_SAFE_INTEGER;
  if (segura && s.boss?.damage) { const dano = s.boss.damage.bind(s.boss); s.boss.damage = (n, o) => dano(n * 0.05, o); }
  if (!trilha) { S.volumes = () => ({ geral: 1, efeitos: 1, musica: 0 }); M.fator = () => 0; S.atualizarVolume(); M.atualizarVolume(); }
  const d = ctx.createMediaStreamDestination(); S.fimNo.connect(d); if (trilha) M.saidaNo.connect(d);
  if (espera) await new Promise((ok) => setTimeout(ok, espera * 1000));
  const r = new MediaRecorder(d.stream, { mimeType: 'audio/webm;codecs=opus', audioBitsPerSecond: 192000 }); const b = []; r.ondataavailable = (e) => b.push(e.data); r.start(1000);
  const t0 = performance.now(); let i = 0; while (performance.now() - t0 < seg * 1000) { if (s.ship?.body) s.ship.body.reset(70, 108 + Math.sin(i++ / 9) * 45); s.lives = 99; if (matar && performance.now() - t0 > matar * 1000 && !s.__morto && s.boss) { s.__morto = true; if (s.boss.damage(99999)) s.killBoss(); } if (vida && !s.__feriu && performance.now() - t0 > Number(vida.split('@')[1]) * 1000 && s.boss) { s.__feriu = true; s.boss.devProximaFase?.(); } await new Promise((ok) => setTimeout(ok, 50)); }
  await new Promise((ok) => { r.onstop = ok; r.stop(); }); const a = new Uint8Array(await new Blob(b).arrayBuffer()); let t = ''; for (let k = 0; k < a.length; k += 32768) t += String.fromCharCode(...a.subarray(k, k + 32768)); return btoa(t);
}, { seg, trilha, espera, matar, vida, segura });
const fim = Date.now() + (seg + espera) * 1000; if (segura) { await page.keyboard.down('Space'); await page.waitForTimeout((seg + espera) * 1000); } while (Date.now() < fim) { await page.keyboard.down('Space'); await page.waitForTimeout(1400); await page.keyboard.up('Space'); await page.waitForTimeout(2600); }
const b64 = await gravando; await browser.close();
writeFileSync(`${saida}.webm`, Buffer.from(b64, 'base64'));
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', `${saida}.webm`, '-c:a', 'libmp3lame', '-b:a', '112k', saida]); unlinkSync(`${saida}.webm`);
console.log(saida);
