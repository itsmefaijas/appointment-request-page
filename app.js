(function () {
  'use strict';
  var C = window.BOOKING, $ = function (id) { return document.getElementById(id); };
  var T = {
    en: { s1: '1. Choose a service', s2: '2. Choose a day', s3: 'Time', s4: '3. Your details', none: 'No free times on this day.', name: 'Name', phone: 'Phone (optional)', notes: 'Notes (optional)', send: 'Send request on WhatsApp', mail: 'Send by email', confirm: 'This sends a request. We will reply to confirm your time.', pick: 'Pick a service, day and time.', min: 'min' },
    ar: { s1: '١. اختر الخدمة', s2: '٢. اختر اليوم', s3: 'الوقت', s4: '٣. بياناتك', none: 'لا توجد أوقات متاحة في هذا اليوم.', name: 'الاسم', phone: 'الهاتف (اختياري)', notes: 'ملاحظات (اختياري)', send: 'أرسل الطلب عبر واتساب', mail: 'أرسل بالبريد', confirm: 'هذا طلب حجز، وسنرد عليك لتأكيد الموعد.', pick: 'اختر الخدمة واليوم والوقت.', min: 'دقيقة' }
  };
  var lang = (navigator.language || '').slice(0, 2) === 'ar' ? 'ar' : 'en', sel = { service: C.services[0], date: null, time: null };
  function t(k) { return T[lang][k]; }
  function el(tag, text) { var e = document.createElement(tag); if (text != null) e.textContent = text; return e; }
  function dayLabel(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString(lang === 'ar' ? 'ar' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); }
  function render() {
    document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    $('biz').textContent = C.name[lang] || C.name.en; document.title = $('biz').textContent;
    $('lang').textContent = lang === 'ar' ? 'English' : 'العربية';
    document.querySelectorAll('[data-t]').forEach(function (e) { e.textContent = t(e.dataset.t); });
    var sv = $('svc'); sv.innerHTML = '';
    C.services.forEach(function (s) {
      var l = el('label'), r = el('input'); r.type = 'radio'; r.name = 'svc'; r.value = s.id; r.checked = sel.service.id === s.id;
      r.onchange = function () { sel.service = s; sel.time = null; render(); };
      var left = el('span'); left.appendChild(r); left.appendChild(document.createTextNode(' ' + (s[lang] || s.en)));
      l.appendChild(left); l.appendChild(el('span', s.minutes + ' ' + t('min') + ' · ' + C.currency + ' ' + s.price)); sv.appendChild(l);
    });
    var now = new Date(), ds = Slots.days(C, sel.service.minutes, now, 14);
    if (!sel.date || ds.indexOf(sel.date) === -1) sel.date = ds[0] || null;
    var db = $('days'); db.innerHTML = '';
    ds.forEach(function (d) { var b = el('button', dayLabel(d)); b.type = 'button'; b.setAttribute('aria-pressed', d === sel.date); b.onclick = function () { sel.date = d; sel.time = null; render(); }; db.appendChild(b); });
    var tb = $('times'); tb.innerHTML = '';
    var slots = sel.date ? Slots.forDate(C, new Date(+sel.date.slice(0, 4), +sel.date.slice(5, 7) - 1, +sel.date.slice(8)), sel.service.minutes, now) : [];
    if (sel.time && slots.indexOf(sel.time) === -1) sel.time = null;
    slots.forEach(function (s) { var b = el('button', s); b.type = 'button'; b.setAttribute('aria-pressed', s === sel.time); b.onclick = function () { sel.time = s; render(); }; tb.appendChild(b); });
    $('none').hidden = slots.length > 0;
    summary();
  }
  function summary() {
    var ready = sel.service && sel.date && sel.time && $('name').value.trim();
    var msg = ready ? Slots.message(C, { service: sel.service, date: sel.date, time: sel.time, name: $('name').value.trim(), phone: $('phone').value.trim(), notes: $('notes').value.trim() }, lang) : '';
    $('summary').textContent = msg || t('pick');
    $('send').href = ready ? 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(msg) : '#';
    $('send').setAttribute('aria-disabled', !ready); $('send').style.opacity = ready ? 1 : 0.5;
    $('mail').hidden = !C.email; if (C.email) $('mail').href = 'mailto:' + C.email + '?subject=' + encodeURIComponent('Appointment request') + '&body=' + encodeURIComponent(msg);
  }
  $('send').addEventListener('click', function (e) { if ($('send').getAttribute('aria-disabled') === 'true') e.preventDefault(); });
  ['name', 'phone', 'notes'].forEach(function (id) { $(id).addEventListener('input', summary); });
  $('lang').onclick = function () { lang = lang === 'ar' ? 'en' : 'ar'; render(); };
  render();
})();
