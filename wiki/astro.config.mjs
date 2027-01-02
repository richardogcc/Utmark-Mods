// The whole site is made of finished files: no server, no functions, no secrets.
import { unified } from '@astrojs/markdown-remark';
import mdx from '@astrojs/mdx';
import { skySchema } from './scripts/sky-schema.mjs';
import { defineConfig } from 'astro/config';
import { nameAt } from './src/lib/players/names.ts';
import { remarkBlocks } from './src/lib/remark-blocks.ts';

// While the site is written each page is built where it is asked for; scripts/settle.mjs does the same with the finished files.
const addresses = {
  name: 'addresses',
  configureServer(server) {
    server.middlewares.use((ask, _, next) => {
      const [path, query] = (ask.url ?? '').split('?');
      const name = nameAt(path);
      if (name) ask.url = `/${path.slice(1, 3)}/${name}/${query ? `?${query}` : ''}`;
      next();
    });
  },
};

const skyValidator = {
  name: 'sky-validator',
  resolveId(id) { return id === 'virtual:sky-validator' ? '\0sky-validator' : null; },
  load(id) { return id === '\0sky-validator' ? skySchema() : null; },
};

export default defineConfig({
  site: process.env.WIKI_SITE ?? 'https://utmark-wiki.vercel.app',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'never' },
  integrations: [mdx()],
  // Code is coloured by src/lib/code.ts, which also links the identifiers.
  markdown: { syntaxHighlight: false, processor: unified({ smartypants: false, remarkPlugins: [remarkBlocks] }) },
  devToolbar: { enabled: false },
  prefetch: false,
  // The rules of the site let no script run that is written inside a page: small ones stay in files too.
  vite: { plugins: [addresses, skyValidator], build: { assetsInlineLimit: 0 } },
});
