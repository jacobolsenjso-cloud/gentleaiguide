// Astro-opsætning for gentleaiguide.com
// Statisk build (som techfeedwatch) — hostes på Cloudflare Pages
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { signerScene, signerSpot, signerFigur, harGammeltMaerke } from './scripts/signature.mjs';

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
          // Sidefigurerne (spots/) står frit uden ramme: mærket ved figurens egne hjørner, ca. 240 px høje på siden
          else if (navn === 'spots') writeFileSync(mappe + f, await signerSpot(buf, 240));
          else {
            // Artikelbilleder: altid 16:10 med mærkerne i hjørnerne - scene eller figur i ramme (Jacob 4/12-2026).
            // Plus et delingsbillede 1200x630 JPG til Facebook, LinkedIn, X, WhatsApp m.fl. (de viser ikke WebP sikkert).
            const figur = f.endsWith('-spot.png');
            writeFileSync(mappe + f, await (figur ? signerFigur(buf) : signerScene(buf)));
            const deling = await (figur ? signerFigur(buf, 1200, 630, '#fbf7ef') : signerScene(buf, 1200, 630));
            writeFileSync(mappe + f.replace(/\.png$/, '-share.jpg'), await sharp(deling).flatten({ background: '#fbf7ef' }).keepXmp().jpeg({ quality: 85, mozjpeg: true }).toBuffer());
          }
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
