// TO-33 probe: the project's vite config plus rollup-plugin-visualizer, built to a scratch folder.
import base from './vite.config';
import { visualizer } from 'rollup-plugin-visualizer';
import type { PluginOption, UserConfig } from 'vite';

const cfg = base as UserConfig;
export default {
  ...cfg,
  plugins: [
    ...(cfg.plugins as PluginOption[]),
    visualizer({ filename: '/tmp/to33-stats/stats.json', template: 'raw-data', gzipSize: true }),
    visualizer({ filename: '/tmp/to33-stats/stats-list.txt', template: 'list', gzipSize: true }),
  ],
  build: { ...cfg.build, outDir: '/tmp/to33-stats/dist', emptyOutDir: true },
} satisfies UserConfig;
