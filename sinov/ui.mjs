// Ekranlar tekshiruvi: hamma ekran to‘rt o‘lchamda, 1, 2 va 8 o‘yinchi, eng uzun ismlar bilan ochiladi.
// Hech narsa bir-birini yopmasin, ekrandan chiqmasin, so‘z o‘rtasidan bo‘linmasin, asosiy tugma doim ko‘rinib tursin.
// node sinov/ui.mjs            Chrome kerak. RASM=papka bo‘lsa, har ekranning rasmi saqlanadi, EKRAN=poyga faqat shu nomlilarni tekshiradi.
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import WebSocket from 'ws';
const ILDIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), PORT = process.env.PORT ?? 3391, CDP = process.env.CDP ?? 9591, RASM = process.env.RASM, FAQAT = new RegExp(process.env.EKRAN ?? '.');
const OLCHAM = [[1920, 1080], [1280, 720], [390, 844], [844, 390], [390, 844, 'oyna'], ...(process.env.QOSHIMCHA ? [[1366, 768], [360, 640], [667, 375], [768, 1024]] : [])];
const ISM = ['Muhammadabdulloh', 'Abdurahmon Mirzo', 'Shohruhmirzo WWW', 'Gulnozaxon', 'Zulfiqorbek', 'Oydinoy', 'Bek', 'Xurshidbekjonov'];
const kut = ms => new Promise(r => setTimeout(r, ms)), papka = fs.mkdtempSync(path.join(os.tmpdir(), 'poyga-ui-')); if (RASM) fs.mkdirSync(RASM, { recursive: true });
const server = spawn('node', ['server.js'], { cwd: ILDIZ, env: { ...process.env, PORT }, stdio: 'ignore' });
const chrome = spawn(process.env.CHROME ?? 'google-chrome', ['--headless=new', `--remote-debugging-port=${CDP}`, `--user-data-dir=${papka}`, '--no-first-run', '--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
process.on('exit', () => { server.kill(); chrome.kill(); try { fs.rmSync(papka, { recursive: true, force: true, maxRetries: 3 }) } catch { } }); for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(1));
setTimeout(() => { console.error('Vaqt tugadi'); process.exit(1) }, +(process.env.LIMIT ?? 240e3));

let v; for (let i = 0; i < 60 && !v; i++) { await kut(200); v = await fetch(`http://127.0.0.1:${CDP}/json/version`).then(r => r.json()).catch(() => 0) }
const c = new WebSocket(v.webSocketDebuggerUrl); await new Promise(r => c.on('open', r)); let n = 0; const kutgan = new Map(), jurnal = [];
c.on('message', d => {
  const m = JSON.parse(d); if (m.id) { const [a, b] = kutgan.get(m.id); kutgan.delete(m.id); return m.error ? b(Error(m.error.message)) : a(m.result) }
  if (m.method === 'Runtime.exceptionThrown') jurnal.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text); if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') jurnal.push(m.params.args.map(a => a.value ?? a.description).join(' '));
  if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') jurnal.push(m.params.entry.text);
});
const ayt = (method, params = {}, sessionId) => new Promise((a, b) => { kutgan.set(++n, [a, b]); c.send(JSON.stringify({ id: n, method, params, sessionId })) });
const { targetId } = await ayt('Target.createTarget', { url: 'about:blank' }), { sessionId: q } = await ayt('Target.attachToTarget', { targetId, flatten: true }); for (const d of ['Runtime', 'Log', 'Page']) await ayt(d + '.enable', {}, q);
const bos = s => js(`document.querySelector(${JSON.stringify(s)}).click()`), js = async e => { const r = await ayt('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }, q); if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value };
const kutJs = async (e, ms = 25e3) => { const t = Date.now(); while (!await js(e).catch(() => false)) { if (Date.now() - t > ms) throw Error('kutildi: ' + e); await kut(80) } };
// Xabarlarni sahifaga o‘zimiz ham bera olamiz: sanoq va natija ekrani shunda aniq bir holatda turadi.
await ayt('Page.addScriptToEvaluateOnNewDocument', { source: `if (location.protocol !== 'about:') { localStorage.tp_ism = JSON.stringify(${JSON.stringify(ISM[0])}); localStorage.tp_soz = '{"fps":30,"sifat":"past","silk":false,"ovoz":0}'; } { const W = WebSocket; window.WebSocket = class extends W { constructor(...a) { super(...a); window.WS = this } } } window.ber = m => WS.onmessage({ data: JSON.stringify(m) })` }, q);
// Uchinchisi bor bo‘lsa, kompyuterdagi tor oyna: tegish tugmalari yo‘q.
async function olcham([w, h, oyna]) {
  const tel = !oyna && (Math.min(w, h) < 500 || (w < 800 && h > w)); await ayt('Emulation.setTouchEmulationEnabled', { enabled: tel, maxTouchPoints: 5 }, q); await ayt('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: tel ? 2 : 1, mobile: tel }, q);
  await js(`${tel ? "document.body.dataset.tegish=''" : 'delete document.body.dataset.tegish'}; dispatchEvent(new Event('resize')); document.querySelectorAll('.panel,.panel *').forEach(e => { if (e.scrollTop) e.scrollTop = 0 })`); await kut(260);
}
const och = async (yol = '') => { await js('sessionStorage.clear()').catch(() => { }); await ayt('Page.navigate', { url: 'about:blank' }, q); await ayt('Page.navigate', { url: `http://localhost:${PORT}/?sinov${yol}` }, q); await kutJs("document.body.dataset.ekran === 'kirish'") };
// Oddiy ws mehmonlar: brauzersiz, xonani to‘ldiradi.
const mehmon = (m, tayyor) => new Promise(ok => { const w = new WebSocket(`ws://127.0.0.1:${PORT}/ws`), o = { w, x: null }; w.on('open', () => w.send(JSON.stringify(m))); w.on('message', (d, b) => { if (b) return; const x = JSON.parse(d); if (x.t === 'kirdi') { o.kod = x.kod; if (tayyor) w.send('{"t":"tayyor","v":true}'); ok(o) } if (x.t === 'xona') o.x = x }) });

// Sahifa ichida ishlaydi. Qaytaradi: topilgan kamchiliklar ro‘yxati.
const TEKSHIR = (bloklar, ichi, shart) => {
  const X = [], W = innerWidth, H = innerHeight, nom = e => e.id ? '#' + e.id : e.dataset?.k ? `[${e.dataset.k}]` : e.className || e.tagName, bor = e => e.checkVisibility({ visibilityProperty: true, opacityProperty: false }) && e.getBoundingClientRect().width > 0;
  const B = document.querySelectorAll(bloklar), q = [...B].filter(bor).map(e => ({ e, r: e.getBoundingClientRect() }));
  for (const { e, r } of q) if (r.left < -1 || r.top < -1 || r.right > W + 1 || r.bottom > H + 1) X.push(`${nom(e)} ekrandan chiqdi (${[r.left, r.top, r.right, r.bottom].map(Math.round)})`);
  for (let i = 0; i < q.length; i++) for (let j = i + 1; j < q.length; j++) { const a = q[i], b = q[j]; if (a.e.contains(b.e) || b.e.contains(a.e)) continue; const x = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), y = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top); if (x > 1.5 && y > 1.5) X.push(`${nom(a.e)} va ${nom(b.e)} ustma-ust (${Math.round(x)}×${Math.round(y)})`) }
  const so = new Set(); for (const ild of document.querySelectorAll(ichi)) {
    if (!bor(ild)) continue; if (ild.scrollWidth > ild.clientWidth + 1 && getComputedStyle(ild).overflowX !== 'visible') X.push(`${nom(ild)} yoniga siljiydi (${ild.scrollWidth} > ${ild.clientWidth})`);
    const T = document.createTreeWalker(ild, NodeFilter.SHOW_TEXT); for (let t; t = T.nextNode();) {
      const p = t.parentElement; if (!bor(p) || so.has(t) || p.tagName === 'LEGEND' && getComputedStyle(p).clipPath !== 'none') continue; so.add(t);
      for (const m of t.data.matchAll(/[^\s\-/:]+/g)) { const R = document.createRange(); R.setStart(t, m.index); R.setEnd(t, m.index + m[0].length); const f = [...R.getClientRects()].filter(r => r.width > .5); if (new Set(f.map(r => Math.round(r.top / 4))).size > 1 && Math.abs(f[0].top - f.at(-1).top) > 6) X.push(`so‘z bo‘lindi: ${m[0]}`); }
      let k = p; const R = document.createRange(); R.selectNodeContents(t); const r = R.getBoundingClientRect(); while (k && k !== document.body) { const s = getComputedStyle(k), z = k.getBoundingClientRect(); if (s.overflowX !== 'visible' && !/auto|scroll/.test(s.overflowX) && r.right > z.right + 1.5 && s.textOverflow !== 'ellipsis') X.push(`matn kesildi: ${t.data.trim()}`); if (/BUTTON|KBD/.test(k.tagName) && (r.right > z.right + 1 || r.left < z.left - 1)) X.push(`matn tugmadan chiqdi: ${t.data.trim()}`); k = k.parentElement }
    }
  }
  for (const s of shart) { const e = document.querySelector(s), r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (!bor(e) || r.top < 0 || r.bottom > H || !(t && (e === t || e.contains(t)))) X.push(`${s} siljitmasdan ko‘rinmaydi (${Math.round(r.top)}..${Math.round(r.bottom)}, ekran ${H})`) }
  return [...new Set(X)];
};
const HUD = ['.orin', '.aylana', '#jadval', '#xarita', '.tezlik', '#xabar', '#xavf', '#aslahaIzoh', '#sumka', '.jon', '.kalit', '#sanoq', '#oyna.bor', '#olchov', '#sozBtn', '#urdim', '.tegish button', '.xabarcha.bor'].join(',');
let xato = 0, soni = 0;
async function tekshir(nom, bloklar, ichi, shart = [], oldin) {
  if (!FAQAT.test(nom)) return; for (const o of OLCHAM) { await olcham(o); if (oldin) { await js(oldin); await kut(120) } const x = await js(`(${TEKSHIR})(${JSON.stringify(bloklar)}, ${JSON.stringify(ichi)}, ${JSON.stringify(shart)})`), k = `${nom} ${o.join('x')}`; soni++; if (x.length) { xato += x.length; console.log(`XATO ${k}\n  ${x.join('\n  ')}`) } if (RASM) { const r = await ayt('Page.captureScreenshot', { format: 'jpeg', quality: 82 }, q); fs.writeFileSync(path.join(RASM, k.replaceAll(' ', '-') + '.jpg'), Buffer.from(r.data, 'base64')) } }
}
const LOBBI = '#lobbi, #sozOch';

await olcham(OLCHAM[0]); await och(); await tekshir('kirish', '#kirish, #motor, #sozOch, #modelNom', '#kirish, #model', ['#yarat', '#kirForm button', '#ranglar']);
for (const k of ['A', 'B', 'C', 'S']) { await bos(`#klasslar [data-k=${k}]`); await tekshir('kirish-klass-' + k, '#kirish, #motor, #sozOch, #modelNom, #mashinalar img, #mashinalar b', '#kirish, #model', ['#yarat', '#ranglar']) }
await js("xato.textContent = 'Serverga ulanib bo‘lmadi. Server yoqilganini tekshiring.'; xato.classList.add('bor')"); await kut(300); await tekshir('kirish-xato', '#kirish, #xato, #sozOch', '#kirish', []); await js("xato.classList.remove('bor')");
await js("sozOch.click()"); await tekshir('sozlama', '#sozlama', '#sozlama', []); await js('sozlama.close()');
await bos('#yarat'); await kutJs("document.body.dataset.ekran === 'lobbi' && O.xona.oy.length === 1"); const kod = await js('O.xona.kod'); await tekshir('lobbi-1', LOBBI, '#lobbi', ['#tayyor']);
const M = [await mehmon({ t: 'kir', kod, ism: ISM[1], mashina: 'aventador', rang: '#5dff8a' })]; await kutJs('O.xona.oy.length === 2'); await tekshir('lobbi-2', LOBBI, '#lobbi', ['#tayyor']);
for (const ism of ISM.slice(2)) M.push(await mehmon({ t: 'kir', kod, ism, mashina: 'chiron', rang: '#2ee6ff' }, ism.length % 2)); await kutJs('O.xona.oy.length === 8'); await tekshir('lobbi-8', LOBBI, '#lobbi', ['#tayyor']);
await tekshir('lobbi-8-almash', LOBBI, '#lobbi', ['#tayyor'], 'almash.open = true; almash.scrollIntoView()');
for (const m of M) m.w.send('{"t":"tayyor","v":true}'); await kutJs('O.xona.oy.filter(o => !o.tayyor).length === 1'); await bos('#tayyor'); await kutJs("document.body.dataset.ekran === 'poyga'");
// Poyga: hamma xabar bir vaqtda chiqqan eng tiqilinch holat.
const start = () => js("{ const s = O.poyga.start, j = O.poyga.joy; O.poyga.start = 0; ber({ t: 'start', vaqt: O.soat.hozir(performance.now()) + 2600, aylana: 3, zona: O.xona.zona, joy: j }) }");
await tekshir('sanoq', HUD, '#hud', [], "{ const s = O.poyga; s.start = 0; ber({ t: 'start', vaqt: O.soat.hozir(performance.now()) + 2400, aylana: 3, zona: O.xona.zona, joy: s.joy }) }");
await start(); await kut(4300);
const TIQ = "{ const J = O.jang, n = performance.now(), b = O.xona.oy.filter(o => o.ism !== 'Bek').slice(1); J.sumka = ['shunt', 'bolt', 'mine']; J.sumkaChiz(); J.urdim.tozala(); ['shunt', 'bolt', 'mine', 'shock'].forEach((t, i) => J.urdim.qosh(b[i].id, b[i].ism, b[i].rang, t, ['tegdi', 'qaytdi', 'portladi', 'tegdi'][i], 24, n)); J.korgan.delete('shunt'); J.tan = 0; J.izoh('shunt'); xabar.textContent = 'Muhammadabdulloh sizni portlatdi'; O.poyga.xT = n + 9e9; J.js.yangila = () => {}; J.js.jism.set('sinov', { nish: J.id, yurar: true, g: { position: { x: J.kor.get(J.id).x + 140, z: J.kor.get(J.id).z } } }) }";
await tekshir('poyga', HUD, '#hud', [], TIQ); await tekshir('poyga-oynasiz', HUD, '#hud', [], TIQ + '; oyna.hidden = true'); await js("O.jang.js.jism.delete('sinov')");
await tekshir('poyga-oddiy', HUD, '#hud', [], "{ const J = O.jang; J.sumka = ['nitro']; J.sumkaChiz(); J.urdim.tozala(); aslahaIzoh.textContent = ''; xabar.textContent = 'Teskari yo‘nalish: oldinga qaratildi' }");
await js("aloqa.textContent = 'Aloqa uzildi, qayta ulanmoqda'; aloqa.classList.add('bor')"); await kut(300); await tekshir('poyga-uzildi', '.orin, #olchov, #sozBtn, #aloqa', '#aloqa', []); await js("aloqa.classList.remove('bor')");
await js("sozBtn.click()"); await tekshir('sozlama-poyga', '#sozlama', '#sozlama', []); await js('sozlama.close()');
await js("ber({ t: 'natija', aylana: 3, j: O.xona.oy.map((o, i) => ({ id: o.id, ism: o.ism, mashina: o.mashina, rang: o.rang, bot: i > 5, vaqt: i < 7 ? 612345 + i * 2811 : null, eng: i < 7 ? 199876 + i * 311 : null })) })"); await tekshir('natija-8', '#natija', '#natija', ['#yana']); await js("ber({ ...O.xona, t: 'xona', holat: 'natija', bosh: 99 })"); await tekshir('natija-mehmon', '#natija', '#natija', ['#yana', '#natijaChiq']);
for (const m of M) m.w.close();
// Mehmon ko‘zi bilan: xona egasi boshqa odam.
const E = await mehmon({ t: 'yarat', ism: ISM[1], mashina: 'p1', botlar: 3 }); await och('&kod=' + E.kod); await tekshir('kirish-havola', '#kirish, #motor, #sozOch, #modelNom', '#kirish, #model', ['#kirForm button']);
await js('kirForm.requestSubmit()'); await kutJs("document.body.dataset.ekran === 'lobbi' && O.xona.oy.length > 3"); await kut(4600); await tekshir('mehmon', LOBBI, '#lobbi', ['#tayyor']);
await js("almash.open = true; document.querySelector('#klasslar2 [data-k=A]').click()"); await tekshir('mehmon-klass', LOBBI, '#lobbi', ['#tayyor'], 'almash.scrollIntoView()');
// Aloqa uzildi: server o‘chgan.
const oldin = jurnal.length; server.kill(); await kut(500); await tekshir('uzildi', LOBBI + ', .xabarcha.bor', '#lobbi, #aloqa', []); jurnal.length = oldin;
E.w.close(); if (jurnal.length) { xato += jurnal.length; console.log('KONSOL', [...new Set(jurnal)]) } console.log(xato ? `${soni} ekran tekshirildi, ${xato} ta kamchilik` : `${soni} ekran tekshirildi, hammasi joyida`); process.exit(xato ? 1 : 0);
