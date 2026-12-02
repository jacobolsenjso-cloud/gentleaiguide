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

// To ens mærker i sitets egne farver (Jacob 2/12-2026): en lys "pille" med tynd kant og blød skygge.
//   maerke: spire + "GentleAIGuide.com", nederst til højre
//   ai:     gnist + "AI-generated", øverst til venstre
// Mål i px ved skala 1 (scene-billedet er 1024x640).
const MAAL = {
  maerke: { h: 34, pad: 13, ikon: 18, mellem: 7, px: 15, form: 'navn' },
  ai: { h: 28, pad: 11, ikon: 12, mellem: 6, px: 12.5, form: 'ai' },
};
const maal = (k, s = 1) => { const m = MAAL[k]; return { w: Math.ceil((m.pad * 2 + m.ikon + m.mellem + FORM[m.form].w * m.px / 100) * s), h: Math.ceil(m.h * s) }; };
const SKYGGE = '<defs><filter id="sk" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur in="SourceAlpha" stdDeviation="3"/><feOffset dy="1.5" result="b"/><feFlood flood-color="#1f2a28" flood-opacity="0.18"/><feComposite in2="b" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>';
function pille(k, x, y, s = 1) {
  const m = MAAL[k], { w, h } = maal(k, s), r = h / 2, ix = x + m.pad * s, iy = y + (h - m.ikon * s) / 2;
  const ikon = k === 'maerke'
    ? spire(ix, iy, m.ikon * s, '#0f766e')
    : `<path transform="translate(${ix} ${iy}) scale(${m.ikon * s / 24})" d="${GNIST}" fill="#b45309"/>`;
  return `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="#fbf7ef" fill-opacity="0.94" stroke="#e3dccd" stroke-width="${s}" filter="url(#sk)"/>${ikon}${tekst(m.form, ix + (m.ikon + m.mellem) * s, y + h / 2 + m.px * s * 0.36, m.px * s, '#2b2b2b')}</g>`;
}
const KANT = 20; // afstand til billedets kant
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
export async function signerScene(buf) {
  const ren = await sharp(buf).resize(1024, 1024).flatten({ background: '#ffffff' }).png().toBuffer();
  const sm = 128, g = await sharp(ren).resize(sm, sm).removeAlpha().raw().toBuffer(), bg = [g[0], g[1], g[2]];
  const raekke = Array.from({ length: sm }, (_, y) => { let n = 0; for (let x = 0; x < sm; x++) { const o = (y * sm + x) * 3; if (Math.abs(g[o] - bg[0]) + Math.abs(g[o + 1] - bg[1]) + Math.abs(g[o + 2] - bg[2]) > 45) n++; } return n; });
  const ialt = raekke.reduce((a, v) => a + v, 0) || 1, k = 4, w = W / k, h = H / k;
  let bedst = null;
  for (const z of [1, 0.94, 0.88, 0.82, 0.76]) {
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
          const point = zo.uro + zv.uro * 0.5 + (1 - z) * 70 + tab / ialt * 190 + oeverst * 60 + (hj === 'v' ? 4 : 0) + (zo.lys < 90 ? 8 : 0);
          if (!bedst || point < bedst.point) bedst = { point, z, del, top: top * k, hj, zo };
        }
      }
    }
  }
  const p = Math.round(W * bedst.z), venstre = Math.round((W - p) * bedst.del), top = Math.min(bedst.top, p - H);
  const bred = await (await udvid(ren, p, venstre, W)).png().toBuffer();
  // Mærket nederst til højre, "AI-generated" øverst til venstre (Jacob 2/12-2026).
  const udsnit = await sharp(bred).extract({ left: 0, top, width: W, height: H }).png().toBuffer();
  const svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">${SKYGGE}${pille('maerke', W - KANT - MW, H - KANT - MH)}${pille('ai', KANT, KANT)}</svg>`;
  return sharp(udsnit).composite([{ input: Buffer.from(svg) }]).withXmp(XMP).png({ quality: 95, effort: 7 }).toBuffer();
}

// Fri figur (gennemsigtig): samme to mærker i smalle, gennemsigtige strimler over og under figuren.
export async function signerSpot(buf) {
  const { width: w, height: h } = await sharp(buf).metadata();
  const sk = Math.max(0.8, Math.min(1.15, w / 800)), luft = Math.round(10 * sk);
  const m = maal('maerke', sk), a = maal('ai', sk), oppe = a.h + luft * 2, nede = m.h + luft * 2;
  const svg = `<svg width="${w}" height="${oppe + h + nede}" xmlns="http://www.w3.org/2000/svg">${SKYGGE}${pille('ai', luft, luft, sk)}${pille('maerke', w - luft - m.w, oppe + h + luft, sk)}</svg>`;
  const stor = await sharp(buf).ensureAlpha().extend({ top: oppe, bottom: nede, background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  return sharp(stor).composite([{ input: Buffer.from(svg) }]).withXmp(XMP).png({ quality: 95, effort: 7 }).toBuffer();
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [ind, ud, spot] = process.argv.slice(2);
  writeFileSync(ud, await (spot ? signerSpot : signerScene)(readFileSync(ind)));
}
