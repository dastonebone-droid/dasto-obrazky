// Generátor vizuálů značky „Dáš to?“
// Použití: node render.js <vstup.json> <výstupní složka>
// vstup.json = pole položek { "template": "...", "file": "nazev.png", "data": { ... } }
// Šablony: logo, cover, hadanka, kviz, reseni, hlavolam, zajimavost, zamek, kolik, youtube
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const FONT_DIR = path.join(__dirname, 'fonts');
const font = w => fs.readFileSync(path.join(FONT_DIR, `Rubik-${w}.ttf`)).toString('base64');
const FONTS = [500, 700, 900].map(w =>
  `@font-face{font-family:Rubik;font-weight:${w};src:url(data:font/ttf;base64,${font(w)}) format('truetype');}`).join('');

const C = { ink: '#16213E', yellow: '#FFC93C', coral: '#FF6B6B', teal: '#2EC4B6', cream: '#FFF6E5', white: '#FFFFFF' };
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Symboly pro matematické hádanky (vektorové, bez emoji)
const SYM = {
  kruh: c => `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" fill="${c || C.coral}"/></svg>`,
  ctverec: c => `<svg viewBox="0 0 100 100"><rect x="10" y="10" width="80" height="80" rx="14" fill="${c || C.teal}"/></svg>`,
  trojuhelnik: c => `<svg viewBox="0 0 100 100"><path d="M50 8 L94 88 L6 88 Z" fill="${c || C.yellow}" stroke="${C.ink}" stroke-width="0"/></svg>`,
  hvezda: c => `<svg viewBox="0 0 100 100"><path d="M50 6l12.9 28.6 31.1 3.3-23.3 21 6.6 30.7L50 73.9 22.7 89.6l6.6-30.7L6 37.9l31.1-3.3z" fill="${c || C.yellow}"/></svg>`,
};

// Logo jako SVG (použito v profilovce, cover i v rohu příspěvků)
const logoMark = (size, bg = true) => `
<svg width="${size}" height="${size}" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
  ${bg ? `<circle cx="100" cy="100" r="100" fill="${C.ink}"/>` : ''}
  <path d="M42 52 h116 a20 20 0 0 1 20 20 v52 a20 20 0 0 1 -20 20 h-58 l-30 26 v-26 h-28 a20 20 0 0 1 -20 -20 v-52 a20 20 0 0 1 20 -20z" fill="${C.yellow}"/>
  <text x="100" y="114" text-anchor="middle" font-family="Rubik" font-weight="900" font-size="44" fill="${C.ink}">Dáš to</text>
  <circle cx="160" cy="52" r="22" fill="${C.coral}"/>
  <text x="160" y="64" text-anchor="middle" font-family="Rubik" font-weight="900" font-size="34" fill="${C.white}">?</text>
</svg>`;

const base = (w, h, body, extraCss = '') => `<!doctype html><html><head><meta charset="utf-8"><style>
${FONTS}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${w}px;height:${h}px;overflow:hidden}
body{font-family:Rubik,sans-serif;color:${C.ink};background:${C.cream}}
.frame{position:relative;width:${w}px;height:${h}px;overflow:hidden}
.dots{position:absolute;inset:0;background-image:radial-gradient(${C.ink}14 2.5px,transparent 2.6px);background-size:36px 36px}
.brand{position:absolute;left:56px;bottom:48px;display:flex;align-items:center;gap:18px;font-weight:700;font-size:30px}
.tag{display:inline-block;font-weight:900;font-size:34px;letter-spacing:2px;text-transform:uppercase;padding:14px 30px;border-radius:999px}
.stack{position:absolute;top:170px;bottom:150px;left:80px;right:80px;display:flex;flex-direction:column;justify-content:center;gap:64px}
.cta{position:absolute;right:56px;bottom:52px;font-weight:700;font-size:30px;background:${C.ink};color:${C.yellow};padding:18px 30px;border-radius:999px}
${extraCss}
</style></head><body><div class="frame">${body}</div></body></html>`;

const brandRow = () => `<div class="brand">${logoMark(64)}<span>Dáš to?</span></div>`;

const T = {
  logo: () => ({ w: 720, h: 720, html: base(720, 720, logoMark(720), 'body{background:transparent}') }),

  cover: d => ({ w: 1640, h: 624, html: base(1640, 624, `
    <div style="position:absolute;inset:0;background:${C.ink}"></div>
    <div class="dots" style="background-image:radial-gradient(#ffffff12 2.5px,transparent 2.6px)"></div>
    <div style="position:absolute;left:330px;right:330px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;color:${C.white}">
      <div style="font-weight:900;font-size:110px;line-height:1">Dáš to<span style="color:${C.yellow}">?</span></div>
      <div style="font-weight:500;font-size:38px;margin-top:26px;opacity:.92">${esc(d.claim || 'Denní hádanky, kvízy a zajímavosti')}</div>
      <div style="margin-top:30px;display:flex;gap:16px">
        <span class="tag" style="background:${C.yellow};color:${C.ink};font-size:24px">hádanky</span>
        <span class="tag" style="background:${C.coral};color:${C.white};font-size:24px">kvízy</span>
        <span class="tag" style="background:${C.teal};color:${C.ink};font-size:24px">zajímavosti</span>
      </div>
    </div>
    <div style="position:absolute;left:90px;top:120px;width:150px;transform:rotate(-12deg)">${SYM.trojuhelnik(C.yellow)}</div>
    <div style="position:absolute;left:180px;top:360px;width:110px">${SYM.kruh(C.coral)}</div>
    <div style="position:absolute;right:110px;top:90px;width:130px;transform:rotate(10deg)">${SYM.ctverec(C.teal)}</div>
    <div style="position:absolute;right:200px;top:350px;width:150px">${SYM.hvezda(C.yellow)}</div>
  `) }),

  // d: { rovnice: [ {cleny:["kruh","+","kruh"], vysledek:"10"}, ... , {cleny:["ctverec","×","kruh"], vysledek:"?"} ], obtiznost: "Dá to jen 10 % lidí" }
  hadanka: d => {
    const maxN = Math.max(...(d.rovnice || []).map(r => r.cleny.length));
    const k = maxN > 5 ? 0.74 : 1;
    const term = t => SYM[t] ? `<div style="flex:none;width:${118 * k}px;height:${118 * k}px">${SYM[t]()}</div>` : `<div style="flex:none;font-weight:900;font-size:${96 * k}px;width:${70 * k}px;text-align:center">${esc(t)}</div>`;
    const rows = (d.rovnice || []).map((r, i, a) => {
      const last = i === a.length - 1;
      return `<div style="display:flex;align-items:center;justify-content:center;gap:${22 * k}px;padding:30px 0;${last ? `background:${C.white};border-radius:36px;box-shadow:0 10px 0 ${C.ink};border:6px solid ${C.ink};margin-top:16px` : ''}">
        ${r.cleny.map(term).join('')}<div style="font-weight:900;font-size:96px;width:70px;text-align:center">=</div>
        <div style="font-weight:900;font-size:110px;min-width:150px;text-align:center;color:${last ? C.coral : C.ink}">${esc(r.vysledek)}</div></div>`;
    }).join('');
    return { w: 1080, h: 1350, html: base(1080, 1350, `<div class="dots"></div>
      <div style="position:absolute;top:64px;left:0;right:0;text-align:center"><span class="tag" style="background:${C.yellow}">Hádanka dne</span></div>
      <div style="position:absolute;top:170px;left:0;right:0;text-align:center;font-weight:900;font-size:58px">${esc(d.obtiznost || 'Dá to jen 1 z 10 lidí')}</div>
      <div style="position:absolute;top:330px;left:80px;right:80px">${rows}</div>
      ${brandRow()}<div class="cta">Napiš výsledek ↓</div>`) };
  },

  // d: { otazka, moznosti: ["A text","B text","C text"] }
  kviz: d => ({ w: 1080, h: 1350, html: base(1080, 1350, `
    <div style="position:absolute;inset:0;background:${C.teal}"></div><div class="dots"></div>
    <div style="position:absolute;top:64px;left:0;right:0;text-align:center"><span class="tag" style="background:${C.ink};color:${C.yellow}">Kvíz</span></div>
    <div class="stack"><div style="text-align:center;font-weight:900;font-size:${(d.otazka || '').length > 60 ? 62 : 78}px;line-height:1.12">${esc(d.otazka)}</div>
    <div style="display:flex;flex-direction:column;gap:30px;padding:0 10px">
      ${(d.moznosti || []).map((m, i) => `<div style="display:flex;align-items:center;gap:28px;background:${C.white};border:6px solid ${C.ink};box-shadow:0 10px 0 ${C.ink};border-radius:30px;padding:24px 32px">
        <div style="flex:none;width:86px;height:86px;border-radius:50%;background:${[C.yellow, C.coral, C.ink][i % 3]};color:${i === 2 ? C.yellow : C.ink};display:flex;align-items:center;justify-content:center;font-weight:900;font-size:52px">${'ABC'[i]}</div>
        <div style="font-weight:700;font-size:48px">${esc(m)}</div></div>`).join('')}
    </div></div>
    ${brandRow()}<div class="cta">Hlasuj písmenem ↓</div>`) }),

  // d: { odpoved, vysvetleni, dalsi }
  reseni: d => ({ w: 1080, h: 1350, html: base(1080, 1350, `
    <div style="position:absolute;inset:0;background:${C.ink}"></div><div class="dots" style="background-image:radial-gradient(#ffffff12 2.5px,transparent 2.6px)"></div>
    <div style="position:absolute;top:64px;left:0;right:0;text-align:center"><span class="tag" style="background:${C.coral};color:${C.white}">Řešení</span></div>
    <div class="stack" style="gap:48px"><div><div style="text-align:center;color:${C.white};font-weight:700;font-size:48px">Správná odpověď je</div>
    <div style="text-align:center;color:${C.yellow};font-weight:900;font-size:${String(d.odpoved || '').length > 8 ? 120 : 260}px;line-height:1.05;margin-top:20px">${esc(d.odpoved)}</div></div>
    <div style="background:${C.cream};border-radius:36px;padding:44px 48px;font-weight:500;font-size:44px;line-height:1.4">${esc(d.vysvetleni)}</div></div>
    <div class="brand" style="color:${C.white}">${logoMark(64)}<span>Dáš to?</span></div>
    <div class="cta" style="background:${C.yellow};color:${C.ink}">${esc(d.dalsi || 'Dáš tu dnešní?')}</div>`) }),

  // d: { otazka, rada (volitelně, např. "2, 6, 12, 20, ?"), titulek (volitelně) }
  hlavolam: d => ({ w: 1080, h: 1350, html: base(1080, 1350, `
    <div style="position:absolute;inset:0;background:${C.coral}"></div><div class="dots"></div>
    <div style="position:absolute;top:64px;left:0;right:0;text-align:center"><span class="tag" style="background:${C.ink};color:${C.yellow}">Hlavolam</span></div>
    <div style="position:absolute;top:150px;right:60px;width:150px;transform:rotate(14deg)">${SYM.hvezda(C.yellow)}</div>
    <div class="stack">${d.titulek ? `<div style="text-align:center;font-weight:900;font-size:64px;color:${C.white}">${esc(d.titulek)}</div>` : ''}
    <div style="background:${C.white};border:6px solid ${C.ink};box-shadow:0 12px 0 ${C.ink};border-radius:40px;padding:50px 54px;font-weight:700;font-size:${(d.otazka || '').length > 140 ? 44 : 54}px;line-height:1.35;text-align:center">${esc(d.otazka)}</div>
    ${d.rada ? `<div style="text-align:center;font-weight:900;font-size:${d.rada.length > 24 ? 64 : d.rada.length > 16 ? 80 : 110}px;color:${C.ink};letter-spacing:2px;white-space:nowrap">${esc(d.rada).replace('?', `<span style="color:${C.yellow};-webkit-text-stroke:4px ${C.ink}">?</span>`)}</div>` : ''}
    </div>
    ${brandRow()}<div class="cta">Napiš odpověď ↓</div>`) }),

  // d: { titulek, text, symbol }
  zajimavost: d => ({ w: 1080, h: 1350, html: base(1080, 1350, `
    <div style="position:absolute;inset:0;background:${C.yellow}"></div><div class="dots"></div>
    <div style="position:absolute;top:64px;left:0;right:0;text-align:center"><span class="tag" style="background:${C.ink};color:${C.yellow}">Věděli jste?</span></div>
    <div style="position:absolute;top:180px;right:70px;width:170px;transform:rotate(12deg)">${(SYM[d.symbol] || SYM.hvezda)(C.coral)}</div>
    <div class="stack"><div style="padding-right:120px;font-weight:900;font-size:${(d.titulek || '').length > 50 ? 80 : 100}px;line-height:1.05">${esc(d.titulek)}</div>
    <div style="background:${C.white};border:6px solid ${C.ink};box-shadow:0 10px 0 ${C.ink};border-radius:36px;padding:40px 46px;font-weight:500;font-size:42px;line-height:1.4">${esc(d.text)}</div></div>
    ${brandRow()}<div class="cta">Sdílej dál ↗</div>`) }),
  // d: { titulek, kody: ["218","345",...], indicie: ["Číslo je sudé.", ...] }  (Zámek s kódem)
  zamek: d => ({ w: 1080, h: 1350, html: base(1080, 1350, `
    <div style="position:absolute;inset:0;background:${C.ink}"></div><div class="dots" style="background-image:radial-gradient(#ffffff12 2.5px,transparent 2.6px)"></div>
    <div style="position:absolute;top:64px;left:0;right:0;text-align:center"><span class="tag" style="background:${C.yellow};color:${C.ink}">Zámek s kódem</span></div>
    <div style="position:absolute;top:160px;left:0;right:0;text-align:center;font-weight:900;font-size:66px;color:${C.white}">${esc(d.titulek || 'Který kód otevře zámek?')}</div>
    <div style="position:absolute;top:290px;left:60px;right:60px;display:grid;grid-template-columns:repeat(4,1fr);gap:24px">
      ${(d.kody || []).map(k => `<div style="background:${C.yellow};border:6px solid ${C.white};border-radius:24px;padding:22px 0;font-weight:900;font-size:66px;letter-spacing:4px;text-align:center">${esc(k)}</div>`).join('')}
    </div>
    <div style="position:absolute;top:${(d.kody || []).length > 8 ? 760 : 680}px;left:60px;right:60px;background:${C.cream};border-radius:36px;padding:44px 48px;display:flex;flex-direction:column;gap:30px">
      ${(d.indicie || []).map((t, i) => `<div style="display:flex;gap:22px;align-items:flex-start"><div style="flex:none;width:68px;height:68px;border-radius:50%;background:${[C.coral, C.teal, C.yellow, C.ink][i % 4]};color:${i % 4 === 3 ? C.yellow : C.ink};display:flex;align-items:center;justify-content:center;font-weight:900;font-size:40px">${i + 1}</div><div style="font-weight:700;font-size:${(d.indicie || []).length > 3 ? 42 : 48}px;line-height:1.3;padding-top:4px">${esc(t)}</div></div>`).join('')}
    </div>
    <div class="brand" style="color:${C.white}">${logoMark(64)}<span>Dáš to?</span></div><div class="cta" style="background:${C.yellow};color:${C.ink}">Napiš kód ↓</div>`) }),

  // d: { otazka, obrazec: "troj5x2" (trojúhelník rozdělený čarami) | "mrizka3" (mřížka 3×3) }  (Kolik vidíš…?)
  kolik: d => {
    let svg = '';
    if (d.obrazec === 'mrizka3') {
      const s = 600, o = 20, g = s / 3; let l = '';
      for (let i = 0; i <= 3; i++) l += `<line x1="${o}" y1="${o + i * g}" x2="${o + s}" y2="${o + i * g}"/><line x1="${o + i * g}" y1="${o}" x2="${o + i * g}" y2="${o + s}"/>`;
      svg = `<svg width="640" height="640" viewBox="0 0 640 640"><rect x="${o}" y="${o}" width="${s}" height="${s}" fill="${C.white}"/><g stroke="${C.ink}" stroke-width="12" stroke-linecap="round">${l}</g></svg>`;
    } else {
      const A = [400, 30], B = [40, 650], Cc = [760, 650], n = 4, hy = 0.55;
      const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
      let l = '';
      for (let i = 1; i < n; i++) { const p = lerp(B, Cc, i / n); l += `<line x1="${A[0]}" y1="${A[1]}" x2="${p[0]}" y2="${p[1]}"/>`; }
      const p1 = lerp(A, B, hy), p2 = lerp(A, Cc, hy); l += `<line x1="${p1[0]}" y1="${p1[1]}" x2="${p2[0]}" y2="${p2[1]}"/>`;
      svg = `<svg width="800" height="680" viewBox="0 0 800 680"><path d="M${A} L${B} L${Cc} Z" fill="${C.white}" stroke="${C.ink}" stroke-width="12" stroke-linejoin="round"/><g stroke="${C.ink}" stroke-width="10" stroke-linecap="round">${l}</g></svg>`;
    }
    return { w: 1080, h: 1350, html: base(1080, 1350, `
    <div style="position:absolute;inset:0;background:${C.teal}"></div><div class="dots"></div>
    <div style="position:absolute;top:64px;left:0;right:0;text-align:center"><span class="tag" style="background:${C.ink};color:${C.yellow}">Kolik vidíš?</span></div>
    <div style="position:absolute;top:160px;left:60px;right:60px;text-align:center;font-weight:900;font-size:66px;line-height:1.1">${esc(d.otazka)}</div>
    <div style="position:absolute;top:${d.obrazec === 'mrizka3' ? 380 : 400}px;left:0;right:0;display:flex;justify-content:center">${svg}</div>
    ${brandRow()}<div class="cta">Napiš počet ↓</div>`) };
  },

  // YouTube banner 2560x1440, text v bezpečné zóně 1546x423 uprostřed
  youtube: d => ({ w: 2560, h: 1440, html: base(2560, 1440, `
    <div style="position:absolute;inset:0;background:${C.ink}"></div>
    <div class="dots" style="background-image:radial-gradient(#ffffff12 3px,transparent 3.1px);background-size:44px 44px"></div>
    <div style="position:absolute;left:507px;width:1546px;top:508px;height:423px;display:flex;align-items:center;justify-content:center;gap:56px;color:${C.white}">
      ${logoMark(300)}
      <div style="display:flex;flex-direction:column;align-items:flex-start">
        <div style="font-weight:900;font-size:150px;line-height:1">Dáš to<span style="color:${C.yellow}">?</span></div>
        <div style="font-weight:500;font-size:50px;margin-top:20px;opacity:.95">${esc(d.claim || 'Nová hádanka každý den')}</div>
        <div style="margin-top:26px;display:flex;gap:18px">
          <span class="tag" style="background:${C.yellow};color:${C.ink};font-size:30px">hádanky</span>
          <span class="tag" style="background:${C.coral};color:${C.white};font-size:30px">hlavolamy</span>
          <span class="tag" style="background:${C.teal};color:${C.ink};font-size:30px">kvízy</span>
        </div>
      </div>
    </div>
    <div style="position:absolute;left:250px;top:430px;width:200px;transform:rotate(-12deg)">${SYM.trojuhelnik(C.yellow)}</div>
    <div style="position:absolute;left:330px;top:780px;width:150px">${SYM.kruh(C.coral)}</div>
    <div style="position:absolute;right:250px;top:420px;width:180px;transform:rotate(10deg)">${SYM.ctverec(C.teal)}</div>
    <div style="position:absolute;right:320px;top:760px;width:200px">${SYM.hvezda(C.yellow)}</div>
    <div style="position:absolute;left:820px;top:180px;width:90px;opacity:.5">${SYM.hvezda(C.yellow)}</div>
    <div style="position:absolute;right:760px;top:1150px;width:80px;opacity:.5">${SYM.kruh(C.teal)}</div>
  `) }),
};

(async () => {
  const [, , input, outDir] = process.argv;
  const items = JSON.parse(fs.readFileSync(input, 'utf8'));
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch();
  for (const it of items) {
    const { w, h, html } = T[it.template](it.data || {});
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    await page.setContent(html, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(outDir, it.file), omitBackground: it.template === 'logo' });
    await page.close();
    console.log('ok', it.file);
  }
  await browser.close();
})();
