import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const s = fs.readFileSync(new URL('../web/nur.js', import.meta.url), 'utf8');
// Ikkalasi ham ekranda dog‘ bergan: biri qora nuqta (NaN), biri taram-taram yorug‘ iz.
test('fragment shaderda himoyasiz pow yo‘q', () => {
  const xom = s.split('\n').map((q, i) => [i + 1, q]).filter(([, q]) => /gl_FragColor/.test(q) && /(?<![\w.])pow\(/.test(q.replace('return pow(max(a,0.),b)', '')));
  assert.deepEqual(xom, []);
});
test('aniq solishtiriladigan tur interpolyatsiya qilinmaydi', () => {
  const v = s.match(/(flat )?varying float [^;]*\btur\b[^;]*;/g); assert.ok(v.length >= 4); for (const q of v) assert.match(q, /^flat /);
});
