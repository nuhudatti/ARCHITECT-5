/**
 * ARCHITECT // 5 — Mission 4: Tables · Data Grid.
 * Line-by-line construction. 22 lines in exact order. Snippet content ≠ example (impossible to guess).
 * Structure 50% · Semantics 30% · Order 20%.
 */
(function () {
  var CONFIG = window.ARCHITECT_CONFIG;
  var STORAGE = window.ARCHITECT_STORAGE;
  var FORM = window.ARCHITECT_FORM;

  /* Expected order: 22 snippet ids. Only this sequence yields 100%. */
  var EXPECTED_ORDER = [
    'table-open',      // 1
    'caption',         // 2  Week 1 schedule
    'thead-open',      // 3
    'tr-h',            // 4
    'th-day',          // 5
    'th-session',      // 6
    'th-topic',        // 7
    'tr-h-close',      // 8
    'thead-close',     // 9
    'tbody-open',      // 10
    'tr-d1',           // 11
    'td-mon',          // 12
    'td-am',           // 13
    'td-kickoff',      // 14
    'tr-d1-close',    // 15
    'tr-d2',           // 16
    'td-tue',          // 17
    'td-pm',           // 18
    'td-review',       // 19
    'tr-d2-close',    // 20
    'tbody-close',     // 21
    'table-close',     // 22
  ];

  /* Correct snippets — content matches rules only; pool also has decoys with wrong content */
  var CORRECT = [
    { id: 'table-open', html: '<table>', sortOrder: 0 },
    { id: 'caption', html: '<caption>Week 1 schedule</caption>', sortOrder: 1 },
    { id: 'thead-open', html: '<thead>', sortOrder: 2 },
    { id: 'tr-h', html: '<tr>', sortOrder: 3 },
    { id: 'th-day', html: '<th>Day</th>', sortOrder: 4 },
    { id: 'th-session', html: '<th>Session</th>', sortOrder: 5 },
    { id: 'th-topic', html: '<th>Topic</th>', sortOrder: 6 },
    { id: 'tr-h-close', html: '</tr>', sortOrder: 7 },
    { id: 'thead-close', html: '</thead>', sortOrder: 8 },
    { id: 'tbody-open', html: '<tbody>', sortOrder: 9 },
    { id: 'tr-d1', html: '<tr>', sortOrder: 10 },
    { id: 'td-mon', html: '<td>Mon</td>', sortOrder: 11 },
    { id: 'td-am', html: '<td>AM</td>', sortOrder: 12 },
    { id: 'td-kickoff', html: '<td>Kickoff</td>', sortOrder: 13 },
    { id: 'tr-d1-close', html: '</tr>', sortOrder: 14 },
    { id: 'tr-d2', html: '<tr>', sortOrder: 15 },
    { id: 'td-tue', html: '<td>Tue</td>', sortOrder: 16 },
    { id: 'td-pm', html: '<td>PM</td>', sortOrder: 17 },
    { id: 'td-review', html: '<td>Review</td>', sortOrder: 18 },
    { id: 'tr-d2-close', html: '</tr>', sortOrder: 19 },
    { id: 'tbody-close', html: '</tbody>', sortOrder: 20 },
    { id: 'table-close', html: '</table>', sortOrder: 21 },
  ];

  /* Decoys — wrong content so example cannot be guessed; only rules give the right line */
  var NOISE = [
    { id: 'caption-schedule', html: '<caption>Schedule</caption>', sortOrder: 50 },
    { id: 'caption-week2', html: '<caption>Week 2 schedule</caption>', sortOrder: 51 },
    { id: 'caption-agenda', html: '<caption>Agenda</caption>', sortOrder: 52 },
    { id: 'caption-calendar', html: '<caption>Calendar</caption>', sortOrder: 53 },
    { id: 'th-monday', html: '<th>Monday</th>', sortOrder: 54 },
    { id: 'th-time', html: '<th>Time</th>', sortOrder: 55 },
    { id: 'th-subject', html: '<th>Subject</th>', sortOrder: 56 },
    { id: 'th-col1', html: '<th>Col1</th>', sortOrder: 57 },
    { id: 'th-col2', html: '<th>Col2</th>', sortOrder: 58 },
    { id: 'th-col3', html: '<th>Col3</th>', sortOrder: 59 },
    { id: 'td-monday', html: '<td>Monday</td>', sortOrder: 60 },
    { id: 'td-m', html: '<td>M</td>', sortOrder: 61 },
    { id: 'td-morning', html: '<td>Morning</td>', sortOrder: 62 },
    { id: 'td-intro', html: '<td>Intro</td>', sortOrder: 63 },
    { id: 'td-tuesday', html: '<td>Tuesday</td>', sortOrder: 64 },
    { id: 'td-t', html: '<td>T</td>', sortOrder: 65 },
    { id: 'td-wrapup', html: '<td>Wrap-up</td>', sortOrder: 66 },
    { id: 'td-wed', html: '<td>Wed</td>', sortOrder: 67 },
    { id: 'decoy-tr', html: '<tr>', sortOrder: 68 },
    { id: 'decoy-tr-close', html: '</tr>', sortOrder: 69 },
    { id: 'decoy-thead-open', html: '<thead>', sortOrder: 70 },
    { id: 'decoy-thead-close', html: '</thead>', sortOrder: 71 },
    { id: 'decoy-tbody-open', html: '<tbody>', sortOrder: 72 },
    { id: 'decoy-tbody-close', html: '</tbody>', sortOrder: 73 },
    { id: 'table-close-orphan', html: '</table>', sortOrder: 74 },
    { id: 'div-open', html: '<div class="table">', sortOrder: 75 },
    { id: 'div-close', html: '</div>', sortOrder: 76 },
    { id: 'section-open', html: '<section>', sortOrder: 77 },
    { id: 'section-close', html: '</section>', sortOrder: 78 },
    { id: 'ul-open', html: '<ul>', sortOrder: 79 },
    { id: 'ul-close', html: '</ul>', sortOrder: 80 },
  ];

  var ALL_SNIPPETS = CORRECT.concat(NOISE);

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
  var prevSequenceOk = false;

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
          var tagName = html.substring(i, closeEnd).replace(/^\s+|\s+$/g, '');
          out += escape(tagName) + '</span><span class="code-bracket">&gt;</span>';
          i = closeEnd + 1;
        } else {
          var end = html.indexOf('>', i);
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
    var container = document.getElementById('mission4-pool');
    if (!container) return;
    container.innerHTML = '';
    state.pool.forEach(function (snip) {
      container.appendChild(makeSnippetEl(snip, true));
    });
    highlightNextSnippet();
  }

  function renderZone(containerId, arr) {
    var linesContainer = document.getElementById(containerId);
    if (!linesContainer) return;
    linesContainer.innerHTML = '';
    arr.forEach(function (snip, idx) {
      var line = document.createElement('div');
      line.className = 'code-line mission4-code-line';
      line.dataset.id = snip.id;
      line.dataset.index = idx;
      line.draggable = true;
      line.addEventListener('dragstart', onDragStart);
      var isCorrect = idx < EXPECTED_ORDER.length && snip.id === EXPECTED_ORDER[idx];
      line.classList.toggle('mission4-line-correct', isCorrect);
      line.classList.toggle('mission4-line-wrong', !isCorrect && idx < EXPECTED_ORDER.length);
      line.innerHTML = '<span class="code-line-num">' + (idx + 1) + '</span><span class="code-line-content">' + syntaxHighlight(snip.html) + '</span>';
      linesContainer.appendChild(line);
    });
  }

  function validSequence() {
    if (state.lines.length !== EXPECTED_ORDER.length) return false;
    for (var i = 0; i < EXPECTED_ORDER.length; i++) {
      if (!state.lines[i] || state.lines[i].id !== EXPECTED_ORDER[i]) return false;
    }
    return true;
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

  function computeIntegrity() {
    var sequenceOk = validSequence();

    var structure = 0;
    if (state.lines.length >= 22) {
      var hasTable = state.lines.some(function (s) { return s && s.id === 'table-open'; });
      var hasThead = state.lines.some(function (s) { return s && (s.id === 'thead-open' || s.id === 'decoy-thead-open'); });
      var hasTbody = state.lines.some(function (s) { return s && (s.id === 'tbody-open' || s.id === 'decoy-tbody-open'); });
      if (hasTable) structure += 17;
      if (hasThead) structure += 17;
      if (hasTbody) structure += 16;
    }
    structure = Math.min(50, structure);

    var semantics = 0;
    var hasCaption = state.lines.some(function (s) { return s && s.id === 'caption'; });
    var hasTh = state.lines.some(function (s) { return s && (s.id === 'th-day' || s.id === 'th-session' || s.id === 'th-topic'); });
    var hasTd = state.lines.some(function (s) { return s && /^td-/.test(s.id); });
    if (hasCaption) semantics += 10;
    if (hasTh) semantics += 10;
    if (hasTd) semantics += 10;
    semantics = Math.min(30, semantics);

    var order = 0;
    if (sequenceOk) {
      order = 20;
    } else {
      var correctPrefix = countCorrectPrefix();
      if (state.lines.length === EXPECTED_ORDER.length) {
        // Same length but wrong order - give partial credit for correct positions
        order = Math.floor((correctPrefix / EXPECTED_ORDER.length) * 20);
      } else if (state.lines.length < EXPECTED_ORDER.length) {
        // Missing lines - give credit for what's correct so far
        order = Math.floor((correctPrefix / EXPECTED_ORDER.length) * 20);
      } else {
        // Extra lines - still give credit for correct prefix
        order = Math.floor((correctPrefix / EXPECTED_ORDER.length) * 20);
      }
    }

    var score = Math.min(100, structure + semantics + order);
    return {
      score: score,
      breakdown: {
        structure: structure >= 50,
        semantics: semantics >= 30,
        order: order >= 20,
      },
      sequenceOk: sequenceOk,
    };
  }

  function playSound(type) {
    try {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return;
      var ctx = playSound.ctx || (playSound.ctx = new C());
      if (ctx.state === 'suspended') ctx.resume().catch(function () {});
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

  function showMiniReward(panelId, label) {
    var panel = document.getElementById(panelId || 'mission4-canvas');
    if (!panel) return;
    var rect = panel.getBoundingClientRect();
    var wrap = document.createElement('div');
    wrap.className = 'mission4-mini-reward';
    wrap.setAttribute('aria-live', 'polite');
    wrap.style.cssText = 'left:' + (rect.left + rect.width / 2) + 'px;top:' + (rect.top + rect.height / 2 - 20) + 'px;z-index:9999;';
    wrap.innerHTML = '<span class="mission4-mini-reward-burst"></span><span class="mission4-mini-reward-text">' + (label || '✓') + '</span>';
    document.body.appendChild(wrap);
    if (navigator.vibrate) navigator.vibrate([30, 20, 30]);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        wrap.classList.add('mission4-mini-reward--visible');
      });
    });
    setTimeout(function () {
      wrap.classList.add('mission4-mini-reward--out');
      setTimeout(function () {
        if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
      }, 400);
    }, 1200);
  }

  function showBadgeOverlay() {
    var overlay = document.getElementById('mission4-badge-overlay');
    var confettiEl = document.getElementById('mission4-badge-confetti');
    if (!overlay || !confettiEl) return;
    confettiEl.innerHTML = '';
    var colors = ['#f59e0b', '#fbbf24', '#fcd34d', '#fef3c7', '#f97316', '#fb923c'];
    for (var i = 0; i < 50; i++) {
      var p = document.createElement('div');
      p.className = 'mission4-confetti-piece';
      p.style.backgroundColor = colors[i % colors.length];
      p.style.left = (Math.random() * 100) + '%';
      p.style.animationDelay = (Math.random() * 0.5) + 's';
      p.style.transform = 'rotate(' + (Math.random() * 360) + 'deg)';
      confettiEl.appendChild(p);
    }
    overlay.classList.add('mission4-badge-overlay--visible');
    overlay.setAttribute('aria-hidden', 'false');
    if (navigator.vibrate) navigator.vibrate([50, 30, 50, 30, 50]);
  }

  function hideBadgeOverlayAndGoHome() {
    var overlay = document.getElementById('mission4-badge-overlay');
    if (overlay) {
      overlay.classList.remove('mission4-badge-overlay--visible');
      overlay.setAttribute('aria-hidden', 'true');
    }
    var p = STORAGE.get();
    if (p) {
      var score = CONFIG.missionScores[4] || 50;
      var alreadyDeployed = (p.deploys || []).some(function (d) { return d.mission === 4; });
      if (!alreadyDeployed) {
        FORM.send({ fullName: p.fullName, regNumber: p.regNumber, department: p.department, level: p.level, mission: '4', score: String(score), result: 'correct' });
        p.deploys = p.deploys || [];
        p.deploys.push({ mission: 4, score: score });
        STORAGE.set(p);
      }
    }
    window.location.href = 'dashboard.html';
  }

  function checkCompletionRewards(result) {
    if (!result) return;
    if (result.sequenceOk && !prevSequenceOk) {
      try { playSound('structure'); } catch (e) {}
      try { showMiniReward('mission4-canvas', '22'); } catch (e) {}
    }
    prevSequenceOk = result.sequenceOk;
    if (result.score >= 100 && !badgeShown) {
      badgeShown = true;
      try { playSound('all'); } catch (e) {}
      try { showBadgeOverlay(); } catch (e) {}
      if (window.ARCHITECT_REWARDS) window.ARCHITECT_REWARDS.complete();
    }
  }

  function updateLivePreview() {
    var el = document.getElementById('mission4-preview-table');
    if (!el) return;
    var html = state.lines.map(function (s) { return s.html; }).join('');
    el.classList.remove('studio-preview-render--broken', 'studio-preview-render--empty');
    if (html.trim()) {
      el.innerHTML = html;
    } else {
      el.innerHTML = '<span class="mission4-placeholder">Place snippets in order (line 1 to 22)</span>';
      el.classList.add('studio-preview-render--empty');
    }
    var result = computeIntegrity();
    var integrityVal = document.getElementById('mission4-integrity-value');
    var integrityBreak = document.getElementById('mission4-integrity-breakdown');
    if (integrityVal) integrityVal.textContent = result.score + '%';
    if (integrityBreak) {
      var orderHint = '';
      if (!result.breakdown.order && state.lines.length > 0) {
        var correctPrefix = countCorrectPrefix();
        if (correctPrefix < EXPECTED_ORDER.length) {
          var expectedId = EXPECTED_ORDER[correctPrefix];
          var actualId = state.lines[correctPrefix] ? state.lines[correctPrefix].id : '(missing)';
          orderHint = ' <span style="font-size:0.7em;color:#78716c;">(Line ' + (correctPrefix + 1) + ': expected ' + expectedId + ', got ' + actualId + ')</span>';
        }
      }
      integrityBreak.innerHTML = '<span class="' + (result.breakdown.structure ? 'studio-diag-ok' : 'studio-diag-fail') + '">S</span> ' +
        '<span class="' + (result.breakdown.semantics ? 'studio-diag-ok' : 'studio-diag-fail') + '">E</span> ' +
        '<span class="' + (result.breakdown.order ? 'studio-diag-ok' : 'studio-diag-fail') + '">O</span>' + orderHint;
    }
    checkCompletionRewards(result);
  }

  function render() {
    renderPool();
    renderZone('mission4-lines', state.lines);
    updateSelectionUI();
    updateLivePreview();
    updatePoolCount();
    updateNextHint();
  }

  function updatePoolCount() {
    var badge = document.getElementById('mission4-pool-count');
    if (badge) badge.textContent = state.pool.length;
  }

  function updateNextHint() {
    var hint = document.getElementById('mission4-next-hint');
    if (!hint) return;
    var nextIndex = state.lines.length;
    if (nextIndex > 0 && nextIndex < EXPECTED_ORDER.length) {
      hint.textContent = nextIndex + ' / 22';
      hint.className = 'mission4-next-hint mission4-next-hint--visible';
    } else if (nextIndex >= EXPECTED_ORDER.length) {
      hint.textContent = '22 / 22';
      hint.className = 'mission4-next-hint mission4-next-hint--done';
    } else {
      hint.textContent = '';
      hint.className = 'mission4-next-hint';
    }
  }

  function highlightNextSnippet() {
    document.querySelectorAll('.code-snippet').forEach(function (el) {
      el.classList.remove('mission4-snippet-next');
    });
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

  function onDragStart(e) {
    var el = e.target.closest('[data-id]');
    if (!el) return;
    draggedId = el.dataset.id;
    var zone = el.closest('.studio-build-pool') || el.closest('.studio-build-canvas') || el.closest('.drag-drop-target');
    if (zone) {
      if (zone.id === 'mission4-pool') draggedFrom = 'pool';
      else if (zone.id === 'mission4-canvas') draggedFrom = 'lines';
      else draggedFrom = 'pool';
    } else draggedFrom = 'pool';
    e.dataTransfer.setData('text/plain', el.dataset.id);
    e.dataTransfer.effectAllowed = 'move';
  }

  function getSnippetById(id) {
    var s = ALL_SNIPPETS.find(function (x) { return x.id === id; });
    if (s) return s;
    var fromPool = state.pool.find(function (x) { return x.id === id; });
    if (fromPool) return fromPool;
    var fromLines = state.lines.find(function (x) { return x.id === id; });
    return fromLines || null;
  }

  function getZoneFromEl(el) {
    var zone = el && el.closest && (el.closest('.studio-build-pool') || el.closest('.studio-build-canvas') || el.closest('.drag-drop-target'));
    if (!zone) return null;
    if (zone.id === 'mission4-pool') return 'pool';
    if (zone.id === 'mission4-canvas') return 'lines';
    return null;
  }

  function performMove(id, fromZone, toListType, insertIndex) {
    var snip = getSnippetById(id);
    if (!snip) return;
    var ref = { id: snip.id, html: snip.html, sortOrder: snip.sortOrder };

    if (fromZone === 'pool') state.pool = state.pool.filter(function (s) { return s.id !== id; });
    else if (fromZone === 'lines') state.lines = state.lines.filter(function (s) { return s.id !== id; });

    if (toListType === 'pool') state.pool.push(ref);
    else if (toListType === 'lines') {
      if (insertIndex != null && insertIndex >= 0 && insertIndex <= state.lines.length) state.lines.splice(insertIndex, 0, ref);
      else state.lines.push(ref);
    }

    if (toListType === 'lines') {
      var R = window.ARCHITECT_REWARDS;
      if (R) {
        var idx = -1;
        for (var i = state.lines.length - 1; i >= 0; i--) {
          if (state.lines[i] && state.lines[i].id === ref.id) { idx = i; break; }
        }
        var expectedId = (idx >= 0 && idx < EXPECTED_ORDER.length) ? EXPECTED_ORDER[idx] : null;
        if (expectedId && ref.id === expectedId) R.hit(); else R.miss();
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
    var el = document.getElementById('mission4-drop-preview');
    if (!el) return;
    el.textContent = 'Line ' + (index + 1);
    el.classList.add('puzzle-drop-preview-visible');
    var r = panelBody.getBoundingClientRect();
    el.style.left = (r.left + 16) + 'px';
    el.style.top = (r.top - 8) + 'px';
  }
  function hideDropPreview() {
    var el = document.getElementById('mission4-drop-preview');
    if (el) el.classList.remove('puzzle-drop-preview-visible');
    currentDropIndex = null;
    currentDropPanel = null;
  }

  function onDrop(e, targetList) {
    e.preventDefault();
    e.currentTarget.classList.remove('drag-over');
    var id = e.dataTransfer.getData('text/plain');
    if (!id) return;
    var idx = (currentDropPanel === e.currentTarget && targetList === 'lines') ? currentDropIndex : undefined;
    if (targetList === 'lines' && idx === undefined && state.lines.length > 0) idx = state.lines.length;
    performMove(id, draggedFrom, targetList, idx);
    hideDropPreview();
    document.querySelectorAll('.drag-drop-target').forEach(function (z) { z.classList.remove('drag-over'); });
  }

  function init() {
    selectedId = null;
    selectedFrom = null;
    badgeShown = false;
    prevSequenceOk = false;
    var fb = document.getElementById('mission4-feedback');
    if (fb) fb.classList.add('hidden');
    state = {
      pool: shuffleArray(ALL_SNIPPETS.map(function (s) { return { id: s.id, html: s.html, sortOrder: s.sortOrder }; })),
      lines: [],
    };
    if (window.ARCHITECT_REWARDS) window.ARCHITECT_REWARDS.reset();
    render();
    var p = (typeof STORAGE !== 'undefined' && STORAGE.get) ? STORAGE.get() : null;
    if (!p || !p.architectId) {
      window.location.href = 'entry.html';
      return;
    }
    document.querySelectorAll('.drag-drop-target').forEach(function (target) {
      target.addEventListener('dragover', function (e) {
        e.preventDefault();
        e.currentTarget.classList.add('drag-over');
        var listType = e.currentTarget.getAttribute('data-list-type');
        if (listType === 'lines') {
          currentDropPanel = e.currentTarget;
          currentDropIndex = getDropIndex(e.currentTarget, e.clientY);
          showDropPreview(e.currentTarget, currentDropIndex);
        } else { hideDropPreview(); }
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
        var zoneEl = under && under.closest && (under.closest('.studio-build-pool') || under.closest('.studio-build-canvas') || under.closest('.drag-drop-target'));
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
        var zoneEl = under && under.closest && (under.closest('.studio-build-pool') || under.closest('.studio-build-canvas') || under.closest('.drag-drop-target'));
        var toList = zoneEl ? zoneEl.getAttribute('data-list-type') : null;
        var dropIdx = (toList === 'lines') ? getDropIndex(zoneEl, lastTouchY) : undefined;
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
          if (toList === 'lines') {
            var idx = getDropIndex(panelTarget, lastTouchY);
            if (idx < 0) idx = state.lines.length;
            performMove(selectedId, selectedFrom, toList, idx);
          } else if (toList === 'pool') {
            performMove(selectedId, selectedFrom, toList);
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
      var panelTarget = e.target.closest('.studio-build-pool') || e.target.closest('.studio-build-canvas') || e.target.closest('.drag-drop-target');
      var snippetTarget = e.target.closest('.code-snippet') || e.target.closest('.code-line');
      if (snippetTarget && snippetTarget.dataset.id) {
        if (selectedId === snippetTarget.dataset.id) selectedId = null; else { selectedId = snippetTarget.dataset.id; selectedFrom = getZoneFromEl(snippetTarget); }
        updateSelectionUI();
      } else if (panelTarget && selectedId) {
        var toList = panelTarget.getAttribute('data-list-type');
        var idx;
        if (toList === 'lines') {
          var lineEl = e.target.closest('.mission4-code-line');
          if (lineEl && lineEl.dataset.index != null) {
            idx = parseInt(lineEl.dataset.index, 10);
          } else {
            idx = state.lines.length;
          }
          performMove(selectedId, selectedFrom, toList, idx);
        } else {
          performMove(selectedId, selectedFrom, toList);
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

  document.getElementById('mission4-reset').addEventListener('click', init);

  var badgeHomeBtn = document.getElementById('mission4-badge-home');
  if (badgeHomeBtn) badgeHomeBtn.addEventListener('click', hideBadgeOverlayAndGoHome);

  var resultOverlay = (function () {
    var overlay = document.getElementById('mission4-result-overlay');
    var card = document.getElementById('mission4-result-overlay-card');
    var content = document.getElementById('mission4-result-overlay-content');
    var dismissBtn = document.getElementById('mission4-result-dismiss');
    var backdrop = document.getElementById('mission4-result-overlay-backdrop');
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
        : '<span class="deploy-result-overlay-icon" aria-hidden="true">✗</span><span class="deploy-result-overlay-text">Wrong. Follow the rules and check order (1–22).</span>';
      if (dismissBtn) dismissBtn.classList.toggle('deploy-result-overlay-dismiss--hidden', isCorrect);
      overlay.classList.add('deploy-result-overlay--visible');
      overlay.setAttribute('aria-hidden', 'false');
    }
    if (dismissBtn) dismissBtn.addEventListener('click', hide);
    if (backdrop) backdrop.addEventListener('click', hide);
    return { show: show, hide: hide };
  })();

  document.getElementById('mission4-deploy').addEventListener('click', function () {
    var result = computeIntegrity();
    var isValid = result.score >= 100 && result.sequenceOk;
    var feedback = document.getElementById('mission4-feedback');
    var p = STORAGE.get();
    if (!p) return;

    var alreadyDeployed = (p.deploys || []).some(function (d) { return d.mission === 4; });

    if (isValid) {
      var score = CONFIG.missionScores[4] || 50;
      if (!alreadyDeployed) {
        FORM.send({ fullName: p.fullName, regNumber: p.regNumber, department: p.department, level: p.level, mission: '4', score: String(score), result: 'correct' });
        p.deploys = p.deploys || [];
        p.deploys.push({ mission: 4, score: score });
        STORAGE.set(p);
      }
      resultOverlay.show(true);
      feedback.innerHTML = '<div class="deploy-result deploy-result-correct"><span class="deploy-result-icon">✓</span><span class="deploy-result-text">Correct</span></div>';
      feedback.className = 'studio-feedback deploy-result-box deploy-result-correct-box';
      feedback.classList.remove('hidden');
      setTimeout(function () { window.location.href = 'dashboard.html'; }, 1800);
    } else {
      resultOverlay.show(false);
      feedback.innerHTML = '<div class="deploy-result deploy-result-wrong"><span class="deploy-result-icon">✗</span><span class="deploy-result-text">Wrong. Follow the rules and place all 22 lines in the correct order.</span></div>';
      feedback.className = 'studio-feedback deploy-result-box deploy-result-wrong-box';
      feedback.classList.remove('hidden');
    }
  });

  setupTouchAndTap();
  function runInit() {
    try {
      init();
    } catch (e) {
      console.error('Mission 4 init:', e);
      var container = document.getElementById('mission4-pool');
      if (container) container.innerHTML = '<p class="studio-preview-render--empty" style="color:#f7768e;">Load error. Refresh the page.</p>';
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', runInit);
  } else {
    runInit();
  }
})();
