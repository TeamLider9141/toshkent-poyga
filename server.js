// Toshkent poyga serveri: sahifani beradi, o‘yinchilarni 3 xonali kod bilan xonaga yig‘adi, holatlarni tarqatadi.
// Har mashinani egasining qurilmasi hisoblaydi (boshqaruvda kechikish yo‘q), aylana va marra hisobini esa server yuritadi.
import http from 'node:http'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import zlib from 'node:zlib';
import { randomInt, randomBytes, createHash } from 'node:crypto'; import { fileURLToPath } from 'node:url'; import { WebSocketServer } from 'ws';
import { MASHINALAR, RANGLAR } from './umumiy/mashinalar.js'; import { klassga, klassmi, mashinami } from './umumiy/klass.js'; import { UZUNLIK, yaqin, startJoy, yolTanla } from './umumiy/yol.js'; import { ZONALAR, ASOSIY_ZONA } from './umumiy/zonalar.js'; import { HOLAT, VAQT, BIR, HAMMA, HZ, KOD, oqi } from './umumiy/tarmoq.js'; import { Jang } from './jang.js'; import { Botlar } from './bot.js'; import { Yozuv } from './yozuv.js'; import { DARAJALAR, ASOSIY_DARAJA, botMosla } from './umumiy/bot.js';

const PORT = +(process.env.PORT ?? 3200), ILDIZ = path.dirname(fileURLToPath(import.meta.url)), ENG_KOP = 8, XONALAR = 300, AYLANALAR = [1, 2, 3, 5];
const KUTISH = 4500, BOSH_XONA = 20 * 60e3, ENG_TEZ = 95;
// Botli poyga serverda hisoblanadi, shuning uchun u cheklangan: jami botlar (20 ta to‘la xona: o‘lchovda bir tikda 7 ms, 33 dan), eng uzoq davomi va odamlardan jimlik (JOY_SAQLASH dan uzun).
const BOT_JAMI = +(process.env.BOT_JAMI ?? 140), AYLANA_ENG = +(process.env.AYLANA_ENG ?? 240e3), JIM = +(process.env.JIM ?? 35e3), QAYTA_START = 5e3, YOZUV = process.env.YOZUV;
// Uzilgan odam: poygadagi mashinasi JOY_SAQLASH, xonadagi joyi ORIN_SAQLASH kutadi (telefon qulflangan bo‘lsa ham qaytib kiradi), egalik esa EGA_KUTISH dan keyin boshqaga o‘tadi. Egasi natijadan qaytarmasa, xona NATIJA dan keyin o‘zi lobbiga o‘tadi.
const JOY_SAQLASH = +(process.env.JOY ?? 25e3), ORIN_SAQLASH = 120e3, EGA_KUTISH = +(process.env.EGA ?? 8e3), NATIJA = +(process.env.NATIJA ?? 40e3);
const EGA_JIM = +(process.env.EGA_JIM ?? 60e3);// hamma tayyor, ega esa shuncha vaqt hech narsa qilmasa, egalik tayyor odamga o‘tadi
// Birinchi odam marraga yetgach, qolganlar [eng kam, eng ko‘p] oraliqda kutiladi: faqat shu vaqtga ulgura oladiganlar uchun. TURIB davomida oldinga yurmagan odam kutilmaydi.
const ODAM_KUT = [20e3, 60e3], BOT_KUT = [3e3, 12e3], TURIB = +(process.env.TURIB ?? 15e3);
const PAKET = 120, PAKET_ZAXIRA = 900, MATN = 40;// sekundiga nechta xabar; zaxira: Wi-Fi to‘xtab turib, yig‘ilib qolgan holatlar birdan kelishi mumkin
const hozir = () => performance.now(), cheg = (x, a, b) => Math.max(a, Math.min(b, x)), log = s => console.log(new Date().toTimeString().slice(0, 8), s);

// Fayllar xotiraga bir marta o‘qiladi: diskdan faqat shu ro‘yxatdagilar beriladi.
const TUR = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.glb': 'model/gltf-binary', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.wav': 'audio/wav' };
const fayl = new Map(); let versiya = '';
function qosh(url, joy) {
  const t = TUR[path.extname(joy)]; if (!t) return; const b = fs.readFileSync(joy), siq = /text|svg|gltf/.test(t) ? zlib.gzipSync(b, { level: 9 }) : null;
  fayl.set(url, { t, b, siq: siq && siq.length < b.length * 0.95 ? siq : null, tag: `"${b.length.toString(36)}-${zlib.crc32?.(b).toString(36) ?? Math.trunc(fs.statSync(joy).mtimeMs).toString(36)}"` });
}
function oqiFayllar() {
  for (const p of ['web', 'umumiy', 'modellar', 'ovozlar']) for (const f of fs.readdirSync(path.join(ILDIZ, p))) qosh(`/${p}/${f}`, path.join(ILDIZ, p, f));
  const T = path.join(ILDIZ, 'node_modules/three'); if (!fs.existsSync(T)) { console.error('Kutubxonalar yo‘q. Avval shu papkada "npm install" buyrug‘ini bering.'); process.exit(1) }
  qosh('/three/three.js', path.join(T, 'build/three.module.min.js'));
  for (const f of ['loaders/GLTFLoader.js', 'utils/BufferGeometryUtils.js', 'libs/meshopt_decoder.module.js']) qosh('/three/' + f, path.join(T, 'examples/jsm', f));
  // Sahifa o‘z versiyasini biladi: server yangilanganda ochiq qolgan sahifa eski fizika bilan o‘ynab yurmasin.
  const h = createHash('sha1'); for (const [u, f] of fayl) if (u !== '/') h.update(u + f.tag); versiya = h.digest('hex').slice(0, 12);
  const f = fayl.get('/web/index.html'), b = Buffer.from(f.b.toString().replace('name="versiya" content=""', `name="versiya" content="${versiya}"`)); fayl.set('/', { t: f.t, b, siq: zlib.gzipSync(b, { level: 9 }), tag: `"${versiya}"` });
}
oqiFayllar();
const server = http.createServer((q, r) => {
  const u = q.url.split('?')[0];
  if (u === '/holat') { const X = [...xonalar.values()]; return r.writeHead(200, { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' }).end(`ok, ${X.length} xona, ${X.reduce((n, x) => n + x.oy.filter(o => !o.bot).length, 0)} o‘yinchi, ${X.filter(x => x.holat === 'poyga').length} poyga ketyapti\n`) }
  if (process.env.DEV) oqiFayllar();
  const f = q.method === 'GET' || q.method === 'HEAD' ? fayl.get(u) : null; if (!f) return r.writeHead(404).end();
  const h = { 'content-type': f.t, etag: f.tag, 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff' };
  if (q.headers['if-none-match'] === f.tag) return r.writeHead(304, h).end();
  const gz = f.siq && /\bgzip\b/.test(q.headers['accept-encoding'] || ''); if (gz) h['content-encoding'] = 'gzip';
  r.writeHead(200, h).end(q.method === 'HEAD' ? undefined : gz ? f.siq : f.b);
});
// Docker va virtual mashina tarmoqlari boshqa qurilmalarga ko‘rinmaydi, ularni ko‘rsatmaymiz.
// Wi-Fi birinchi turadi: telefonlar shu orqali ulanadi va nusxalangan havola ham birinchisini oladi.
const wifi = n => /^(wl|wi-?fi)/i.test(n) ? 1 : 0;
export function manzillar() {
  const h = Object.entries(os.networkInterfaces()).filter(([n]) => !/^(docker|br-|veth|virbr|vmnet|tun|tap)/.test(n)).sort(([a], [b]) => wifi(b) - wifi(a)).flatMap(([, a]) => a).filter(a => a.family === 'IPv4' && !a.internal && !a.address.startsWith('169.254.'));
  const haq = h.filter(a => !/^(0a:00:27|00:50:56|00:15:5d)/i.test(a.mac)); return (haq.length ? haq : h).map(a => `http://${a.address}:${server.address()?.port ?? PORT}`);
}

const xonalar = new Map();
const yubor = (ws, m) => { if (ws?.readyState === 1) ws.send(typeof m === 'string' ? m : JSON.stringify(m)) };
const hammaga = (X, m) => { const s = JSON.stringify(m); for (const o of X.oy) yubor(o.ws, s) };
const xato = (ws, m) => yubor(ws, { t: 'xato', m });
const ismTozala = s => (typeof s === 'string' ? s : '').normalize('NFC').replace(/[\p{C}\p{Zl}\p{Zp}]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 16);
function royxat(X) {
  if (X.holat !== 'poyga') botMosla(X);
  X.vaqt = hozir(); hammaga(X, { t: 'xona', kod: X.kod, daraja: X.daraja, bosh: X.bosh, holat: X.holat, aylana: X.aylana, zona: X.zona, klass: X.klass, oy: X.oy.map(o => ({ id: o.id, ism: o.ism, mashina: o.mashina, gt: o.gt, rang: o.rang, tayyor: o.tayyor, aloqa: !!o.ws || o.bot, bot: o.bot, ping: o.ping, poygada: o.poygada })) });
}
const boshRang = (X, xoh, oz) => { const band = new Set(X.oy.filter(o => o !== oz && !(o.bot && X.holat !== 'poyga')).map(o => o.rang)); return RANGLAR.includes(xoh) && !band.has(xoh) ? xoh : RANGLAR.find(r => !band.has(r)) };
// Botlar X.oy da odamlardan keyin turadi. Ularda ws yo‘q: “ulangan”, “tayyor” va “xona egasi” degan savollarda alohida qaraladi.
const botlari = X => X.oy.filter(o => o.bot);
function botSoni(X, n) {
  let q = botlari(X); const kerak = cheg(n, 0, ENG_KOP - (X.oy.length - q.length)); while (q.length > kerak) { X.oy.splice(X.oy.indexOf(q.pop()), 1) }
  for (; q.length < kerak; q = botlari(X)) { let id = 0; while (X.oy.some(o => o.id === id) || X.natija.has(id)) id++; X.oy.push({ id, ism: '', mashina: null, gt: false, rang: null, tayyor: true, ping: null, kalit: null, ws: null, bot: true, uzildi: 0, poygada: false }) }
}
function joyla(ws, X, m) {
  let ism = ismTozala(m.ism) || 'Haydovchi'; const band = new Set(X.oy.filter(o => !o.bot).map(o => o.ism)); if (band.has(ism)) { let n = 2; while (band.has(`${ism.slice(0, 13)} ${n}`)) n++; ism = `${ism.slice(0, 13)} ${n}` }
  let id = 0; while (X.oy.some(o => o.id === id) || (X.holat !== 'lobbi' && X.natija.has(id))) id++;// ketayotgan poygadagi raqam qayta berilmaydi
  const o = { id, ism, mashina: mashinami(m.mashina) ? m.mashina : 'jiguli', gt: m.mashina === 'aventador' && m.gt === true, rang: null, tayyor: false, ping: null, kalit: randomBytes(12).toString('hex'), ws, bot: false, uzildi: 0, poygada: false }; o.rang = boshRang(X, m.rang, o);
  X.klass ??= MASHINALAR[o.mashina].klass; klassga(o, X.klass);// xona egasi mashinasining klassi butun xonaga; boshqa klass bilan kirgan shu klassga o‘tadi
  const b = X.oy.findIndex(q => q.bot); X.oy.splice(b < 0 ? X.oy.length : b, 0, o); ws.x = X; ws.o = o; if (X.bosh == null) X.bosh = id;
  yubor(ws, { t: 'kirdi', kod: X.kod, id, kalit: o.kalit, versiya, manzil: ws.mahalliy ? manzillar() : [] }); royxat(X);
}
function chiqar(X, o) {
  yolTanla(X.zona);
  X.oy = X.oy.filter(q => q !== o); X.jang?.ol(o.id); X.botlar?.ol(o.id); if (o.ws) { o.ws.x = o.ws.o = null }
  if (!X.oy.some(q => !q.bot)) { X.oy = []; return xonalar.delete(X.kod) }
  if (X.bosh === o.id) X.bosh = (X.oy.find(q => q.ws) ?? X.oy.find(q => !q.bot)).id;
  royxat(X); tugadimi(X);
}
// Shu paytgacha bo‘lgan o‘rtacha tezligida qachon marraga yetadi, startdan ms. To‘xtab qolgan yoki aloqasi uzilganga null.
function taxmin(X, o, n) { const d = o.bosib - o.s0; return o.poygada && (o.ws || o.bot) && n - o.olgaT < TURIB && d > UZUNLIK * 0.05 ? (n - X.start) * (UZUNLIK * X.aylana - o.s0) / d : null }
function kutish(X, q, [kam, kop], n) { const v = q.map(o => taxmin(X, o, n)).filter(t => t != null).map(t => t + X.start - n).filter(t => t < kop); return n + cheg(Math.max(0, ...v) * 1.1 + 1000, kam, kop) }
function tugadimi(X) {
  if (X.holat !== 'poyga') return; const q = X.oy.filter(o => o.poygada), n = hozir();
  if (!(X.muddat && n > X.muddat)) {
    if (q.some(o => !o.marra && !o.bot && !(X.muddat && n - o.olgaT > TURIB))) return;// aloqasi uzilgan ham JOY_SAQLASH gacha poygada: sahifani yangilash poygani tugatmaydi
    const b = q.filter(o => o.bot && !o.marra); if (b.length && q.some(o => o.ws)) { if (!X.botKut) { X.botKut = true; X.muddat = Math.min(X.muddat || Infinity, kutish(X, b, BOT_KUT, n)); hammaga(X, { t: 'muddat', muddat: X.muddat }) } return }// odamlar tugatdi: yetib kelayotgan botlarni ozgina kutamiz
  }
  for (const N of X.natija.values()) { const o = X.oy.find(p => p.id === N.id); N.taxmin = N.vaqt == null && o ? taxmin(X, o, n) : null; N.qoldi = N.vaqt == null ? Math.max(0, UZUNLIK * X.aylana - N.bosib) : 0 }
  X.holat = 'natija'; X.natijaT = n; X.jang = X.botlar = null; const j = [...X.natija.values()].sort((a, b) => (a.vaqt ?? a.taxmin ?? 1e12) - (b.vaqt ?? b.taxmin ?? 1e12) || b.bosib - a.bosib); X.yozuv?.tugat(j); X.yozuv = null;
  for (const o of X.oy) { o.tayyor = !!o.bot; o.poygada = false }
  hammaga(X, X.jadval = { t: 'natija', aylana: X.aylana, j: j.map(n => ({ id: n.id, ism: n.ism, mashina: n.mashina, rang: n.rang, vaqt: n.vaqt, eng: n.eng, bot: n.bot, taxmin: n.taxmin, qoldi: Math.round(n.qoldi) })) }); royxat(X); log(`xona ${X.kod}: poyga tugadi, ${j.filter(n => n.vaqt).length}/${j.length} marraga yetdi`);
}

const xonaTop = k => typeof k === 'string' || typeof k === 'number' ? xonalar.get(String(k)) : undefined;
const AMAL = {
  yarat(ws, m) {
    if (ws.x) return; if (xonalar.size >= XONALAR) return xato(ws, 'Server to‘la. Birozdan keyin urinib ko‘ring.');
    let kod; do kod = String(randomInt(10 ** KOD)).padStart(KOD, '0'); while (xonalar.has(kod));
    const X = { kod, bosh: null, holat: 'lobbi', aylana: 3, zona: ASOSIY_ZONA, klass: null, daraja: ASOSIY_DARAJA, oy: [], natija: new Map(), vaqt: hozir(), keyingi: 0, start: 0, muddat: 0 }; xonalar.set(kod, X); joyla(ws, X, m); AMAL.sozla(ws, { botlar: m.botlar, daraja: m.daraja }); log(`xona ${kod}: ochildi`);
  },
  kir(ws, m) {
    if (ws.x) return; if (ws.xatoKod >= 12) return xato(ws, 'Juda ko‘p noto‘g‘ri kod. Bir daqiqa kuting.');
    const X = xonaTop(m.kod); if (!X) { ws.xatoKod++; return xato(ws, 'Bunday xona yo‘q. Kodni tekshiring.') }
    if (typeof m.kalit === 'string' && X.oy.some(o => o.kalit === m.kalit && (!o.ws || o.ws.jim > 1))) return AMAL.qayt(ws, m);// brauzeri yopilib, kod bilan qayta kirgan odam eski joyiga (poygada bo‘lsa, mashinasiga) qaytadi
    // To‘la xonada bot (poygada eng orqadagisi), bo‘lmasa uzilib ketgan odam joy beradi.
    if (X.oy.length >= ENG_KOP) { const b = X.holat === 'poyga' ? botlari(X).sort((p, q) => p.bosib - q.bosib)[0] : X.oy.findLast(o => o.bot), u = b ?? X.oy.find(o => !o.ws && !o.poygada && hozir() - o.uzildi > EGA_KUTISH); if (u) chiqar(X, u) }
    if (X.oy.length >= ENG_KOP) return xato(ws, `Xona to‘la: ${ENG_KOP} kishi.`); joyla(ws, X, m);
  },
  // Aloqasi uzilgan o‘yinchi kaliti bilan o‘z joyiga qaytadi.
  qayt(ws, m) {
    const X = xonaTop(m.kod), o = typeof m.kalit === 'string' && X?.oy.find(q => q.kalit === m.kalit); if (!o || ws.x) return yubor(ws, { t: 'yopiq' }); yolTanla(X.zona);
    const e = o.ws; if (e) { yubor(e, { t: 'yopiq', m: 'O‘yin boshqa oynada ochildi.' }); e.x = e.o = null; e.close(); setTimeout(() => e.terminate(), 1000) } o.ws = ws; o.uzildi = 0; ws.x = X; ws.o = o;
    yubor(ws, { t: 'kirdi', kod: X.kod, id: o.id, kalit: o.kalit, versiya, manzil: ws.mahalliy ? manzillar() : [], qaytdi: true }); if (X.holat === 'natija') yubor(ws, X.jadval); royxat(X);
    for (const p of X.oy) if (p.paket && p.poygada) p.yangi ??= p.paket;// to‘xtagan bot yoki uzilgan odam holat yubormaydi, qaytgan o‘yinchiga joyi kerak
    if (o.poygada) yubor(ws, { t: 'start', vaqt: X.start, aylana: X.aylana, zona: X.zona, joy: [...X.natija.keys()], davom: { bosib: o.bosib, n: o.n, marra: o.marra, marralar: X.marralar, muddat: X.muddat } }), yubor(ws, X.jang.manzara(o.id));// sahifa yangilangan bo‘lsa ham poyga davom etadi
  },
  tanla(ws, m) { const { x: X, o } = ws; if (!X || o.poygada || o.tayyor) return; if (mashinami(m.mashina) && MASHINALAR[m.mashina].klass === X.klass) { o.mashina = m.mashina; o.gt = m.mashina === 'aventador' && m.gt === true } if (m.rang) o.rang = boshRang(X, m.rang === o.rang || !X.oy.some(q => q !== o && !(q.bot && X.holat !== 'poyga') && q.rang === m.rang) ? m.rang : o.rang, o); royxat(X) },
  tayyor(ws, m) { const { x: X, o } = ws; if (!X || X.holat === 'poyga') return; o.tayyor = !!m.v; royxat(X) },
  // Xona egasi aylana soni, zona va klassni alohida ham, birga ham o‘zgartira oladi. Klass almashsa mashinasi o‘zgarganlar qayta “tayyor” bosadi. Poyga paytida trassa almashmaydi.
  sozla(ws, m) {
    const { x: X, o } = ws; if (!X || X.bosh !== o.id || X.holat === 'poyga') return; const a = AYLANALAR.includes(m.aylana), z = typeof m.zona === 'string' && Object.hasOwn(ZONALAR, m.zona), b = Number.isInteger(m.botlar), d = typeof m.daraja === 'string' && Object.hasOwn(DARAJALAR, m.daraja), k = klassmi(m.klass) && m.klass !== X.klass; if (!a && !z && !b && !d && !k) return;
    if (b) botSoni(X, m.botlar); if (d) X.daraja = m.daraja; if (a) X.aylana = m.aylana; if (z) X.zona = m.zona; if (k) { X.klass = m.klass; for (const p of X.oy) if (!p.bot && klassga(p, X.klass)) p.tayyor = false } royxat(X);
  },
  // majbur: egasi tayyor bo‘lmaganlarni kutmaydi, ular lobbida qoladi.
  boshla(ws, m) {
    const { x: X, o } = ws; if (!X || X.bosh !== o.id || X.holat === 'poyga') return; yolTanla(X.zona);
    const kut = X.oy.filter(p => p.ws && p !== o && !p.tayyor), q = X.oy.filter(p => (p.ws || p.bot) && !kut.includes(p)); if (kut.length && m.majbur !== true) return xato(ws, `Hali tayyor emas: ${kut.map(p => p.ism).join(', ')}`);
    if (hozir() < X.keyingi) return xato(ws, 'Poyga hozirgina boshlangan edi. Bir necha soniya kuting.');
    const nb = q.filter(p => p.bot).length; if (nb && nb + [...xonalar.values()].reduce((n, x) => n + (x.botlar?.b.size ?? 0), 0) > BOT_JAMI) return xato(ws, 'Serverda botlar ko‘payib ketdi. Botlarni kamaytiring yoki birozdan keyin boshlang.');
    X.keyingi = hozir() + QAYTA_START; X.holat = 'poyga'; X.start = hozir() + KUTISH; X.muddat = 0; X.botKut = false; X.jonli = X.start; X.tugash = nb ? X.start + X.aylana * AYLANA_ENG + (process.env.AYLANA_ENG ? 0 : 60e3) : Infinity; X.natija = new Map(); X.marralar = [];
    q.forEach((p, i) => { const j = startJoy(i); Object.assign(p, { poygada: true, paket: null, marra: false, bosib: j.s, s0: j.s, olgaB: j.s, olgaT: X.start, s: (j.s + UZUNLIK) % UZUNLIK, i: -1, oxir: null, yangi: null, aylanaB: X.start, n: 0 }); X.natija.set(p.id, { id: p.id, ism: p.ism, mashina: p.mashina, rang: p.rang, bot: p.bot, vaqt: null, eng: null, bosib: j.s }) });
    royxat(X); for (const p of q) yubor(p.ws, { t: 'start', vaqt: X.start, aylana: X.aylana, zona: X.zona, joy: q.map(p => p.id) });
    X.yozuv = YOZUV ? new Yozuv(YOZUV, X, q) : null; X.jang = new Jang(q.map(p => ({ id: p.id, mashina: p.mashina })), { hozir: hozir(), yubor: (m, id) => (X.yozuv?.voqea(hozir(), m, id), id == null) ? (X.botlar?.xabar(m), hammaga(X, m)) : yubor(X.oy.find(p => p.id === id)?.ws, m) }); X.botlar = new Botlar(X.jang, q.flatMap((p, i) => p.bot ? [{ id: p.id, mashina: p.mashina, joy: i }] : []), { start: X.start, daraja: X.daraja });
    for (const p of q) yubor(p.ws, X.jang.manzara(p.id)); log(`xona ${X.kod}: poyga, ${q.length} kishi, ${X.aylana} aylana`);
  },
  // Aslaha: i sumkadagi o‘rni, orqa bo‘lsa orqaga otadi. urildi: devorga qanday tezlikda tegdi, m/s.
  ot(ws, m) { const { x: X, o } = ws; if (X?.jang && o.poygada && hozir() >= X.start) X.jang.ot(o.id, m.i | 0, m.orqa === true, hozir(), Number.isInteger(m.nish) ? m.nish : null) },
  urildi(ws, m) { const { x: X, o } = ws; if (X?.jang && o.poygada && Number.isFinite(m.v)) X.jang.devor(o.id, m.v, hozir()) },
  faol() { },// ega ekranga tegib turibdi: vaqti xabar kelganda yangilanadi
  lobbi(ws) { const { x: X, o } = ws; if (!X || X.bosh !== o.id || X.holat !== 'natija') return; X.holat = 'lobbi'; royxat(X) },
  chiq(ws) { if (ws.x) chiqar(ws.x, ws.o) },
};

// Mashina holati: serverga ishonarli bo‘lsa qabul qilinadi, aylana va marra shu yerda hisoblanadi.
function holat(ws, b) {
  const { x: X, o } = ws; if (!X || X.holat !== 'poyga' || !o.poygada || b.byteLength !== 1 + BIR) return;
  const h = oqi(new DataView(b.buffer, b.byteOffset, b.byteLength), 1), n = hozir(), e = o.oxir;
  if (![h.x, h.z].every(Number.isFinite) || h.t > n + 250 || h.t < n - 5000 || h.t < X.start || (e && h.t <= e.t)) return;
  const y = yaqin(h.x, h.z, o.i), dt = e ? (h.t - e.t) / 1000 : 0; if (Math.abs(y.d) > 14 || Math.hypot(h.vx, h.vz) > ENG_TEZ) return;
  if (e && Math.hypot(h.x - e.x, h.z - e.z) > ENG_TEZ * dt + 5 && !(h.sakrash !== e.sakrash && Math.hypot(h.x - e.x, h.z - e.z) < 40)) { o.rad = (o.rad || 0) + 1; return }
  let ds = ((y.s - o.s + UZUNLIK * 1.5) % UZUNLIK) - UZUNLIK / 2; const oldin = o.bosib;
  // Uzoq uzilishda mashina yarim aylanadan ko‘p yurgan bo‘lishi mumkin: bu orqaga emas, oldinga yurish.
  if (dt > 5 && ds < -100 && UZUNLIK + ds < ENG_TEZ * dt) ds += UZUNLIK; if (!e && Math.abs(ds) > 30) return;
  o.s = y.s; o.i = y.i; o.bosib += ds; o.oxir = h; o.yangi = o.paket = b.subarray(1); if (!o.bot) X.jonli = n; if (o.bosib > o.olgaB + 3) { o.olgaB = o.bosib; o.olgaT = n } if (o.marra) return; X.yozuv?.holat(o.id, h, y.s, y.d, o.bosib);
  const N = X.natija.get(o.id); N.bosib = o.bosib; X.jang.harakat(o.id, h, o.bosib, n);
  while (o.bosib >= UZUNLIK * (o.n + 1)) {
    const u = ds > 0 && e ? Math.min(1, Math.max(0, (UZUNLIK * (o.n + 1) - oldin) / ds)) : 1, t = e ? e.t + (h.t - e.t) * u : h.t, v = t - o.aylanaB; o.n++; o.aylanaB = t; if (N.eng == null || v < N.eng) N.eng = v;
    if (o.n >= X.aylana) { o.marra = true; X.jang.tugat(o.id); N.vaqt = t - X.start; if (!o.bot) X.muddat ||= kutish(X, X.oy.filter(p => p.poygada && !p.bot && !p.marra), ODAM_KUT, n); const M = { t: 'marra', id: o.id, vaqt: N.vaqt, orin: X.marralar.length + 1, eng: N.eng, muddat: X.muddat }; X.marralar.push(M); hammaga(X, M); tugadimi(X); return }
    hammaga(X, { t: 'aylana', id: o.id, n: o.n, vaqt: v });
  }
}
// Sekundiga 30 marta: yangi kelgan holatlar bitta paketda hammaga ketadi.
// Bitta xonadagi kutilmagan xato serverni to‘xtatmasin: o‘sha xonaning poygasi yopiladi, qolganlari davom etadi.
const tarqat = () => xonalarda(xonaTarqat);
function xonalarda(f) {
  for (const X of [...xonalar.values()]) try { f(X) } catch (e) {
    console.error(`xona ${X.kod}:`, e); X.jang = X.botlar = null; X.holat = 'lobbi'; hammaga(X, { t: 'yopiq' }); for (const o of X.oy) if (o.ws) o.ws.x = o.ws.o = null; xonalar.delete(X.kod);
  }
}
function xonaTarqat(X) {
  if (X.holat !== 'poyga') return; yolTanla(X.zona); if (X.muddat) { tugadimi(X); if (X.holat !== 'poyga') return }
  if (X.botlar.bor && (hozir() > X.tugash || hozir() - X.jonli > JIM)) { X.muddat = 1; tugadimi(X); return }// egasi ketib qolgan yoki to‘xtab turibdi: botlar bekorga yurmasin
  X.botlar.yur(hozir(), X.oy, (id, b) => { holat({ x: X, o: X.oy.find(o => o.id === id) }, Buffer.from(b)); return X.holat === 'poyga' }); if (X.holat !== 'poyga') return;
  X.jang.qadam(hozir()); const J = X.jang.paket(hozir()); if (J) for (const o of X.oy) if (o.poygada && o.ws?.readyState === 1 && o.ws.bufferedAmount < 32768) o.ws.send(J, { binary: true });
  const q = X.oy.filter(o => o.yangi); if (!q.length) return;
  const b = Buffer.allocUnsafe(2 + q.length * HAMMA); b[0] = HOLAT; b[1] = q.length; q.forEach((o, i) => { const j = 2 + i * HAMMA; b[j] = o.id; b.set(o.yangi, j + 1); b.writeFloatLE(o.bosib, j + 1 + BIR); o.yangi = null });
  for (const o of X.oy) if (o.poygada && o.ws?.readyState === 1 && o.ws.bufferedAmount < 32768) o.ws.send(b, { binary: true });// tarmog‘i tiqilgan qurilma eski holatlarni emas, keyingisini oladi
}

// Vaqt oxirgi odam tayyor bo‘lgandan yoki eganing oxirgi harakatidan sanaladi: mehmonlarni kutib o‘tirgan ega aybdor emas. Chorak vaqt qolganda ega ogohlantiriladi.
function jimEga(X, n) {
  const e = X.oy.find(o => o.id === X.bosh), q = X.oy.filter(o => o.ws && o !== e); if (X.holat !== 'lobbi' || !e?.ws || !q.length || q.some(o => !o.tayyor)) { X.hammaT = null; return }
  X.hammaT ??= n; const j = n - Math.max(X.hammaT, X.egaT ?? 0); if (j < EGA_JIM * 0.75) { X.eslatdi = false; return }
  if (!X.eslatdi) { X.eslatdi = true; return yubor(e.ws, { t: 'eslat', m: `Hamma tayyor. Boshlamasangiz, xona egasi ${q[0].ism} bo‘ladi.` }) }
  if (j < EGA_JIM) return;
  X.bosh = q[0].id; X.hammaT = null; X.egaT = n; hammaga(X, { t: 'eslat', m: `${e.ism} javob bermadi. Endi xona egasi: ${q[0].ism}` }); royxat(X); log(`xona ${X.kod}: egalik jim o‘yinchidan o‘tdi`);
}
// Hech kim boshqalarni ushlab qolmasin: uzilganlar, ketgan ega, qotib qolgan poyga.
function nazorat(X, n) {
  yolTanla(X.zona); const uzoq = o => !o.ws && !o.bot && n - o.uzildi;
  for (const o of [...X.oy]) { if (uzoq(o) > ORIN_SAQLASH) chiqar(X, o); else if (o.poygada && uzoq(o) > JOY_SAQLASH) { o.poygada = false; X.jang?.ol(o.id); royxat(X); tugadimi(X) } }
  if (!xonalar.has(X.kod)) return; const e = X.oy.find(o => o.id === X.bosh), y = X.oy.find(o => o.ws); if (y && uzoq(e) > EGA_KUTISH) { X.bosh = y.id; royxat(X) }
  jimEga(X, n);
  if (X.holat === 'natija' && n - X.natijaT > NATIJA && X.oy.filter(o => !o.bot).length > 1) { X.holat = 'lobbi'; royxat(X) }
  if (X.holat === 'poyga' && X.oy.some(o => o.ws && !o.poygada) && X.oy.every(o => o.bot || !o.poygada || n - o.olgaT > TURIB * 3)) { X.muddat = 1; tugadimi(X) }// poygadagilar joyidan qimirlamayapti, lobbida esa odam kutyapti
}

const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 1024, perMessageDeflate: false }); wss.on('error', () => {});
wss.on('connection', (ws, q) => {
  ws.mahalliy = /^(::1|127\.|::ffff:127\.)/.test(q.socket.remoteAddress); ws.soni = ws.matn = ws.xatoKod = ws.jim = 0; ws.x = ws.o = null;
  ws.on('error', () => {}); ws.on('pong', () => { ws.jim = 0; if (ws.o && ws.pingT) { ws.o.ping = Math.round(hozir() - ws.pingT) } });
  ws.on('close', () => { const { x: X, o } = ws; if (!X) return; yolTanla(X.zona); o.ws = null; o.uzildi = hozir(); o.tayyor = false; ws.x = ws.o = null; try { royxat(X); tugadimi(X) } catch (e) { console.error(e) } });
  ws.on('message', (d, bin) => {
    if (++ws.soni > PAKET_ZAXIRA) return ws.terminate();
    if (ws.x) yolTanla(ws.x.zona);// xonalar turli zonada: shu xabar davomida yo‘l hisobi shu xonaning trassasida yuradi
    try {
      if (bin) { if (d[0] === HOLAT) return holat(ws, d); if (d[0] === VAQT && d.length === 9) { const b = Buffer.allocUnsafe(17); d.copy(b); b.writeDoubleLE(hozir(), 9); ws.send(b) } return }
      if (++ws.matn > MATN) return; const m = JSON.parse(d); if (ws.x && ws.x.bosh === ws.o.id) ws.x.egaT = hozir(); if (m && Object.hasOwn(AMAL, m.t)) AMAL[m.t](ws, m);
    } catch (e) { if (!(e instanceof SyntaxError)) console.error(e) }
  });
});
const soat = [setInterval(tarqat, 1000 / HZ),
  setInterval(() => { for (const ws of wss.clients) { ws.soni = Math.max(0, ws.soni - PAKET); ws.matn = 0 } }, 1000), setInterval(() => { for (const ws of wss.clients) ws.xatoKod = 0 }, 60e3),
  setInterval(() => { for (const ws of wss.clients) { if (++ws.jim > 5) { ws.terminate(); continue } ws.pingT = hozir(); ws.ping() } }, 2000),
  setInterval(() => { const n = hozir(); xonalarda(X => { nazorat(X, n); if (!xonalar.has(X.kod)) return; if (X.oy.length) hammaga(X, { t: 'ping', p: X.oy.map(o => [o.id, o.ping]) }); if (n - X.vaqt > BOSH_XONA && X.holat !== 'poyga') { hammaga(X, { t: 'yopiq' }); for (const o of X.oy) if (o.ws) o.ws.x = o.ws.o = null; xonalar.delete(X.kod) } }) }, 2000)];
export const yop = () => { soat.forEach(clearInterval); for (const w of wss.clients) w.terminate(); server.close() };
server.on('error', e => { console.error(e.code === 'EADDRINUSE' ? `${PORT}-port band. Boshqasini tanlang: PORT=3201 npm start` : e); process.exit(1) });
export const tayyor = new Promise(ok => server.listen(PORT, () => {
  const p = server.address().port; ok(p); console.log(`\nToshkent poyga yoqildi.\n\n  Shu kompyuterda:        http://localhost:${p}`); for (const m of manzillar()) console.log(`  Boshqa qurilmalarda:    ${m}`); console.log('\nHammasi bitta Wi-Fi’da bo‘lsin. To‘xtatish: Ctrl+C\n');
}));
