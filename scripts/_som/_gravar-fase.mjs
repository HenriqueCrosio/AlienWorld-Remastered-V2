// RECORDS A WHOLE STAGE AS IT SOUNDS, in stereo (03/12), from its opening to the boss's arrival: the ship flying, firing as one fires, never dying — so
// the same stage is heard side by side in two versions of the game, with the track and without it.
//   node scripts/_som/_gravar-fase.mjs --fase 2 --porta 5174 --saida x.mp3 [--seg 110] [--trilha] [--nave interceptor|alienigena] [--cartas WPN_001,WPN_002,EFF_001]
import { execFileSync } from 'node:child_process';
import { mkdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { chromium } from 'playwright';
const arg = (n, d) => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : d);
const fase = Number(arg('--fase', '1')); const porta = arg('--porta', '5173'); const saida = arg('--saida', 'fase.mp3'); const seg = Number(arg('--seg', '80')); const trilha = process.argv.includes('--trilha'); const nave = arg('--nave', 'interceptor');
mkdirSync(dirname(saida), { recursive: true });
const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 768, height: 432 } }); const erros = []; page.on('pageerror', (e) => erros.push(String(e)));
await page.goto(`http://localhost:${porta}/`, { waitUntil: 'domcontentloaded' }); await page.waitForFunction(() => window.__game?.scene?.isActive('Menu'), null, { timeout: 120000 }); await page.waitForTimeout(1000); await page.keyboard.press('ArrowDown');
await page.evaluate(({ fase, nave, trilha, cartas }) => { const S = window.__som; const M = window.__music; S.contexto().resume(); if (!trilha) { S.volumes = () => ({ geral: 1, efeitos: 1, musica: 0 }); M.fator = () => 0; S.atualizarVolume(); M.atualizarVolume(); } window.__game.registry.set('cartas', [[], [], ['WPN_001', 'WPN_004'], ['WPN_001', 'WPN_002', 'WPN_004', 'EFF_001'], ['WPN_001', 'WPN_002', 'WPN_004', 'WPN_004', 'EFF_001', 'EFF_004', 'DEF_001']][fase]); if (cartas) window.__game.registry.set('cartas', cartas.split(',')); window.__game.scene.getScene('Menu').scene.start('Game', { stage: fase, ship: nave }); }, { fase, nave, trilha, cartas: arg('--cartas', '') });
await page.waitForFunction((f) => { const g = window.__game.scene; const s = g.getScene('Game'); return g.isActive('Game') && s.stage?.id === f && s.ship?.active; }, fase, { timeout: 60000 });
const grava = page.evaluate(async ({ seg, trilha }) => {
  const S = window.__som; const M = window.__music; const ctx = S.contexto(); const s = window.__game.scene.getScene('Game'); if (s.cartas) s.cartas.h.semMesas = true; s.damageShip = () => {}; s.invulnerableUntil = Number.MAX_SAFE_INTEGER;
  const d = ctx.createMediaStreamDestination(); S.fimNo.connect(d); if (trilha) M.saidaNo.connect(d); const r = new MediaRecorder(d.stream, { mimeType: 'audio/webm;codecs=opus', audioBitsPerSecond: 256000 }); const b = []; r.ondataavailable = (e) => b.push(e.data); r.start(1000);
  const t0 = performance.now(); const e0 = s.elapsed; let i = 0; while (performance.now() - t0 < seg * 1000) { if (s.ship?.body) { s.lives = 3; const y = 108 + Math.sin(i / 40) * 55; const b2 = s.ship.body; b2.reset(70, y); b2.velocity.y = Math.cos(i / 40) * 90; i++; } await new Promise((ok) => setTimeout(ok, 33)); }
  await new Promise((ok) => { r.onstop = ok; r.stop(); }); const a = new Uint8Array(await new Blob(b).arrayBuffer()); let t = ''; for (let k = 0; k < a.length; k += 32768) t += String.fromCharCode(...a.subarray(k, k + 32768)); return { b64: btoa(t), e0 };
}, { seg, trilha });
const ate = Date.now() + seg * 1000; while (Date.now() < ate) { await page.keyboard.down('Space'); await page.waitForTimeout(3000); await page.keyboard.up('Space'); await page.waitForTimeout(2000); }
const { b64 } = await grava; await browser.close(); writeFileSync(`${saida}.webm`, Buffer.from(b64, 'base64')); execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', `${saida}.webm`, '-c:a', 'libmp3lame', '-b:a', '112k', saida]); unlinkSync(`${saida}.webm`); console.log(saida, erros.length ? erros : '');
