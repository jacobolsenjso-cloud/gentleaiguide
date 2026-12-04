// Signaturen på billederne (Jacobs valg 29/11-2026): spire + "GentleAIGuide.com" og "AI-generated".
//
// Den lægges på under byg (astro.config.mjs) i dist - ALDRIG på filerne i public/, som skal være rene originaler.
// Billedet giver selv plads: motivet flyttes eller zoomes lidt ud, og to ens mærker lægges på: navnet nederst til højre, "AI-generated" øverst til venstre (Jacob 2/12-2026).
// Bogstaverne er vektorformer (signature-shapes.json, Poppins), så de er ens på alle maskiner.
//
//   node scripts/signature.mjs <fil.png> <ud.png> [spot]   -> prøv ét billede
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const her = dirname(fileURLToPath(import.meta.url));
const FORM = JSON.parse(readFileSync(resolve(her, 'signature-shapes.json'), 'utf8')); // bredde og form ved 100 px
const W = 1024, H = 640;
const SPIRE = 'M15 27v-9h2v9h-2Zm1-9c-.4-6-3.4-9.6-9.5-11 .9 6.5 4 9.9 9.5 11Zm0 0c.4-6 3.4-9.6 9.5-11-.9 6.5-4 9.9-9.5 11Z';
const GAMMELT = 'GentleAIGuide-watermark'; // det første, indbrændte mærke: de billeder skal tegnes om, ikke mærkes igen
const XMP = '<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:Iptc4xmpExt="http://iptc.org/std/Iptc4xmpExt/2008-02-29/" xmlns:photoshop="http://ns.adobe.com/photoshop/1.0/" Iptc4xmpExt:DigitalSourceType="http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia" photoshop:Credit="AI-generated image, gentleaiguide.com (hello@gentleaiguide.com)"/></rdf:RDF></x:xmpmeta>';

const tekst = (n, x, y, px, c) => `<path transform="translate(${x} ${y}) scale(${px / 100})" d="${FORM[n].d}" fill="${c}"/>`;
const spire = (x, y, px, c) => `<g transform="translate(${x} ${y}) scale(${px / 22})"><path transform="translate(-5 -6)" d="${SPIRE}" fill="${c}"/></g>`;
const GNIST = 'M12 0C12.9 6.6 17.4 11.1 24 12 17.4 12.9 12.9 17.4 12 24 11.1 17.4 6.6 12.9 0 12 6.6 11.1 11.1 6.6 12 0Z';

// Mærkerne (Jacob 3/12-2026: "for småt, ser ikke professionelt ud" - lav dem som på techfeedwatch.com):
//   ai:     ravgul gnist + "AI-generated" uden pille, øverst til venstre (17 px, mørkegrå, samme lyse glorie som navnet).
//           Et trin mindre og lysere end navnet, så navnet står stærkest (Jacob valgte det 3/12-2026)
//   maerke: spire + fed "GentleAIGuide.com" uden pille, nederst til højre (3 % af højden), mørk skrift med lys glorie,
//           så den kan læses på sitets lyse billeder (techfeedwatch har hvid skrift med mørk skygge på mørke billeder)
// Mål i px ved skala 1 (scene-billedet er 1024x640). Fed skrift: Poppins-formerne får en streg i samme farve.
const MAAL = {
  ai: { fs: 17, h: 28, pad: 0, ikon: 11, mellem: 6, form: 'ai' },
  maerke: { fs: 19, ikon: 25, mellem: 7, form: 'navn' },
};
const tekstB = (k, s = 1) => FORM[MAAL[k].form].w * MAAL[k].fs * s / 100;
const maal = (k, s = 1) => {
  const m = MAAL[k];
  if (k === 'ai') return { w: Math.ceil(m.pad * 2 * s + (m.ikon + m.mellem) * s + tekstB(k, s)), h: Math.ceil(m.h * s) };
  return { w: Math.ceil((m.ikon + m.mellem) * s + tekstB(k, s)), h: Math.ceil(m.ikon * s) };
};
const fed = (n, x, y, px, c, ekstra = '') => `<path transform="translate(${x} ${y}) scale(${px / 100})" d="${FORM[n].d}" fill="${c}" stroke="${c}" stroke-width="${(3.2).toFixed(1)}" stroke-linejoin="round" ${ekstra}/>`;
const SKYGGE = '<defs><filter id="sk" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur in="SourceAlpha" stdDeviation="2.5"/><feOffset dy="1.5" result="b"/><feFlood flood-color="#000" flood-opacity="0.22"/><feComposite in2="b" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>'
  + '<filter id="glo" x="-10%" y="-60%" width="120%" height="220%"><feMorphology in="SourceAlpha" operator="dilate" radius="2.2" result="d"/><feGaussianBlur in="d" stdDeviation="2.2" result="b"/><feFlood flood-color="#fffdf8" flood-opacity="0.92"/><feComposite in2="b" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>';
function pille(k, x, y, s = 1) {
  const m = MAAL[k], { w, h } = maal(k, s);
  if (k === 'ai') {
    const ix = x + m.pad * s, iy = y + (h - m.ikon * s) / 2, fs = m.fs * s;
    return `<g filter="url(#glo)">`
      + `<path transform="translate(${ix} ${iy}) scale(${m.ikon * s / 24})" d="${GNIST}" fill="#b45309"/>`
      + fed('ai', ix + (m.ikon + m.mellem) * s, y + h / 2 + fs * 0.36, fs, '#4a5452') + '</g>';
  }
  const fs = m.fs * s, ix = x, iy = y + (h - m.ikon * s) / 2;
  return `<g filter="url(#glo)">${spire(ix, iy, m.ikon * s, '#0f766e')}${fed('navn', ix + (m.ikon + m.mellem) * s, y + h / 2 + fs * 0.36, fs, '#1f2a28')}</g>`;
}
const KANT = 22; // afstand til billedets kant
const MW = maal('maerke').w, MH = maal('maerke').h, AW = maal('ai').w, AH = maal('ai').h;

export async function harGammeltMaerke(buf) {
  const m = await sharp(buf).metadata();
  return Boolean(m.xmp && m.xmp.toString('utf8').includes(GAMMELT));
}

function zone(raw, w, x, y, zw, zh) {
  let n = 0, kant = 0; const s = [0, 0, 0], q = [0, 0, 0];
  for (let j = y; j < y + zh; j++) for (let i = x; i < x + zw; i++) {
    const o = (j * w + i) * 3, p = i + 1 < w ? o + 3 : o;
    for (let c = 0; c < 3; c++) { s[c] += raw[o + c]; q[c] += raw[o + c] ** 2; }
    kant += Math.abs(raw[o] - raw[p]) + Math.abs(raw[o + 1] - raw[p + 1]); n++;
  }
  const m = s.map((v) => v / n);
  return { uro: q.reduce((a, v, c) => a + Math.sqrt(Math.max(0, v / n - m[c] ** 2)), 0) + kant / n * 2, m, lys: 0.3 * m[0] + 0.59 * m[1] + 0.11 * m[2] };
}

const udvid = (buf, p, venstre, w) => sharp(buf).resize(p, p).toBuffer().then((b) => sharp(b).extend({ left: venstre, right: w - p - venstre, extendWith: 'copy' }).removeAlpha());

// Scene: 1024x640 (det udsnit, siden viser). Søgningen kører i 1/4 størrelse, så bygget er hurtigt.
// Samme funktion laver delingsbilledet i 1200x630 (W, H); mærkerne skaleres med bredden, så de ser ens ud.
export async function signerScene(buf, W = 1024, H = 640) {
  const s = W / 1024, KANT = Math.round(22 * s), { w: MW, h: MH } = maal('maerke', s), { w: AW, h: AH } = maal('ai', s);
  const ren = await sharp(buf).resize(1024, 1024).flatten({ background: '#ffffff' }).png().toBuffer();
  const sm = 128, g = await sharp(ren).resize(sm, sm).removeAlpha().raw().toBuffer(), bg = [g[0], g[1], g[2]];
  const raekke = Array.from({ length: sm }, (_, y) => { let n = 0; for (let x = 0; x < sm; x++) { const o = (y * sm + x) * 3; if (Math.abs(g[o] - bg[0]) + Math.abs(g[o + 1] - bg[1]) + Math.abs(g[o + 2] - bg[2]) > 45) n++; } return n; });
  const ialt = raekke.reduce((a, v) => a + v, 0) || 1, k = 4, w = Math.round(W / k), h = Math.round(H / k);
  let bedst = null;
  // Delingsformatet (1200x630) er lavere end siden, så det må zoome længere ud for ikke at skære motivet af.
  // Sidebilledet (1024x640) bruger uændret de fem første trin.
  const trin = H / W < 0.6 ? [1, 0.94, 0.88, 0.82, 0.76, 0.7, 0.64, 0.58] : [1, 0.94, 0.88, 0.82, 0.76];
  for (const z of trin) {
    const p = Math.round(w * z);
    for (const del of z === 1 ? [0] : [0, 0.5, 1]) {
      const venstre = Math.round((w - p) * del), raw = await (await udvid(ren, p, venstre, w)).raw().toBuffer();
      for (let top = 0; top <= p - h; top += 3) {
        let tab = 0;
        for (let r = 0; r < sm; r++) { const y = r / sm * p; if (y < top || y > top + h) tab += raekke[r] * (y < top ? 6 : 1); }
        const oeverst = raekke[Math.min(sm - 1, Math.round(top / p * sm))] / sm; // motiv, der rører overkanten, ser afskåret ud
        for (const hj of ['h']) { // altid nederst til højre (Jacob 1/12-2026)
          const zw = Math.round((MW + 8) / k), zh = Math.round((MH + 8) / k);
          const x = w - Math.round(KANT / k) - zw, y = top + h - Math.round(KANT / k) - zh;
          const zo = zone(raw, w, Math.max(0, x), Math.max(0, y), zw, Math.min(zh, p - y));
          const zv = zone(raw, w, Math.round(KANT / k), top + Math.round(KANT / k), Math.round((AW + 8) / k), Math.round((AH + 8) / k)); // "AI-generated" øverst til venstre
          const point = zo.uro + zv.uro * 0.5 + (1 - z) * (trin.length > 5 ? 35 : 70) + tab / ialt * 190 + oeverst * 60 + (hj === 'v' ? 4 : 0) + (zo.lys < 90 ? 8 : 0);
          if (!bedst || point < bedst.point) bedst = { point, z, del, top: top * k, hj, zo };
        }
      }
    }
  }
  const p = Math.round(W * bedst.z), venstre = Math.round((W - p) * bedst.del), top = Math.min(bedst.top, p - H);
  const bred = await (await udvid(ren, p, venstre, W)).png().toBuffer();
  // Mærket nederst til højre, "AI-generated" øverst til venstre (Jacob 2/12-2026).
  const udsnit = await sharp(bred).extract({ left: 0, top, width: W, height: H }).png().toBuffer();
  const svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">${SKYGGE}${pille('maerke', W - KANT - MW, H - KANT - MH, s)}${pille('ai', KANT, KANT, s)}</svg>`;
  return sharp(udsnit).composite([{ input: Buffer.from(svg) }]).withXmp(XMP).png({ quality: 95, effort: 7 }).toBuffer();
}

// Robotten leverer nogle gange figuren på hvid baggrund i stedet for gennemsigtig (sket 3/12-2026).
// Er det meste af kanten hvid og uigennemsigtig, fjernes den hvide flade, der hænger sammen med kanten
// (flood fill), så klatten bag figuren ses. Hvidt INDE i figuren (tænder, papir) røres ikke.
export async function fjernHvidBaggrund(buf) {
  const { data, info } = await sharp(buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info, hvid = (i) => data[i] > 238 && data[i + 1] > 238 && data[i + 2] > 238 && data[i + 3] > 245;
  const kant = [];
  for (let x = 0; x < w; x++) kant.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y++) kant.push(y * w, y * w + w - 1);
  // mindst halvdelen af kanten hvid (en figur kan godt gå ud i et hjørne, fx ærmer forneden)
  if (kant.filter((p) => hvid(p * 4)).length < kant.length * 0.5) return buf;
  const vaek = new Uint8Array(w * h), stak = [...kant];
  while (stak.length) {
    const p = stak.pop();
    if (vaek[p] || !hvid(p * 4)) continue;
    vaek[p] = 1; const x = p % w;
    if (x > 0) stak.push(p - 1); if (x < w - 1) stak.push(p + 1); if (p >= w) stak.push(p - w); if (p < w * (h - 1)) stak.push(p + w);
  }
  for (let p = 0; p < w * h; p++) {
    if (vaek[p]) { data[p * 4 + 3] = 0; continue; }
    // blød kant: lyse pixels lige op ad den fjernede flade bliver halvt gennemsigtige
    const x = p % w, nabo = (x > 0 && vaek[p - 1]) || (x < w - 1 && vaek[p + 1]) || (p >= w && vaek[p - w]) || (p < w * (h - 1) && vaek[p + w]);
    if (nabo && data[p * 4] > 215 && data[p * 4 + 1] > 215 && data[p * 4 + 2] > 215) data[p * 4 + 3] = 110;
  }
  return sharp(data, { raw: { width: w, height: h, channels: 4 } }).png().toBuffer();
}

// Fri figur i ramme (Jacob 4/12-2026): figuren lægges midt i et billede med SAMME form som rammen på siden
// (16:10, som scenerne), så "AI-generated" sidder i rammens øverste venstre hjørne og mærket i nederste
// højre - præcis som på scenebillederne. Gennemsigtig på siden (klatten bag figuren ses), creme ved deling.
export async function signerFigur(buf, W = 1024, H = 640, baggrund = null) {
  const s = W / 1024, KANT = Math.round(22 * s), m = maal('maerke', s), a = maal('ai', s);
  const fri = { x: Math.round(165 * s), top: KANT + a.h + Math.round(8 * s), bund: KANT + m.h + Math.round(8 * s) };
  const bw = W - 2 * fri.x, bh = H - fri.top - fri.bund;
  const figur = await sharp(await fjernHvidBaggrund(buf)).trim({ threshold: 1 }).resize(bw, bh, { fit: 'inside' }).png().toBuffer();
  const { width: fw, height: fh } = await sharp(figur).metadata();
  const svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">${SKYGGE}${pille('ai', KANT, KANT, s)}${pille('maerke', W - KANT - m.w, H - KANT - m.h, s)}</svg>`;
  const lærred = sharp({ create: { width: W, height: H, channels: 4, background: baggrund ?? { r: 0, g: 0, b: 0, alpha: 0 } } });
  return lærred.composite([
    { input: figur, left: Math.round((W - fw) / 2), top: fri.top + Math.round((bh - fh) / 2) },
    { input: Buffer.from(svg), left: 0, top: 0 },
  ]).withXmp(XMP).png({ quality: 95, effort: 7 }).toBuffer();
}

// Fri figur (gennemsigtig): samme to mærker i smalle, gennemsigtige strimler over og under figuren.
// Figuren vises formindsket (visH = hvor høj hele billedet står på siden, desktop). Mærket skaleres,
// så navnet står i SKAERM_PX på skærmen - samme som på scenebillederne (19 px x 656/1024 = ca. 12 px).
// Uden dette blev mærket ca. 40 % mindre end på scenerne (Jacob 4/12-2026).
const SKAERM_PX = 11.5;
export async function signerSpot(buf, visH = 369) {
  buf = await sharp(await fjernHvidBaggrund(buf)).trim({ threshold: 1 }).png().toBuffer();
  const { width: w, height: h } = await sharp(buf).metadata();
  const r = SKAERM_PX / MAAL.maerke.fs, baand = maal('ai', 1).h + maal('maerke', 1).h + 40;
  const sk = Math.max(0.8, Math.min(3, (r * h) / (visH - r * baand))), luft = Math.round(10 * sk);
  const m = maal('maerke', sk), a = maal('ai', sk), oppe = a.h + luft * 2, nede = m.h + luft * 2;
  const svg = `<svg width="${w}" height="${oppe + h + nede}" xmlns="http://www.w3.org/2000/svg">${SKYGGE}${pille('ai', luft, luft, sk)}${pille('maerke', w - luft - m.w, oppe + h + luft, sk)}</svg>`;
  const stor = await sharp(buf).ensureAlpha().extend({ top: oppe, bottom: nede, background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  return sharp(stor).composite([{ input: Buffer.from(svg) }]).withXmp(XMP).png({ quality: 95, effort: 7 }).toBuffer();
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [ind, ud, spot] = process.argv.slice(2);
  writeFileSync(ud, await (spot ? signerSpot : signerScene)(readFileSync(ind)));
}
