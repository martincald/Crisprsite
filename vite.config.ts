/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * `vite build --mode single` puts the whole site in one HTML file that opens from disk:
 * scripts, styles, fonts and the favicon are all written inline.
 */
function singleFile(): Plugin {
  return {
    name: 'tick-fever-single-file',
    enforce: 'post',
    transformIndexHtml(html) {
      const svg = readFileSync('public/favicon.svg', 'utf8');
      return html.replace(
        'href="/favicon.svg"',
        `href="data:image/svg+xml,${encodeURIComponent(svg)}"`,
      );
    },
    generateBundle(_, bundle) {
      const page = bundle['index.html'];
      if (!page || page.type !== 'asset') return;
      let html = String(page.source);
      for (const [name, item] of Object.entries(bundle)) {
        if (item.type === 'chunk' && item.isEntry) {
          const tag = new RegExp(`<script type="module" crossorigin src="/${name}"></script>`);
          const code = item.code
            // With one chunk, the lazy game import has nothing to preload. Vite leaves its
            // preload-list placeholder unfilled in that case; `void 0` means "no list".
            .replace(/__VITE_PRELOAD__[0-9a-f]+/g, 'void 0')
            .replace(/<\/script/gi, '<\\/script');
          html = html.replace(tag, () => `<script type="module">${code}</script>`);
          delete bundle[name];
        } else if (item.type === 'asset' && name.endsWith('.css')) {
          const tag = new RegExp(`<link rel="stylesheet" crossorigin href="/${name}">`);
          html = html.replace(tag, () => `<style>${String(item.source)}</style>`);
          delete bundle[name];
        }
      }
      if (/src="\/assets|href="\/assets/.test(html)) {
        this.error('single-file build still links to a separate asset');
      }
      delete bundle['index.html'];
      this.emitFile({ type: 'asset', fileName: 'tick-fever.html', source: html });
    },
  };
}

export default defineConfig(({ mode }) =>
  mode === 'single'
    ? {
        plugins: [react(), singleFile()],
        publicDir: false,
        build: {
          outDir: 'dist-single',
          assetsInlineLimit: () => true,
          cssCodeSplit: false,
          rolldownOptions: { output: { codeSplitting: false } },
        },
      }
    : { plugins: [react()] },
);
