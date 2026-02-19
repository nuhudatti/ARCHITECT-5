/**
 * ARCHITECT // 5 — Mission 5: Forms · Protocol Console.
 * Build a production-grade support request form: semantics, validation, accessibility, order.
 */
(function () {
  var CONFIG = window.ARCHITECT_CONFIG;
  var STORAGE = window.ARCHITECT_STORAGE;
  var FORM = window.ARCHITECT_FORM;

  var CONTRACT_KEY = 'architect5_mission5_contract_v1';
  var CONTRACT_SETS = [
    {
      legend: 'Support request',
      nameLabel: 'Full name',
      emailLabel: 'Email',
      emailHelp: 'We will never share your email.',
      messageLabel: 'Message',
      buttonText: 'Send',
    },
    {
      legend: 'Incident report',
      nameLabel: 'Your name',
      emailLabel: 'Work email',
      emailHelp: 'Reply target: within 24 hours.',
      messageLabel: 'What happened?',
      buttonText: 'Transmit',
    },
    {
      legend: 'Feedback packet',
      nameLabel: 'Display name',
      emailLabel: 'Contact email',
      emailHelp: 'A human will read this message.',
      messageLabel: 'Details',
      buttonText: 'Submit',
    },
    {
      legend: 'Bug report',
      nameLabel: 'Reporter',
      emailLabel: 'Email address',
      emailHelp: 'We use this only to follow up.',
      messageLabel: 'Steps to reproduce',
      buttonText: 'Send report',
    },
    {
      legend: 'Access request',
      nameLabel: 'Full name',
      emailLabel: 'Email',
      emailHelp: 'Use your institutional email if possible.',
      messageLabel: 'Reason',
      buttonText: 'Request access',
    },
  ];

  function safeJsonParse(raw) {
    try { return JSON.parse(raw); } catch (e) { return null; }
  }

  function pickContract() {
    try {
      var raw = sessionStorage.getItem(CONTRACT_KEY);
      var cached = raw ? safeJsonParse(raw) : null;
      if (cached && cached.legend && cached.nameLabel && cached.emailLabel && cached.emailHelp && cached.messageLabel && cached.buttonText) return cached;
    } catch (e) {}
    var c = CONTRACT_SETS[Math.floor(Math.random() * CONTRACT_SETS.length)];
    var contract = {
      legend: c.legend,
      nameLabel: c.nameLabel,
      emailLabel: c.emailLabel,
      emailHelp: c.emailHelp,
      messageLabel: c.messageLabel,
      buttonText: c.buttonText,
    };
    try { sessionStorage.setItem(CONTRACT_KEY, JSON.stringify(contract)); } catch (e) {}
    return contract;
  }

  var contract = pickContract();

  function applyContractToPage() {
    var map = [
      ['mission5-token-legend', contract.legend],
      ['mission5-token-nameLabel', contract.nameLabel],
      ['mission5-token-emailLabel', contract.emailLabel],
      ['mission5-token-emailHelp', contract.emailHelp],
      ['mission5-token-messageLabel', contract.messageLabel],
      ['mission5-token-buttonText', contract.buttonText],
      ['mission5-sample-legend', contract.legend],
      ['mission5-sample-label-name', contract.nameLabel],
      ['mission5-sample-label-email', contract.emailLabel],
      ['email-help', contract.emailHelp],
      ['mission5-sample-label-message', contract.messageLabel],
      ['mission5-sample-btn', contract.buttonText],
    ];
    map.forEach(function (pair) {
      var el = document.getElementById(pair[0]);
      if (el) el.textContent = pair[1];
    });
  }

  /* Expected order: 13 lines. */
  var EXPECTED_ORDER = [
    'form-open',
    'fieldset-open',
    'legend',
    'label-name',
    'input-name',
    'label-email',
    'input-email',
    'help-email',
    'label-message',
    'textarea-message',
    'btn-submit',
    'fieldset-close',
    'form-close',
  ];

  function buildSnippets() {
    var CORRECT = [
      { id: 'form-open', html: '<form action="/support" method="post">', sortOrder: 0 },
      { id: 'fieldset-open', html: '<fieldset>', sortOrder: 1 },
      { id: 'legend', html: '<legend>' + contract.legend + '</legend>', sortOrder: 2 },
      { id: 'label-name', html: '<label for="name">' + contract.nameLabel + '</label>', sortOrder: 3 },
      { id: 'input-name', html: '<input id="name" name="name" type="text" autocomplete="name" required>', sortOrder: 4 },
      { id: 'label-email', html: '<label for="email">' + contract.emailLabel + '</label>', sortOrder: 5 },
      { id: 'input-email', html: '<input id="email" name="email" type="email" autocomplete="email" aria-describedby="email-help" required>', sortOrder: 6 },
      { id: 'help-email', html: '<p id="email-help">' + contract.emailHelp + '</p>', sortOrder: 7 },
      { id: 'label-message', html: '<label for="message">' + contract.messageLabel + '</label>', sortOrder: 8 },
      { id: 'textarea-message', html: '<textarea id="message" name="message" rows="4" required></textarea>', sortOrder: 9 },
      { id: 'btn-submit', html: '<button type="submit">' + contract.buttonText + '</button>', sortOrder: 10 },
      { id: 'fieldset-close', html: '</fieldset>', sortOrder: 98 },
      { id: 'form-close', html: '</form>', sortOrder: 99 },
    ];

    /* Decoys: similar-looking but wrong. */
    var NOISE = [
      { id: 'form-open-get', html: '<form action="/support" method="get">', sortOrder: 50 },
      { id: 'form-open-wrong-action', html: '<form action="/contact" method="post">', sortOrder: 51 },
      { id: 'div-open', html: '<div>', sortOrder: 52 },
      { id: 'div-close', html: '</div>', sortOrder: 53 },
      { id: 'section-open', html: '<section>', sortOrder: 54 },
      { id: 'section-close', html: '</section>', sortOrder: 55 },
      { id: 'legend-wrong', html: '<legend>Contact</legend>', sortOrder: 56 },
      { id: 'label-name-mismatch', html: '<label for="fullName">' + contract.nameLabel + '</label>', sortOrder: 57 },
      { id: 'label-name-wrong-text', html: '<label for="name">Name</label>', sortOrder: 58 },
      { id: 'input-name-no-required', html: '<input id="name" name="name" type="text" autocomplete="name">', sortOrder: 59 },
      { id: 'input-name-no-name', html: '<input id="name" type="text" autocomplete="name" required>', sortOrder: 60 },
      { id: 'label-email-mismatch', html: '<label for="mail">' + contract.emailLabel + '</label>', sortOrder: 61 },
      { id: 'label-email-wrong-text', html: '<label for="email">Email</label>', sortOrder: 62 },
      { id: 'input-email-wrong-type', html: '<input id="email" name="email" type="text" autocomplete="email" required>', sortOrder: 63 },
      { id: 'input-email-no-describedby', html: '<input id="email" name="email" type="email" autocomplete="email" required>', sortOrder: 64 },
      { id: 'help-email-wrong-id', html: '<p id="help-email">' + contract.emailHelp + '</p>', sortOrder: 65 },
      { id: 'help-email-wrong-text', html: '<p id="email-help">We respect your privacy.</p>', sortOrder: 66 },
      { id: 'label-message-mismatch', html: '<label for="msg">' + contract.messageLabel + '</label>', sortOrder: 67 },
      { id: 'label-message-wrong-text', html: '<label for="message">Message</label>', sortOrder: 68 },
      { id: 'textarea-wrong-id', html: '<textarea id="msg" name="message" rows="4" required></textarea>', sortOrder: 69 },
      { id: 'textarea-no-required', html: '<textarea id="message" name="message" rows="4"></textarea>', sortOrder: 70 },
      { id: 'btn-wrong-type', html: '<button type="button">' + contract.buttonText + '</button>', sortOrder: 71 },
      { id: 'btn-wrong-text', html: '<button type="submit">Confirm</button>', sortOrder: 72 },
      { id: 'p-placeholder', html: '<p>' + contract.messageLabel + '</p>', sortOrder: 73 },
      { id: 'fieldset-close-decoy', html: '</fieldset>', sortOrder: 74 },
      { id: 'form-close-decoy', html: '</form>', sortOrder: 75 },
    ];

    return CORRECT.concat(NOISE);
  }

  var ALL_SNIPPETS = buildSnippets();

  function shuffleArray(arr) {
    var out = arr.slice();
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = out[i];
      out[i] = out[j];
      out[j] = t;
    }
    return out;
  }

  var state = { pool: [], lines: [] };
  var draggedFrom = null;
  var draggedId = null;
  var selectedId = null;
  var selectedFrom = null;
  var touchGhost = null;
  var touchStart = null;
  var touchDragging = false;
  var lastTouchX = 0;
  var lastTouchY = 0;
  var clickAfterTouch = false;
  var badgeShown = false;
  var prevScore = 0;

  function escape(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function highlightTagInner(inner) {
    var out = '';
    var j = 0;
    var seenTag = false;
    while (j < inner.length) {
      var ch = inner[j];
      if (/[\s=]/.test(ch)) {
        out += escape(ch);
        j++;
      } else if (ch === '"' || ch === "'") {
        var quote = ch;
        out += '<span class="code-bracket">' + escape(ch) + '</span>';
        j++;
        var qEnd = inner.indexOf(quote, j);
        if (qEnd === -1) qEnd = inner.length;
        out += '<span class="code-string">' + escape(inner.substring(j, qEnd)) + '</span>';
        out += '<span class="code-bracket">' + escape(quote) + '</span>';
        j = qEnd + 1;
      } else if (/[a-zA-Z]/.test(ch)) {
        var wordEnd = j;
        while (wordEnd < inner.length && /[a-zA-Z0-9_-]/.test(inner[wordEnd])) wordEnd++;
        var word = inner.substring(j, wordEnd);
        if (!seenTag) {
          out += '<span class="code-tag">' + escape(word) + '</span>';
          seenTag = true;
        } else {
          out += '<span class="code-attr">' + escape(word) + '</span>';
        }
        j = wordEnd;
      } else {
        out += escape(ch);
        j++;
      }
    }
    return out;
  }

  function syntaxHighlight(html) {
    var out = '';
    var i = 0;
    html = String(html || '');
    while (i < html.length) {
      if (html[i] === '<') {
        out += '<span class="code-bracket">&lt;</span>';
        i++;
        if (html[i] === '/') {
          out += '<span class="code-tag-close">/';
          i++;
          var closeEnd = html.indexOf('>', i);
          if (closeEnd === -1) closeEnd = html.length;
          var tagName = html.substring(i, closeEnd).replace(/^\s+|\s+$/g, '');
          out += escape(tagName) + '</span><span class="code-bracket">&gt;</span>';
          i = closeEnd + 1;
        } else {
          var end = html.indexOf('>', i);
          if (end === -1) end = html.length;
          var inner = html.substring(i, end);
          i = end + 1;
          out += highlightTagInner(inner) + '<span class="code-bracket">&gt;</span>';
        }
      } else {
        var nextLt = html.indexOf('<', i);
        if (nextLt === -1) nextLt = html.length;
        var text = html.substring(i, nextLt);
        if (text.length) out += '<span class="code-string">' + escape(text) + '</span>';
        i = nextLt;
      }
    }
    return out;
  }

  function makeSnippetEl(snip, draggable) {
    var el = document.createElement('span');
    el.className = 'code-snippet';
    el.draggable = draggable !== false;
    el.dataset.id = snip.id;
    el.innerHTML = syntaxHighlight(snip.html);
    el.addEventListener('dragstart', onDragStart);
    return el;
  }

  function renderPool() {
    if (!state.pool.length) {
      state.pool = shuffleArray(ALL_SNIPPETS.map(function (s) { return { id: s.id, html: s.html, sortOrder: s.sortOrder }; }));
    }
    var container = document.getElementById('mission5-pool');
    if (!container) return;
    container.innerHTML = '';
    state.pool.forEach(function (snip) { container.appendChild(makeSnippetEl(snip, true)); });
  }

  function renderZone(containerId, arr) {
    var linesContainer = document.getElementById(containerId);
    if (!linesContainer) return;
    linesContainer.innerHTML = '';
    arr.forEach(function (snip, idx) {
      var line = document.createElement('div');
      line.className = 'code-line mission5-code-line';
      line.dataset.id = snip.id;
      line.dataset.index = idx;
      line.draggable = true;
      line.addEventListener('dragstart', onDragStart);
      line.innerHTML = '<span class="code-line-num">' + (idx + 1) + '</span><span class="code-line-content">' + syntaxHighlight(snip.html) + '</span>';
      linesContainer.appendChild(line);
    });
  }

  function getSnippetById(id) {
    var s = ALL_SNIPPETS.find(function (x) { return x.id === id; });
    if (s) return s;
    return state.pool.find(function (x) { return x.id === id; }) || state.lines.find(function (x) { return x.id === id; }) || null;
  }

  function getZoneFromEl(el) {
    var zone = el && el.closest && (el.closest('#mission5-pool') || el.closest('#mission5-canvas'));
    if (!zone) return null;
    if (zone.id === 'mission5-pool') return 'pool';
    if (zone.id === 'mission5-canvas') return 'lines';
    return null;
  }

  function onDragStart(e) {
    var el = e.target.closest('[data-id]');
    if (!el) return;
    draggedId = el.dataset.id;
    draggedFrom = getZoneFromEl(el) || 'pool';
    e.dataTransfer.setData('text/plain', el.dataset.id);
    e.dataTransfer.effectAllowed = 'move';
  }

  function countCorrectPrefix() {
    var n = 0;
    var maxLen = Math.min(state.lines.length, EXPECTED_ORDER.length);
    for (var i = 0; i < maxLen; i++) {
      if (state.lines[i] && state.lines[i].id === EXPECTED_ORDER[i]) n++;
      else break;
    }
    return n;
  }

  function prettyLine(id) {
    if (id === 'form-open') return '<form action="/support" method="post">';
    if (id === 'fieldset-open') return '<fieldset>';
    if (id === 'legend') return '<legend>' + contract.legend + '</legend>';
    if (id === 'label-name') return '<label for="name">' + contract.nameLabel + '</label>';
    if (id === 'input-name') return '<input id="name" name="name" ... required>';
    if (id === 'label-email') return '<label for="email">' + contract.emailLabel + '</label>';
    if (id === 'input-email') return '<input id="email" type="email" ... aria-describedby="email-help" required>';
    if (id === 'help-email') return '<p id="email-help">' + contract.emailHelp + '</p>';
    if (id === 'label-message') return '<label for="message">' + contract.messageLabel + '</label>';
    if (id === 'textarea-message') return '<textarea id="message" name="message" rows="4" required>...</textarea>';
    if (id === 'btn-submit') return '<button type="submit">' + contract.buttonText + '</button>';
    if (id === 'fieldset-close') return '</fieldset>';
    if (id === 'form-close') return '</form>';
    return id;
  }

  function getCoachHint() {
    var r = computeIntegrity();
    if (!r.html.trim()) return 'Start the envelope: <form action="/support" method="post"> then <fieldset> then <legend>.';

    if (!r.breakdown.order) {
      var cp = countCorrectPrefix();
      var expectedId = EXPECTED_ORDER[cp];
      return 'Order mismatch at line ' + (cp + 1) + '. Expected ' + prettyLine(expectedId) + '.';
    }
    if (!r.breakdown.binding) return 'Binding rule: every <label for="..."> must match the input/textarea id, and email must link help text via aria-describedby="email-help".';
    if (!r.breakdown.validation) return 'Validation contract: email must be type="email" + autocomplete="email" + required; name must have name="name" + autocomplete="name" + required; message textarea needs name="message" + rows="4" + required.';
    if (!r.breakdown.structure) return 'Structure rule: you need <form> wrapper, <fieldset>, and a <legend> with the exact token text.';
    return 'You’re close. Keep the form as: open wrapper → build fields → close wrapper, with exact IDs/bindings.';
  }

  function performMove(id, fromZone, toZone, insertIndex) {
    var snip = getSnippetById(id);
    if (!snip) return;
    var ref = { id: snip.id, html: snip.html, sortOrder: snip.sortOrder };

    if (fromZone === 'pool') state.pool = state.pool.filter(function (s) { return s.id !== id; });
    else if (fromZone === 'lines') state.lines = state.lines.filter(function (s) { return s.id !== id; });

    if (toZone === 'pool') {
      state.pool.push(ref);
    } else if (toZone === 'lines') {
      if (insertIndex != null && insertIndex >= 0 && insertIndex <= state.lines.length) state.lines.splice(insertIndex, 0, ref);
      else state.lines.push(ref);
    }

    if (fromZone === 'pool' && toZone === 'lines') {
      var R = window.ARCHITECT_REWARDS;
      var C = window.ARCHITECT_COACH;
      if (R || C) {
        var idx = -1;
        for (var i = state.lines.length - 1; i >= 0; i--) {
          if (state.lines[i] && state.lines[i].id === ref.id) { idx = i; break; }
        }
        var expectedId = (idx >= 0 && idx < EXPECTED_ORDER.length) ? EXPECTED_ORDER[idx] : null;
        var ok = !!(expectedId && ref.id === expectedId);
        if (R) { if (ok) R.hit(); else R.miss(); }
        if (C) { if (ok) C.hit(5); else C.miss(5, getCoachHint); }
      }
    }

    if (navigator.vibrate) navigator.vibrate(10);
    render();
  }

  function getDropIndex(panelBody, clientY) {
    var lines = panelBody.querySelectorAll('.code-line');
    for (var i = 0; i < lines.length; i++) {
      var rect = lines[i].getBoundingClientRect();
      if (clientY < rect.top + rect.height / 2) return i;
    }
    return lines.length;
  }

  var currentDropIndex = null;
  var currentDropPanel = null;

  function showDropPreview(panelBody, index) {
    var el = document.getElementById('puzzle-drop-preview');
    if (!el) return;
    el.textContent = 'Line ' + (index + 1);
    el.classList.add('puzzle-drop-preview-visible');
    var r = panelBody.getBoundingClientRect();
    el.style.left = (r.left + 16) + 'px';
    el.style.top = (r.top - 8) + 'px';
  }
  function hideDropPreview() {
    var el = document.getElementById('puzzle-drop-preview');
    if (el) el.classList.remove('puzzle-drop-preview-visible');
    currentDropIndex = null;
    currentDropPanel = null;
  }

  function onDrop(e, toZone) {
    e.preventDefault();
    e.currentTarget.classList.remove('drag-over');
    var id = e.dataTransfer.getData('text/plain');
    if (!id) return;
    var idx = (toZone === 'lines' && currentDropPanel === e.currentTarget && currentDropIndex != null) ? currentDropIndex : undefined;
    performMove(id, draggedFrom, toZone, idx);
    hideDropPreview();
    document.querySelectorAll('.drag-drop-target').forEach(function (z) { z.classList.remove('drag-over'); });
  }

  function computeOrderScore() {
    var max = 10;
    if (state.lines.length === 0) return 0;
    var correctPrefix = 0;
    var m = Math.min(state.lines.length, EXPECTED_ORDER.length);
    for (var i = 0; i < m; i++) {
      if (state.lines[i] && state.lines[i].id === EXPECTED_ORDER[i]) correctPrefix++;
      else break;
    }
    return Math.floor((correctPrefix / EXPECTED_ORDER.length) * max);
  }

  function computeIntegrity() {
    var html = state.lines.map(function (s) { return s.html; }).join('');
    var wrap = document.createElement('div');
    try { wrap.innerHTML = html; } catch (e) { wrap.innerHTML = ''; }

    var structure = 0;
    var binding = 0;
    var validation = 0;
    var order = 0;

    var form = wrap.querySelector('form');
    var fieldset = form && form.querySelector('fieldset');
    var legend = fieldset && fieldset.querySelector('legend');

    var hasForm = !!form;
    if (hasForm) structure += 10;
    if (fieldset && form && form.contains(fieldset)) structure += 10;
    var legendOk = !!legend && legend.textContent.trim() === contract.legend;
    if (legendOk) structure += 10;

    var scope = fieldset || (form || wrap);
    var nameLabel = scope.querySelector('label[for="name"]');
    var nameInput = scope.querySelector('#name');
    var emailLabel = scope.querySelector('label[for="email"]');
    var emailInput = scope.querySelector('#email');
    var help = scope.querySelector('#email-help');
    var msgLabel = scope.querySelector('label[for="message"]');
    var msgText = scope.querySelector('#message');
    var submitBtn = scope.querySelector('button[type="submit"]');

    var controlsOk = !!(nameInput && emailInput && msgText && submitBtn);
    if (controlsOk) structure += 10;

    var bindName = !!(nameLabel && nameInput) && nameLabel.textContent.trim() === contract.nameLabel;
    var bindEmail = !!(emailLabel && emailInput) && emailLabel.textContent.trim() === contract.emailLabel;
    var bindMsg = !!(msgLabel && msgText) && msgLabel.textContent.trim() === contract.messageLabel;
    if (bindName) binding += 8;
    if (bindEmail) binding += 8;
    if (bindMsg) binding += 8;
    var describedByOk = false;
    if (emailInput) {
      var desc = emailInput.getAttribute('aria-describedby') || '';
      describedByOk = desc.trim() === 'email-help' && !!help && help.textContent.trim() === contract.emailHelp;
    }
    if (describedByOk) binding += 6;

    if (form) {
      var actionOk = (form.getAttribute('action') || '') === '/support';
      var methodOk = (form.getAttribute('method') || '').toLowerCase() === 'post';
      if (actionOk) validation += 4;
      if (methodOk) validation += 4;
    }

    if (nameInput) {
      var a1 = (nameInput.getAttribute('autocomplete') || '') === 'name';
      var r1 = nameInput.hasAttribute('required');
      var n1 = !!(nameInput.getAttribute('name') || '');
      if (a1) validation += 1;
      if (r1) validation += 1;
      if (n1) validation += 1;
    }
    if (emailInput) {
      var t2 = (emailInput.getAttribute('type') || '').toLowerCase() === 'email';
      var a2 = (emailInput.getAttribute('autocomplete') || '') === 'email';
      var r2 = emailInput.hasAttribute('required');
      var n2 = !!(emailInput.getAttribute('name') || '');
      if (t2) validation += 2;
      if (a2) validation += 1;
      if (r2) validation += 1;
      if (n2) validation += 1;
    }
    if (msgText) {
      var r3 = msgText.hasAttribute('required');
      var n3 = !!(msgText.getAttribute('name') || '');
      var rowsOk = (msgText.getAttribute('rows') || '') === '4';
      if (r3) validation += 1;
      if (n3) validation += 1;
      if (rowsOk) validation += 1;
    }

    if (submitBtn) {
      if (submitBtn.textContent.trim() === contract.buttonText) validation += 1;
    }

    var sequenceOk = state.lines.length === EXPECTED_ORDER.length &&
      EXPECTED_ORDER.every(function (id, idx) { return state.lines[idx] && state.lines[idx].id === id; });
    order = sequenceOk ? 10 : computeOrderScore();

    structure = Math.min(40, structure);
    binding = Math.min(30, binding);
    validation = Math.min(20, validation);
    order = Math.min(10, order);
    var score = Math.min(100, structure + binding + validation + order);

    return {
      score: score,
      html: html,
      sequenceOk: sequenceOk,
      breakdown: {
        structure: structure === 40,
        binding: binding === 30,
        validation: validation === 20,
        order: order === 10,
      },
      points: { structure: structure, binding: binding, validation: validation, order: order },
    };
  }

  function getValidationMessages(result) {
    var msgs = [];
    if (!result) return msgs;
    var okS = result.breakdown.structure;
    var okB = result.breakdown.binding;
    var okV = result.breakdown.validation;
    var okO = result.breakdown.order;
    msgs.push({ ok: okS, code: 'S', msg: okS ? 'Semantic structure locked.' : 'Missing form envelope or field grouping (form/fieldset/legend/controls).' });
    msgs.push({ ok: okB, code: 'B', msg: okB ? 'Bindings verified.' : 'Label-to-input bindings or email help link is broken (for/id + aria-describedby).' });
    msgs.push({ ok: okV, code: 'V', msg: okV ? 'Validation contract satisfied.' : 'Method/action, input types, required, name, or autocomplete is incorrect.' });
    msgs.push({ ok: okO, code: 'O', msg: okO ? 'Order exact.' : 'Order not exact — line sequence must match the protocol.' });
    return msgs;
  }

  function updateValidationUI(result) {
    var el = document.getElementById('mission5-validation');
    if (!el) return;
    var msgs = getValidationMessages(result);
    if (!msgs.length) {
      el.innerHTML = '';
      el.classList.remove('mission5-validation--visible');
      return;
    }
    el.classList.add('mission5-validation--visible');
    el.innerHTML = msgs.map(function (m) {
      return '<div class="mission5-validation-item ' + (m.ok ? 'mission5-validation-item--ok' : 'mission5-validation-item--fail') + '">' +
        '<span class="mission5-validation-bullet">' + escape(m.code) + '</span>' +
        '<div>' + escape(m.msg) + '</div>' +
      '</div>';
    }).join('');
  }

  function showBadgeOverlay() {
    var overlay = document.getElementById('mission5-badge-overlay');
    var confettiEl = document.getElementById('mission5-badge-confetti');
    if (!overlay || !confettiEl) return;
    confettiEl.innerHTML = '';
    var colors = ['#34d399', '#6ee7b7', '#7dcfff', '#fbbf24', '#a78bfa'];
    for (var i = 0; i < 55; i++) {
      var p = document.createElement('div');
      p.className = 'mission5-confetti-piece';
      p.style.backgroundColor = colors[i % colors.length];
      p.style.left = (Math.random() * 100) + '%';
      p.style.animationDelay = (Math.random() * 0.5) + 's';
      p.style.transform = 'rotate(' + (Math.random() * 360) + 'deg)';
      confettiEl.appendChild(p);
    }
    overlay.classList.add('mission5-badge-overlay--visible');
    overlay.setAttribute('aria-hidden', 'false');
    if (navigator.vibrate) navigator.vibrate([50, 30, 50, 30, 50]);
    if (window.ARCHITECT_REWARDS) window.ARCHITECT_REWARDS.complete();
  }

  function hideBadgeOverlayAndGoHome() {
    var overlay = document.getElementById('mission5-badge-overlay');
    if (overlay) {
      overlay.classList.remove('mission5-badge-overlay--visible');
      overlay.setAttribute('aria-hidden', 'true');
    }
    var p = STORAGE.get();
    if (p) {
      var score = CONFIG.missionScores[5] || 50;
      var alreadyDeployed = (p.deploys || []).some(function (d) { return d.mission === 5; });
      if (!alreadyDeployed) {
        FORM.send({ fullName: p.fullName, regNumber: p.regNumber, department: p.department, level: p.level, mission: '5', score: String(score), result: 'correct' });
        p.deploys = p.deploys || [];
        p.deploys.push({ mission: 5, score: score });
        STORAGE.set(p);
      }
    }
    window.location.href = 'dashboard.html';
  }

  var resultOverlay = (function () {
    var overlay = document.getElementById('mission5-result-overlay');
    var card = document.getElementById('mission5-result-overlay-card');
    var content = document.getElementById('mission5-result-overlay-content');
    var dismissBtn = document.getElementById('mission5-result-dismiss');
    var backdrop = document.getElementById('mission5-result-overlay-backdrop');
    function hide() {
      if (!overlay) return;
      overlay.classList.remove('deploy-result-overlay--visible');
      overlay.setAttribute('aria-hidden', 'true');
    }
    function show(ok) {
      if (!overlay || !card || !content) return;
      card.classList.remove('deploy-result-overlay--correct', 'deploy-result-overlay--wrong');
      card.classList.add(ok ? 'deploy-result-overlay--correct' : 'deploy-result-overlay--wrong');
      content.innerHTML = ok
        ? '<span class="deploy-result-overlay-icon" aria-hidden="true">✓</span><span class="deploy-result-overlay-text">Correct</span>'
        : '<span class="deploy-result-overlay-icon" aria-hidden="true">✗</span><span class="deploy-result-overlay-text">Wrong. Fix bindings and order.</span>';
      if (dismissBtn) dismissBtn.classList.toggle('deploy-result-overlay-dismiss--hidden', ok);
      overlay.classList.add('deploy-result-overlay--visible');
      overlay.setAttribute('aria-hidden', 'false');
    }
    if (dismissBtn) dismissBtn.addEventListener('click', hide);
    if (backdrop) backdrop.addEventListener('click', hide);
    return { show: show, hide: hide };
  })();

  function updateSelectionUI() {
    document.querySelectorAll('.puzzle-selected').forEach(function (el) { el.classList.remove('puzzle-selected'); });
    document.querySelectorAll('.puzzle-drop-ready').forEach(function (el) { el.classList.remove('puzzle-drop-ready'); });
    if (selectedId) {
      var sel = document.querySelector('[data-id="' + selectedId + '"]');
      if (sel) sel.classList.add('puzzle-selected');
      document.querySelectorAll('.drag-drop-target').forEach(function (z) { z.classList.add('puzzle-drop-ready'); });
    }
  }

  function updateLivePreview() {
    var el = document.getElementById('mission5-preview');
    if (!el) return;
    var result = computeIntegrity();
    el.classList.remove('studio-preview-render--empty');
    if (result.html.trim()) {
      el.innerHTML = result.html;
    } else {
      el.innerHTML = '<span class="live-webview-placeholder">Place snippets to compile your form</span>';
      el.classList.add('studio-preview-render--empty');
    }

    // Prevent reload on submit; simulate behavior.
    var form = el.querySelector('form');
    if (form && !form.dataset.mission5Bound) {
      form.dataset.mission5Bound = '1';
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var r = computeIntegrity();
        var fb = document.getElementById('mission5-feedback');
        if (r.score >= 100 && r.sequenceOk) {
          if (fb) {
            fb.innerHTML = '<div class="deploy-result deploy-result-correct"><span class="deploy-result-icon">✓</span><span class="deploy-result-text">Transmission simulated: message packet accepted.</span></div>';
            fb.className = 'studio-feedback deploy-result-box deploy-result-correct-box';
            fb.classList.remove('hidden');
          }
        } else {
          if (fb) {
            fb.innerHTML = '<div class="deploy-result deploy-result-wrong"><span class="deploy-result-icon">✗</span><span class="deploy-result-text">Transmission blocked: integrity not 100%.</span></div>';
            fb.className = 'studio-feedback deploy-result-box deploy-result-wrong-box';
            fb.classList.remove('hidden');
          }
        }
      });
    }

    var integrityVal = document.getElementById('mission5-integrity-value');
    var integrityBreak = document.getElementById('mission5-integrity-breakdown');
    if (integrityVal) integrityVal.textContent = result.score + '%';
    if (integrityBreak) {
      integrityBreak.innerHTML =
        '<span class="' + (result.breakdown.structure ? 'studio-diag-ok' : 'studio-diag-fail') + '">S</span> ' +
        '<span class="' + (result.breakdown.binding ? 'studio-diag-ok' : 'studio-diag-fail') + '">B</span> ' +
        '<span class="' + (result.breakdown.validation ? 'studio-diag-ok' : 'studio-diag-fail') + '">V</span> ' +
        '<span class="' + (result.breakdown.order ? 'studio-diag-ok' : 'studio-diag-fail') + '">O</span>';
    }
    updateValidationUI(result);

    if (result.score >= 100 && result.sequenceOk && !badgeShown) {
      badgeShown = true;
      try { showBadgeOverlay(); } catch (e) {}
    }
    prevScore = result.score;
  }

  function render() {
    renderPool();
    renderZone('mission5-lines', state.lines);
    updateSelectionUI();
    updateLivePreview();
  }

  function init() {
    applyContractToPage();
    selectedId = null;
    selectedFrom = null;
    badgeShown = false;
    prevScore = 0;
    var fb = document.getElementById('mission5-feedback');
    if (fb) fb.classList.add('hidden');
    ALL_SNIPPETS = buildSnippets();
    state = { pool: shuffleArray(ALL_SNIPPETS.map(function (s) { return { id: s.id, html: s.html, sortOrder: s.sortOrder }; })), lines: [] };

    var p = (typeof STORAGE !== 'undefined' && STORAGE.get) ? STORAGE.get() : null;
    if (!p || !p.architectId) {
      window.location.href = 'entry.html';
      return;
    }
    if (window.ARCHITECT_REWARDS) window.ARCHITECT_REWARDS.reset();
    if (window.ARCHITECT_COACH) window.ARCHITECT_COACH.reset(5);
    render();

    document.querySelectorAll('.drag-drop-target').forEach(function (target) {
      target.addEventListener('dragover', function (e) {
        e.preventDefault();
        e.currentTarget.classList.add('drag-over');
        var listType = e.currentTarget.getAttribute('data-list-type');
        if (listType === 'lines') {
          currentDropPanel = e.currentTarget;
          currentDropIndex = getDropIndex(e.currentTarget, e.clientY);
          showDropPreview(e.currentTarget, currentDropIndex);
        } else {
          hideDropPreview();
        }
      });
      target.addEventListener('dragleave', function (e) {
        e.currentTarget.classList.remove('drag-over');
        if (!e.currentTarget.contains(e.relatedTarget)) hideDropPreview();
      });
      target.addEventListener('drop', function (e) { onDrop(e, e.currentTarget.getAttribute('data-list-type')); });
    });
  }

  function setupTouchAndTap() {
    var MOVE_THRESHOLD = 15;
    document.addEventListener('touchstart', function (e) {
      var t = e.target.closest('.code-snippet') || e.target.closest('.code-line');
      if (!t || !t.dataset.id) return;
      var zone = getZoneFromEl(t);
      if (!zone) return;
      touchStart = { id: t.dataset.id, from: zone, x: e.touches[0].clientX, y: e.touches[0].clientY };
      touchDragging = false;
      touchGhost = null;
      hideDropPreview();
    }, { passive: true });

    document.addEventListener('touchmove', function (e) {
      if (!touchStart) return;
      var x = e.touches[0].clientX;
      var y = e.touches[0].clientY;
      lastTouchX = x;
      lastTouchY = y;
      if (!touchDragging) {
        var dx = x - touchStart.x;
        var dy = y - touchStart.y;
        if (dx * dx + dy * dy > MOVE_THRESHOLD * MOVE_THRESHOLD) {
          touchDragging = true;
          var orig = document.querySelector('[data-id="' + touchStart.id + '"]');
          if (orig) {
            touchGhost = orig.cloneNode(true);
            touchGhost.className = touchGhost.className + ' puzzle-ghost';
            touchGhost.style.left = x + 'px';
            touchGhost.style.top = y + 'px';
            document.body.appendChild(touchGhost);
          }
        }
      }
      if (touchDragging && touchGhost) {
        touchGhost.style.left = x + 'px';
        touchGhost.style.top = y + 'px';
        var under = document.elementFromPoint(x, y);
        var zoneEl = under && under.closest && (under.closest('#mission5-pool') || under.closest('#mission5-canvas'));
        if (zoneEl && zoneEl.getAttribute('data-list-type') === 'lines') {
          var idx = getDropIndex(zoneEl, y);
          showDropPreview(zoneEl, idx);
        } else hideDropPreview();
        e.preventDefault();
      }
    }, { passive: false });

    document.addEventListener('touchend', function (e) {
      if (!touchStart) return;
      if (touchDragging && touchGhost) {
        var under = document.elementFromPoint(lastTouchX, lastTouchY);
        var zoneEl = under && under.closest && (under.closest('#mission5-pool') || under.closest('#mission5-canvas'));
        var toZone = zoneEl ? zoneEl.getAttribute('data-list-type') : null;
        var dropIdx = (toZone === 'lines') ? getDropIndex(zoneEl, lastTouchY) : undefined;
        if (toZone) performMove(touchStart.id, touchStart.from, toZone, dropIdx);
        if (touchGhost && touchGhost.parentNode) touchGhost.parentNode.removeChild(touchGhost);
        touchGhost = null;
        hideDropPreview();
        e.preventDefault();
        e.stopPropagation();
        clickAfterTouch = true;
        setTimeout(function () { clickAfterTouch = false; }, 300);
      } else {
        var tapTarget = e.target.closest('.code-snippet') || e.target.closest('.code-line');
        var panelTarget = e.target.closest('#mission5-pool') || e.target.closest('#mission5-canvas');
        if (tapTarget && tapTarget.dataset.id) {
          if (selectedId === tapTarget.dataset.id) { selectedId = null; selectedFrom = null; }
          else { selectedId = tapTarget.dataset.id; selectedFrom = getZoneFromEl(tapTarget); }
          updateSelectionUI();
        } else if (panelTarget && selectedId) {
          var to = panelTarget.getAttribute('data-list-type');
          var idx2;
          if (to === 'lines') {
            idx2 = getDropIndex(panelTarget, lastTouchY);
            performMove(selectedId, selectedFrom, to, idx2);
          } else {
            performMove(selectedId, selectedFrom, to);
          }
          selectedId = null;
          selectedFrom = null;
          updateSelectionUI();
        }
        clickAfterTouch = true;
        setTimeout(function () { clickAfterTouch = false; }, 250);
      }
      touchStart = null;
      touchDragging = false;
    }, { passive: false });

    document.addEventListener('click', function (e) {
      if (clickAfterTouch) return;
      if (e.target.closest('button') || e.target.closest('a')) return;
      var panelTarget = e.target.closest('#mission5-pool') || e.target.closest('#mission5-canvas');
      var snippetTarget = e.target.closest('.code-snippet') || e.target.closest('.code-line');
      if (snippetTarget && snippetTarget.dataset.id) {
        if (selectedId === snippetTarget.dataset.id) { selectedId = null; selectedFrom = null; }
        else { selectedId = snippetTarget.dataset.id; selectedFrom = getZoneFromEl(snippetTarget); }
        updateSelectionUI();
      } else if (panelTarget && selectedId) {
        var to = panelTarget.getAttribute('data-list-type');
        if (to === 'lines') {
          var lineEl = e.target.closest('.mission5-code-line');
          var idx = lineEl && lineEl.dataset.index != null ? parseInt(lineEl.dataset.index, 10) : state.lines.length;
          performMove(selectedId, selectedFrom, to, idx);
        } else {
          performMove(selectedId, selectedFrom, to);
        }
        selectedId = null;
        selectedFrom = null;
        updateSelectionUI();
      } else {
        selectedId = null;
        selectedFrom = null;
        updateSelectionUI();
      }
    });
  }

  document.getElementById('mission5-reset').addEventListener('click', init);
  var badgeHomeBtn = document.getElementById('mission5-badge-home');
  if (badgeHomeBtn) badgeHomeBtn.addEventListener('click', hideBadgeOverlayAndGoHome);

  document.getElementById('mission5-deploy').addEventListener('click', function () {
    var result = computeIntegrity();
    var isValid = result.score >= 100 && result.sequenceOk;
    var feedback = document.getElementById('mission5-feedback');
    var p = STORAGE.get();
    if (!p) return;

    var alreadyDeployed = (p.deploys || []).some(function (d) { return d.mission === 5; });
    if (isValid) {
      var score = CONFIG.missionScores[5] || 50;
      if (!alreadyDeployed) {
        FORM.send({ fullName: p.fullName, regNumber: p.regNumber, department: p.department, level: p.level, mission: '5', score: String(score), result: 'correct' });
        p.deploys = p.deploys || [];
        p.deploys.push({ mission: 5, score: score });
        STORAGE.set(p);
      }
      resultOverlay.show(true);
      if (feedback) {
        feedback.innerHTML = '<div class="deploy-result deploy-result-correct"><span class="deploy-result-icon">✓</span><span class="deploy-result-text">Correct</span></div>';
        feedback.className = 'studio-feedback deploy-result-box deploy-result-correct-box';
        feedback.classList.remove('hidden');
      }
      setTimeout(function () { window.location.href = 'dashboard.html'; }, 1800);
    } else {
      resultOverlay.show(false);
      if (feedback) {
        feedback.innerHTML = '<div class="deploy-result deploy-result-wrong"><span class="deploy-result-icon">✗</span><span class="deploy-result-text">Wrong. Fix bindings and order, then deploy.</span></div>';
        feedback.className = 'studio-feedback deploy-result-box deploy-result-wrong-box';
        feedback.classList.remove('hidden');
      }
    }
  });

  setupTouchAndTap();
  function runInit() {
    try {
      init();
    } catch (e) {
      console.error('Mission 5 init:', e);
      var container = document.getElementById('mission5-pool');
      if (container) container.innerHTML = '<p class="studio-preview-render--empty" style="color:#f7768e;">Load error. Refresh the page.</p>';
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', runInit);
  else runInit();
})();

