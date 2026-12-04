// Astro-opsætning for gentleaiguide.com
// Statisk build (som techfeedwatch) — hostes på Cloudflare Pages
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { signerScene, signerSpot, harGammeltMaerke } from './scripts/signature.mjs';

// Signatur (scripts/signature.mjs) og WebP-udgave af hvert billede, lavet EFTER byg i dist - så originalerne i public/
// forbliver rene, et billede aldrig kan mangle, og robotten kun skal lægge den rene PNG. Fejler ét billede, stopper bygget (siden må ikke gå live med tomme billeder).
const webpBilleder = {
  name: 'webp-billeder',
  hooks: {
    'astro:build:done': async ({ dir, logger }) => {
      let antal = 0, gamle = 0;
      for (const navn of ['articles', 'spots']) {
        const mappe = fileURLToPath(new URL(`./images/${navn}/`, dir));
        for (const f of readdirSync(mappe).filter((x) => x.endsWith('.png'))) {
          const buf = readFileSync(mappe + f);
          if (await harGammeltMaerke(buf)) gamle++;
          // visH = hvor høj figuren står på siden: artikel-toppen ca. 343 px, sidefigurerne ca. 240 px (CSS i Base.astro)
          else if (navn === 'spots') writeFileSync(mappe + f, await signerSpot(buf, 240));
          else if (f.endsWith('-spot.png')) writeFileSync(mappe + f, await signerSpot(buf, 343));
          else writeFileSync(mappe + f, await signerScene(buf));
          // Alle billeder vises som WebP (Jacob 4/12-2026); PNG'en bliver kun liggende som kilde
          writeFileSync(mappe + f.replace(/\.png$/, '.webp'), await sharp(mappe + f).keepXmp().webp({ quality: 86 }).toBuffer());
          antal++;
        }
      }
      logger.info(`${antal} billeder klar, heraf ${gamle} med det gamle mærke`);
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
