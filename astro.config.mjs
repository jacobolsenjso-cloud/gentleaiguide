// Astro-opsætning for gentleaiguide.com
// Statisk build (som techfeedwatch) — hostes på Cloudflare Pages
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

// WebP-udgave af hvert artikelbillede, lavet EFTER byg i dist - så et billede aldrig kan mangle, og robotten kun
// skal lægge PNG'en. Fejler ét billede, stopper bygget (siden må ikke gå live med tomme billeder).
const webpBilleder = {
  name: 'webp-billeder',
  hooks: {
    'astro:build:done': async ({ dir, logger }) => {
      const mappe = fileURLToPath(new URL('./images/articles/', dir));
      const filer = readdirSync(mappe).filter((f) => f.endsWith('.png'));
      for (const f of filer) writeFileSync(mappe + f.replace(/\.png$/, '.webp'), await sharp(mappe + f).keepXmp().webp({ quality: 84 }).toBuffer());
      logger.info(`${filer.length} billeder lavet som WebP`);
    },
  },
};

// Kladder (draft: true i frontmatter) skal ikke i sitemap. Læses direkte fra
// markdown-filerne, fordi astro.config kører før indholds-samlingen findes.
const draftSlugs = readdirSync('./src/content/guides')
  .filter((f) => f.endsWith('.md') && /^draft:\s*true/m.test(readFileSync(`./src/content/guides/${f}`, 'utf8')))
  .map((f) => f.replace(/\.md$/, ''));

export default defineConfig({
  site: 'https://gentleaiguide.com',
  integrations: [webpBilleder, sitemap({ filter: (page) => !draftSlugs.some((s) => page.endsWith(`/guides/${s}/`)) })],
  build: {
    format: 'directory',
  },
});
