// Vandmærke på illustrationerne (Jacob 29/11-2026): "AI-generated" og "GentleAIGuide.com" med logo, plus et
// usynligt AI-mærke (XMP) i filen. Et billede mærkes kun én gang - det ses på XMP-mærket.
//
//   node scripts/watermark.mjs           -> mærker alle billeder i public/images/articles, der mangler mærket
//   node scripts/watermark.mjs --check   -> fejler, hvis et billede mangler mærket (ændrer intet)
//
// Artikelbilledet vises som 16:10 med object-position "center 40%" (Base.astro .article-image), og et mærke i
// hjørnet af kvadratet ville blive skåret væk. Derfor lægges det inden for den del, der altid ses.
// Frie figurer (-spot.png) er gennemsigtige og vises hele: de får en smal strimmel nedenunder.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const mapper = [resolve(root, 'public/images/articles'), resolve(root, 'public/images/spots')]; // spots = alle er frie figurer
const MAERKE = 'GentleAIGuide-watermark';
const XMP = `<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:Iptc4xmpExt="http://iptc.org/std/Iptc4xmpExt/2008-02-29/" xmlns:photoshop="http://ns.adobe.com/photoshop/1.0/" Iptc4xmpExt:DigitalSourceType="http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia" photoshop:Credit="AI-generated image, gentleaiguide.com (${MAERKE})"/></rdf:RDF></x:xmpmeta>`;
const font = 'font-family="Arial, Helvetica, Liberation Sans, sans-serif" font-weight="bold"';

export async function erMaerket(buf) {
  const m = await sharp(buf).metadata();
  return Boolean(m.xmp && m.xmp.toString('utf8').includes(MAERKE));
}

async function logo(px) {
  return sharp(resolve(root, 'public/logo-512.png')).resize(px, px).png().toBuffer();
}

export async function maerk(buf, spot) {
  if (await erMaerket(buf)) return buf;
  const { width: w, height: h } = await sharp(buf).metadata();
  const k = w / 1024;
  const r = (n) => Math.round(n * k);
  if (spot) {
    // Små figurer vises også små: teksten følger bredden, så den altid fylder ca. 85 % af figuren og kan læses
    const fs = Math.max(r(30), Math.round(w * 0.052));
    const strimmel = Math.round(fs * 2.3);
    const svg = `<svg width="${w}" height="${h + strimmel}" xmlns="http://www.w3.org/2000/svg"><text x="${w / 2}" y="${h + Math.round(fs * 1.6)}" text-anchor="middle" ${font} font-size="${fs}" fill="#1F2A44">AI-generated · GentleAIGuide.com</text></svg>`;
    const stor = await sharp(buf).ensureAlpha().extend({ bottom: strimmel, background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
    return sharp(stor).composite([{ input: Buffer.from(svg) }]).withXmp(XMP).png({ palette: true, quality: 92, effort: 10 }).toBuffer();
  }
  const synlig = Math.min(h, Math.round((w * 10) / 16));
  const top = Math.round(0.4 * (h - synlig));
  const bund = top + synlig;
  const svg = `<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
  <rect x="${r(24)}" y="${top + r(24)}" width="${r(196)}" height="${r(46)}" rx="${r(23)}" fill="#1F2A44" fill-opacity="0.86"/>
  <text x="${r(122)}" y="${top + r(55)}" text-anchor="middle" ${font} font-size="${r(25)}" fill="#fff">AI-generated</text>
  <rect x="${w - r(324)}" y="${bund - r(72)}" width="${r(300)}" height="${r(48)}" rx="${r(24)}" fill="#fff" fill-opacity="0.88"/>
  <text x="${w - r(268)}" y="${bund - r(40)}" ${font} font-size="${r(24)}" fill="#1F2A44">GentleAIGuide.com</text></svg>`;
  return sharp(buf).flatten({ background: '#ffffff' })
    .composite([{ input: Buffer.from(svg) }, { input: await logo(r(34)), left: w - r(312), top: bund - r(65) }])
    .withXmp(XMP).png({ palette: true, quality: 92, effort: 10 }).toBuffer();
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const kunTjek = process.argv.includes('--check');
  let nye = 0, mangler = 0;
  for (const dir of mapper) for (const f of readdirSync(dir).filter((x) => x.endsWith('.png'))) {
    const buf = readFileSync(resolve(dir, f));
    if (await erMaerket(buf)) continue;
    if (kunTjek) { mangler++; console.log(`mangler vandmærke: ${f}`); continue; }
    writeFileSync(resolve(dir, f), await maerk(buf, f.endsWith('-spot.png') || dir.endsWith('spots')));
    nye++;
  }
  console.log(kunTjek ? `${mangler} billeder mangler vandmærke` : `${nye} billeder mærket`);
  if (kunTjek && mangler) process.exit(1);
}
