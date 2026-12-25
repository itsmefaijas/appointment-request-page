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
      (ar ? 'الاسم: ' : 'Name: ') + req.name + (req.phone ? '\n' + (ar ? 'الهاتف: ' : 'Phone: ') + req.phone : '') + (req.notes ? '\n' + (ar ? 'ملاحظات: ' : 'Notes: ') + req.notes : '');
  }
  return { forDate: forDate, days: days, message: message, ymd: ymd };
});
