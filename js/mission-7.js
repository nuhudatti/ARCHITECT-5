/**
 * ARCHITECT // 5 — Mission 7: Combine structures (ol + ul + dl).
 * Reference Architecture (combined) + Tag Bank + Three panels + Live Preview + Diagnostics.
 */
(function () {
  var CONFIG = window.ARCHITECT_CONFIG;
  var STORAGE = window.ARCHITECT_STORAGE;
  var FORM = window.ARCHITECT_FORM;

  var SNIPPETS_OL = [
    { id: 'ol-open', html: '<ol>', correctList: 'ol', sortOrder: 0 },
    { id: 'ol-li1', html: '<li>Alpha</li>', correctList: 'ol', sortOrder: 1 },
    { id: 'ol-li2', html: '<li>Beta</li>', correctList: 'ol', sortOrder: 2 },
    { id: 'ol-close', html: '</ol>', correctList: 'ol', sortOrder: 3 },
  ];
  var SNIPPETS_UL = [
    { id: 'ul-open', html: '<ul>', correctList: 'ul', sortOrder: 0 },
    { id: 'ul-li1', html: '<li>Red</li>', correctList: 'ul', sortOrder: 1 },
    { id: 'ul-li2', html: '<li>Blue</li>', correctList: 'ul', sortOrder: 2 },
    { id: 'ul-close', html: '</ul>', correctList: 'ul', sortOrder: 3 },
  ];
  /* dl: structure only — content/length doesn't matter. Tricky: first pair has LONG dt, SHORT dd. */
  var SNIPPETS_DL = [
    { id: 'dl-open', html: '<dl>', correctList: 'dl', sortOrder: 0 },
    { id: 'dt-1', html: '<dt>The first term is a longer phrase that describes the concept in full</dt>', correctList: 'dl', sortOrder: 1 },
    { id: 'dd-1', html: '<dd>Ok.</dd>', correctList: 'dl', sortOrder: 2 },
    { id: 'dt-2', html: '<dt>Q</dt>', correctList: 'dl', sortOrder: 3 },
    { id: 'dd-2', html: '<dd>A full definition that explains the second term in complete detail here.</dd>', correctList: 'dl', sortOrder: 4 },
    { id: 'dd-3', html: '<dd>One more.</dd>', correctList: 'dl', sortOrder: 5 },
    { id: 'dl-close', html: '</dl>', correctList: 'dl', sortOrder: 6 },
  ];
  /* Decoy dt/dd (single tags) — same tag type, wrong list; varied lengths to confuse. */
  var NOISE = [
    { id: 'noise-div', html: '<div>', correctList: 'noise', sortOrder: 50 },
    { id: 'noise-span', html: '<span>inline</span>', correctList: 'noise', sortOrder: 51 },
    { id: 'noise-p', html: '<p>Paragraph.</p>', correctList: 'noise', sortOrder: 52 },
    { id: 'noise-section', html: '<section>', correctList: 'noise', sortOrder: 53 },
    { id: 'noise-dd-decoy', html: '<dd>Wrong.</dd>', correctList: 'noise', sortOrder: 55 },
    { id: 'noise-dt-decoy', html: '<dt>Orphan</dt>', correctList: 'noise', sortOrder: 56 },
    { id: 'noise-dt-single', html: '<dt>A single decoy term that looks like it could belong</dt>', correctList: 'noise', sortOrder: 57 },
    { id: 'noise-dd-single', html: '<dd>Single dd.</dd>', correctList: 'noise', sortOrder: 58 },
  ];
  var ALL_SNIPPETS = SNIPPETS_OL.concat(SNIPPETS_UL).concat(SNIPPETS_DL).concat(NOISE);

  var REF_STEPS = [
    ['Configure server', 'Restart service', 'Verify logs'],
    ['Open editor', 'Create file', 'Save project'],
    ['Connect cable', 'Power on', 'Run setup'],
  ];
  var REF_ITEMS = [
    ['Flour', 'Eggs', 'Sugar'],
    ['HTML', 'CSS', 'JavaScript'],
    ['Alpha', 'Beta', 'Gamma'],
  ];
  /* Reference: any content; sometimes term longer than def to avoid length-based guessing. */
  var REF_GLOSSARY = [
    [{ term: 'API', def: 'Application Programming Interface' }, { term: 'URL', def: 'Uniform Resource Locator' }],
    [{ term: 'REST', def: 'Representational State Transfer' }, { term: 'JSON', def: 'JavaScript Object Notation' }],
    [{ term: 'DOM', def: 'Document Object Model' }, { term: 'CSS', def: 'Cascading Style Sheets' }],
    [{ term: 'The complete formal name of this concept in full detail', def: 'Short.' }, { term: 'X', def: 'A longer definition here.' }],
  ];

  function injectRef() {
    var el = document.getElementById('mission7-ref-mock');
    if (!el) return;
    var steps = REF_STEPS[Math.floor(Math.random() * REF_STEPS.length)];
    var items = REF_ITEMS[Math.floor(Math.random() * REF_ITEMS.length)];
    var pairs = REF_GLOSSARY[Math.floor(Math.random() * REF_GLOSSARY.length)];
    var html = '';
    html += '<ol class="ref-ol">';
    steps.forEach(function (s) { html += '<li>' + s + '</li>'; });
    html += '</ol>';
    html += '<ul class="ref-ul">';
    items.forEach(function (i) { html += '<li>' + i + '</li>'; });
    html += '</ul>';
    html += '<dl class="ref-dl">';
    pairs.forEach(function (p) { html += '<dt>' + p.term + '</dt><dd>' + p.def + '</dd>'; });
    html += '</dl>';
    el.innerHTML = html;
  }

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

  function getTagType(html) {
    if (!html || typeof html !== 'string') return null;
    var h = html.trim();
    if (h === '<ol>') return 'ol-open';
    if (h === '</ol>') return 'ol-close';
    if (h === '<ul>') return 'ul-open';
    if (h === '</ul>') return 'ul-close';
    if (/^<li>[\s\S]*<\/li>$/i.test(h)) return 'li';
    if (h === '<dl>') return 'dl-open';
    if (h === '</dl>') return 'dl-close';
    if (/^<dt>[\s\S]*<\/dt>$/i.test(h)) return 'dt';
    if (/^<dd>[\s\S]*<\/dd>$/i.test(h)) return 'dd';
    if (h === '<div>') return 'noise';
    if (/^<span>[\s\S]*<\/span>$/i.test(h)) return 'noise';
    if (/^<p>[\s\S]*<\/p>$/i.test(h)) return 'noise';
    if (h === '<section>') return 'noise';
    return null;
  }

  var state = { pool: [], ol: [], ul: [], dl: [] };
  var prevValid = { ol: false, ul: false, dl: false };
  var rewardShown = { ol: false, ul: false, dl: false };
  var badgeShown = false;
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

  function unlockAudio() {
    try {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return;
      var ctx = playSound.ctx || (playSound.ctx = new C());
      if (ctx.state === 'suspended') ctx.resume().catch(function () {});
    } catch (e) {}
  }
  function playSound(type) {
    try {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return;
      var ctx = playSound.ctx || (playSound.ctx = new C());
      if (ctx.state === 'suspended') {
        ctx.resume().catch(function () {});
      }
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      if (type === 'structure') {
        osc.frequency.setValueAtTime(523.25, ctx.currentTime);
        osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.08);
        osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.16);
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.25);
      } else if (type === 'all') {
        osc.frequency.setValueAtTime(523.25, ctx.currentTime);
        osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1);
        osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.2);
        osc.frequency.setValueAtTime(1046.5, ctx.currentTime + 0.3);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.5);
      }
    } catch (e) {}
  }

  function showMiniReward(which) {
    var label = which === 'ol' ? 'A' : which === 'ul' ? 'B' : 'C';
    var editor = document.getElementById('mission7-editor');
    if (!editor) return;
    var lines = editor.querySelectorAll('.code-line');
    var idx = which === 'ol' ? 0 : which === 'ul' ? OL_ZONE_END : UL_ZONE_END;
    var rect = (lines[idx] || editor).getBoundingClientRect();
    var wrap = document.createElement('div');
    wrap.className = 'mission7-mini-reward';
    wrap.setAttribute('aria-live', 'polite');
    wrap.style.cssText = 'left:' + (rect.left + rect.width / 2) + 'px;top:' + (rect.top + rect.height / 2 - 20) + 'px;z-index:9999;';
    wrap.innerHTML = '<span class="mission7-mini-reward-burst"></span><span class="mission7-mini-reward-text">' + label + ' ✓</span>';
    document.body.appendChild(wrap);
    if (navigator.vibrate) navigator.vibrate([30, 20, 30]);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        wrap.classList.add('mission7-mini-reward--visible');
      });
    });
    setTimeout(function () {
      wrap.classList.add('mission7-mini-reward--out');
      setTimeout(function () {
        if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
      }, 400);
    }, 1200);
  }

  function showBadgeOverlay() {
    var overlay = document.getElementById('mission7-badge-overlay');
    var confettiEl = document.getElementById('mission7-badge-confetti');
    if (!overlay || !confettiEl) return;
    confettiEl.innerHTML = '';
    var colors = ['#34d399', '#6ee7b7', '#fbbf24', '#f59e0b', '#a78bfa', '#c4b5fd'];
    for (var i = 0; i < 50; i++) {
      var p = document.createElement('div');
      p.className = 'mission7-confetti-piece';
      p.style.backgroundColor = colors[i % colors.length];
      p.style.left = (Math.random() * 100) + '%';
      p.style.animationDelay = (Math.random() * 0.5) + 's';
      p.style.transform = 'rotate(' + (Math.random() * 360) + 'deg)';
      confettiEl.appendChild(p);
    }
    overlay.classList.add('mission7-badge-overlay--visible');
    overlay.setAttribute('aria-hidden', 'false');
    if (navigator.vibrate) navigator.vibrate([50, 30, 50, 30, 50]);
  }

  function hideBadgeOverlayAndGoHome() {
    var overlay = document.getElementById('mission7-badge-overlay');
    if (overlay) {
      overlay.classList.remove('mission7-badge-overlay--visible');
      overlay.setAttribute('aria-hidden', 'true');
    }
    var p = STORAGE.get();
    if (p) {
      var score = CONFIG.missionScores[7] || 75;
      var alreadyDeployed = (p.deploys || []).some(function (d) { return d.mission === 7; });
      if (!alreadyDeployed) {
        FORM.send({ fullName: p.fullName, regNumber: p.regNumber, department: p.department, level: p.level, mission: '7', score: String(score), result: 'correct' });
        p.deploys = p.deploys || [];
        p.deploys.push({ mission: 7, score: score });
        STORAGE.set(p);
      }
    }
    window.location.href = 'dashboard.html';
  }

  function escape(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function syntaxHighlight(html) {
    var out = '';
    var i = 0;
    while (i < html.length) {
      if (html[i] === '<') {
        out += '<span class="code-bracket">&lt;</span>';
        i++;
        if (html[i] === '/') {
          out += '<span class="code-tag-close">/';
          i++;
          var closeEnd = html.indexOf('>', i);
          var tagName = html.substring(i, closeEnd);
          out += escape(tagName) + '</span><span class="code-bracket">&gt;</span>';
          i = closeEnd + 1;
        } else {
          var end = html.indexOf('>', i);
          var inner = html.substring(i, end);
          out += '<span class="code-tag">' + escape(inner) + '</span><span class="code-bracket">&gt;</span>';
          i = end + 1;
        }
        continue;
      }
      var nextLt = html.indexOf('<', i);
      if (nextLt === -1) nextLt = html.length;
      var text = html.substring(i, nextLt);
      if (text.length) out += '<span class="code-string">' + escape(text) + '</span>';
      i = nextLt;
    }
    return out;
  }

  function makeSnippetEl(snip, draggable) {
    var el = document.createElement('span');
    el.className = 'code-snippet';
    el.draggable = draggable !== false;
    el.dataset.id = snip.id;
    el.dataset.correctList = snip.correctList || '';
    el.innerHTML = syntaxHighlight(snip.html);
    el.addEventListener('dragstart', onDragStart);
    return el;
  }

  function getSnippetById(id) {
    var s = ALL_SNIPPETS.find(function (x) { return x.id === id; });
    if (s) return s;
    return state.pool.find(function (x) { return x.id === id; })
      || state.ol.find(function (x) { return x.id === id; })
      || state.ul.find(function (x) { return x.id === id; })
      || state.dl.find(function (x) { return x.id === id; });
  }

  function renderPool() {
    var container = document.getElementById('mission7-snippets');
    if (!container) return;
    container.innerHTML = '';
    state.pool.forEach(function (snip) {
      container.appendChild(makeSnippetEl(snip, true));
    });
  }

  function renderAllLines() {
    var container = document.getElementById('mission7-editor-lines');
    if (!container) return;
    container.innerHTML = '';
    var lineNum = 1;
    [state.ol, state.ul, state.dl].forEach(function (arr, listIdx) {
      var listType = listIdx === 0 ? 'ol' : listIdx === 1 ? 'ul' : 'dl';
      arr.forEach(function (snip, idx) {
        var line = document.createElement('div');
        line.className = 'code-line';
        line.dataset.id = snip.id;
        line.dataset.listType = listType;
        line.dataset.index = idx;
        line.dataset.correctList = snip.correctList || '';
        line.draggable = true;
        line.addEventListener('dragstart', onDragStart);
        line.innerHTML = '<span class="code-line-num">' + lineNum + '</span><span class="code-line-content">' + syntaxHighlight(snip.html) + '</span>';
        container.appendChild(line);
        lineNum++;
      });
    });
  }

  /* Fixed zones: lines 1–4 = ol, 5–8 = ul, 9+ = dl (like one editor with three sections). */
  var OL_ZONE_END = 4;
  var UL_ZONE_END = 8;
  function globalIndexToListAndIndex(globalIndex) {
    if (globalIndex < OL_ZONE_END) return { listType: 'ol', index: globalIndex };
    if (globalIndex < UL_ZONE_END) return { listType: 'ul', index: globalIndex - OL_ZONE_END };
    return { listType: 'dl', index: globalIndex - UL_ZONE_END };
  }

  /* Structure only: no content or correctList. Any <li> in ol zone is valid. */
  function onlyOlUlLi(types) {
    return types.every(function (t) { return t === 'ol-open' || t === 'ol-close' || t === 'li'; });
  }
  function onlyUlLi(types) {
    return types.every(function (t) { return t === 'ul-open' || t === 'ul-close' || t === 'li'; });
  }
  function onlyDlTags(types) {
    return types.every(function (t) { return t === 'dl-open' || t === 'dl-close' || t === 'dt' || t === 'dd'; });
  }
  function isValidOl(types) {
    var olOpen = types.filter(function (t) { return t === 'ol-open'; }).length;
    var olClose = types.filter(function (t) { return t === 'ol-close'; }).length;
    var li = types.filter(function (t) { return t === 'li'; }).length;
    return onlyOlUlLi(types) && olOpen === 1 && olClose === 1 && li >= 1;
  }
  function isValidUl(types) {
    var ulOpen = types.filter(function (t) { return t === 'ul-open'; }).length;
    var ulClose = types.filter(function (t) { return t === 'ul-close'; }).length;
    var li = types.filter(function (t) { return t === 'li'; }).length;
    return onlyUlLi(types) && ulOpen === 1 && ulClose === 1 && li >= 1;
  }
  function checkDtDdPairing(middle) {
    if (middle.length === 0) return false;
    var i = 0;
    while (i < middle.length) {
      if (middle[i] !== 'dt') return false;
      i++;
      var ddCount = 0;
      while (i < middle.length && middle[i] === 'dd') { ddCount++; i++; }
      if (ddCount < 1) return false;
    }
    return true;
  }
  function isValidDl(types) {
    var dlOpen = types.filter(function (t) { return t === 'dl-open'; }).length;
    var dlClose = types.filter(function (t) { return t === 'dl-close'; }).length;
    var dtCount = types.filter(function (t) { return t === 'dt'; }).length;
    var ddCount = types.filter(function (t) { return t === 'dd'; }).length;
    var middle = types.slice(1, -1);
    var pairing = checkDtDdPairing(middle);
    /* Structure only: at least one dt, one dd, proper pairing; content ignored. */
    return onlyDlTags(types) && dlOpen === 1 && dlClose === 1 && dtCount >= 1 && ddCount >= 1 && pairing && types[0] === 'dl-open' && types[types.length - 1] === 'dl-close';
  }

  function computeIntegrity() {
    var olTypes = state.ol.map(function (s) { return getTagType(s.html); });
    var ulTypes = state.ul.map(function (s) { return getTagType(s.html); });
    var dlTypes = state.dl.map(function (s) { return getTagType(s.html); });
    var olOk = isValidOl(olTypes);
    var ulOk = isValidUl(ulTypes);
    var dlOk = isValidDl(dlTypes);
    var score = 0;
    if (olOk) score += 34;
    if (ulOk) score += 33;
    if (dlOk) score += 33;
    return {
      score: Math.min(100, score),
      breakdown: { ol: olOk, ul: ulOk, dl: dlOk },
    };
  }

  function getCoachHint() {
    var olTypes = state.ol.map(function (s) { return getTagType(s.html); });
    var ulTypes = state.ul.map(function (s) { return getTagType(s.html); });
    var dlTypes = state.dl.map(function (s) { return getTagType(s.html); });

    function hasNoise(types) {
      return types.some(function (t) { return !t || t === 'noise'; });
    }

    function hintOl() {
      if (!state.ol.length) return 'Ordered list: start with <ol>, add <li> items, then close with </ol>.';
      if (hasNoise(olTypes)) return 'Ordered list: remove non-list tags. Only <ol>, <li>, </ol> are valid here.';
      var open = olTypes.filter(function (t) { return t === 'ol-open'; }).length;
      var close = olTypes.filter(function (t) { return t === 'ol-close'; }).length;
      var li = olTypes.filter(function (t) { return t === 'li'; }).length;
      if (open !== 1) return 'Ordered list: you need exactly one <ol> opening tag.';
      if (close !== 1) return 'Ordered list: you need exactly one </ol> closing tag.';
      if (li < 1) return 'Ordered list: add at least one <li> inside <ol>.';
      return 'Ordered list: keep <ol> at the top and </ol> at the bottom.';
    }

    function hintUl() {
      if (!state.ul.length) return 'Unordered list: start with <ul>, add <li> items, then close with </ul>.';
      if (hasNoise(ulTypes)) return 'Unordered list: remove non-list tags. Only <ul>, <li>, </ul> are valid here.';
      var open = ulTypes.filter(function (t) { return t === 'ul-open'; }).length;
      var close = ulTypes.filter(function (t) { return t === 'ul-close'; }).length;
      var li = ulTypes.filter(function (t) { return t === 'li'; }).length;
      if (open !== 1) return 'Unordered list: you need exactly one <ul> opening tag.';
      if (close !== 1) return 'Unordered list: you need exactly one </ul> closing tag.';
      if (li < 1) return 'Unordered list: add at least one <li> inside <ul>.';
      return 'Unordered list: keep <ul> at the top and </ul> at the bottom.';
    }

    function hintDl() {
      if (!state.dl.length) return 'Glossary: build <dl>, then repeat ( <dt> term, then one-or-more <dd> definitions ), then </dl>.';
      if (hasNoise(dlTypes)) return 'Glossary: inside <dl> you can only use <dt> and <dd> (no <div>, <p>, <section>, etc.).';
      if (dlTypes[0] !== 'dl-open' || dlTypes[dlTypes.length - 1] !== 'dl-close') return 'Glossary order: <dl> must be first and </dl> must be last.';
      if (!checkDtDdPairing(dlTypes.slice(1, -1))) return 'Glossary pairing: every <dt> must be followed by at least one <dd> before the next <dt>.';
      return 'Glossary: pattern is <dl> → <dt> → <dd> (one or more) → next <dt> → ... → </dl>.';
    }

    var r = computeIntegrity();
    if (!r.breakdown.ol) return hintOl();
    if (!r.breakdown.ul) return hintUl();
    if (!r.breakdown.dl) return hintDl();
    return 'You’re close. Keep each structure clean: ol section, ul section, then dl section. Avoid decoy tags.';
  }

  function updateLivePreview() {
    var olHtml = state.ol.map(function (s) { return s.html; }).join('');
    var ulHtml = state.ul.map(function (s) { return s.html; }).join('');
    var dlHtml = state.dl.map(function (s) { return s.html; }).join('');

    var olBroken = state.ol.length > 0 && !isValidOl(state.ol.map(function (s) { return getTagType(s.html); }));
    var ulBroken = state.ul.length > 0 && !isValidUl(state.ul.map(function (s) { return getTagType(s.html); }));
    var dlBroken = state.dl.length > 0 && !isValidDl(state.dl.map(function (s) { return getTagType(s.html); }));

    var outEl = document.getElementById('mission7-preview-output');
    if (outEl) {
      var parts = [];
      if (olHtml.trim()) {
        parts.push('<div class="mission7-preview-section' + (olBroken ? ' mission7-preview-section--broken' : '') + '">' + olHtml + '</div>');
      } else {
        parts.push('<div class="mission7-preview-section mission7-preview-section--empty"><span class="live-webview-placeholder">Build ordered list here</span></div>');
      }
      if (ulHtml.trim()) {
        parts.push('<div class="mission7-preview-section' + (ulBroken ? ' mission7-preview-section--broken' : '') + '">' + ulHtml + '</div>');
      } else {
        parts.push('<div class="mission7-preview-section mission7-preview-section--empty"><span class="live-webview-placeholder">Build unordered list here</span></div>');
      }
      if (dlHtml.trim()) {
        parts.push('<div class="mission7-preview-section' + (dlBroken ? ' mission7-preview-section--broken' : '') + '">' + dlHtml + '</div>');
      } else {
        parts.push('<div class="mission7-preview-section mission7-preview-section--empty"><span class="live-webview-placeholder">Build glossary (2 dt, 2 dd) here</span></div>');
      }
      outEl.innerHTML = parts.join('');
      outEl.classList.remove('studio-preview-render--empty');
      if (!olHtml.trim() && !ulHtml.trim() && !dlHtml.trim()) outEl.classList.add('studio-preview-render--empty');
    }

    var result = computeIntegrity();
    var integrityVal = document.getElementById('mission7-integrity-value');
    var integrityBreak = document.getElementById('mission7-integrity-breakdown');
    if (integrityVal) integrityVal.textContent = result.score + '%';
    if (integrityBreak) {
      integrityBreak.innerHTML =
        '<span class="' + (result.breakdown.ol ? 'studio-diag-ok' : 'studio-diag-fail') + '">A</span> ' +
        '<span class="' + (result.breakdown.ul ? 'studio-diag-ok' : 'studio-diag-fail') + '">B</span> ' +
        '<span class="' + (result.breakdown.dl ? 'studio-diag-ok' : 'studio-diag-fail') + '">C</span>';
    }
    checkCompletionRewards(result.breakdown);
  }

  function checkCompletionRewards(breakdown) {
    if (!breakdown) return;
    var olOk = !!breakdown.ol;
    var ulOk = !!breakdown.ul;
    var dlOk = !!breakdown.dl;
    if (olOk && !prevValid.ol && !rewardShown.ol) {
      rewardShown.ol = true;
      try { playSound('structure'); } catch (e) {}
      try { showMiniReward('ol'); } catch (e) {}
    }
    if (ulOk && !prevValid.ul && !rewardShown.ul) {
      rewardShown.ul = true;
      try { playSound('structure'); } catch (e) {}
      try { showMiniReward('ul'); } catch (e) {}
    }
    if (dlOk && !prevValid.dl && !rewardShown.dl) {
      rewardShown.dl = true;
      try { playSound('structure'); } catch (e) {}
      try { showMiniReward('dl'); } catch (e) {}
    }
    prevValid = { ol: olOk, ul: ulOk, dl: dlOk };
    if (olOk && ulOk && dlOk && !badgeShown) {
      badgeShown = true;
      try { playSound('all'); } catch (e) {}
      try { showBadgeOverlay(); } catch (e) {}
      if (window.ARCHITECT_REWARDS) window.ARCHITECT_REWARDS.complete();
    }
  }

  function render() {
    renderPool();
    renderAllLines();
    updateSelectionUI();
    updateLivePreview();
  }

  function updateSelectionUI() {
    document.querySelectorAll('.puzzle-selected').forEach(function (el) { el.classList.remove('puzzle-selected'); });
    document.querySelectorAll('.puzzle-drop-ready').forEach(function (el) { el.classList.remove('puzzle-drop-ready'); });
    if (selectedId) {
      var sel = document.querySelector('[data-id="' + selectedId + '"]');
      if (sel) sel.classList.add('puzzle-selected');
      document.querySelectorAll('.drag-drop-target').forEach(function (z) { z.classList.add('puzzle-drop-ready'); });
    }
  }

  function getZoneFromEl(el) {
    if (el && el.classList && el.classList.contains('code-line') && el.dataset.listType) return el.dataset.listType;
    var zone = el && el.closest && (el.closest('.studio-build-pool') || el.closest('.studio-editor-canvas'));
    if (!zone) return null;
    if (zone.id === 'mission7-pool') return 'pool';
    if (zone.id === 'mission7-editor') return null;
    return null;
  }

  function onDragStart(e) {
    var el = e.target.closest('[data-id]');
    if (!el) return;
    draggedId = el.dataset.id;
    if (el.classList && el.classList.contains('code-line') && el.dataset.listType) {
      draggedFrom = el.dataset.listType;
    } else {
      var zone = el.closest('.studio-build-pool') || el.closest('.studio-editor-canvas');
      draggedFrom = zone && zone.id === 'mission7-pool' ? 'pool' : 'pool';
    }
    e.dataTransfer.setData('text/plain', el.dataset.id);
    e.dataTransfer.effectAllowed = 'move';
  }

  function performMove(id, fromZone, toListType, insertIndex) {
    var snip = getSnippetById(id);
    if (!snip) return;
    var beforeScore = computeIntegrity().score;
    var ref = { id: snip.id, html: snip.html, correctList: snip.correctList, sortOrder: snip.sortOrder };
    if (fromZone === 'pool') state.pool = state.pool.filter(function (s) { return s.id !== id; });
    else if (fromZone === 'ol') state.ol = state.ol.filter(function (s) { return s.id !== id; });
    else if (fromZone === 'ul') state.ul = state.ul.filter(function (s) { return s.id !== id; });
    else if (fromZone === 'dl') state.dl = state.dl.filter(function (s) { return s.id !== id; });
    if (toListType === 'pool') state.pool.push(ref);
    else if (toListType === 'ol') {
      if (insertIndex != null && insertIndex >= 0 && insertIndex <= state.ol.length) state.ol.splice(insertIndex, 0, ref);
      else state.ol.push(ref);
    } else if (toListType === 'ul') {
      if (insertIndex != null && insertIndex >= 0 && insertIndex <= state.ul.length) state.ul.splice(insertIndex, 0, ref);
      else state.ul.push(ref);
    } else if (toListType === 'dl') {
      if (insertIndex != null && insertIndex >= 0 && insertIndex <= state.dl.length) state.dl.splice(insertIndex, 0, ref);
      else state.dl.push(ref);
    }

    if (fromZone === 'pool' && toListType !== 'pool') {
      var R = window.ARCHITECT_REWARDS;
      var C = window.ARCHITECT_COACH;
      if (R || C) {
        var t = getTagType(ref.html);
        var afterScore = computeIntegrity().score;
        var isNoise = !t || t === 'noise';
        var ok = !isNoise && afterScore >= beforeScore;
        if (R) { if (ok && afterScore > beforeScore) R.hit(); else if (!ok) R.miss(); }
        if (C) { if (ok && afterScore > beforeScore) C.hit(7); else if (!ok) C.miss(7, getCoachHint); }
      }
    }
    if (navigator.vibrate) navigator.vibrate(10);
    render();
  }

  function getDropIndex(container, clientY) {
    var lines = container.querySelectorAll('.code-line');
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
    el.textContent = 'Drop as #' + (index + 1);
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

  function onDrop(e, targetList, dropIndex) {
    e.preventDefault();
    e.currentTarget.classList.remove('drag-over');
    var id = e.dataTransfer.getData('text/plain');
    if (!id) return;
    var listType = targetList;
    var insertIdx = dropIndex;
    if (targetList === 'editor') {
      var editorEl = document.getElementById('mission7-editor');
      var globalIdx = (currentDropPanel === e.currentTarget && currentDropIndex != null) ? currentDropIndex : getDropIndex(editorEl, e.clientY);
      var mapped = globalIndexToListAndIndex(globalIdx);
      listType = mapped.listType;
      insertIdx = mapped.index;
    } else if (targetList !== 'pool') {
      insertIdx = (currentDropPanel === e.currentTarget && currentDropIndex != null) ? currentDropIndex : undefined;
    } else {
      insertIdx = undefined;
    }
    performMove(id, draggedFrom, listType, insertIdx);
    hideDropPreview();
    document.querySelectorAll('.drag-drop-target').forEach(function (z) { z.classList.remove('drag-over'); });
  }

  function init() {
    var p = STORAGE.get();
    if (!p || !p.architectId) {
      window.location.href = 'entry.html';
      return;
    }
    injectRef();
    selectedId = null;
    selectedFrom = null;
    prevValid = { ol: false, ul: false, dl: false };
    rewardShown = { ol: false, ul: false, dl: false };
    badgeShown = false;
    var fb = document.getElementById('mission7-feedback');
    if (fb) fb.classList.add('hidden');
    var badgeConfetti = document.getElementById('mission7-badge-confetti');
    if (badgeConfetti) badgeConfetti.innerHTML = '';
    var flat = ALL_SNIPPETS.map(function (s) { return { id: s.id, html: s.html, correctList: s.correctList, sortOrder: s.sortOrder }; });
    state = {
      pool: shuffleArray(flat),
      ol: [],
      ul: [],
      dl: [],
    };
    if (window.ARCHITECT_REWARDS) window.ARCHITECT_REWARDS.reset();
    if (window.ARCHITECT_COACH) window.ARCHITECT_COACH.reset(7);
    render();

    document.querySelectorAll('.drag-drop-target').forEach(function (target) {
      target.addEventListener('dragover', function (e) {
        e.preventDefault();
        e.currentTarget.classList.add('drag-over');
        var listType = e.currentTarget.getAttribute('data-list-type');
        if (listType && listType !== 'pool') {
          currentDropPanel = e.currentTarget;
          currentDropIndex = getDropIndex(e.currentTarget, e.clientY);
          showDropPreview(e.currentTarget, currentDropIndex);
        } else { hideDropPreview(); }
      });
      target.addEventListener('dragleave', function (e) {
        e.currentTarget.classList.remove('drag-over');
        if (!e.currentTarget.contains(e.relatedTarget)) hideDropPreview();
      });
      target.addEventListener('drop', function (e) {
        e.preventDefault();
        onDrop(e, e.currentTarget.getAttribute('data-list-type'), null);
      });
    });
    once(document, 'touchstart', unlockAudio);
    once(document, 'click', unlockAudio);
  }
  function once(el, evt, fn) {
    function handler() { fn(); el.removeEventListener(evt, handler); }
    el.addEventListener(evt, handler);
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
        var zoneEl = under && under.closest && (under.closest('.studio-build-pool') || under.closest('.studio-editor-canvas'));
        if (zoneEl) {
          var listType = zoneEl.getAttribute('data-list-type');
          if (listType && listType !== 'pool') {
            currentDropPanel = zoneEl;
            currentDropIndex = getDropIndex(zoneEl, y);
            showDropPreview(zoneEl, currentDropIndex);
          } else hideDropPreview();
        } else hideDropPreview();
        e.preventDefault();
      }
    }, { passive: false });

    document.addEventListener('touchend', function (e) {
      if (!touchStart) return;
      if (touchDragging && touchGhost) {
        var under = document.elementFromPoint(lastTouchX, lastTouchY);
        var zoneEl = under && under.closest && (under.closest('.studio-build-pool') || under.closest('.studio-editor-canvas'));
        var toList = zoneEl ? zoneEl.getAttribute('data-list-type') : null;
        var dropIdx = (toList && toList !== 'pool') ? getDropIndex(zoneEl, lastTouchY) : undefined;
        if (toList === 'editor' && dropIdx != null) {
          var mapped = globalIndexToListAndIndex(dropIdx);
          toList = mapped.listType;
          dropIdx = mapped.index;
        }
        if (toList) performMove(touchStart.id, touchStart.from, toList, dropIdx);
        if (touchGhost && touchGhost.parentNode) touchGhost.parentNode.removeChild(touchGhost);
        touchGhost = null;
        hideDropPreview();
        e.preventDefault();
        e.stopPropagation();
        clickAfterTouch = true;
        setTimeout(function () { clickAfterTouch = false; }, 300);
      } else {
        var tapTarget = e.target.closest('.code-snippet') || e.target.closest('.code-line');
        var panelTarget = e.target.closest('.studio-build-pool') || e.target.closest('.studio-build-canvas');
        if (tapTarget && tapTarget.dataset.id) {
          if (selectedId === tapTarget.dataset.id) selectedId = null; else { selectedId = tapTarget.dataset.id; selectedFrom = getZoneFromEl(tapTarget); }
          updateSelectionUI();
        } else if (panelTarget && selectedId) {
          var toList = panelTarget.getAttribute('data-list-type');
          var dropIdx;
          if (toList === 'editor') {
            var y = (e.changedTouches && e.changedTouches[0]) ? e.changedTouches[0].clientY : lastTouchY;
            dropIdx = getDropIndex(panelTarget, y);
            var mapped = globalIndexToListAndIndex(dropIdx);
            toList = mapped.listType;
            dropIdx = mapped.index;
          } else {
            dropIdx = undefined;
          }
          if (toList) performMove(selectedId, selectedFrom, toList, dropIdx);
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
      var panelTarget = e.target.closest('.studio-build-pool') || e.target.closest('.studio-build-canvas');
      var snippetTarget = e.target.closest('.code-snippet') || e.target.closest('.code-line');
      if (snippetTarget && snippetTarget.dataset.id) {
        if (selectedId === snippetTarget.dataset.id) selectedId = null; else { selectedId = snippetTarget.dataset.id; selectedFrom = getZoneFromEl(snippetTarget); }
        updateSelectionUI();
      } else if (panelTarget && selectedId) {
        var toList = panelTarget.getAttribute('data-list-type');
        var dropIdx;
        if (toList === 'editor') {
          dropIdx = getDropIndex(panelTarget, e.clientY);
          var mapped = globalIndexToListAndIndex(dropIdx);
          toList = mapped.listType;
          dropIdx = mapped.index;
        } else {
          dropIdx = undefined;
        }
        if (toList) performMove(selectedId, selectedFrom, toList, dropIdx);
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

  document.getElementById('mission7-reset').addEventListener('click', init);

  var resultOverlay = (function () {
    var overlay = document.getElementById('mission7-result-overlay');
    var card = document.getElementById('mission7-result-overlay-card');
    var content = document.getElementById('mission7-result-overlay-content');
    var dismissBtn = document.getElementById('mission7-result-dismiss');
    var backdrop = document.getElementById('mission7-result-overlay-backdrop');
    function hide() {
      if (!overlay) return;
      overlay.classList.remove('deploy-result-overlay--visible');
      overlay.setAttribute('aria-hidden', 'true');
    }
    function show(isCorrect) {
      if (!overlay || !card || !content) return;
      card.classList.remove('deploy-result-overlay--correct', 'deploy-result-overlay--wrong');
      card.classList.add(isCorrect ? 'deploy-result-overlay--correct' : 'deploy-result-overlay--wrong');
      content.innerHTML = isCorrect
        ? '<span class="deploy-result-overlay-icon" aria-hidden="true">✓</span><span class="deploy-result-overlay-text">Correct</span>'
        : '<span class="deploy-result-overlay-icon" aria-hidden="true">✗</span><span class="deploy-result-overlay-text">Wrong. Try again.</span>';
      if (dismissBtn) dismissBtn.classList.toggle('deploy-result-overlay-dismiss--hidden', isCorrect);
      overlay.classList.add('deploy-result-overlay--visible');
      overlay.setAttribute('aria-hidden', 'false');
    }
    if (dismissBtn) dismissBtn.addEventListener('click', hide);
    if (backdrop) backdrop.addEventListener('click', hide);
    return { show: show, hide: hide };
  })();

  document.getElementById('mission7-deploy').addEventListener('click', function () {
    var olTypes = state.ol.map(function (s) { return getTagType(s.html); });
    var ulTypes = state.ul.map(function (s) { return getTagType(s.html); });
    var dlTypes = state.dl.map(function (s) { return getTagType(s.html); });
    var olCorrect = isValidOl(olTypes);
    var ulCorrect = isValidUl(ulTypes);
    var dlCorrect = isValidDl(dlTypes);
    /* Structure only: do not require specific snippet IDs or content. */
    var isValid = olCorrect && ulCorrect && dlCorrect;

    var feedback = document.getElementById('mission7-feedback');
    var p = STORAGE.get();
    if (!p) return;

    var alreadyDeployed = (p.deploys || []).some(function (d) { return d.mission === 7; });

    if (isValid) {
      var score = CONFIG.missionScores[7] || 75;
      if (!alreadyDeployed) {
        FORM.send({ fullName: p.fullName, regNumber: p.regNumber, department: p.department, level: p.level, mission: '7', score: String(score), result: 'correct' });
        p.deploys = p.deploys || [];
        p.deploys.push({ mission: 7, score: score });
        STORAGE.set(p);
      }
      resultOverlay.show(true);
      feedback.innerHTML = '<div class="deploy-result deploy-result-correct"><span class="deploy-result-icon">✓</span><span class="deploy-result-text">Correct</span></div>';
      feedback.className = 'studio-feedback deploy-result-box deploy-result-correct-box';
      feedback.classList.remove('hidden');
      setTimeout(function () { window.location.href = 'dashboard.html'; }, 1800);
    } else {
      resultOverlay.show(false);
      feedback.innerHTML = '<div class="deploy-result deploy-result-wrong"><span class="deploy-result-icon">✗</span><span class="deploy-result-text">Wrong. Try again.</span></div>';
      feedback.className = 'studio-feedback deploy-result-box deploy-result-wrong-box';
      feedback.classList.remove('hidden');
    }
  });

  var badgeHomeBtn = document.getElementById('mission7-badge-home');
  if (badgeHomeBtn) badgeHomeBtn.addEventListener('click', hideBadgeOverlayAndGoHome);

  setupTouchAndTap();
  init();
})();
