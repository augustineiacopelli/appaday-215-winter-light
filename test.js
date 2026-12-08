'use strict';
// Winter Light calculation tests. Run: node test.js [path/to/index.html]
var fs = require('fs'), vm = require('vm'), assert = require('assert'), path = require('path');
var file = process.argv[2] || path.join(__dirname, 'index.html');
var html = fs.readFileSync(file, 'utf8');
var a = html.indexOf('/* CALC-START */'), b = html.indexOf('/* CALC-END */');
assert(a > 0 && b > a, 'CALC markers found');
var ctx = vm.createContext({});
vm.runInContext(html.slice(a, b) + '\nthis.SUN = SUN; this.LIGHT = LIGHT;', ctx);
var SUN = ctx.SUN, LIGHT = ctx.LIGHT;
var W = [37.6872, -97.3301], NY = [40.7128, -74.0060], UT = [71.29, -156.79];
var n = 0;
function t(name, fn) { fn(); n++; console.log('ok ' + n + ' ' + name); }
function mins(d) { return d.getTime() / 60000; }
function utc(s) { return new Date(s + ':00Z').getTime() / 60000; }
function day(y, m, d) { return new Date(y, m - 1, d); }
function near(x, y, tol, label) { assert(Math.abs(x - y) <= tol, (label || '') + ' got ' + x + ' want ' + y + ' +/- ' + tol); }

t('Wichita 2026-12-21 sunrise 07:40:50 CST, sunset 17:14:13 CST, daylight 573.4 (PyEphem)', function () {
  var r = SUN.dayTimes(day(2026, 12, 21), W[0], W[1]);
  near(mins(r.sunrise), utc('2026-12-21T13:40') + 49 / 60, 1, 'sunrise');
  near(mins(r.sunset), utc('2026-12-21T23:14') + 13 / 60, 1, 'sunset');
  near(r.daylightMin, 573.4, 1, 'daylight');
  assert.strictEqual(r.polar, null);
});
t('Wichita 2026-12-22 daylight 573.4, delta from the 21st positive and under 90 s', function () {
  var a1 = SUN.dayTimes(day(2026, 12, 21), W[0], W[1]), b1 = SUN.dayTimes(day(2026, 12, 22), W[0], W[1]);
  near(b1.daylightMin, 573.4, 1);
  var ds = (b1.daylightMin - a1.daylightMin) * 60;
  assert(ds > 0 && ds < 90, 'delta seconds ' + ds);
});
t('Wichita 2027-03-20 daylight 728.1 (PyEphem)', function () {
  near(SUN.dayTimes(day(2027, 3, 20), W[0], W[1]).daylightMin, 728.1, 1);
});
t('New York 2026-12-21 daylight 555.3, sunrise 07:16:34 EST, sunset 16:31:49 EST (PyEphem)', function () {
  var r = SUN.dayTimes(day(2026, 12, 21), NY[0], NY[1]);
  near(r.daylightMin, 555.3, 1, 'daylight');
  near(mins(r.sunrise), utc('2026-12-21T12:16') + 34 / 60, 1, 'sunrise');
  near(mins(r.sunset), utc('2026-12-21T21:31') + 49 / 60, 1, 'sunset');
});
t('Utqiagvik polar night on 2026-12-21 and polar day on 2027-06-21', function () {
  var n1 = SUN.dayTimes(day(2026, 12, 21), UT[0], UT[1]);
  assert.strictEqual(n1.polar, 'night'); assert.strictEqual(n1.daylightMin, 0); assert.strictEqual(n1.sunrise, null);
  var d1 = SUN.dayTimes(day(2027, 6, 21), UT[0], UT[1]);
  assert.strictEqual(d1.polar, 'day'); assert.strictEqual(d1.daylightMin, 1440); assert.strictEqual(d1.sunset, null);
  assert.strictEqual(SUN.lightWindow(day(2026, 12, 21), UT[0], UT[1], 15), null);
});
t('altitude at Wichita solar noon on 2026-12-21 is 28.9 +/- 0.3', function () {
  var r = SUN.dayTimes(day(2026, 12, 21), W[0], W[1]);
  near(SUN.altitude(r.noon, W[0], W[1]), 28.9, 0.3);
});
t('lightWindow: threshold 15 centered on noon, threshold 35 is lowSun', function () {
  var r = SUN.dayTimes(day(2026, 12, 21), W[0], W[1]);
  var w = SUN.lightWindow(day(2026, 12, 21), W[0], W[1], 15);
  assert(w && !w.lowSun);
  near((mins(w.start) + mins(w.end)) / 2, mins(r.noon), 10, 'center');
  assert(mins(w.end) - mins(w.start) > 300 && mins(w.end) - mins(w.start) < 420, 'length');
  var lo = SUN.lightWindow(day(2026, 12, 21), W[0], W[1], 35);
  assert(lo && lo.lowSun === true);
  near(mins(lo.end) - mins(lo.start), 180, 1);
});
t('solsticeInfo: countdown on 2026-12-08, gained on 2027-01-21, southern uses June', function () {
  var c = SUN.solsticeInfo(new Date(2026, 11, 8, 12), 37.69);
  assert.strictEqual(c.mode, 'countdown'); near(c.days, 13, 1);
  var g = SUN.solsticeInfo(new Date(2027, 0, 21, 12), 37.69);
  assert.strictEqual(g.mode, 'gained');
  var gained = SUN.gainedSince(g, new Date(2027, 0, 21, 12), W[0], W[1]);
  assert(gained > 15 && gained < 45, 'gained ' + gained);
  assert(g.nextEquinox > new Date(2027, 0, 21) && g.daysToEquinox > 50);
  var s = SUN.solsticeInfo(new Date(2026, 5, 10, 12), -33.9);
  assert.strictEqual(s.mode, 'countdown'); near(s.days, 11, 2);
  var late = SUN.solsticeInfo(new Date(2027, 7, 1, 12), 37.69);
  assert.strictEqual(late.mode, 'countdown');
});
t('computed season instants agree with the hardcoded table within 20 minutes', function () {
  ['mar', 'jun', 'dec'].forEach(function (k) {
    [2026, 2027, 2028].forEach(function (y) {
      near(SUN.computeEvent(y, k).getTime() / 60000, SUN.seasonEvent(y, k).getTime() / 60000, 20, k + y);
    });
  });
});
t('yearCurve(2027): 365 values, minimum near Dec 21, maximum near Jun 21', function () {
  var c = SUN.yearCurve(2027, W[0], W[1]);
  assert.strictEqual(c.length, 365);
  var mi = c.indexOf(Math.min.apply(null, c)), ma = c.indexOf(Math.max.apply(null, c));
  assert(mi >= 353 && mi <= 362, 'min idx ' + mi);
  assert(ma >= 165 && ma <= 176, 'max idx ' + ma);
  assert.strictEqual(SUN.yearCurve(2028, W[0], W[1]).length, 366);
});
t('streak: run, today unmet, gap reset; weekRing caps at 1', function () {
  var T = '2026-12-10';
  function L(d, m, k) { return { d: d, ts: 0, kind: k || 'out', min: m }; }
  var logs = [L('2026-12-10', 20), L('2026-12-09', 25), L('2026-12-08', 20)];
  assert.strictEqual(LIGHT.streak(logs, 20, T), 3);
  assert.strictEqual(LIGHT.streak([L('2026-12-10', 5), L('2026-12-09', 25), L('2026-12-08', 20)], 20, T), 2);
  assert.strictEqual(LIGHT.streak([L('2026-12-09', 25), L('2026-12-07', 25)], 20, T), 1);
  assert.strictEqual(LIGHT.streak([L('2026-12-07', 25)], 20, T), 0);
  assert.strictEqual(LIGHT.streak([L('2026-12-10', 30, 'box'), L('2026-12-10', 10)], 20, T), 0);
  var r = LIGHT.weekRing([L('2026-12-07', 60), L('2026-12-08', 10), L('2026-12-10', 20)], 20, T);
  assert.strictEqual(r.length, 7); assert.strictEqual(r[0], 1); assert.strictEqual(r[1], 0.5); assert.strictEqual(r[3], 1); assert.strictEqual(r[6], 0);
  assert.strictEqual(LIGHT.addDays('2026-12-31', 1), '2027-01-01');
  assert(LIGHT.inMorningWindow(new Date(2026, 11, 10, 8, 30).getTime(), '07:00'));
  assert(!LIGHT.inMorningWindow(new Date(2026, 11, 10, 10, 30).getTime(), '07:00'));
  assert(!LIGHT.inMorningWindow(new Date(2026, 11, 10, 6, 30).getTime(), '07:00'));
});
console.log('All ' + n + ' test groups passed');
