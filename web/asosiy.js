import { Tugmalar } from '/web/tugma.js';
// O‘yin mantig‘i: ekranlar, tarmoq, boshqaruv, poyga sikli.
import { MASHINALAR, RANGLAR } from '/umumiy/mashinalar.js'; import { Mashina, toqnash } from '/umumiy/fizika.js'; import { YOL, UZUNLIK, N, X, Z, yolId, nuqta, yaqin, startJoy, teskariVaqt, TESKARI } from '/umumiy/yol.js'; import { HOLAT, VAQT, SNARYAD, BIR, HAMMA, HZ, KOD, yoz, oqi, Uzoq, Soat } from '/umumiy/tarmoq.js'; import { Sahna } from '/web/sahna.js'; import { Ovoz } from '/web/ovoz.js'; import { JangMijoz } from '/web/jang.js'; import { magnitYordam } from '/umumiy/qurol.js'; import { zonaKartalari } from '/web/zonatanlov.js'; import { klassChiz, klassdagi, kalit as kalitM, malumot, rasm, esla, rasmBoshla } from '/web/klass.js'; import { DARAJALAR } from '/umumiy/bot.js'; import { ZONALAR } from '/umumiy/zonalar.js';
const $ = id => document.getElementById(id), B = document.body, el = (t, c, m) => { const e = document.createElement(t); if (c) e.className = c; if (m != null) e.textContent = m; return e };
const xotira = { ol(k, a) { try { return JSON.parse(localStorage.getItem('tp_' + k)) ?? a } catch { return a } }, qoy(k, v) { try { localStorage.setItem('tp_' + k, JSON.stringify(v)) } catch { } } };
const vaqtM = ms => ms == null ? 'yetib kelmadi' : `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}.${String(Math.floor(ms % 1000)).padStart(3, '0')}`;

const men = { gt:xotira.ol('gt',false), ism: xotira.ol('ism', ''), mashina: xotira.ol('mashina', 'aventador'), rang: xotira.ol('rang', MASHINALAR.aventador.rang) }; if (!MASHINALAR[men.mashina]) men.mashina = 'jiguli'; if (!RANGLAR.includes(men.rang)) men.rang = RANGLAR[0];
const soz = { fps: 60, obHavo:true, sifat: 'avto', ovoz: .6, silk: !matchMedia('(prefers-reduced-motion: reduce)').matches, oyna: true, ...xotira.ol('soz', {}) };
let ekran = 'yuklash', sahna, jang, ws, xona = null, id = null, kalit = null, soat = new Soat(), poyga = null, natija = null, manzil = [], xatoT, qaytish = 0, jimlik = 0, majburT = 0, ekranHz = 60;
const ovoz = new Ovoz(), uzoq = new Map();
function ekranga(e) { if (ekran !== e) { tugmalar.tozala(); orqaga = false } if (ekran === 'poyga' && e !== ekran) sahna.izTozala(); ekran = B.dataset.ekran = e; joylashuv() }
// oddiy: xato emas, shunchaki xabar. Qizil rang faqat xatoga.
function xato(m, oddiy = false) { $('xato').textContent = m; $('xato').classList.toggle('oddiy', oddiy); $('xato').classList.add('bor'); clearTimeout(xatoT); xatoT = setTimeout(() => $('xato').classList.remove('bor'), 4200) }

// ---------- Tarmoq ----------
const yubor = m => { if (ws?.readyState === 1 && !(m instanceof ArrayBuffer && ws.bufferedAmount > 4096)) ws.send(m instanceof ArrayBuffer ? m : JSON.stringify(m)) };
function vaqtSora() { const v = new DataView(new ArrayBuffer(9)); v.setUint8(0, VAQT); v.setFloat64(1, performance.now(), true); yubor(v.buffer) }
function aloqa(m) { if (m) $('aloqa').textContent = m; $('aloqa').classList.toggle('bor', !!m) }
function ulan(birinchi) {
  const w = ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`); w.binaryType = 'arraybuffer'; const farq = soat.farq; soat = new Soat(); soat.farq = soat.nish = farq; jimlik = 0;// qayta ulanganda birinchi javobgacha eski soat yuradi
  w.onopen = () => { if (ws !== w) return; qaytish = 0; vaqtSora(); yubor(birinchi);/* soat javobi “start” dan oldin keladi: aks holda sahifa yangilangach raqiblar bir zum sakraydi */ for (let i = 0; i < 8; i++) setTimeout(vaqtSora, i * 60) };
  w.onmessage = e => { jimlik = 0; if (ws === w) typeof e.data === 'string' ? xabar(JSON.parse(e.data)) : ikkilik(e.data) };
  w.onclose = () => uzildi(w);
}
function uzildi(w) {
  if (ws !== w) return; ws = null; w.close(); if (!(kalit && xona) || qaytish++ >= 110) { xato('Serverga ulanib bo‘lmadi. Server yoqilganini tekshiring.'); return bosh() }
  aloqa('Aloqa uzildi, qayta ulanmoqda'); setTimeout(qaytaUlan, qaytish < 3 ? 300 : 1000);
}
const qaytaUlan = () => { if (!ws && kalit) ulan({ t: 'qayt', kod: xona?.kod, kalit }) };
// Wi-Fi uzilganda brauzer buni daqiqalab sezmasligi mumkin: server 4 s jim qolsa, o‘zimiz qayta ulanamiz. Ekran yonganda va tarmoq qaytganda darrov tekshiriladi.
setInterval(() => { if (ws && ++jimlik > 4) uzildi(ws) }, 1000);
const uygondi = () => { if (document.hidden) return; if (!ws) return qaytaUlan(); jimlik = Math.max(jimlik, 2); vaqtSora() }; addEventListener('online', uygondi); document.addEventListener('visibilitychange', uygondi);
setInterval(vaqtSora, 1500);
// Xona egasi lobbida ekranga tegib tursa, server uni ketib qolgan deb o‘ylamasin.
let faolT = 0; for (const e of ['pointerdown', 'pointermove', 'keydown', 'wheel']) addEventListener(e, () => { const n = performance.now(); if (ekran === 'lobbi' && xona?.bosh === id && n - faolT > 5000) { faolT = n; yubor({ t: 'faol' }) } }, { passive: true });
// Server yangilangan bo‘lsa, eski sahifa o‘zi qayta yuklanadi: joyi saqlangan, shu xonaga qaytadi. Bir versiya uchun faqat bir marta.
function yangila(v) {
  if (!v || poyga || v === document.querySelector('meta[name=versiya]')?.content) return false;
  try { if (sessionStorage.getItem('tp_versiya') === v) return false; sessionStorage.setItem('tp_versiya', v) } catch { return false }
  aloqa('O‘yin yangilandi, sahifa qayta ochilmoqda'); location.reload(); return true;
}
function bosh() { aloqa(); xona = kalit = id = poyga = null; uzoq.clear(); sessionStorage.removeItem('tp_joy'); jang.tugat(); for (const k of [...sahna.mash.keys()]) sahna.ol(k); ekranga('kirish'); ozim() }
const ketdi = () => { uz(); history.replaceState(null, '', '/'); delete B.dataset.kod; $('kod').value = ''; bosh() };
function uz() { const w = ws; ws = null; w?.close() }
function ikkilik(d) {
  const v = new DataView(d); if (v.getUint8(0) === VAQT) return soat.qosh(v.getFloat64(1, true), v.getFloat64(9, true), performance.now()); if (!poyga) return; const t = soat.hozir(performance.now()); if (v.getUint8(0) === SNARYAD) return jang.paket(v, t); if (v.getUint8(0) !== HOLAT) return;
  for (let i = 0; i < v.getUint8(1); i++) { const j = 2 + i * HAMMA, k = v.getUint8(j); if (k === id) continue; let u = uzoq.get(k); if (!u) uzoq.set(k, u = new Uzoq()); u.qabul(oqi(v, j + 1), t); u.bosib = v.getFloat32(j + 1 + BIR, true) }
}
const XABAR = {
  xato: m => { xato(m.m); if (!xona) uz() }, yopiq: m => { uz(); xato(m.m ?? 'Xona yopilgan.'); bosh() },
  kirdi: m => { aloqa(); id = m.id; kalit = m.kalit; manzil = m.manzil; xona ??= { kod: m.kod, oy: [], holat: 'lobbi' }; xona.kod = m.kod; try { sessionStorage.setItem('tp_joy', JSON.stringify({ kod: m.kod, kalit })) } catch { } xotira.qoy('joy', { kod: m.kod, kalit }); history.replaceState(null, '', '/?kod=' + m.kod); if (yangila(m.versiya)) return; sahna.ol('ozim'); if (ekran === 'kirish') ekranga('lobbi') },
  xona: m => { xona = m; zonaga(m.zona); ovoz.tayyorla(m.oy.map(o => o.mashina)); const o = oz(); if (!o) return; ketganlar(); if (m.bosh !== id && malumot(kalitM(o)).klass !== malumot(kalitM(men)).klass) xato(`Xona ${m.klass} klass. Mashinangiz endi ${malumot(kalitM(o)).nom}.`, true); men.mashina = o.mashina; men.gt = o.gt; esla(kalitM(o)); xotira.qoy('mashina', men.mashina); xotira.qoy('gt', men.gt); if (m.holat === 'lobbi' && (ekran === 'natija' || ekran === 'poyga')) { poyga = null; ekranga('lobbi') } if (ekran === 'natija') yanaChiz(); else if (!poyga) ekranga('lobbi'); yanaChiz(); lobbiChiz() },
  ping: m => { for (const [k, p] of m.p) { const o = xona?.oy.find(o => o.id === k); if (o) o.ping = p; const e = document.querySelector(`#royxat [data-id="${k}"] small`); if (e) e.textContent = p == null ? '' : `${p} ms` } },
  start: m => { if (!(poyga && poyga.start === m.vaqt)) { zonaga(m.zona, true); boshla(m); ketganlar() } if (m.davom) { poyga.muddat = m.davom.muddat; for (const q of m.davom.marralar) poyga.marra.set(q.id, q); if (poyga.marra.has(id)) XABAR.marra(poyga.marra.get(id)) } },
  aylana: m => { if (!poyga || m.id !== id) return; xabarYoz(`Aylana ${vaqtM(m.vaqt)}`, 2200) },
  marra: m => { if (!poyga) return; poyga.marra.set(m.id, m); poyga.muddat = m.muddat || poyga.muddat; const s = Math.round((m.muddat - soat.hozir(performance.now())) / 1000); if (m.id === id) { poyga.tugadi = true; xabarYoz(`${m.orin}-o‘rin, ${vaqtM(m.vaqt)}`, 1e9); ovoz.signal(880, .5) } else if (!poyga.tugadi) xabarYoz(`${ismi(m.id)} marraga yetdi` + (s > 0 ? `. Yana ${s} s bor` : ''), 2500) },
  eslat: m => xato(m.m, true),
  muddat: m => { if (poyga) poyga.muddat = m.muddat },
  natija: m => { natija = m; natijaChiz(); poyga = null; jang.tugat(); ekranga('natija') },
};
// Poygadan chiqib ketgan mashina trassada qolmasin. Uzilgan paytda poyga tugagan bo‘lsa, eski poyga yopiladi.
function ketganlar() {
  if (!poyga) return; if (xona.holat !== 'poyga' || (poyga.m && !oz().poygada)) { poyga = null; uzoq.clear(); jang.tugat(); return }
  for (const k of poyga.joy) if (k !== id && !xona.oy.some(o => o.id === k && o.poygada)) { poyga.ketgan.add(k); uzoq.delete(k); sahna.ol(k) }
}
// Xona zonasi almashdi: trassa, manzara va yo‘ldagi belgilar birga almashadi. Ketma-ket bosilganda oxirgisi quriladi, start kelsa esa darrov.
let zonaK = null, zonaT = 0;
function zonaga(z, darrov = false) {
  zonaK = z; clearTimeout(zonaT); const q = () => { zonaT = 0; if (sahna.zonaQoy(zonaK)) jang.js.buyumJoyla(); $('zonalar').classList.remove('kutish') };
  if (z === sahna.zonaId || darrov) return q(); $('zonalar').classList.add('kutish'); zonaT = setTimeout(q, 120);
}
const xabar = m => { if (!(poyga && jang.xabar(m))) XABAR[m.t]?.(m) }, oz = () => xona?.oy.find(o => o.id === id), ismi = k => xona?.oy.find(o => o.id === k)?.ism ?? 'Haydovchi';

// ---------- Ekranlar ----------
const tugma = (c, m, bos) => { const b = el('button', c, m); b.type = 'button'; b.onclick = bos; return b };
const garaj = n => ({ klass: $('klasslar' + n), mash: $('mashinalar' + n), korsat: $('korsat' + n) });
function rangTanlov(joy, tanla) { joy.replaceChildren(...RANGLAR.map((r, i) => { const b = tugma('rng', null, () => tanla(r)); b.style.setProperty('--r', r); b.dataset.k = r; b.setAttribute('aria-label', `${i + 1}-rang`); return b })) }
const belgila = (joy, k) => { for (const b of joy.children) b.setAttribute('aria-pressed', b.dataset.k === String(k)) };
function ozim() {
  const k = kalitM(men), p = malumot(k); men.gt = k === 'gt'; esla(k); xotira.qoy('gt', men.gt); xotira.qoy('mashina', men.mashina); xotira.qoy('rang', men.rang); belgila($('ranglar'), men.rang);
  klassChiz(garaj(''), { klass: p.klass, tanlangan: k, klassBos: q => q !== p.klass && mashinam(klassdagi(q, k)), tanla: mashinam });
  $('modelNom').textContent = p.nom; $('modelIzoh').textContent = `${p.klass} klass · ${p.izoh}`; $('motor').textContent = ovoz.nomi(men.mashina);
  if (ekran === 'kirish') sahna.qoy('ozim', men.mashina, men.rang, null, men.gt);
}
function mashinam(k) { if (k !== kalitM(men)) men.rang = k === 'gt' ? '#2ee6ff' : MASHINALAR[k].rang ?? men.rang; men.gt = k === 'gt'; men.mashina = men.gt ? 'aventador' : k; ozim() }
let korKlass = null, korMash = null, korXona = '';
function lobbiChiz() {
  if (!xona) return; const o = oz(), boshM = xona.bosh === id; $('xonaKod').value = xona.kod; manzilChiz(); $('oySoni').textContent = `${xona.oy.length}/8`;
  $('royxat').replaceChildren(...xona.oy.map(p => { const li = el('li', p.aloqa ? '' : 'uzuq'); li.dataset.id = p.id; li.style.setProperty('--r', p.rang); const i = el('img'); i.alt = ''; i.src = rasm(kalitM(p)); const d = el('div'); if (p.id === id) li.classList.add('men'); d.append(el('b', '', p.ism), el('span', '', (p.id === id ? 'Siz · ' : '') + malumot(kalitM(p)).nom)); const h = el('div', 'hol' + (!p.aloqa ? ' yoq' : p.tayyor && !p.bot && xona.holat !== 'poyga' ? ' bor' : ''), p.bot ? 'bot' : !p.aloqa ? 'uzildi' : p.poygada && xona.holat === 'poyga' ? 'poygada' : p.id === xona.bosh ? 'xona egasi' : p.tayyor ? 'tayyor' : 'tanlayapti'); h.append(el('small', '', p.ping == null ? '' : `${p.ping} ms`)); li.append(el('i', 'chiziq'), i, d, h); return li }));
  // Mehmon boshqa klasslarni ham ochib ko‘ra oladi, lekin faqat xona klassidan mashina oladi.
  if (boshM || korXona !== xona.kod + xona.klass) { korXona = xona.kod + xona.klass; korKlass = korMash = null } const kor = korKlass && korKlass !== xona.klass ? korKlass : null;
  $('xonaKlass').hidden = boshM; $('xonaKlass').classList.toggle('diqqat', !!kor); $('xonaKlass').textContent = kor ? `${kor} klassni ko‘ryapsiz. Bu xonada faqat ${xona.klass} klass mashinalarini tanlay olasiz.` : `Bu xona ${xona.klass} klass: faqat shu klass mashinalarini tanlay olasiz.`;
  klassChiz(garaj(2), { klass: kor ?? xona.klass, xonaniki: xona.klass, faqatKor: !!kor, tanlangan: kor ? korMash ?? klassdagi(kor, kalitM(o)) : kalitM(o), qulf: xona.holat === 'poyga', klassBos: q => { if (!boshM) { korKlass = q; korMash = null; lobbiChiz() } else if (q !== xona.klass) yubor({ t: 'sozla', klass: q }) }, tanla: k => kor ? (korMash = k, lobbiChiz()) : yubor({ t: 'tanla', mashina: k === 'gt' ? 'aventador' : k, gt: k === 'gt' }) });
  $('klassNom').textContent = xona.klass + ' klass'; $('klassKim').textContent = boshM ? 'Xonadagi hamma shu klassda haydaydi.' : ''; $('lobbi').classList.toggle('mehmon', !boshM); shartChiz(boshM);
  belgila($('ranglar2'), o.rang); const band = new Set(xona.oy.filter(p => p.id !== id && !(p.bot && xona.holat !== 'poyga')).map(p => p.rang)); for (const b of $('ranglar2').children) b.disabled = band.has(b.dataset.k); $('almash').hidden = o.tayyor || xona.holat === 'poyga';
  belgila($('zonalar'), xona.zona); for (const b of $('zonalar').children) b.disabled = !boshM || xona.holat === 'poyga';
  botChiz(boshM); belgila($('aylanalar'), xona.aylana); for (const b of $('aylanalar').children) b.disabled = !boshM; const kut = xona.oy.filter(p => p.id !== id && p.aloqa && !p.tayyor), t = $('tayyor'); t.disabled = xona.holat === 'poyga';
  t.textContent = xona.holat === 'poyga' ? 'Poyga tugashini kuting' : boshM ? kut.length ? kut.length > 1 ? `${kut.length} kishi hali tayyor emas` : `Kutilmoqda: ${kut[0].ism}` : xona.oy.length > 1 ? 'Poygani boshlash' : 'Yolg‘iz boshlash' : o.tayyor ? 'Tayyor emasman' : 'Tayyorman'; if (!poyga) saf();
}
// Do‘stlar qayerga kirishi. Server manzilni faqat o‘zi yoqilgan kompyuterga aytadi, boshqa qurilmada sahifaning o‘z manzili to‘g‘ri keladi.
const mahalliy = /^(localhost|127\.|\[::1\])/.test(location.hostname), manzillarim = () => manzil.length ? manzil : mahalliy ? [] : [location.origin];
function manzilChiz() { const q = manzillarim().map(m => m.replace(/^https?:\/\//, '')); $('manzil').replaceChildren(...q.length ? ['Do‘stlaringiz brauzerda ', ...q.flatMap((m, i) => [i ? ' yoki ' : '', el('b', '', m)]), ' manzilini ochib, shu kodni yozsin.'] : []) }
// Mehmon poyga shartlarini o‘zgartira olmaydi: unga bosilmaydigan tugmalar o‘rniga tanlangani yoziladi.
function shartChiz(boshM) {
  if (boshM) return $('shart').replaceChildren(); const n = xona.oy.filter(p => p.bot).length;
  $('shart').replaceChildren(...[['Zona', ZONALAR[xona.zona]?.nom], ['Aylana', xona.aylana], ['Botlar', n ? `${n} ta, ${DARAJALAR[xona.daraja].toLowerCase()}` : 'yo‘q']].map(([a, b]) => { const d = el('div'); d.append(el('dt', '', a), el('dd', '', b)); return d }));
}
// Botlar: xona egasi sonini va darajasini tanlaydi. Bo‘sh joydan ortig‘i bosilmaydi.
function botChiz(boshM) {
  const odam = xona.oy.filter(p => !p.bot).length, n = xona.oy.length - odam, yop = !boshM || xona.holat === 'poyga'; belgila($('botSoni'), n); belgila($('daraja'), xona.daraja);
  for (const b of $('botSoni').children) b.disabled = yop || odam + +b.dataset.k > 8; for (const b of $('daraja').children) b.disabled = yop || !n; $('botKim').textContent = `Jami ${xona.oy.length} mashina`;
}
function saf() { const bor = new Set(xona.oy.map(o => o.id)); for (const k of [...sahna.mash.keys()]) if (!bor.has(k)) sahna.ol(k); xona.oy.forEach((o, i) => { sahna.qoy(o.id, o.mashina, o.rang, o.id === id ? null : o.ism, o.gt); o.joy = i }) }
function natijaChiz() { const j = natija.j, o = j.findIndex(n => n.id === id); $('natijaSar').textContent = j.length === 1 ? 'Poyga tugadi' : o < 0 ? 'Natija' : j[o].vaqt == null ? 'Marraga yetmadingiz' : o === 0 ? 'Siz yutdingiz' : `Siz ${o + 1}-o‘rindasiz`; $('natijaJ').replaceChildren(...j.map((n, i) => { const r = el('tr', n.id === id ? 'men' : ''); r.style.setProperty('--r', n.rang); const a = el('td'); a.append(el('i'), n.ism); if (n.bot) a.append(el('em', 'bot', 'bot')); const v = el('td', '', n.vaqt == null && n.taxmin != null ? `≈ ${vaqtM(n.taxmin).slice(0, -4)}` : n.vaqt == null && n.qoldi > 0 ? `${n.qoldi} m qoldi` : vaqtM(n.vaqt)); r.append(el('td', '', (n.vaqt ?? n.taxmin) == null ? '' : i + 1), a, v); if (n.vaqt == null && n.eng == null) v.colSpan = 2; else r.append(el('td', '', n.eng == null ? '' : vaqtM(n.eng))); return r })); yanaChiz() }
// Natija turganda xona egasi chiqib ketsa, tugma yangi egaga o‘tadi.
function yanaChiz() { const b = xona?.bosh === id; $('yana').textContent = b ? 'Xonaga qaytish' : 'Xona egasi kutilmoqda'; $('yana').disabled = !b; $('natijaChiq').hidden = b }
const kichik=()=>innerWidth<=640 || (innerWidth<=940 && innerHeight>innerWidth);
function joylashuv() { if (!sahna) return; sahna.olchov(); const panel = ekran === 'kirish' || ekran === 'lobbi'; if (!panel) sahna.siljit(0, 0); else if (kichik()) sahna.siljit(0, .3); else sahna.siljit(-(innerWidth<=940?176:216)/innerWidth, 0); oynaJoy() }
// Oynaning o‘rni va o‘lchamini CSS hal qiladi, 3D sahna o‘sha joyga chizadi.
function oynaJoy() { const e = $('oyna'); e.hidden = !soz.oyna; const q = e.getBoundingClientRect(); sahna.oynaJoyi(q.width ? { x: q.x, y: q.y, w: q.width, h: q.height, r: parseFloat(getComputedStyle(e).borderRadius) || 0 } : null) }

// ---------- Boshqaruv ----------
const tugmalar = new Tugmalar(), TUGMA = { KeyW: 'gaz', KeyS: 'tormoz', KeyA: 'chap', KeyD: 'ong', Space: 'qol' };
let orqaga = false;// Shift bosib turilganda kamera orqaga qaraydi
addEventListener('keydown', e => { if (ekran !== 'poyga' || $('sozlama').open) return; const k = TUGMA[e.code]; if (k) { if (!e.repeat || !tugmalar.bosilgan.has(e.code)) tugmalar.yoz(e.timeStamp, e.code, k); e.preventDefault() } if (/^(Arrow(Up|Down|Left|Right)|Tab)$/.test(e.code)) e.preventDefault(); if (e.repeat) return; if (e.key === 'Shift') orqaga = true; if (e.code === 'ArrowUp') jang.ot(false); if (e.code === 'ArrowDown') jang.ot(true); if (e.code === 'ArrowRight') jang.keyingi(1); if (e.code === 'ArrowLeft') jang.keyingi(-1); if (/^Digit[123]$/.test(e.code)) jang.tanla(+e.code[5] - 1); if (e.code === 'KeyR') qaytar(); if (e.code === 'KeyC') poyga.kam = 1 - (poyga.kam || 0); if (e.code === 'Escape') { e.preventDefault(); sozOch() } });
addEventListener('keyup', e => { if (e.key === 'Shift') orqaga = false; if (TUGMA[e.code] && ekran === 'poyga') tugmalar.yoz(e.timeStamp, e.code, null) }); addEventListener('blur', () => { tugmalar.tozala(); orqaga = false });
if (matchMedia('(pointer: coarse)').matches) B.dataset.tegish = ''; addEventListener('touchstart', () => { B.dataset.tegish = '' }, { once: true, passive: true });
for (const b of document.querySelectorAll('.tegish button')) { const k = b.dataset.k, off = e => { tugmalar.yoz(e.timeStamp, 'touch' + e.pointerId, null); b.classList.remove('bos') }; b.onpointerdown = e => { e.preventDefault(); b.setPointerCapture(e.pointerId); if (k === 'qayt') return qaytar(); if (k === 'otOld' || k === 'otOrqa') { b.classList.add('bos'); return jang.ot(k === 'otOrqa') } tugmalar.yoz(e.timeStamp, 'touch' + e.pointerId, k); b.classList.add('bos') }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = off; b.oncontextmenu = e => e.preventDefault() }
function gamepad() {
  const k = { gaz: 0, tormoz: 0, rul: 0, qol: 0 };
  for (const g of navigator.getGamepads?.() ?? []) { if (!g || g.mapping !== 'standard') continue; const x = g.axes[0], m = Math.max(0, (Math.abs(x) - .1) / .9); if (m && !k.rul) k.rul = -Math.sign(x) * Math.min(1, m) ** 1.18; k.gaz = Math.max(k.gaz, g.buttons[7].value); k.tormoz = Math.max(k.tormoz, g.buttons[6].value); if (g.buttons[0].pressed) k.qol = 1; if (g.buttons[3].pressed && !poyga.gpR) qaytar(); poyga.gpR = g.buttons[3].pressed; const q = [5, 4, 2].map(i => g.buttons[i].pressed), e = poyga.gpQ ?? q; if (q[0] && !e[0]) jang.ot(false); if (q[1] && !e[1]) jang.ot(true); if (q[2] && !e[2]) jang.keyingi(); poyga.gpQ = q; poyga.gp = g }
  return k;
}
const markazga = (tez = 0) => { const p = poyga; if (!p?.m) return; const y = yaqin(p.m.x, p.m.z), n = nuqta(y.s, 0); p.m.qoy(n.x, n.z, n.yaw, tez); p.sak = (p.sak + 1) & 65535; p.qotdi = p.teskari = 0 };
function qaytar() { const p = poyga; if (!p?.m || p.tugadi || jang.olik(soat.hozir(performance.now())) || soat.hozir(performance.now()) < p.start || performance.now() - (p.qayT || 0) < 1200) return false; p.qayT = performance.now(); markazga(); return true }

// ---------- Poyga ----------
function boshla(m) {
  const o = oz(), i = m.joy.indexOf(id); uzoq.clear(); sahna.izTozala(); poyga = { start: m.vaqt, aylana: m.aylana, joy: m.joy, marra: new Map(), ketgan: new Set(), muddat: 0, kam: 0, sak: Math.random() * 65535 | 0, oxY: 0, bosib: 0, n: 0, sanoq: -1, tugadi: !!m.davom?.marra, k: {}, xT: 0, qotdi: 0, teskari: 0 };
  for (const k of [...sahna.mash.keys()]) if (!m.joy.includes(k)) sahna.ol(k); for (const k of m.joy) { const p = xona.oy.find(p => p.id === k); if (p) sahna.qoy(k, p.mashina, p.rang, k === id ? null : p.ism, p.gt) }
  if (i >= 0) { const j = m.davom ? { s: m.davom.bosib, d: 0 } : startJoy(i), n = nuqta(j.s, j.d); poyga.m = new Mashina(o.mashina, YOL); poyga.m.qoy(n.x, n.z, n.yaw); poyga.bosib = j.s; poyga.s = (j.s % UZUNLIK + UZUNLIK) % UZUNLIK; poyga.n = m.davom?.n ?? 0 }
  jang.boshla(id); xabarYoz('', 0); $('sozlama').close(); xaritaTayyor(); ekranga('poyga');
}
function xabarYoz(t, ms) { $('xabar').textContent = t; if (poyga) poyga.xT = performance.now() + ms }
// Kichik xarita: trassa kadrga nisbati buzilmasdan sig‘diriladi.
let xarFon, xarYol, xarO; const XAR = (x, z) => [(x - xarO.x) * xarO.k + 150, (z - xarO.z) * xarO.k + 70];
function xaritaTayyor() {
  if (xarYol === yolId) return; xarYol = yolId; const a = Math.min(...X), b = Math.max(...X), c = Math.min(...Z), d = Math.max(...Z); xarO = { x: (a + b) / 2, z: (c + d) / 2, k: Math.min(280 / (b - a), 120 / (d - c)) };
  xarFon = document.createElement('canvas'); xarFon.width = 300; xarFon.height = 140; const g = xarFon.getContext('2d'); g.lineJoin = 'round'; for (const [w, c] of [[11, 'rgba(13,26,63,.6)'], [5, '#fff']]) { g.beginPath(); for (let i = 0; i <= N; i += 3) g.lineTo(...XAR(X[i % N], Z[i % N])); g.closePath(); g.lineWidth = w; g.strokeStyle = c; g.stroke() } }
function sanoq(q) {// q: startgacha soniya
  const n = q > 3 ? 0 : q > 2 ? 1 : q > 1 ? 2 : q > 0 ? 3 : q > -1.4 ? 'yashil' : null; if (n === poyga.sanoq) return; poyga.sanoq = n; $('sanoq').classList.toggle('bor', n != null); [...$('sanoq').children].forEach((e, i) => { e.className = n === 'yashil' ? 'y' : i < n ? 'q' : '' }); sahna.svetofor(n ?? 0); if (n === 'yashil') ovoz.signal(1040, .6); else if (n) ovoz.signal(520, .2);
}
let hudT = 0, xarT = 0;
const pingRang = ms => ms <= 50 ? 'pKok' : ms <= 200 ? 'pYashil' : 'pQizil';
function hud(t, n) {
  const p = poyga, q = p.joy.map(k => { const mr = p.marra.get(k), b = k === id ? p.bosib : uzoq.get(k)?.bosib ?? startJoy(p.joy.indexOf(k)).s; return { k, b: mr ? 1e9 - mr.orin * 1e6 : b, x: b } }).filter(e => !p.ketgan.has(e.k) && xona.oy.some(o => o.id === e.k)).sort((a, b) => b.b - a.b), j = q.findIndex(e => e.k === id);
  if (j >= 0) { $('orin').textContent = j + 1; $('orinJami').textContent = `/ ${q.length}` } $('aylana').textContent = `${Math.min(p.aylana, Math.max(1, p.n + 1))}/${p.aylana} aylana`; $('soat').textContent = t < p.start ? '' : p.tugadi ? vaqtM(p.marra.get(id)?.vaqt ?? 0) : vaqtM(t - p.start).slice(0, -2);
  if (q.length > 1) $('jadval').replaceChildren(...q.map(e => { const li = el('li', e.k === id ? 'men' : ''), i = el('i'); i.style.setProperty('--r', xona.oy.find(o => o.id === e.k).rang); i.style.setProperty('--j', (jang.H.get(e.k)?.jon ?? 100) / 100); li.append(i, ismi(e.k)); if (xona.oy.find(o => o.id === e.k).bot) li.append(el('em', 'bot', 'bot')); if (e.k !== id && !p.marra.has(e.k) && p.m) { const f = Math.round(e.x - p.bosib); li.append(el('span', '', `${f > 0 ? '+' : ''}${f} m`)) } const pg = e.k === id ? Math.round(soat.ping) : xona.oy.find(o => o.id === e.k).ping; if (pg != null && Number.isFinite(pg)) li.append(el('small', pingRang(pg), `${pg} ms`)); return li })); else $('jadval').replaceChildren();
  $('fpsK').textContent = fpsJ; $('fpsK').parentElement.className = fpsJ >= 50 ? 'pYashil' : fpsJ >= 30 ? 'pSariq' : 'pQizil'; const pgM = Number.isFinite(soat.ping) ? Math.round(soat.ping) : null; $('pingK').textContent = pgM ?? '…'; $('pingK').parentElement.className = pgM == null ? '' : pingRang(pgM); const yana = Math.ceil((p.muddat - t) / 1000), mr = p.marra.get(id); if (mr && yana > 0) $('xabar').textContent = `${mr.orin}-o‘rin, ${vaqtM(mr.vaqt)}. Natijagacha ${yana} s`;
  if (p.xT && n > p.xT) { p.xT = 0; $('xabar').textContent = '' }
}
function xarita(kor) { const g = $('xarita').getContext('2d'); g.clearRect(0, 0, 300, 140); g.drawImage(xarFon, 0, 0); for (const [k, h] of kor) { const [x, y] = XAR(h.x, h.z), o = xona.oy.find(o => o.id === k); g.beginPath(); if (o?.bot) g.rect(x - 5, y - 5, 10, 10); else g.arc(x, y, k === id ? 8 : 6, 0, 7); g.fillStyle = o?.rang ?? '#fff'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#15171c'; g.stroke() } }
const zarbaBer = v => { ovoz.zarba(v); sahna.silk = Math.min(2, sahna.silk + v * .12); poyga.gp?.vibrationActuator?.playEffect?.('dual-rumble', { duration: 160, strongMagnitude: Math.min(1, v / 10), weakMagnitude: .4 }).catch(() => { }) };
function poygaKadr(n, dt) {
  const p = poyga, t = soat.hozir(n), q = (p.start - t) / 1000, m = p.m, kor = []; sanoq(q); const men2 = xona && oz(); for (const [k, u] of uzoq) if (u.s) { const h = u.korinish(t); const o = xona.oy.find(o => o.id === k); h.tur = o?.mashina; h.uzuq = !o?.aloqa || (!o.bot && !p.marra.has(k) && t - u.s.t > 1500);/* jim qolgan odamning mashinasiga urilib bo‘lmaydi */ if (h.tur) { h.qalqon = jang.qalqon(k, t); h.s = u.s; h.k = k; kor.push([k, h]) } }
  for (let i = 0; i < p.joy.length; i++) { const k = p.joy[i]; if (k !== id && !p.ketgan.has(k) && !uzoq.get(k)?.s) { const o = xona.oy.find(o => o.id === k); if (o) { const j = startJoy(i), a = nuqta(j.s, j.d); kor.push([k, { ...a, vx: 0, vz: 0, r: 0, tur: o.mashina, k, s: { rul: 0, bay: 0, iz: 0, ayl: 900 } }]) } } }
  for (const [k, h] of kor) sahna.joyla(k, { ...h, nitro: t < jang.H.get(k)?.nitro && !jang.H.get(k).orqa ? 1 : 0, rul: h.s.rul, tez: Math.hypot(h.vx, h.vz) * (h.s.bay & 8 ? -1 : 1), gaz: (h.s.bay & 4) ? 1 : 0, ayl: h.s.ayl, uz: h.s.uz, tormoz: h.s.bay & 1, qulf: h.s.bay & 2, iz: h.s.iz, og: (h.r * Math.hypot(h.vx, h.vz)) * .0052 }, dt);
  if (m) {
    const olik = jang.olik(t), faol = !olik && !p.tugadi && !$('sozlama').open && !document.hidden;
    const pad = faol ? gamepad() : null;
    const xom = p.tugadi && !olik ? { tormoz: m.tezlik > 9 ? .5 : 0, gaz: m.tezlik < 8 ? .3 : 0, rul: avto(m) } : {}, k = {};
    const magnit = q > 0 ? 0 : jang.kuchlar(m, t, dt, v => ovoz.tiq(v));
    // xom: o‘yinchi bosgani, k: Magnit yordami qo‘shilgani. Har fizika qadamida yangilanadi.
    const kirit = vaqt => { if (faol) tugmalar.ol(vaqt, xom, pad); Object.assign(k, magnit > 0 ? magnitYordam(m, xom, magnit) : xom) };
    kirit(n - (q > 0 ? 0 : dt * 1000));
    p.k = k;
    let z0 = m.zarba;
    if (olik) m.ayl = 900; else if (q <= 0) m.kadr(k, dt, c => { for (const [, h] of kor) if (!(h.uzuq || Math.abs(h.x - c.x) > 8 || Math.abs(h.z - c.z) > 8)) toqnash(c, h); if (c.zarba > z0 + 1) zarbaBer(c.zarba); z0 = c.zarba }, qoldiq => kirit(n - qoldiq * 1000));
    m.gazi = q > 0 ? (k.gaz ? .8 : 0) : (k.gaz || 0) * (1 - (k.tormoz || 0));
    if (q > 0) m.ayl = m.gazi ? Math.min(5200, m.ayl + dt * 9000) : Math.max(900, m.ayl - dt * 5000);
    const h = { ...m.korinish(), w: m.w, u: m.u, v: m.v, vx: m.vx, vz: m.vz, ax: m.ax, ay: m.ay, rul: m.rul, tez: m.tezlik * (m.orqaga ? -1 : 1), gaz: m.gazi, ayl: m.ayl, uz: m.uz, tormoz: m.orqaga ? 0 : k.tormoz, qulf: k.qol, iz: m.iz, oz: true, id, nitro: m.nitro>0?1:0 }; kor.push([id, h]); sahna.joyla(id, h, dt); p.h = h;
    const y = yaqin(m.x, m.z, m._y?.i ?? -1), ds = ((y.s - p.s + UZUNLIK * 1.5) % UZUNLIK) - UZUNLIK / 2; p.s = y.s; p.bosib += ds; while (p.bosib >= UZUNLIK * (p.n + 1)) p.n++;
    if (q <= 0 && n - p.oxY >= 1000 / HZ - 3) { p.oxY = n; yubor(yoz(m, k, t, p.sak)) }
    // Teskari yurish va tiqilib qolish.
    p.teskari = !p.tugadi && !olik && q < 0 ? teskariVaqt(m, y, k.gaz, p.teskari, dt) : 0; if (p.teskari > TESKARI && qaytar()) xabarYoz('Teskari yo‘nalish: oldinga qaratildi', 1500);
    p.qotdi = !p.tugadi && q < 0 && m.tezlik < 1.5 && k.gaz ? p.qotdi + dt : 0; if (p.qotdi > 1.4 && !p.xT) xabarYoz('tegish' in B.dataset ? 'Trassaga qaytish: ↺' : 'Trassaga qaytish: R', 1200);
    const yaq = kor.filter(e => e[0] !== id).map(([, r]) => ({ r, d: Math.hypot(r.x - m.x, r.z - m.z) })).sort((a, b) => a.d - b.d)[0]; let r = null; if (yaq && yaq.d < 60 && q < 0) { const dx = (yaq.r.x - m.x) / (yaq.d || 1), dz = (yaq.r.z - m.z) / (yaq.d || 1), nis = (yaq.r.vx - m.vx) * dx + (yaq.r.vz - m.vz) * dz; r = { tur: yaq.r.tur, ayl: yaq.r.s.ayl, gaz: yaq.r.s.bay & 4 ? 1 : 0, uzoq: yaq.d, pan: Math.max(-1, Math.min(1, dx * Math.sin(m.yaw) + dz * Math.cos(m.yaw))), dop: Math.max(.7, Math.min(1.4, 340 / (340 + nis))) } } ovoz.yangila(m, r);
    jang.yangila(t, dt, kor, n);
    $('hud').dataset.fx=h.nitro?'nitro':'';
    if (q > 1.2) sahna.lobbi({ x: h.x, z: h.z, yaw: h.yaw }, dt, true); else sahna.kamera(h, dt, p.kam, orqaga); jang.urdim.yangila(n, k => jang.joy(k)); if (q < 0 && !p.tugadi) jang.belgila(orqaga); else jang.nishon.yop();
    oynaYoq(q <= 1.2 && !orqaga ? h : null);
    $('tezlik').textContent = Math.round(m.tezlik * 3.6); $('uzatma').textContent = m.orqaga ? 'R' : m.uz; const a = m.ayl / m.p.aylMax, e = $('ayl'); e.style.transform = `scaleX(${Math.min(1, a).toFixed(3)})`; e.classList.toggle('qizil', a > .9);
  } else if (kor[0]) { const h = kor[0][1]; jang.yangila(t, dt, kor, n); sahna.kamera({ ...h, u: 20, v: 0, tez: Math.hypot(h.vx, h.vz) }, dt, 0) } void men2;
  if (n - hudT > 200) { hudT = n; hud(t, n) } if (n - xarT > 66) { xarT = n; xarita(kor) }
}
function oynaYoq(h) { sahna.oynaQara(h); const e = $('oyna'); if (e.classList.contains('bor') !== !!h) e.classList.toggle('bor', !!h) }
const avto = m => { const y = yaqin(m.x, m.z), a = nuqta(y.s + 14, 0); let f = Math.atan2(-(a.z - m.z), a.x - m.x) - m.yaw; f = Math.atan2(Math.sin(f), Math.cos(f)); return Math.max(-1, Math.min(1, f * 3)) };

// ---------- Kadrlar ----------
// Fizika doim 120 Hz, ekran esa tanlangan FPS da chiziladi. Brauzer monitor tezligidan ko‘p chiza olmaydi.
// Ekran tezligi 3D chizish boshlanmasdan o‘lchanadi: aks holda sust qurilma o‘zini “30 Hz ekran” deb bilib, avto sifat ishlamay qoladi.
const hzTop = d => Math.round(1000 / [...d].sort((a, b) => a - b)[Math.floor(d.length * .22)]);
const hzTayyor = Promise.race([new Promise(ok => { const d = []; let p = 0; const f = n => { if (p) d.push(n - p); p = n; if (d.length < 40) requestAnimationFrame(f); else { ekranHz = hzTop(d); ok() } }; requestAnimationFrame(f) }), new Promise(ok => setTimeout(ok, 2500))]);
let oxir = performance.now(), sanaT = oxir, sana = 0, fpsQ = 0, jonT = oxir, jonS = 0, fpsJ = 0, sekin = 0, raf = 0, rafOx = 0; const rafD = [];
function kadr(n) {
  requestAnimationFrame(kadr); if (rafOx) { rafD.push(n - rafOx); if (rafD.length === 90) { const h = hzTop(rafD); rafD.length = 0; if (h > ekranHz + 2 && h <= 400) { ekranHz = h; fpsIzoh() } } } rafOx = n;
  const or = 1000 / soz.fps, o = n - oxir; if (o < or - 1.5) return; const dt = Math.min(o / 1000, 1); oxir = o > or * 3 ? n : Math.max(n - or, oxir + or); const haq = Math.min((n - raf) / 1000 || dt, 1); raf = n; yur(n, haq); sana++; jonS++;
  if (n - jonT >= 400) { fpsJ = Math.round(jonS * 1000 / (n - jonT)); jonS = 0; jonT = n }
  if (n - sanaT >= 1000) { fpsQ = Math.round(sana * 1000 / (n - sanaT)); sana = 0; sanaT = n; sozla() }
}
function yur(n, dt) { if (!sahna || ekran === 'yuklash') return; if (poyga && ekran === 'poyga') poygaKadr(n, dt); else lobbiKadr(dt); if (!document.hidden) sahna.chiz(Math.min(dt, .1)) }
function lobbiKadr(dt) {
  oynaYoq(null);  ovoz.yangila(null); const q = xona?.oy.length ? xona.oy.map((o, i) => [o.id, i]) : [['ozim', 0]]; let men1 = null; for (const [k, i] of q) { const j = startJoy(i), a = nuqta(j.s, j.d); sahna.joyla(k, { ...a, oz: true, tez: 0, iz: 0, rul: k === (id ?? 'ozim') ? .35 : 0 }, dt); if (k === (id ?? 'ozim')) men1 = {...a,p:sahna.mash.get(k)?.p} } sahna.lobbi(men1 ?? nuqta(-6, 3), dt, kichik());
}
// Avto sifat: tanlangan FPS chiqmayotgan bo‘lsa, tasvir aniqligi asta pasayadi, zaxira bo‘lsa qaytadi.
function sozla() { if (soz.sifat !== 'avto' || document.hidden || ekran === 'yuklash') return; const nish = Math.min(soz.fps, ekranHz); if (fpsQ < nish * .92) sekin++; else sekin = Math.min(0, sekin - .25); if (sekin >= 2 && sahna.olcham > .5) { sahna.olchov(Math.max(.5, sahna.olcham - .12)); sekin = 0; if (sahna.olcham < .7) sahna.past = true } else if (sekin <= -6 && sahna.olcham < 1) { sahna.olchov(Math.min(1, sahna.olcham + .08)); sekin = 0 } }
setInterval(() => { if (document.hidden && poyga) { const n = performance.now(); poygaKadr(n, Math.min((n - raf) / 1000, 1)); raf = n } }, 250);// yashirin oynada ham mashina to‘xtab, holat yuborib turadi

// ---------- Sozlama ----------
function fpsIzoh() { $('fpsIzoh').textContent = soz.fps > ekranHz + 2 ? `Ekraningiz ${ekranHz} Hz, shuning uchun brauzer ${ekranHz} FPS dan oshira olmaydi. Ko‘prog‘i uchun tezroq ekran kerak.` : `Ekraningiz ${ekranHz} Hz: ${ekranHz} FPS gacha chiqadi. FPS yetmasa, tasvir sifatini pasaytiring.` }
function sozQoy() { xotira.qoy('soz', soz); $('fps').value = soz.fps; $('fpsQ').value = soz.fps; $('ovoz').value = soz.ovoz; $('silk').checked = soz.silk; $('obHavo').checked=soz.obHavo; $('oynaSoz').checked = soz.oyna; if (sahna) oynaJoy(); belgila($('sifat'), soz.sifat); ovoz.ovozi(soz.ovoz); if (sahna) { sahna.obHavo=soz.obHavo; sahna.kamSilk = soz.silk; sahna.past = soz.sifat === 'past'; const q = { past: .6, orta: .8, yuqori: 1, avto: sahna.olcham }[soz.sifat]; if (q !== sahna.olcham) sahna.olchov(q) } fpsIzoh() }
function sozOch() { tugmalar.tozala(); orqaga = false; $('tark').hidden = !poyga; $('sozlama').showModal() }
$('sozOch').onclick = $('sozBtn').onclick = sozOch; $('fps').oninput = e => { soz.fps = +e.target.value; sozQoy() }; $('ovoz').oninput = e => { soz.ovoz = +e.target.value; sozQoy() }; $('silk').onchange = e => { soz.silk = e.target.checked; sozQoy() }; $('oynaSoz').onchange = e => { soz.oyna = e.target.checked; sozQoy() };
$('obHavo').onchange=e=>{ soz.obHavo=e.target.checked; sozQoy() };
$('tark').onclick = () => { $('sozlama').close(); yubor({ t: 'chiq' }); ketdi() };
$('sifat').replaceChildren(...[['avto', 'Avto'], ['past', 'Past'], ['orta', 'O‘rta'], ['yuqori', 'Yuqori']].map(([k, m]) => { const b = tugma('tn', m, () => { soz.sifat = k; sozQoy() }); b.dataset.k = k; return b }));
zonaKartalari($('zonalar'), k => yubor({ t: 'sozla', zona: k }));
$('aylanalar').replaceChildren(...[1, 2, 3, 5].map(k => { const b = tugma('tn', k, () => yubor({ t: 'sozla', aylana: k })); b.dataset.k = k; return b }));

$('botSoni').replaceChildren(...Array.from({ length: 8 }, (_, k) => { const b = tugma('tn', k, () => yubor({ t: 'sozla', botlar: k })); b.dataset.k = k; b.setAttribute('aria-label', `${k} ta bot`); return b }));
$('daraja').replaceChildren(...Object.entries(DARAJALAR).map(([k, n]) => { const b = tugma('tn', n, () => { xotira.qoy('daraja', k); yubor({ t: 'sozla', daraja: k }) }); b.dataset.k = k; return b }));

function kir(m) { men.ism = $('ism').value.trim(); if (!men.ism) { $('ism').focus(); return xato('Avval ismingizni yozing.') } xotira.qoy('ism', men.ism); ovoz.yoq(); uz(); ulan({ ...m, ism: men.ism, mashina: men.mashina, gt: men.gt, rang: men.rang }) }
$('yarat').onclick = () => kir({ t: 'yarat', daraja: xotira.ol('daraja') }); $('botBilan').onclick = () => kir({ t: 'yarat', botlar: 7, daraja: xotira.ol('daraja', 'orta') });/* oxirgi tanlangan daraja esda qoladi */ $('kirForm').onsubmit = e => { e.preventDefault(); const k = $('kod').value.replace(/\D/g, ''); if (k.length !== KOD) { $('kod').focus(); return xato(`Kod ${KOD} ta raqamdan iborat.`) } const j = xotira.ol('joy'); kir({ t: 'kir', kod: k, ...(j?.kod === k && { kalit: j.kalit }) }) }; $('kod').oninput = e => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, KOD) };
// Tayyor bo‘lmaganlar bor bo‘lsa, birinchi bosishda ogohlantiradi, ikkinchisida ularni kutmay boshlaydi.
$('tayyor').onclick = () => { ovoz.yoq(); const o = oz(), kut = xona.oy.filter(p => p.id !== id && p.aloqa && !p.tayyor); if (xona.bosh === id) { const majbur = performance.now() < majburT; majburT = 0; if (kut.length && !majbur) { majburT = performance.now() + 5000; return xato(`Tayyor emas: ${kut.map(p => p.ism).join(', ')}. Ularsiz boshlash uchun yana bosing.`) } yubor({ t: 'boshla', majbur }) } else yubor({ t: 'tayyor', v: !o.tayyor }) }; $('yana').onclick = () => yubor({ t: 'lobbi' }); $('chiq').onclick = $('natijaChiq').onclick = () => { yubor({ t: 'chiq' }); ketdi() };
$('nusxa').onclick = async () => { const h = `${manzillarim()[0] ?? location.origin}/?kod=${xona.kod}`; let ok = false; try { await navigator.clipboard.writeText(h); ok = true } catch { const t = el('textarea'); t.value = h; document.body.append(t); t.select(); ok = document.execCommand('copy'); t.remove() } $('nusxa').textContent = ok ? 'Havola nusxalandi' : h; setTimeout(() => { $('nusxa').textContent = 'Havolani nusxalash' }, 2500) };
addEventListener('resize', joylashuv); addEventListener('pointerdown', () => ovoz.c && ovoz.yoq()); addEventListener('beforeunload', e => { if (poyga && !poyga.tugadi) e.preventDefault() });

(async () => {
  try { await Promise.all([500, 600, 700].map(w => document.fonts.load(`${w} 20px Barlow`))) } catch { }
  try { sahna = new Sahna($('sahna')) } catch (e) { console.error(e); $('yuklash').textContent = 'Bu brauzerda WebGL ishlamayapti. Chrome yoki Firefox’ning yangi versiyasini oching.'; return }
  try { await sahna.yukla(f => { $('foiz').value = f }) } catch (e) { console.error(e); $('yuklash').textContent = 'Mashinalar yuklanmadi. Sahifani yangilang.'; return }
  await hzTayyor;
  jang = new JangMijoz({ sahna, ovoz, yubor, ismi, rang: k => xona?.oy.find(o => o.id === k)?.rang ?? '#fff', xabarYoz, mashina: () => poyga?.m, joyla: markazga, titra: k => poyga?.gp?.vibrationActuator?.playEffect?.('dual-rumble', { duration: 260, strongMagnitude: k, weakMagnitude: k * .6 }).catch(() => { }) });
  // Ro‘yxat uchun mashina rasmlari shu sahnaning o‘zidan olinadi.
$('motor').onclick=()=>ovoz.sinov(men.mashina);
  rasmBoshla(sahna); rangTanlov($('ranglar'), r => { men.rang = r; ozim() }); rangTanlov($('ranglar2'), r => { men.rang = r; xotira.qoy('rang', r); yubor({ t: 'tanla', rang: r }) });
  $('ism').value = men.ism; const k = new URLSearchParams(location.search).get('kod')?.replace(/\D/g, ''); if (k?.length === KOD) { $('kod').value = k; B.dataset.kod = '' } sozQoy(); ekranga('kirish'); ozim(); requestAnimationFrame(kadr);
  let j = null; try { j = JSON.parse(sessionStorage.getItem('tp_joy')) } catch { } if (j?.kalit) { xona = { kod: j.kod, oy: [], holat: 'lobbi' }; kalit = j.kalit; ulan({ t: 'qayt', kod: j.kod, kalit }) }
})();
if (new URLSearchParams(location.search).has('sinov')) window.O = { get poyga() { return poyga }, get xona() { return xona }, get sahna() { return sahna }, get fps() { return fpsQ }, get hz() { return ekranHz }, get soat() { return soat }, get jang() { return jang }, uzoq, tugmalar, rafD };
