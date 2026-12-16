// Génère le carrousel « 3 erreurs de propriétaire » (Werdhe), 4 images 1080×1350,
// pour TikTok (mode photo) et Facebook (album). Publication n°7 du calendrier.
// Usage : NODE_PATH=... node docs/reseaux-sociaux/generer-carrousel-werdhe.js [dossier-de-sortie]
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ici = __dirname;
const out = process.argv[2] || path.join(ici, 'visuels');
const dataUri = (f, type) => `data:${type};base64,${fs.readFileSync(path.join(ici, f)).toString('base64')}`;
const symbole = dataUri('visuels/logo-symbole.png', 'image/png');
const C = { noir: '#111111', ivoire: '#F3ECE0', beige: '#C8B08A', rouge: '#C0563F' };

const polices = [400, 600, 700].map(w => `@font-face{font-family:Poppins;font-weight:${w};src:url(${dataUri(`polices/poppins-latin-${w}-normal.woff2`, 'font/woff2')})}`).join('');
const base = `${polices}*{margin:0;padding:0;box-sizing:border-box}body{font-family:Poppins,sans-serif}`;
const surtitre = (s, c) => `<span style="font-weight:600;letter-spacing:.24em;text-transform:uppercase;color:${c}">${s}</span>`;
const logotype = (t, c) => `<span style="font-size:${t}px;color:${c};line-height:1"><b style="font-weight:700">Qbely</b><span style="font-weight:400">Tech</span></span>`;
const img = (t, extra = '') => `<img src="${symbole}" style="width:${t}px;height:${t}px;display:block;${extra}">`;

const TOTAL = 4;
// Pied de page commun : pagination + invitation à glisser.
const pied = (n, couleur, glisser = true) => `<div style="margin-top:auto;display:flex;justify-content:space-between;align-items:center;font-size:28px;color:${couleur}">
  <span style="display:flex;gap:12px">${Array.from({ length: TOTAL }, (_, i) => `<span style="width:${i + 1 === n ? 44 : 14}px;height:14px;border-radius:7px;background:${couleur};opacity:${i + 1 === n ? 1 : .35}"></span>`).join('')}</span>
  <span style="font-weight:600">${glisser ? 'Glissez →' : ''}</span></div>`;

const entete = (couleur) => `<div style="display:flex;justify-content:space-between;align-items:center;font-size:22px">${surtitre('Werdhe · Conseil propriétaire', couleur)}${logotype(30, couleur)}</div>`;

const erreur = (n, num, titre, texte, solution) => `<div style="width:1080px;height:1350px;background:${C.ivoire};color:${C.noir};padding:90px 84px;display:flex;flex-direction:column">
  ${entete(C.noir)}
  <div style="height:3px;background:${C.noir};margin:28px 0 70px"></div>
  <div style="display:flex;align-items:center;gap:26px">
    <span style="font-size:200px;font-weight:700;line-height:.9;color:${C.beige}">${num}</span>
    <span style="font-size:30px;font-weight:600;color:${C.rouge};border:3px solid ${C.rouge};border-radius:40px;padding:8px 26px">✗ Erreur</span></div>
  <div style="font-size:76px;font-weight:700;line-height:1.1;letter-spacing:-.01em;margin-top:40px">${titre}</div>
  <div style="font-size:38px;line-height:1.45;margin-top:34px;opacity:.8">${texte}</div>
  <div style="margin-top:56px;background:${C.noir};color:${C.ivoire};border-radius:24px;padding:34px 40px;font-size:34px;line-height:1.4;display:flex;gap:24px;align-items:flex-start">
    <span style="color:${C.beige};font-weight:700;flex:none">✓</span><span>${solution}</span></div>
  ${pied(n, C.noir)}</div>`;

const slides = {
  'carrousel-werdhe-1': `<div style="width:1080px;height:1350px;background:${C.noir};color:${C.ivoire};padding:90px 84px;display:flex;flex-direction:column;position:relative;overflow:hidden">
    <div style="position:absolute;right:-260px;bottom:-160px;opacity:.07">${img(860)}</div>
    <div style="display:flex;align-items:center;gap:22px">${img(84, 'border-radius:12px')}${logotype(44, C.ivoire)}</div>
    <div style="font-size:26px;margin-top:150px">${surtitre('Propriétaires', C.beige)}</div>
    <div style="font-size:112px;font-weight:700;line-height:1.02;letter-spacing:-.02em;margin-top:26px"><span style="color:${C.beige}">3 erreurs</span><br>qui vous font<br>perdre de l'argent</div>
    <div style="font-size:40px;line-height:1.4;margin-top:44px;opacity:.85">Et comment les éviter avec Werdhe.</div>
    ${pied(1, C.ivoire)}</div>`,
  'carrousel-werdhe-2': erreur(2, '1', 'Encaisser le loyer en espèces, sans reçu',
    'Pas de trace, des oublis, des disputes : « J’ai déjà payé ! ». Et impossible de prouver quoi que ce soit.',
    'Avec Werdhe, chaque paiement est enregistré et le locataire reçoit son reçu.'),
  'carrousel-werdhe-3': erreur(3, '2', 'Ne pas savoir qui a payé et qui est en retard',
    'Un cahier, des messages WhatsApp, des souvenirs… Avec plusieurs logements, on s’y perd vite.',
    'Werdhe affiche d’un coup d’œil les loyers reçus et les retards, logement par logement.'),
  'carrousel-werdhe-4': `<div style="width:1080px;height:1350px;background:${C.noir};color:${C.ivoire};padding:90px 84px;display:flex;flex-direction:column">
    ${entete(C.ivoire)}
    <div style="height:3px;background:${C.ivoire};opacity:.3;margin:28px 0 70px"></div>
    <div style="display:flex;align-items:center;gap:26px">
      <span style="font-size:200px;font-weight:700;line-height:.9;color:${C.beige}">3</span>
      <span style="font-size:30px;font-weight:600;color:#E58A73;border:3px solid #E58A73;border-radius:40px;padding:8px 26px">✗ Erreur</span></div>
    <div style="font-size:76px;font-weight:700;line-height:1.1;letter-spacing:-.01em;margin-top:40px">Courir après<br>ses locataires</div>
    <div style="font-size:38px;line-height:1.45;margin-top:30px;opacity:.85">Avec Werdhe, vos locataires paient leur loyer depuis leur téléphone :</div>
    <div style="display:flex;gap:20px;margin-top:30px;font-size:34px;font-weight:600">
      <span style="background:#FF7900;color:#fff;border-radius:16px;padding:16px 28px">Orange Money</span>
      <span style="background:#FFCC00;color:${C.noir};border-radius:16px;padding:16px 28px">MTN MoMo</span></div>
    <div style="margin-top:auto;background:${C.ivoire};color:${C.noir};border-radius:24px;padding:30px 36px;display:flex;justify-content:space-between;align-items:center;font-size:36px">
      <span>Essayez sur <b>werdhe.com</b></span>${img(80, 'border-radius:12px;background:' + C.noir)}</div>
    <div style="height:40px"></div>
    ${pied(4, C.ivoire, false)}</div>`,
};

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const navigateur = await chromium.launch();
  const page = await navigateur.newPage({ viewport: { width: 1080, height: 1350 } });
  for (const [nom, html] of Object.entries(slides)) {
    await page.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${base}</style></head><body>${html}</body></html>`);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(out, `${nom}.png`) });
    console.log('✓', nom);
  }
  await navigateur.close();
})();
