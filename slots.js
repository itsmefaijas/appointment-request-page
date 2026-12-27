/* Free slot calculation. Browser: window.Slots. Node: require('./slots.js'). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Slots = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  function m(t) { var p = t.split(':'); return +p[0] * 60 + +p[1]; }
  function hhmm(x) { return String(Math.floor(x / 60)).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0'); }
  function ymd(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  /**
   * Start times on a date where a service of `minutes` fits inside an opening block.
   * now: Date (slots before now + leadMinutes are hidden). Dates are local.
   */
  function forDate(cfg, date, minutes, now) {
    var key = ymd(date);
    if ((cfg.closedDates || []).indexOf(key) !== -1) return [];
    var blocks = cfg.hours[date.getDay()] || [], step = cfg.slotStepMinutes || 30, out = [];
    var earliest = -1;
    if (now && ymd(now) === key) earliest = now.getHours() * 60 + now.getMinutes() + (cfg.leadMinutes || 0);
    else if (now && date < new Date(now.getFullYear(), now.getMonth(), now.getDate())) return [];
    blocks.forEach(function (b) {
      for (var t = m(b[0]); t + minutes <= m(b[1]); t += step) if (t >= earliest) out.push(hhmm(t));
    });
    return out;
  }
  /** Next `n` days that have at least one slot. */
  function days(cfg, minutes, now, n) {
    var out = [], d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    for (var i = 0; i < (cfg.daysAhead || 14) && out.length < (n || 14); i++) {
      var day = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i);
      if (forDate(cfg, day, minutes, now).length) out.push(ymd(day));
    }
    return out;
  }
  function message(cfg, req, lang) {
    var s = req.service, ar = lang === 'ar';
    return (ar ? 'طلب موعد' : 'Appointment request') + ' · ' + (cfg.name[lang] || cfg.name.en) + '\n' +
      (ar ? 'الخدمة: ' : 'Service: ') + (s[lang] || s.en) + ' (' + s.minutes + (ar ? ' دقيقة' : ' min') + ', ' + cfg.currency + ' ' + s.price + ')\n' +
      (ar ? 'التاريخ: ' : 'Date: ') + req.date + '\n' + (ar ? 'الوقت: ' : 'Time: ') + req.time + '\n' +
      (ar ? 'الاسم: ' : 'Name: ') + req.name + (req.phone ? '\n' + (ar ? 'الهاتف: ' : 'Phone: ') + req.phone : '') + (req.staff ? '\n' + (ar ? 'مع: ' : 'With: ') + req.staff : '') + (req.notes ? '\n' + (ar ? 'ملاحظات: ' : 'Notes: ') + req.notes : '');
  }

  /** Several chosen services as one booking: names joined, minutes and prices added. */
  function combine(list) {
    list = (list || []).filter(Boolean);
    if (!list.length) return null;
    if (list.length === 1) return list[0];
    var price = list.reduce(function (t, x) { return t + Number(x.price || 0); }, 0);
    return {
      id: list.map(function (x) { return x.id; }).join('+'),
      en: list.map(function (x) { return x.en; }).join(' + '),
      ar: list.map(function (x) { return x.ar || x.en; }).join(' + '),
      minutes: list.reduce(function (t, x) { return t + Number(x.minutes || 0); }, 0),
      price: Math.round(price * 1000) / 1000
    };
  }

  /** "Open now" or when it opens next, from the weekly hours. */
  function openStatus(cfg, now) {
    var key = ymd(now), mins = now.getHours() * 60 + now.getMinutes();
    var closedToday = (cfg.closedDates || []).indexOf(key) !== -1;
    var today = closedToday ? [] : (cfg.hours[now.getDay()] || []);
    for (var i = 0; i < today.length; i++) if (mins >= m(today[i][0]) && mins < m(today[i][1])) return { open: true, until: today[i][1] };
    for (var j = 0; j < today.length; j++) if (m(today[j][0]) > mins) return { open: false, next: today[j][0], day: 0 };
    for (var d = 1; d <= 7; d++) {
      var day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d);
      if ((cfg.closedDates || []).indexOf(ymd(day)) !== -1) continue;
      var b = cfg.hours[day.getDay()] || [];
      if (b.length) return { open: false, next: b[0][0], day: d, date: ymd(day) };
    }
    return { open: false };
  }

  /** Calendar file so the customer can keep a reminder of the requested time. */
  function ics(cfg, req) {
    var p = req.date.split('-'), t = req.time.split(':');
    var start = new Date(+p[0], +p[1] - 1, +p[2], +t[0], +t[1]), end = new Date(start.getTime() + req.service.minutes * 60000);
    function f(d) { return ymd(d).replace(/-/g, '') + 'T' + String(d.getHours()).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0') + '00'; }
    function e(v) { return String(v || '').replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n'); }
    var name = cfg.name.en || '';
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//appointment-request-page//EN', 'BEGIN:VEVENT',
      'UID:' + f(start) + '-' + String(req.service.id).replace(/[^\w+-]/g, '') + '@appointment-request-page',
      'DTSTAMP:' + f(new Date()), 'DTSTART:' + f(start), 'DTEND:' + f(end),
      'SUMMARY:' + e(req.service.en + ' at ' + name + ' (request)'),
      'DESCRIPTION:' + e('Requested time. Wait for the business to confirm on WhatsApp.' + (req.staff ? ' With: ' + req.staff : '')),
      cfg.address ? 'LOCATION:' + e(cfg.address) : null,
      'END:VEVENT', 'END:VCALENDAR'].filter(Boolean).join('\r\n') + '\r\n';
  }

  return { forDate: forDate, days: days, message: message, ymd: ymd, combine: combine, openStatus: openStatus, ics: ics };
});
