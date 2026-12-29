import { defineConfig } from 'vite';
import { render } from './src/render.js';

// On GitHub Actions this resolves to the real Pages address, so link previews
// get absolute URLs. Locally it is left empty.
const [owner = '', repo = ''] = (process.env.GITHUB_REPOSITORY || '').split('/');
const host = owner && `https://${owner.toLowerCase()}.github.io/`;
const site = process.env.SITE_URL || (owner ? (repo.toLowerCase() === `${owner.toLowerCase()}.github.io` ? host : `${host}${repo}/`) : '');

export default defineConfig({
  base: './', // relative paths: works for user sites and project sites alike
  build: { target: 'es2022', chunkSizeWarningLimit: 700, rolldownOptions: { input: ['index.html', 'learn.html', 'lab.html'] } },
  plugins: [
    {
      name: 'static-content',
      transformIndexHtml: { order: 'pre', handler: (html) => render(html).replaceAll('%SITE%', site) },
      handleHotUpdate({ file, server }) {
        if (/(content|render|story|shapes)\.js/.test(file)) server.restart();
      },
    },
  ],
});
