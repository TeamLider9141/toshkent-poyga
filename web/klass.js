// Klass tugmalari, tanlangan klassning mashinalari va ko‘rsatkichlari. Birinchi ekran va lobbi shu bitta chizuvchini ishlatadi.
import { MASHINALAR, KLASSLAR } from '/umumiy/mashinalar.js'; import { klassMashinalari, korsatkich, mosMashina, mashinami } from '/umumiy/klass.js';
const el = (t, c, m) => { const e = document.createElement(t); if (c) e.className = c; if (m != null) e.textContent = m; return e }, bosildi = (b, v) => b.setAttribute('aria-pressed', v);
// Bo‘ron GT alohida mashina emas: Aventador shassisidagi kuzov. Ro‘yxatda esa o‘z klassida oddiy kartadek turadi.
export const GT = { nom: 'Bo‘ron GT', izoh: 'Aventador shassisi · maxsus kuzov', klass: MASHINALAR.aventador.klass };
export const kalit = o => o.gt ? 'gt' : o.mashina, bormi = k => k === 'gt' || mashinami(k), malumot = k => k === 'gt' ? GT : mashinami(k) ? MASHINALAR[k] : undefined, asl = k => k === 'gt' ? 'aventador' : k;
const royxat = k => klassMashinalari(k).flatMap(t => t === 'aventador' ? [t, 'gt'] : [t]);
// Rasm birinchi kerak bo‘lganda olinadi, qolganlari bo‘sh paytda bittadan: ochilish vaqti mashina soniga bog‘liq bo‘lmaydi.
const rasmlar = new Map(); let sahna = null;
export const rasm = k => { if (!bormi(k)) return ''; if (!rasmlar.has(k)) rasmlar.set(k, sahna.rasmi(asl(k), k === 'gt')); return rasmlar.get(k) };
const navbat = [], bosh = f => (window.requestIdleCallback ?? (g => setTimeout(g, 60)))(f, { timeout: 1500 });
let band = false; function yur() { band = false; let k; while ((k = navbat.shift()) && rasmlar.has(k)); if (!k) return; const r = rasm(k); for (const i of document.querySelectorAll(`img[data-rasm="${k}"]`)) i.src = r; keyin() }
function keyin() { if (!band && navbat.length) { band = true; bosh(yur) } }
export function rasmBoshla(s) { sahna = s; navbat.push(...KLASSLAR.flatMap(royxat)); keyin() }
function rasmEl(k) { const i = el('img'); i.alt = ''; i.dataset.rasm = k; if (rasmlar.has(k)) i.src = rasmlar.get(k); else { navbat.unshift(k); keyin() } return i }

// Har klassda oxirgi tanlangan mashina eslab qolinadi.
let oxirgi = {}; try { oxirgi = JSON.parse(localStorage.getItem('tp_klassMash')) ?? {} } catch { }
export function esla(k) { const q = malumot(k)?.klass; if (!q || oxirgi[q] === k) return; oxirgi[q] = k; try { localStorage.setItem('tp_klassMash', JSON.stringify(oxirgi)) } catch { } }
export const klassdagi = (klass, hozir) => malumot(oxirgi[klass])?.klass === klass ? oxirgi[klass] : mosMashina(klass, asl(hozir));

// Chiziq uzunligi hamma mashina ichidagi eng past va eng yuqori o‘lchovga nisbatan.
let cheg = null; const ulush = (k, q) => { cheg ??= Object.fromEntries(['tezlik', 'yuz', 'ushlash'].map(n => { const v = Object.keys(MASHINALAR).map(t => korsatkich(t)[n]); return [n, [Math.min(...v), Math.max(...v)]] })); const [a, b] = cheg[k], u = (q[k] - a) / (b - a || 1); return .16 + .84 * (k === 'yuz' ? 1 - u : u) };
const QATOR = [['Tezlik', 'tezlik', q => `${Math.round(q.tezlik)} km/soat`], ['Tezlanish', 'yuz', q => `${q.yuz.toFixed(1)} s`], ['Burilish', 'ushlash', q => `${q.ushlash.toFixed(2)} g`]];
// joy: { klass, mash, korsat } elementlar. o: { klass, tanlangan, qulf, klassBos, tanla, xonaniki, faqatKor }. faqatKor: boshqa klassni ko‘rib turibdi, mashinasini olib bo‘lmaydi.
export function klassChiz(joy, o) {
  if (joy.klass.childElementCount !== KLASSLAR.length) joy.klass.replaceChildren(...KLASSLAR.map(k => { const b = el('button', 'kl', k); b.type = 'button'; b.dataset.k = k; b.setAttribute('aria-label', `${k} klass`); return b }));
  for (const b of joy.klass.children) { bosildi(b, b.dataset.k === o.klass); b.disabled = !!o.qulf; b.classList.toggle('xonaniki', b.dataset.k === o.xonaniki); b.onclick = () => o.klassBos(b.dataset.k) }
  if (joy.mash.dataset.klass !== o.klass) { joy.mash.dataset.klass = o.klass; const R = royxat(o.klass); joy.mash.dataset.n = R.length; joy.mash.replaceChildren(...R.map(k => { const p = malumot(k), b = el('button', 'msh'); b.type = 'button'; b.dataset.k = k; b.title = p.izoh; const d = el('div'); d.append(el('b', '', p.qisqa ?? p.nom), el('span', '', p.izoh)); b.append(rasmEl(k), d); return b })) }
  joy.mash.classList.toggle('faqatKor', !!o.faqatKor); for (const b of joy.mash.children) { bosildi(b, b.dataset.k === o.tanlangan); b.onclick = () => o.tanla(b.dataset.k) }
  if (joy.korsat.dataset.k !== o.tanlangan) { joy.korsat.dataset.k = o.tanlangan; const q = korsatkich(asl(o.tanlangan)); joy.korsat.replaceChildren(...QATOR.map(([nom, k, f]) => { const d = el('div'), i = el('i'); i.style.setProperty('--u', ulush(k, q)); d.append(el('span', '', nom), el('b', '', f(q)), i); return d })) }
}
