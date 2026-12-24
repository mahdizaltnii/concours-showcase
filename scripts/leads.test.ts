import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  deadlineIn, findNew, issueBody, parseBlogger, parseTunisieConcours, postsIn, type Known, type Lead,
} from './leads.ts';

const today = '2026-12-24';
const lead = (over: Partial<Lead>): Lead => ({
  title: 'مناظرة الشركة الجهوية للنقل بنابل', url: 'https://a.tn/1', source: 'A', published: '2026-12-16', ...over,
});
const stir: Known = {
  id: 'stir-2026', organisation: 'الشركة التونسية لصناعات التكرير', posts: 29, closes: '2027-01-14',
  urls: ['https://www.kedma.tn/2026/12/concours%20STIR%202026.html'],
};

test('reads deadlines and post counts from real titles', () => {
  const nabeul = 'مناظرة الشركة الجهوية للنقل بنابل : انتداب 65 عوناً في عدة اختصاصات آخر أجل 21 جانفي 2027';
  assert.equal(deadlineIn(nabeul), '2027-01-21');
  assert.equal(postsIn(nabeul), 65);
  const navy = 'فتح مناظرة إنتداب (53) ضابط صف بعنوان سنة 2026 : آخر أجل 31 ديسمبر 2026';
  assert.equal(postsIn(navy), 53);
  assert.equal(deadlineIn(navy), '2026-12-31');
  assert.equal(deadlineIn('مناظرة انتداب 152 ضابط إصلاح أخر اجل للتسجيل 31 ديسمبر 2026'), '2026-12-31');
  assert.equal(postsIn('مناظرة وزارة التربية لإنتداب عدد 50 تقني بعنوان 2026'), 50);
  assert.equal(postsIn('مناظرة لانتداب عـدد 30 عـونا'), 30);
  assert.equal(postsIn('مناظرة للانتداب بعنوان سنة 2026'), undefined);
  assert.equal(deadlineIn('مناظرة وزارة الصحة'), undefined);
});

test('reads a Blogger feed', () => {
  const entry = {
    title: { $t: 'مناظرة STIR &amp; غيرها' }, published: { $t: '2026-12-15T10:00:00+01:00' },
    link: [{ rel: 'self', href: 'https://x' }, { rel: 'alternate', href: 'https://www.kedma.tn/a b.html' }],
  };
  const [first] = parseBlogger(JSON.stringify({ feed: { entry: [entry] } }), 'Kedma.TN');
  assert.equal(first?.title, 'مناظرة STIR & غيرها');
  assert.equal(first?.url, 'https://www.kedma.tn/a%20b.html');
  assert.equal(first?.published, '2026-12-15');
});

test('reads a Tunisie Concours card', () => {
  const card = `<article class="card" data-concours data-deadline="2027-01-08" data-posted="2026-12-18" data-positions="24">
    <p><bdi>المركز الوطني</bdi></p><h2><a href="/ar/concours/cnfcpp-2027-381/" lang="ar">مناظرة خارجية</a></h2></article>
    <article data-concours data-deadline data-posted="2026-12-16" data-positions="0"><a href="/ar/concours/x-1/">مناظرة</a></article>`;
  const [first, second] = parseTunisieConcours(card, 'Tunisie Concours');
  assert.deepEqual(first, {
    title: 'مناظرة خارجية', organisation: 'المركز الوطني', url: 'https://tunisie-concours.tn/ar/concours/cnfcpp-2027-381/',
    source: 'Tunisie Concours', published: '2026-12-18', closes: '2027-01-08', posts: 24,
  });
  assert.equal(second?.closes, undefined);
  assert.equal(second?.posts, undefined);
});

test('skips closed, old, reported and irrelevant entries', () => {
  const skipped = [
    lead({ closes: '2026-12-23' }),
    lead({ published: '2026-10-01' }),
    lead({ url: 'https://a.tn/seen%20one' }),
    lead({ title: 'النتائج النهائية لمناظرة STEG' }),
    lead({ title: 'كل مناظرات البلديات المفتوحة حاليا' }),
    lead({ title: 'أخبار عامة' }),
  ];
  assert.deepEqual(findNew(skipped, [], ['https://a.tn/seen one'], today), []);
  assert.equal(findNew([lead({ closes: today })], [], [], today).length, 1);
});

test('leaves out a concours that is on the site, but only when sure', () => {
  const title = 'مناظرة الشركة التونسية لصناعات التكرير';
  const same = lead({ title, posts: 29, url: 'https://www.concouret.tn/stir.html' });
  assert.deepEqual(findNew([same], [stir], [], today), []);
  assert.deepEqual(findNew([lead({ title, url: 'https://www.kedma.tn/2026/12/concours STIR 2026.html' })], [stir], [], today), []);

  assert.equal(findNew([{ ...same, posts: undefined }], [stir], [], today)[0]?.maybe, 'stir-2026');
  const other = { ...stir, id: 'other', organisation: 'الشركة التونسية للكهرباء والتكرير', urls: [] };
  assert.equal(findNew([{ ...same, posts: undefined }], [other, stir], [], today)[0]?.maybe, 'stir-2026');
  assert.equal(findNew([{ ...same, posts: 12 }], [stir], [], today)[0]?.maybe, undefined);
  assert.equal(findNew([{ ...same, closes: '2027-03-01' }], [stir], [], today).length, 1);
});

test('puts the same concours from two websites on one line', () => {
  const found = findNew(
    [lead({ posts: 65, closes: '2027-01-21' }), lead({ posts: 65, url: 'https://b.tn/1', source: 'B' }), lead({ posts: 40, url: 'https://c.tn/1', source: 'C' })],
    [], [], today,
  );
  assert.deepEqual(found.map((f) => f.leads.length), [2, 1]);
  // Two entries on one website are two concours, even when they look alike.
  assert.equal(findNew([lead({ posts: 6 }), lead({ posts: 6, url: 'https://a.tn/2' })], [], [], today).length, 2);
});

test('what one website says about a concours applies to the others', () => {
  const other = lead({ posts: 65, url: 'https://b.tn/1', source: 'B' });
  assert.deepEqual(findNew([lead({ posts: 65, closes: '2026-12-21' }), other], [], [], today), []);
  assert.deepEqual(findNew([lead({ posts: 65 }), other], [], ['https://a.tn/1'], today), []);
});

test('a title from another website cannot add links or mentions', () => {
  const body = issueBody([{ leads: [lead({ title: 'مناظرة [x](https://evil.example) @someone <img src=x>' })] }], 'https://s/');
  assert.ok(!body.includes('](https://evil.example)'));
  assert.ok(!body.includes('@someone'));
  assert.ok(!body.includes('<img'));
});
