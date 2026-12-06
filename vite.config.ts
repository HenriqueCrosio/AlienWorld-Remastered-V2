import { existsSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { defineConfig, type PluginOption } from 'vite';

export default defineConfig(async ({ command }) => {
  // THE PLAYTEST RECORDER (05/12, spec 2026-12-05-playtest-registro §5): dev server only. Loaded by path, and only if
  // the file is there: a copy of the game without `scripts/` (the 5174 copies, `git archive HEAD src index.html …`)
  // still starts — there the game keeps its lines in `window.__playtest`.
  const plugins: PluginOption[] = [];
  const gravador = resolve('scripts/_playtest/gravador.mjs');
  if (command === 'serve' && existsSync(gravador)) {
    // (the file's time in the URL: Node caches a module by URL, and a restarted server would keep the old recorder)
    const { pluginPlaytest } = await import(`${pathToFileURL(gravador).href}?t=${statSync(gravador).mtimeMs}`);
    plugins.push(pluginPlaytest());
  }
  return {
    base: './',
    plugins,
    server: {
      port: 5173,
      open: true,
      // the playtest's lines are written while he plays: the watcher must not see them
      watch: { ignored: ['**/folhas/**/playtest/**'] },
    },
    build: {
      target: 'es2022',
      assetsInlineLimit: 0,
    },
  };
});
