(function () {
  'use strict';
  var C = window.BOOKING, $ = function (id) { return document.getElementById(id); };
  var T = {
    en: { s1: '1. Choose a service', s2: '2. Choose a day', s3: 'Time', s4: '3. Your details', none: 'No free times on this day.', name: 'Name', phone: 'Phone (optional)', notes: 'Notes (optional)', send: 'Send request on WhatsApp', mail: 'Send by email', confirm: 'This sends a request. We will reply to confirm your time.', pick: 'Pick a service, day and time.', min: 'min', staff: 'With (optional)', any: 'Anyone free', ics: 'Add to my calendar', openNow: 'Open now until {t}', opens: 'Opens today at {t}', opensTomorrow: 'Opens tomorrow at {t}', opensOn: 'Opens {d} at {t}', map: 'Directions', total: 'Total: {m} min · {c} {p}', several: 'You can pick more than one service.' },
    ar: { s1: '١. اختر الخدمة', s2: '٢. اختر اليوم', s3: 'الوقت', s4: '٣. بياناتك', none: 'لا توجد أوقات متاحة في هذا اليوم.', name: 'الاسم', phone: 'الهاتف (اختياري)', notes: 'ملاحظات (اختياري)', send: 'أرسل الطلب عبر واتساب', mail: 'أرسل بالبريد', confirm: 'هذا طلب حجز، وسنرد عليك لتأكيد الموعد.', pick: 'اختر الخدمة واليوم والوقت.', min: 'دقيقة', staff: 'مع (اختياري)', any: 'أي شخص متاح', ics: 'أضف إلى تقويمي', openNow: 'مفتوح الآن حتى {t}', opens: 'يفتح اليوم الساعة {t}', opensTomorrow: 'يفتح غدًا الساعة {t}', opensOn: 'يفتح {d} الساعة {t}', map: 'الاتجاهات', total: 'المجموع: {m} دقيقة · {c} {p}', several: 'يمكنك اختيار أكثر من خدمة.' }
  };
  var lang = (navigator.language || '').slice(0, 2) === 'ar' ? 'ar' : 'en', sel = { services: [C.services[0]], service: C.services[0], date: null, time: null, staff: '' };
  function fmt(s, o) { return s.replace(/\{(\w+)\}/g, function (_, k) { return o[k]; }); }
  try { var me = JSON.parse(localStorage.getItem('arp-me') || '{}'); if (me.name) document.getElementById('name').value = me.name; if (me.phone) document.getElementById('phone').value = me.phone; } catch (_) {}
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
      var l = el('label'), r = el('input'); r.type = 'checkbox'; r.name = 'svc'; r.value = s.id; r.checked = sel.services.indexOf(s) !== -1;
      r.onchange = function () {
        if (r.checked) sel.services.push(s); else sel.services = sel.services.filter(function (x) { return x !== s; });
        if (!sel.services.length) sel.services = [s];
        sel.services.sort(function (a, b) { return C.services.indexOf(a) - C.services.indexOf(b); });
        sel.service = Slots.combine(sel.services); sel.time = null; render();
      };
      var left = el('span'); left.appendChild(r); left.appendChild(document.createTextNode(' ' + (s[lang] || s.en)));
      l.appendChild(left); l.appendChild(el('span', s.minutes + ' ' + t('min') + ' · ' + C.currency + ' ' + s.price)); sv.appendChild(l);
    });
    $('total').textContent = sel.services.length > 1 ? fmt(t('total'), { m: sel.service.minutes, c: C.currency, p: sel.service.price }) : t('several');
    var st = Slots.openStatus(C, new Date()), dn;
    if (st.open) $('status').textContent = fmt(t('openNow'), { t: st.until });
    else if (st.next) {
      dn = st.date ? new Date(+st.date.slice(0, 4), +st.date.slice(5, 7) - 1, +st.date.slice(8)).toLocaleDateString(lang === 'ar' ? 'ar' : 'en-GB', { weekday: 'long' }) : '';
      $('status').textContent = fmt(t(st.day === 0 ? 'opens' : st.day === 1 ? 'opensTomorrow' : 'opensOn'), { t: st.next, d: dn });
    } else $('status').textContent = '';
    $('status').className = 'status ' + (st.open ? 'on' : 'off');
    $('addr').hidden = !C.address; $('addrText').textContent = C.address || '';
    $('mapLink').hidden = !C.mapUrl && !C.address;
    $('mapLink').href = /^https:\/\//.test(C.mapUrl || '') ? C.mapUrl : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(C.address || '');
    var sw = $('staffWrap'), ss = $('staff');
    sw.hidden = !(C.staff && C.staff.length > 1);
    if (!sw.hidden && ss.options.length !== C.staff.length) {
      ss.innerHTML = ''; C.staff.forEach(function (n, i) { var o = el('option', i === 0 ? t('any') : n); o.value = i === 0 ? '' : n; ss.appendChild(o); });
    } else if (!sw.hidden) ss.options[0].textContent = t('any');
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
    var req = { service: sel.service, date: sel.date, time: sel.time, name: $('name').value.trim(), phone: $('phone').value.trim(), notes: $('notes').value.trim(), staff: $('staff').value };
    var msg = ready ? Slots.message(C, req, lang) : '';
    $('ics').hidden = !ready; lastReq = ready ? req : null;
    try { localStorage.setItem('arp-me', JSON.stringify({ name: $('name').value.trim(), phone: $('phone').value.trim() })); } catch (_) {}
    $('summary').textContent = msg || t('pick');
    $('send').href = ready ? 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(msg) : '#';
    $('send').setAttribute('aria-disabled', !ready); $('send').style.opacity = ready ? 1 : 0.5;
    $('mail').hidden = !C.email; if (C.email) $('mail').href = 'mailto:' + C.email + '?subject=' + encodeURIComponent('Appointment request') + '&body=' + encodeURIComponent(msg);
  }
  $('send').addEventListener('click', function (e) { if ($('send').getAttribute('aria-disabled') === 'true') e.preventDefault(); });
  var lastReq = null;
  ['name', 'phone', 'notes'].forEach(function (id) { $(id).addEventListener('input', summary); });
  $('staff').addEventListener('change', summary);
  $('ics').onclick = function () {
    if (!lastReq) return;
    var a = el('a'); a.href = URL.createObjectURL(new Blob([Slots.ics(C, lastReq)], { type: 'text/calendar' })); a.download = 'appointment-' + lastReq.date + '.ics';
    document.body.appendChild(a); a.click(); a.remove();
  };
  $('lang').onclick = function () { lang = lang === 'ar' ? 'en' : 'ar'; render(); };
  render();
})();
