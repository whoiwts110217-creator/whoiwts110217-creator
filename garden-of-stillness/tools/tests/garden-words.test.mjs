// Every word of Scripture shown anywhere in the garden, checked against the King James text the reader uses.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
const web = f => new URL('../web/' + f, import.meta.url), read = f => fs.readFileSync(web(f), 'utf8');
const RAW = fs.readFileSync(web('scripture.json')), KJV = JSON.parse(RAW), flat = s => s.replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim(), low = s => flat(s).toLowerCase();
const book = n => { n = n.replace(/^Psalm$/, 'Psalms'); const i = KJV.findIndex(b => b.n === n); assert.ok(i >= 0, 'no book ' + n); return i; };
const passage = ref => { const m = ref.replace(/ \(KJV\).*/, '').match(/^(.+) (\d+):(\d+)(?:[–-](\d+))?$/); assert.ok(m, 'reference ' + ref); const c = KJV[book(m[1])].c[m[2] - 1]; assert.ok(c, ref); const a = +m[3], b = +(m[4] || a); assert.ok(c[a - 1] && c[b - 1], ref); return c.slice(a - 1, b).join(' '); };
const names = ['engine', 'x'], said = (words, ref, where) => assert.ok(low(passage(ref)).includes(low(words)), `${where}: “${words}” is not in ${ref}: ${passage(ref)}`);

test('the reader holds the whole King James Bible: 66 books, 1,189 chapters, 31,102 verses, unchanged', () => {
  assert.equal(createHash('sha256').update(RAW).digest('hex'), 'ef58be77fca1469c8f6fc3a92d56024c6b140c5dcbd9b07b75ec97109e8f7747');
  assert.equal(KJV.length, 66); assert.equal(KJV.reduce((n, b) => n + b.c.length, 0), 1189); assert.equal(KJV.reduce((n, b) => n + b.c.reduce((m, c) => m + c.length, 0), 0), 31102);
  for (const b of KJV) for (const [i, c] of b.c.entries()) for (const [j, v] of c.entries()) assert.ok(typeof v === 'string' && v.trim().length > 4, `${b.n} ${i + 1}:${j + 1}`);
  assert.equal(KJV[0].n, 'Genesis'); assert.equal(KJV[38].n, 'Malachi'); assert.equal(KJV[39].n, 'Matthew'); assert.equal(KJV[65].n, 'Revelation');
});
test('windows, friezes and the glass itself use exact words', async () => {
  const { WINDOWS, FRIEZES } = await import('../web/bible-glass.js'); assert.equal(WINDOWS.length, 11); for (const w of [...WINDOWS, ...FRIEZES]) said(w.quote, w.ref, 'window ' + (w.id || 'frieze'));
  const src = read('art/glass.js'), bays = [...src.matchAll(/words: \[([^\]]+)\]/g)].map(m => [...m[1].matchAll(/'([^']+)'|"([^"]+)"/g)].map(q => q[1] || q[2])); assert.ok(bays.length >= 8); for (const w of bays) said(w.slice(0, -1).join(' '), w.at(-1), 'painted glass');
});
test('library readings, garden stones, arch, signs and the living pages point where they say', async () => {
  const { THEMES } = await import('../web/library.js'), { DISCOVERIES } = await import('../web/discoveries.js'), { GARDEN_ARCH_INSPECTIONS } = await import('../web/garden-arch.js'), { CLOAK_PASSAGE } = await import('../web/cloak.js');
  for (const t of [...THEMES, ...DISCOVERIES]) { passage(t.ref); const m = t.ref.match(/^(.+) (\d+):(\d+)/); assert.deepEqual([book(m[1]), +m[2], +m[3]], [t.book, t.chapter, t.verse], t.name); }
  for (const a of GARDEN_ARCH_INSPECTIONS) said(a.quote, a.ref, a.name); passage(CLOAK_PASSAGE.reference); assert.equal(book('Mark'), CLOAK_PASSAGE.book);
  for (const m of read('art/scenes.js').matchAll(/b: (\d+), c: (\d+), v: (\d+)[^}]*?ref: '([^']+)'/g)) { const r = m[4].match(/^(.+) (\d+):(\d+)/); assert.deepEqual([book(r[1]), r[2], r[3]], [+m[1], m[2], m[3]], m[4]); }
  const hall = read('art/hall.js').match(/READ = (\[\[.*?\]\]\])/)[1], q = [...hall.matchAll(/\['([^']+)', '([^']+)', '([^']+)'\]/g)]; assert.equal(q.length, 4); for (const m of q) said(m[1] + ' ' + m[2], m[3], 'library window');
  let n = 0; for (const m of read('world.js').matchAll(/quote:'([^']+)',ref:'([^']+)'/g)) { said(m[1], m[2], 'inspection'); n++; } assert.ok(n >= 10, n + ' inspections');
  for (const f of ['art/church.js', 'art/island.js', 'art/hall.js', 'art/fixtures.js']) for (const m of read(f).matchAll(/'([1-3]? ?[A-Z][a-z]+ \d+:\d+)'/g)) passage(m[1]);
});
test('all 66 “Which book?” questions quote their verse, and the right answer is the right book', async () => {
  const { BOOK_QUESTIONS } = await import('../web/quiz-bank.js'), { QUESTIONS } = await import('../web/trail.js'); assert.equal(BOOK_QUESTIONS.length, 66); const seen = new Set();
  for (const [q, l, r, right, ref, words, i] of BOOK_QUESTIONS) { const b = ref.replace(/ \d+:\d+$/, ''); assert.equal([l, r][right], b, q); assert.notEqual(l, r); said(words.replace(/…$/, ''), ref, 'quiz'); said(q.match(/“(.+?)…?”$/)[1], ref, 'quiz question'); assert.equal(book(b), i); seen.add(b); assert.ok(!low(passage([r, l][right] + ' 1:1')).includes(low(q.match(/“(.+?)…?”$/)[1]))); }
  assert.equal(seen.size, 66, 'every book of the Bible has its gate'); for (const [q, l, r, right, ref] of QUESTIONS) { passage(ref.replace('–', '–')); assert.ok([l, r][right], q); }
  assert.equal(KJV[QUESTIONS[0] && 0].c[0][0], 'In the beginning God created the heaven and the earth.'); assert.match(passage('John 2:1–11'), /water that was made wine/); assert.match(passage('Jonah 1:17'), /prepared a great fish to swallow up Jonah/); assert.match(passage('1 Samuel 17:49'), /smote the Philistine/); assert.match(passage('Genesis 6:13–22'), /God said unto Noah.*ark/);
});
test('nothing is ever put into the mouth of Jesus, and no reward is given for prayer or belief', async () => {
  const { TROPHIES } = await import('../web/trophies.js'); for (const t of TROPHIES) assert.doesNotMatch(JSON.stringify(t), /pray|salvation|holy|faithful|saved soul|righteous/i, t[1]);
  for (const f of ['companion-trail.js', 'cloak.js', 'realm.js', 'visitor-route.js']) for (const m of read(f).matchAll(/(?:Jesus|companion|guide) (?:says?|tells you|said)\b[^'`]*/gi)) assert.fail(f + ': ' + m[0]);
});
test('search forgives punctuation, follows a reading across chapters, and marks only the words it found', async () => {
  const { searchBible, foundWords, foundMarkup } = await import('../web/scripture-search.js');
  const a = searchBible(KJV, 'the LORD is my shepherd I shall not want'); assert.equal(a.matches.length, 1); assert.deepEqual([a.matches[0].b, a.matches[0].c, a.matches[0].v], [18, 23, 1]);
  const x = searchBible(KJV, 'Luke 1:78-2:3'); assert.equal(x.kind, 'reference'); assert.deepEqual(x.matches.map(m => m.c + ':' + m.v), ['1:78', '1:79', '1:80', '2:1', '2:2', '2:3']); for (const m of x.matches) assert.equal(m.text, KJV[41].c[m.c - 1][m.v - 1]); assert.equal(searchBible(KJV, 'Luke 2:3-1:2').kind, 'invalid'); assert.equal(searchBible(KJV, 'Luke 1:78-99:2').kind, 'invalid'); assert.equal(searchBible(KJV, 'John 3:16-3:18').matches.length, 3);
  for (const [q, whole] of [['love', false], ['love', true], ['LORD, is my shepherd', false], ['begotten son', false], ['.*', false]]) for (const m of searchBible(KJV, q, { whole }).matches.slice(0, 60)) { const parts = foundWords(m.text, q, whole); assert.equal(parts.map(p => p[0]).join(''), m.text); if (/[a-z]/i.test(q)) assert.ok(parts.some(p => p[1]), q + ' marked in ' + m.text); for (const [w, hit] of parts) if (hit) assert.equal(w.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(), q.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()); }
  assert.equal(foundMarkup('Peace <be> still', 'be'), 'Peace &lt;<mark>be</mark>&gt; still'); for (const q of ['', '   ', '(((', '\\', '😀', '0:0', 'John :', 'x'.repeat(160)]) assert.doesNotThrow(() => { searchBible(KJV, q); foundMarkup('In the beginning', q); });
});
