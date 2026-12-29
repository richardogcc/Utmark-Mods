// The whole site is made of finished files: no server, no functions, no secrets.
import mdx from '@astrojs/mdx';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: process.env.WIKI_SITE ?? 'https://utmark-wiki.vercel.app',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'never' },
  integrations: [mdx()],
  // Code is coloured by src/lib/code.ts, which also links the identifiers.
  markdown: { syntaxHighlight: false, smartypants: false },
  devToolbar: { enabled: false },
  prefetch: false,
});
