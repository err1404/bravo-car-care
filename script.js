const WEB_APP_URL = 'WEB_APP_URL_HERE';

(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var fmt = function (n) { return Number(n).toLocaleString('ru-RU'); };

  var burger = $('.burger');
  var nav = $('#nav');
  var mqDesktop = window.matchMedia('(min-width:64em)');

  function setMenu(open, returnFocus) {
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    if (!open && returnFocus) burger.focus();
  }

  burger.addEventListener('click', function () {
    setMenu(burger.getAttribute('aria-expanded') !== 'true', false);
  });
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) setMenu(false, false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') setMenu(false, true);
  });
  document.addEventListener('click', function (e) {
    if (burger.getAttribute('aria-expanded') !== 'true') return;
    if (!nav.contains(e.target) && !burger.contains(e.target)) setMenu(false, false);
  });
  if (mqDesktop.addEventListener) {
    mqDesktop.addEventListener('change', function () {
      if (mqDesktop.matches) setMenu(false, false);
    });
  }

  var calcForm = $('#calc-form');
  var sumCount = $('#sum-count');
  var sumList = $('#sum-list');
  var sumEmpty = $('#sum-empty');
  var sumTotal = $('#sum-total');
  var sumClear = $('#sum-clear');
  var svcSelect = $('#f-service');
  var calcEcho = $('#calc-echo');
  var echoBody = $('#echo-body');
  var calcHidden = $('#f-calc');
  var items = [];
  var byId = {};

  function priceLabel(it) {
    if (it.from) return 'от ' + fmt(it.min) + ' \u20bd';
    if (it.min === it.max) return fmt(it.min) + ' \u20bd';
    return fmt(it.min) + '\u2013' + fmt(it.max) + ' \u20bd';
  }

  var optPlaceholder = document.createElement('option');
  optPlaceholder.value = '';
  optPlaceholder.textContent = 'Выберите услугу';
  svcSelect.appendChild(optPlaceholder);

  var optMulti = document.createElement('option');
  optMulti.value = '__calc';
  optMulti.textContent = 'Работы из калькулятора';
  optMulti.hidden = true;
  svcSelect.appendChild(optMulti);

  $$('#prices .cat').forEach(function (cat) {
    var title = $('.cat-title', cat).textContent.trim();
    var fs = document.createElement('fieldset');
    var leg = document.createElement('legend');
    leg.textContent = title;
    fs.appendChild(leg);

    var og = document.createElement('optgroup');
    og.label = title;

    $$('.row', cat).forEach(function (row) {
      var id = row.getAttribute('data-id');
      var min = Number(row.getAttribute('data-min'));
      var max = Number(row.getAttribute('data-max'));
      var from = row.getAttribute('data-from') === '1';
      var name = row.getAttribute('data-label') || $('.name', row).textContent.trim();
      var shortName = $('.name', row).textContent.trim();
      var it = { id: id, cat: title, name: name, shortName: shortName, min: min, max: max, from: from };
      items.push(it);
      byId[id] = it;

      var cbId = 'cb-' + id;
      var lab = document.createElement('label');
      lab.className = 'opt';
      lab.htmlFor = cbId;

      var cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.id = cbId;
      cb.value = id;
      it.cb = cb;

      var sName = document.createElement('span');
      sName.className = 'opt-name';
      sName.textContent = shortName;

      var sPrice = document.createElement('span');
      sPrice.className = 'opt-price';
      sPrice.textContent = priceLabel(it);

      lab.appendChild(cb);
      lab.appendChild(sName);
      lab.appendChild(sPrice);
      fs.appendChild(lab);

      var opt = document.createElement('option');
      opt.value = id;
      opt.textContent = name + ' (' + priceLabel(it) + ')';
      og.appendChild(opt);
    });

    calcForm.appendChild(fs);
    svcSelect.appendChild(og);
  });

  var optOther = document.createElement('option');
  optOther.value = '__other';
  optOther.textContent = 'Другое, опишу в комментарии';
  svcSelect.appendChild(optOther);

  function renderCalc(fromSelect) {
    var chosen = items.filter(function (it) { return it.cb.checked; });
    sumCount.textContent = 'Выбрано работ: ' + chosen.length;
    sumList.innerHTML = '';
    sumEmpty.hidden = chosen.length > 0;

    if (!chosen.length) {
      sumTotal.textContent = '0 \u20bd';
      calcHidden.value = '';
      calcEcho.hidden = true;
      echoBody.textContent = '';
      optMulti.hidden = true;
      if (!fromSelect && svcSelect.value === '__calc') svcSelect.value = '';
      return;
    }

    var minSum = 0;
    var maxSum = 0;
    var hasFrom = false;
    chosen.forEach(function (it) {
      minSum += it.min;
      maxSum += it.max;
      if (it.from) hasFrom = true;

      var li = document.createElement('li');
      var sp1 = document.createElement('span');
      var sp2 = document.createElement('span');
      sp1.textContent = it.name;
      sp2.textContent = priceLabel(it);
      li.appendChild(sp1);
      li.appendChild(sp2);
      sumList.appendChild(li);
    });

    var totalStr;
    if (hasFrom) totalStr = 'от ' + fmt(minSum) + ' \u20bd';
    else if (minSum === maxSum) totalStr = fmt(minSum) + ' \u20bd';
    else totalStr = fmt(minSum) + '\u2013' + fmt(maxSum) + ' \u20bd';

    sumTotal.textContent = totalStr;
    var lines = chosen.map(function (it) { return it.name + ' (' + priceLabel(it) + ')'; });
    var summaryText = lines.join('; ') + '. Итого: ' + totalStr;
    calcHidden.value = summaryText;
    calcEcho.hidden = false;
    echoBody.textContent = lines.join('\n') + '\nИтого: ' + totalStr;

    if (!fromSelect) {
      if (chosen.length === 1) {
        optMulti.hidden = true;
        svcSelect.value = chosen[0].id;
      } else {
        optMulti.hidden = false;
        svcSelect.value = '__calc';
      }
    }
  }

  calcForm.addEventListener('change', function () { renderCalc(false); });
  calcForm.addEventListener('submit', function (e) { e.preventDefault(); });
  sumClear.addEventListener('click', function () {
    items.forEach(function (it) { it.cb.checked = false; });
    if (svcSelect.value !== '__other') svcSelect.value = '';
    renderCalc(false);
  });

  svcSelect.addEventListener('change', function () {
    var v = svcSelect.value;
    if (v === '__calc') return;
    items.forEach(function (it) { it.cb.checked = (it.id === v); });
    optMulti.hidden = true;
    renderCalc(true);
  });

  renderCalc(false);

  var bookForm = $('#book-form');
  var nameI = $('#f-name');
  var phoneI = $('#f-phone');
  var dateI = $('#f-date');
  var timeI = $('#f-time');
  var commentI = $('#f-comment');
  var siteI = $('#f-site');
  var submitBtn = $('#f-submit');
  var statusEl = $('#f-status');

  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function todayIso() {
    var d = new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }
  dateI.min = todayIso();

  function formatPhone(raw) {
    var d = raw.replace(/\D/g, '');
    if (d.charAt(0) === '7' || d.charAt(0) === '8') d = d.slice(1);
    d = d.slice(0, 10);
    if (!d.length) return '';
    var out = '+7 (' + d.slice(0, 3);
    if (d.length >= 3) out += ')';
    if (d.length > 3) out += ' ' + d.slice(3, 6);
    if (d.length > 6) out += '-' + d.slice(6, 8);
    if (d.length > 8) out += '-' + d.slice(8, 10);
    return out;
  }

  phoneI.addEventListener('input', function () {
    phoneI.value = formatPhone(phoneI.value);
  });
  phoneI.addEventListener('focus', function () {
    if (!phoneI.value) phoneI.value = '+7 (';
  });
  phoneI.addEventListener('blur', function () {
    if (phoneI.value === '+7 (') phoneI.value = '';
  });

  function setErr(input, errId, msg) {
    var el = $('#' + errId);
    el.textContent = msg || '';
    if (msg) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
    return !msg;
  }

  function validate() {
    var bad = [];
    var today = todayIso();
    if (!setErr(nameI, 'e-name', nameI.value.trim().length < 2 ? 'Укажите имя, минимум 2 буквы.' : '')) bad.push(nameI);
    if (!setErr(phoneI, 'e-phone', /^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/.test(phoneI.value) ? '' : 'Введите номер полностью: +7 (000) 000-00-00.')) bad.push(phoneI);
    if (!setErr(svcSelect, 'e-service', svcSelect.value ? '' : 'Выберите услугу или отметьте работы в калькуляторе.')) bad.push(svcSelect);

    var dm = '';
    if (!dateI.value) dm = 'Выберите дату.';
    else if (dateI.value < today) dm = 'Дата уже прошла.';
    if (!setErr(dateI, 'e-date', dm)) bad.push(dateI);

    var tm = '';
    if (!timeI.value) tm = 'Выберите время.';
    else if (timeI.value < '09:00' || timeI.value > '21:30') tm = 'Центр работает с 09:00 до 21:30.';
    else if (dateI.value === today) {
      var now = new Date();
      var cur = pad2(now.getHours()) + ':' + pad2(now.getMinutes());
      if (timeI.value < cur) tm = 'Это время сегодня уже прошло.';
    }
    if (!setErr(timeI, 'e-time', tm)) bad.push(timeI);
    return bad;
  }

  [
    [nameI, 'e-name'],
    [phoneI, 'e-phone'],
    [svcSelect, 'e-service'],
    [dateI, 'e-date'],
    [timeI, 'e-time']
  ].forEach(function (pair) {
    pair[0].addEventListener('input', function () {
      if (pair[0].getAttribute('aria-invalid')) setErr(pair[0], pair[1], '');
    });
    pair[0].addEventListener('change', function () {
      if (pair[0].getAttribute('aria-invalid')) setErr(pair[0], pair[1], '');
    });
  });

  function setStatus(kind, text) {
    statusEl.className = 'status' + (kind ? ' ' + kind : '');
    statusEl.textContent = text;
  }

  bookForm.addEventListener('submit', function (e) {
    e.preventDefault();
    setStatus('', '');
    if (siteI.value) {
      setStatus('ok', 'Заявка отправлена.');
      return;
    }
    var bad = validate();
    if (bad.length) {
      bad[0].focus();
      setStatus('bad', 'Проверьте отмеченные поля.');
      return;
    }
    if (WEB_APP_URL === 'WEB_APP_URL_HERE') {
      setStatus('bad', 'Приём заявок не подключён. Позвоните: +7 999 450-95-07.');
      return;
    }

    var svcLabel = '';
    if (svcSelect.value === '__calc') svcLabel = 'Работы из калькулятора';
    else if (svcSelect.value === '__other') svcLabel = 'Другое (см. комментарий)';
    else if (byId[svcSelect.value]) svcLabel = byId[svcSelect.value].name;
    else svcLabel = svcSelect.options[svcSelect.selectedIndex].textContent;

    var payload = {
      site: 'Bravo Car Care, Новосибирск',
      name: nameI.value.trim(),
      phone: phoneI.value,
      service: svcLabel,
      date: dateI.value,
      time: timeI.value,
      calc: calcHidden.value,
      comment: commentI.value.trim(),
      website: siteI.value,
      sentAt: new Date().toISOString()
    };

    submitBtn.disabled = true;
    var origText = submitBtn.textContent;
    submitBtn.textContent = 'Отправляем...';

    fetch(WEB_APP_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    }).then(function () {
      setStatus('ok', 'Заявка отправлена. Администратор свяжется и подтвердит запись.');
      bookForm.reset();
      items.forEach(function (it) { it.cb.checked = false; });
      renderCalc(false);
      statusEl.focus();
    }).catch(function () {
      setStatus('bad', 'Не удалось отправить: нет связи. Попробуйте снова или позвоните +7 999 450-95-07.');
    }).then(function () {
      submitBtn.disabled = false;
      submitBtn.textContent = origText;
    });
  });
})();
