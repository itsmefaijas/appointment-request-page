const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('vm'), fs = require('fs');
const box = { window: {} }; vm.runInNewContext(fs.readFileSync(__dirname + '/../config.js', 'utf8'), box);
const cfg = box.window.BOOKING;
const S = require('../slots.js');

test('slots fit inside opening blocks', () => {
  const sun = new Date(2027, 0, 3); // Sunday
  const s = S.forDate(cfg, sun, 60, new Date(2027, 0, 1, 8));
  assert.equal(s[0], '09:00');
  assert.ok(s.includes('12:00') && !s.includes('12:30'));
  assert.ok(s.includes('16:00') && s.includes('20:00') && !s.includes('20:30'));
});

test('lead time hides early slots today; past days are empty', () => {
  const now = new Date(2027, 0, 3, 10, 10);
  const s = S.forDate(cfg, new Date(2027, 0, 3), 30, now);
  assert.equal(s[0], '11:30');
  assert.deepEqual(S.forDate(cfg, new Date(2027, 0, 2), 30, now), []);
});

test('Friday only evening, closed dates, long service', () => {
  assert.equal(S.forDate(cfg, new Date(2027, 0, 8), 30, new Date(2027, 0, 1))[0], '16:00');
  const c2 = Object.assign({}, cfg, { closedDates: ['2027-01-03'] });
  assert.deepEqual(S.forDate(c2, new Date(2027, 0, 3), 30, new Date(2027, 0, 1)), []);
  assert.ok(!S.forDate(cfg, new Date(2027, 0, 3), 90, new Date(2027, 0, 1)).includes('12:00'));
});

test('days and message', () => {
  const d = S.days(cfg, 60, new Date(2027, 0, 1, 23, 30), 5);
  assert.equal(d.length, 5);
  assert.equal(d[0], '2027-01-02');
  const msg = S.message(cfg, { service: cfg.services[0], date: '2027-01-03', time: '09:00', name: 'Sara' }, 'en');
  assert.match(msg, /Service: Haircut and styling \(60 min, OMR 8\)/);
  assert.match(S.message(cfg, { service: cfg.services[1], date: 'x', time: 'y', name: 'A' }, 'ar'), /حناء/);
});

test('several services become one booking', () => {
  const c = S.combine([cfg.services[0], cfg.services[2]]);
  assert.equal(c.minutes, 90); assert.equal(c.price, 13); assert.equal(c.en, 'Haircut and styling + Manicure');
  assert.equal(S.combine([cfg.services[1]]), cfg.services[1]);
  assert.equal(S.combine([]), null);
});

test('open status says open now or when it opens', () => {
  assert.deepEqual(S.openStatus(cfg, new Date(2027, 0, 3, 10, 0)), { open: true, until: '13:00' });
  assert.deepEqual(S.openStatus(cfg, new Date(2027, 0, 3, 14, 0)), { open: false, next: '16:00', day: 0 });
  const late = S.openStatus(cfg, new Date(2027, 0, 7, 23, 0)); // Thursday night, Friday opens 16:00
  assert.equal(late.next, '16:00'); assert.equal(late.day, 1);
});

test('calendar file and staff line', () => {
  const req = { service: cfg.services[0], date: '2027-01-03', time: '09:30', name: 'Sara', staff: 'Noor' };
  const f = S.ics(cfg, req);
  assert.ok(f.includes('DTSTART:20270103T093000') && f.includes('DTEND:20270103T103000'));
  assert.ok(f.includes('With: Noor'));
  assert.match(S.message(cfg, req, 'en'), /With: Noor/);
});
