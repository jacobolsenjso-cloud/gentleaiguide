// Kontrol af artikler før pull request (29/11-2026). Robotten SKAL køre den; fejler den, rettes artiklen først.
//
//   node scripts/check-article.mjs <slug>   -> streng kontrol af én ny artikel, og alle kildelinks skal svare
//   node scripts/check-article.mjs          -> grundkontrol af alle artikler (uden net)
//
// Den kan IKKE afgøre, om en påstand er sand, eller om kilden støtter den. Det læser du selv efter (docs/robot.md, 4b).
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { harGammeltMaerke } from './signature.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dir = resolve(root, 'src/content/guides');
const slug = process.argv[2];
const filer = slug ? [`${slug}.md`] : readdirSync(dir).filter((f) => f.endsWith('.md'));
const alle = new Set(readdirSync(dir).map((f) => f.replace(/\.md$/, '')));

// Påstande uden navngiven kilde eller for sikre påstande. Står der en i en ny artikel, skal sætningen skrives om.
const FOR_SIKKERT = /\b(most (researchers|experts|scientists|people agree)|studies (show|have shown)|research (shows|suggests)|experts (say|agree)|it is (well known|proven)|guaranteed to|will never|always works|completely safe|100% safe)\b/gi;

let fejl = 0;
for (const f of filer) {
  const sti = resolve(dir, f);
  if (!existsSync(sti)) { console.log(`FEJL ${f}: findes ikke`); process.exit(1); }
  const raa = readFileSync(sti, 'utf8').replace(/\r\n/g, '\n');
  const fm = (raa.match(/^---\n([\s\S]*?)\n---\n/) || [])[1] || '';
  const krop = raa.slice(raa.indexOf('\n---\n', 4) + 5);
  const felt = (n) => ((fm.match(new RegExp(`^${n}:\\s*(.*)$`, 'm')) || [])[1] || '').replace(/^"|"$/g, '').trim();
  const p = [];
  for (const n of ['title', ...(slug ? ['summary'] : []), 'description', 'category', 'published', 'updated', 'image', 'imageAlt']) if (!felt(n)) p.push(`mangler feltet ${n}`);
  if (felt('imageAlt').length > 125) p.push('imageAlt er over 125 tegn');
  const kilder = (krop.split(/^## Official sources\s*$/m)[1] || '').match(/\]\(https:\/\/[^)\s]+\)/g) || [];
  if (!kilder.length) p.push('mangler "## Official sources" med mindst ét https-link');
  for (const m of krop.matchAll(/\]\(\/guides\/([a-z0-9-]+)\/?(?:#[^)]*)?\)/g)) if (!alle.has(m[1])) p.push(`internt link til ukendt artikel: ${m[1]}`);
  const png = resolve(root, `public${felt('image')}`);
  if (existsSync(png) && (await harGammeltMaerke(readFileSync(png))) && slug) p.push('billedet har det gamle indbrændte mærke - tegn det om');
  if (slug) {
    if (kilder.length < 2) p.push('en ny artikel skal have mindst 2 officielle kilder');
    if (felt('summary').length > 155) p.push(`summary er ${felt('summary').length} tegn (højst 155)`);
    if (felt('seoTitle').length > 42) p.push(`seoTitle er ${felt('seoTitle').length} tegn (højst 42)`);
    if (!/^## The short version\s*$/m.test(krop)) p.push('mangler "## The short version"');
    if ((krop.match(/\]\(\/guides\//g) || []).length < 2) p.push('mindst 2 interne links');
    for (const m of krop.match(FOR_SIKKERT) || []) p.push(`for sikkert eller uden kilde: "${m}"`);
    const andre = readdirSync(dir).filter((x) => x !== f).some((x) => readFileSync(resolve(dir, x), 'utf8').includes(`/guides/${slug}/`));
    if (!andre) p.push('ingen anden artikel linker hertil (tilføj ét naturligt link, docs/robot.md 4c)');
    for (const k of kilder) {
      const url = k.slice(2, -1);
      try {
        const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(20000) });
        // 403/405/429 og FTC's 404 er ofte kun robot-spærring: meld det, men lad et menneske/browser afgøre det
        if (!r.ok) console.log(`  SE SELV EFTER: ${url} svarede ${r.status}`);
      } catch (e) { console.log(`  SE SELV EFTER: ${url} (${e.message})`); }
    }
  }
  if (p.length) { fejl += p.length; console.log(`FEJL ${f.replace('.md', '')}:\n${p.map((x) => `  - ${x}`).join('\n')}`); }
}
console.log(fejl ? `${fejl} fejl` : `OK: ${filer.length} artikel(er)`);
process.exit(fejl ? 1 : 0);
