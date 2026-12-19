// Génère la vidéo TikTok « Astuce : devis → facture en 1 clic » (1080×1920,
// 30 i/s, ~16 s) à partir de deux vraies captures de Gest-224.
// Publication n°8 du calendrier.
// Usage : NODE_PATH=... node docs/reseaux-sociaux/video-astuce-devis-facture.js [fichier.mp4]
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');

const ici = __dirname;
const sortie = process.argv[2] || path.join(ici, 'videos', 'gest-224-astuce-devis-facture.mp4');
const FPS = 30;
const DUREE = 16;

const dataUri = (f, type) => `data:${type};base64,${fs.readFileSync(path.join(ici, f)).toString('base64')}`;
const capture = nom => dataUri(`tutoriel/captures/${nom}.png`, 'image/png');
const symbole = dataUri('visuels/logo-symbole.png', 'image/png');
const polices = [400, 600, 700].map(w => `@font-face{font-family:Poppins;font-weight:${w};src:url(${dataUri(`polices/poppins-latin-${w}-normal.woff2`, 'font/woff2')})}`).join('');
const C = { noir: '#111111', ivoire: '#F3ECE0', beige: '#C8B08A', vert: '#1F3A2E' };

// Les captures font 800 px de large ; la fenêtre les affiche à 960 px (×1,2).
// Bouton « Convertir en facture » : centre (197, 577) px capture -> (236, 692) fenêtre.
const html = `<html><head><style>${polices}
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1920px;background:${C.noir};color:${C.ivoire};font-family:Poppins,'Noto Color Emoji',sans-serif;overflow:hidden}
.c{position:absolute;opacity:0}
#fenetre{left:60px;top:470px;width:960px;height:1120px;border-radius:36px;overflow:hidden;background:#F5F0E6;box-shadow:0 30px 80px rgba(0,0,0,.6)}
#fenetre img{position:absolute;left:0;top:0;width:960px}
</style></head><body>
<div id="fond" style="position:absolute;right:-300px;bottom:-260px;opacity:.05"><img src="${symbole}" style="width:1000px"></div>

<div class="c" id="accroche" style="left:60px;right:60px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding-bottom:200px">
  <div style="font-size:34px;font-weight:600;letter-spacing:.24em;color:${C.beige}">ASTUCE GEST-224</div>
  <div style="font-size:104px;font-weight:700;line-height:1.08;margin-top:30px">Ton devis<br>est accepté ? ✅</div>
  <div style="font-size:44px;margin-top:34px;opacity:.85">Ne retape rien 👇</div>
</div>

<div class="c" id="entete" style="left:60px;right:60px;top:170px;height:260px">
  <div style="display:flex;align-items:center;gap:16px;font-size:28px;font-weight:600;letter-spacing:.2em;color:${C.beige}"><img src="${symbole}" style="width:44px;height:44px;border-radius:8px">ASTUCE GEST-224</div>
  <div id="t1" class="c" style="position:absolute;top:70px;font-size:62px;font-weight:700;line-height:1.1">1 clic sur<br>« Convertir en facture »</div>
  <div id="t2" class="c" style="position:absolute;top:70px;font-size:62px;font-weight:700;line-height:1.1">Ta facture est prête ✓<br><span style="color:${C.beige}">Rien à retaper</span></div>
</div>

<div class="c" id="fenetre">
  <img id="i19" src="${capture('19-devis-accepte')}">
  <img id="i20" src="${capture('20-facture-creee')}" style="opacity:0">
  <div id="cadre" class="c" style="left:30px;top:196px;width:770px;height:232px;border:6px solid ${C.beige};border-radius:22px;box-shadow:0 0 0 2000px rgba(17,17,17,.35)"></div>
  <div id="onde" class="c" style="left:236px;top:692px;width:40px;height:40px;margin:-20px 0 0 -20px;border-radius:50%;border:8px solid ${C.beige}"></div>
  <div id="doigt" class="c" style="left:236px;top:692px;width:70px;height:70px;margin:-35px 0 0 -35px;border-radius:50%;background:rgba(200,176,138,.85)"></div>
</div>

<div class="c" id="puces" style="left:60px;right:60px;top:1630px;display:flex;justify-content:center;gap:18px;font-size:34px;font-weight:600">
  ${['Client', 'Lignes', 'Totaux'].map((m, k) => `<span id="pu${k}" style="background:${C.beige};color:${C.noir};border-radius:999px;padding:14px 30px;opacity:0">${m} ✓</span>`).join('')}
</div>

<div class="c" id="fin" style="left:0;right:0;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding-bottom:300px">
  <img src="${symbole}" style="width:170px;height:170px;border-radius:32px">
  <div style="font-size:130px;font-weight:700;letter-spacing:-.02em;margin-top:40px;line-height:1">Gest-224</div>
  <div style="font-size:46px;margin-top:28px;opacity:.9">Du devis à la facture<br>en 1 clic.</div>
  <div style="margin-top:56px;font-size:46px;font-weight:600;background:${C.beige};color:${C.noir};padding:26px 56px;border-radius:999px">👉 gest-224.fr</div>
  <div style="margin-top:50px;font-size:30px;opacity:.6">Gratuit pour commencer · Une réalisation <b>Qbely</b>Tech</div>
</div>

<script>
const clamp = x => Math.max(0, Math.min(1, x));
const ease = x => { x = clamp(x); return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; };
const $ = id => document.getElementById(id);
const fondu = (t, a, b, d = .35) => clamp((t - a) / d) * (1 - clamp((t - b) / d));
window.rendu = t => {
  $('fond').style.transform = 'rotate(' + t * 1.2 + 'deg)';
  // 0-2,6 s : accroche
  $('accroche').style.opacity = fondu(t, 0, 2.3);
  $('accroche').style.transform = 'scale(' + (1 + t * .015) + ')';
  // 2,6-13 s : écran
  const ecran = fondu(t, 2.5, 12.7);
  $('entete').style.opacity = ecran;
  $('fenetre').style.opacity = ecran;
  $('fenetre').style.transform = 'translateY(' + (1 - ease((t - 2.5) / .5)) * 90 + 'px)';
  $('t1').style.opacity = fondu(t, 2.7, 6.4, .3);
  $('t2').style.opacity = fondu(t, 6.7, 20, .3);
  // Zoom léger vers le bouton, puis retour sur la facture
  const z = 1 + .12 * ease((t - 3) / 1.6) * (1 - ease((t - 6.2) / .4));
  ['i19', 'i20'].forEach(id => { $(id).style.transformOrigin = '236px 692px'; $(id).style.transform = 'scale(' + z + ')'; });
  // Appui sur le bouton à 5,0 s
  const appui = clamp((t - 4.7) / .3) * (1 - clamp((t - 5.6) / .3));
  $('doigt').style.opacity = appui;
  $('doigt').style.transform = 'scale(' + (1 - .25 * clamp((t - 5) / .15) + .25 * clamp((t - 5.2) / .15)) + ')';
  const o = clamp((t - 5) / .7);
  $('onde').style.opacity = t > 5 ? 1 - o : 0;
  $('onde').style.transform = 'scale(' + (1 + o * 5) + ')';
  // Passage à la facture à 6,2 s (flash clair)
  $('i20').style.opacity = clamp((t - 6.1) / .25);
  $('fenetre').style.filter = 'brightness(' + (1 + .6 * Math.max(0, 1 - Math.abs(t - 6.2) / .2)) + ')';
  // Cadre sur « FACTURE FA-2026-0001 · Établie suite au devis »
  $('cadre').style.opacity = fondu(t, 7.2, 10.2);
  // Puces : client, lignes, totaux repris automatiquement
  $('puces').style.opacity = fondu(t, 9.5, 12.7, .2);
  [0, 1, 2].forEach(k => {
    const p = clamp((t - 9.6 - k * .35) / .3);
    $('pu' + k).style.opacity = p;
    $('pu' + k).style.transform = 'translateY(' + (1 - p) * 30 + 'px)';
  });
  // 13-16 s : fin
  $('fin').style.opacity = clamp((t - 12.9) / .4);
  $('fin').style.transform = 'scale(' + (0.96 + .04 * ease((t - 12.9) / .6)) + ')';
};
</script></body></html>`;

(async () => {
  const images = fs.mkdtempSync(path.join(os.tmpdir(), 'gest-224-astuce-'));
  const navigateur = await chromium.launch();
  const page = await navigateur.newPage({ viewport: { width: 1080, height: 1920 } });
  await page.setContent(html);
  await page.evaluate(() => document.fonts.ready);
  const apercu = process.env.APERCU; // ex. APERCU=1,5,7.5,11,14 : images fixes seulement
  if (apercu) {
    for (const s of apercu.split(',')) {
      await page.evaluate(t => window.rendu(t), Number(s));
      await page.screenshot({ path: path.join(path.dirname(sortie), `apercu-${s}.png`) });
    }
    await navigateur.close();
    return;
  }
  const total = Math.round(FPS * DUREE);
  for (let i = 0; i < total; i++) {
    await page.evaluate(t => window.rendu(t), i / FPS);
    await page.screenshot({ path: path.join(images, `${String(i).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 92 });
  }
  await navigateur.close();
  fs.mkdirSync(path.dirname(sortie), { recursive: true });
  // Piste audio silencieuse : la musique se choisit ensuite dans TikTok.
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(images, '%04d.jpg'),
    '-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=44100',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'medium', '-movflags', '+faststart',
    '-c:a', 'aac', '-shortest', sortie]);
  fs.rmSync(images, { recursive: true });
  console.log(sortie, DUREE + ' s');
})();
