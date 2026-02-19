/**
 * ARCHITECT // 5 — Mission 3: Images · Media Node (Advanced).
 * Writeup-driven. Two figures. Large snippet pool — impossible to guess without rules.
 * Structure 50% · Attributes 30% · Order 20%.
 */
(function () {
  var CONFIG = window.ARCHITECT_CONFIG;
  var STORAGE = window.ARCHITECT_STORAGE;
  var FORM = window.ARCHITECT_FORM;

  /* Correct: 8 snippets for two figures (2 open, 2 close, 2 img, 2 figcaption) */
  var CORRECT = [
    { id: 'fig-open-1', html: '<figure>', sortOrder: 0 },
    { id: 'fig-open-2', html: '<figure>', sortOrder: 1 },
    { id: 'fig-close-1', html: '</figure>', sortOrder: 98 },
    { id: 'fig-close-2', html: '</figure>', sortOrder: 99 },
    { id: 'img-workspace', html: '<img src="workspace.jpg" alt="Laptop on desk">', sortOrder: 10 },
    { id: 'img-team', html: '<img src="team.jpg" alt="Team meeting">', sortOrder: 11 },
    { id: 'cap-workspace', html: '<figcaption>Laptop workspace setup</figcaption>', sortOrder: 20 },
    { id: 'cap-team', html: '<figcaption>Team meeting</figcaption>', sortOrder: 21 },
  ];

  /* Decoys: wrong structure, wrong alt, wrong caption element, wrong content — can't guess */
  var NOISE = [
    { id: 'div-open', html: '<div>', sortOrder: 30 },
    { id: 'div-close', html: '</div>', sortOrder: 31 },
    { id: 'section-open', html: '<section>', sortOrder: 32 },
    { id: 'section-close', html: '</section>', sortOrder: 33 },
    { id: 'img-workspace-no-alt', html: '<img src="workspace.jpg">', sortOrder: 40 },
    { id: 'img-workspace-filename', html: '<img src="workspace.jpg" alt="workspace.jpg">', sortOrder: 41 },
    { id: 'img-workspace-empty-alt', html: '<img src="workspace.jpg" alt="">', sortOrder: 42 },
    { id: 'img-team-no-alt', html: '<img src="team.jpg">', sortOrder: 43 },
    { id: 'img-team-wrong-alt', html: '<img src="team.jpg" alt="team">', sortOrder: 44 },
    { id: 'img-team-filename', html: '<img src="team.jpg" alt="team.jpg">', sortOrder: 45 },
    { id: 'img-wrong-src', html: '<img src="office.jpg" alt="Office">', sortOrder: 46 },
    { id: 'p-caption-workspace', html: '<p>Laptop workspace setup</p>', sortOrder: 50 },
    { id: 'p-caption-team', html: '<p>Team meeting</p>', sortOrder: 51 },
    { id: 'figcap-wrong-text1', html: '<figcaption>Workspace</figcaption>', sortOrder: 52 },
    { id: 'figcap-wrong-text2', html: '<figcaption>Meeting room</figcaption>', sortOrder: 53 },
    { id: 'decoy-fig-open', html: '<figure>', sortOrder: 60 },
    { id: 'decoy-fig-close', html: '</figure>', sortOrder: 61 },
    { id: 'span-open', html: '<span class="media">', sortOrder: 62 },
    { id: 'span-close', html: '</span>', sortOrder: 63 },
    { id: 'article-open', html: '<article>', sortOrder: 64 },
    { id: 'article-close', html: '</article>', sortOrder: 65 },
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

  /** Role by id — any valid <figure>/</figure> counts; correct img/figcaption must match figure. */
  function getSnippetRole(id) {
    if (id === 'fig-open-1' || id === 'fig-open-2' || id === 'decoy-fig-open') return 'figure-open';
    if (id === 'fig-close-1' || id === 'fig-close-2' || id === 'decoy-fig-close') return 'figure-close';
    if (id === 'img-workspace') return 'img-workspace';
    if (id === 'img-team') return 'img-team';
    if (id === 'cap-workspace') return 'figcaption-workspace';
    if (id === 'cap-team') return 'figcaption-team';
    return 'noise';
  }

  var state = { pool: [], figure1: [], figure2: [] };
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
  var rewardShown = false;
  var prevF1ok = false;
  var prevF2ok = false;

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
    var container = document.getElementById('mission3-pool');
    if (!container) return;
    container.innerHTML = '';
    state.pool.forEach(function (snip) {
      container.appendChild(makeSnippetEl(snip, true));
    });
  }

  function renderZone(containerId, arr) {
    var container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '';
    arr.forEach(function (snip, idx) {
      var line = document.createElement('div');
      line.className = 'code-line';
      line.dataset.id = snip.id;
      line.dataset.index = idx;
      line.draggable = true;
      line.addEventListener('dragstart', onDragStart);
      line.innerHTML = '<span class="code-line-num">' + (idx + 1) + '</span><span class="code-line-content">' + syntaxHighlight(snip.html) + '</span>';
      container.appendChild(line);
    });
  }

  function validFigureFour(arr) {
    if (arr.length !== 4) return false;
    var r0 = getSnippetRole(arr[0].id);
    var r1 = getSnippetRole(arr[1].id);
    var r2 = getSnippetRole(arr[2].id);
    var r3 = getSnippetRole(arr[3].id);
    return r0 === 'figure-open' && r1 === 'img-workspace' && r2 === 'figcaption-workspace' && r3 === 'figure-close';
  }

  function validFigureTwo(arr) {
    if (arr.length !== 4) return false;
    var r0 = getSnippetRole(arr[0].id);
    var r1 = getSnippetRole(arr[1].id);
    var r2 = getSnippetRole(arr[2].id);
    var r3 = getSnippetRole(arr[3].id);
    return r0 === 'figure-open' && r1 === 'img-team' && r2 === 'figcaption-team' && r3 === 'figure-close';
  }

  function computeIntegrity() {
    var f1ok = validFigureFour(state.figure1);
    var f2ok = validFigureTwo(state.figure2);

    var structure = 0;
    if (f1ok) structure += 25;
    if (f2ok) structure += 25;

    var attributes = 0;
    var hasWorkspaceImg = state.figure1.some(function (s) { return getSnippetRole(s.id) === 'img-workspace'; });
    var hasTeamImg = state.figure2.some(function (s) { return getSnippetRole(s.id) === 'img-team'; });
    if (hasWorkspaceImg) attributes += 15;
    if (hasTeamImg) attributes += 15;

    var order = 0;
    if (f1ok) order += 10;
    if (f2ok) order += 10;

    var score = Math.min(100, structure + attributes + order);
    return {
      score: score,
      breakdown: {
        structure: structure >= 50,
        attributes: attributes >= 30,
        order: order >= 20,
      },
      f1ok: f1ok,
      f2ok: f2ok,
    };
  }

  function getCoachHint() {
    function roleDesc(role) {
      if (role === 'figure-open') return '<figure>';
      if (role === 'figure-close') return '</figure>';
      if (role === 'img-workspace') return 'workspace <img ... alt="Laptop on desk">';
      if (role === 'figcaption-workspace') return 'workspace <figcaption>...';
      if (role === 'img-team') return 'team <img ... alt="Team meeting">';
      if (role === 'figcaption-team') return 'team <figcaption>...';
      return 'decoy snippet';
    }

    function firstMismatch(arr, expectedRoles) {
      for (var i = 0; i < expectedRoles.length; i++) {
        if (!arr[i]) return { idx: i, expected: expectedRoles[i], actual: null };
        var actualRole = getSnippetRole(arr[i].id);
        if (actualRole !== expectedRoles[i] && !(expectedRoles[i] === 'figure-open' && actualRole === 'figure-open') && !(expectedRoles[i] === 'figure-close' && actualRole === 'figure-close')) {
          return { idx: i, expected: expectedRoles[i], actual: actualRole };
        }
      }
      return null;
    }

    var exp1 = ['figure-open', 'img-workspace', 'figcaption-workspace', 'figure-close'];
    var exp2 = ['figure-open', 'img-team', 'figcaption-team', 'figure-close'];

    var m1 = firstMismatch(state.figure1, exp1);
    if (m1) {
      if (m1.actual == null) return 'Figure 1: build 4 lines in order — <figure> → workspace <img> → workspace <figcaption> → </figure>.';
      return 'Figure 1, line ' + (m1.idx + 1) + ': expected ' + roleDesc(m1.expected) + ', but you placed ' + roleDesc(m1.actual) + '.';
    }

    var m2 = firstMismatch(state.figure2, exp2);
    if (m2) {
      if (m2.actual == null) return 'Figure 2: build 4 lines in order — <figure> → team <img> → team <figcaption> → </figure>.';
      return 'Figure 2, line ' + (m2.idx + 1) + ': expected ' + roleDesc(m2.expected) + ', but you placed ' + roleDesc(m2.actual) + '.';
    }

    return 'Rule: each figure must be exactly 4 lines — <figure>, then the correct <img>, then matching <figcaption>, then </figure>.';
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
    var panel = document.getElementById(panelId || 'mission3-figure1');
    if (!panel) return;
    var rect = panel.getBoundingClientRect();
    var wrap = document.createElement('div');
    wrap.className = 'mission3-mini-reward';
    wrap.setAttribute('aria-live', 'polite');
    wrap.style.cssText = 'left:' + (rect.left + rect.width / 2) + 'px;top:' + (rect.top + rect.height / 2 - 20) + 'px;z-index:9999;';
    wrap.innerHTML = '<span class="mission3-mini-reward-burst"></span><span class="mission3-mini-reward-text">' + (label || '✓') + '</span>';
    document.body.appendChild(wrap);
    if (navigator.vibrate) navigator.vibrate([30, 20, 30]);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        wrap.classList.add('mission3-mini-reward--visible');
      });
    });
    setTimeout(function () {
      wrap.classList.add('mission3-mini-reward--out');
      setTimeout(function () {
        if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
      }, 400);
    }, 1200);
  }

  function showBadgeOverlay() {
    var overlay = document.getElementById('mission3-badge-overlay');
    var confettiEl = document.getElementById('mission3-badge-confetti');
    if (!overlay || !confettiEl) return;
    confettiEl.innerHTML = '';
    var colors = ['#7dcfff', '#b4f9f8', '#fbbf24', '#f59e0b', '#a78bfa', '#c4b5fd'];
    for (var i = 0; i < 50; i++) {
      var p = document.createElement('div');
      p.className = 'mission3-confetti-piece';
      p.style.backgroundColor = colors[i % colors.length];
      p.style.left = (Math.random() * 100) + '%';
      p.style.animationDelay = (Math.random() * 0.5) + 's';
      p.style.transform = 'rotate(' + (Math.random() * 360) + 'deg)';
      confettiEl.appendChild(p);
    }
    overlay.classList.add('mission3-badge-overlay--visible');
    overlay.setAttribute('aria-hidden', 'false');
    if (navigator.vibrate) navigator.vibrate([50, 30, 50, 30, 50]);
  }

  function hideBadgeOverlayAndGoHome() {
    var overlay = document.getElementById('mission3-badge-overlay');
    if (overlay) {
      overlay.classList.remove('mission3-badge-overlay--visible');
      overlay.setAttribute('aria-hidden', 'true');
    }
    var p = STORAGE.get();
    if (p) {
      var score = CONFIG.missionScores[3] || 50;
      var alreadyDeployed = (p.deploys || []).some(function (d) { return d.mission === 3; });
      if (!alreadyDeployed) {
        FORM.send({ fullName: p.fullName, regNumber: p.regNumber, department: p.department, level: p.level, mission: '3', score: String(score), result: 'correct' });
        p.deploys = p.deploys || [];
        p.deploys.push({ mission: 3, score: score });
        STORAGE.set(p);
      }
    }
    window.location.href = 'dashboard.html';
  }

  function checkCompletionRewards(result) {
    if (!result) return;
    var f1ok = result.f1ok;
    var f2ok = result.f2ok;
    if (f1ok && !prevF1ok) {
      try { playSound('structure'); } catch (e) {}
      try { showMiniReward('mission3-figure1', '1'); } catch (e) {}
    }
    if (f2ok && !prevF2ok) {
      try { playSound('structure'); } catch (e) {}
      try { showMiniReward('mission3-figure2', '2'); } catch (e) {}
    }
    prevF1ok = f1ok;
    prevF2ok = f2ok;
    if (result.score >= 100 && !badgeShown) {
      badgeShown = true;
      try { playSound('all'); } catch (e) {}
      try { showBadgeOverlay(); } catch (e) {}
      if (window.ARCHITECT_REWARDS) window.ARCHITECT_REWARDS.complete();
    }
  }

  function updateLivePreview() {
    var el = document.getElementById('mission3-preview-figure');
    if (!el) return;
    var html = state.figure1.map(function (s) { return s.html; }).join('') + state.figure2.map(function (s) { return s.html; }).join('');
    el.classList.remove('studio-preview-render--broken', 'studio-preview-render--empty');
    if (html.trim()) {
      el.innerHTML = html;
    } else {
      el.innerHTML = '<span class="live-webview-placeholder">Place snippets in First figure and Second figure</span>';
      el.classList.add('studio-preview-render--empty');
    }
    var result = computeIntegrity();
    var integrityVal = document.getElementById('mission3-integrity-value');
    var integrityBreak = document.getElementById('mission3-integrity-breakdown');
    if (integrityVal) integrityVal.textContent = result.score + '%';
    if (integrityBreak) {
      integrityBreak.innerHTML = '<span class="' + (result.breakdown.structure ? 'studio-diag-ok' : 'studio-diag-fail') + '">S</span> ' +
        '<span class="' + (result.breakdown.attributes ? 'studio-diag-ok' : 'studio-diag-fail') + '">A</span> ' +
        '<span class="' + (result.breakdown.order ? 'studio-diag-ok' : 'studio-diag-fail') + '">O</span>';
    }
    checkCompletionRewards(result);
  }

  function render() {
    renderPool();
    renderZone('mission3-figure1-lines', state.figure1);
    renderZone('mission3-figure2-lines', state.figure2);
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

  function onDragStart(e) {
    var el = e.target.closest('[data-id]');
    if (!el) return;
    draggedId = el.dataset.id;
    var zone = el.closest('.studio-build-pool') || el.closest('.studio-build-canvas') || el.closest('.drag-drop-target');
    if (zone) {
      if (zone.id === 'mission3-pool') draggedFrom = 'pool';
      else if (zone.id === 'mission3-figure1') draggedFrom = 'figure1';
      else if (zone.id === 'mission3-figure2') draggedFrom = 'figure2';
      else draggedFrom = 'pool';
    } else draggedFrom = 'pool';
    e.dataTransfer.setData('text/plain', el.dataset.id);
    e.dataTransfer.effectAllowed = 'move';
  }

  function getSnippetById(id) {
    var s = ALL_SNIPPETS.find(function (x) { return x.id === id; });
    if (s) return s;
    return state.pool.find(function (x) { return x.id === id; }) ||
      state.figure1.find(function (x) { return x.id === id; }) ||
      state.figure2.find(function (x) { return x.id === id; });
  }

  function getZoneFromEl(el) {
    var zone = el && el.closest && (el.closest('.studio-build-pool') || el.closest('.studio-build-canvas') || el.closest('.drag-drop-target'));
    if (!zone) return null;
    if (zone.id === 'mission3-pool') return 'pool';
    if (zone.id === 'mission3-figure1') return 'figure1';
    if (zone.id === 'mission3-figure2') return 'figure2';
    return null;
  }

  function performMove(id, fromZone, toListType, insertIndex) {
    var snip = getSnippetById(id);
    if (!snip) return;
    var ref = { id: snip.id, html: snip.html, sortOrder: snip.sortOrder };

    if (fromZone === 'pool') state.pool = state.pool.filter(function (s) { return s.id !== id; });
    else if (fromZone === 'figure1') state.figure1 = state.figure1.filter(function (s) { return s.id !== id; });
    else if (fromZone === 'figure2') state.figure2 = state.figure2.filter(function (s) { return s.id !== id; });

    if (toListType === 'pool') state.pool.push(ref);
    else if (toListType === 'figure1') {
      if (insertIndex != null && insertIndex >= 0 && insertIndex <= state.figure1.length) state.figure1.splice(insertIndex, 0, ref);
      else state.figure1.push(ref);
    } else if (toListType === 'figure2') {
      if (insertIndex != null && insertIndex >= 0 && insertIndex <= state.figure2.length) state.figure2.splice(insertIndex, 0, ref);
      else state.figure2.push(ref);
    }

    if (fromZone === 'pool' && (toListType === 'figure1' || toListType === 'figure2')) {
      var R = window.ARCHITECT_REWARDS;
      var C = window.ARCHITECT_COACH;
      if (R || C) {
        var role = getSnippetRole(ref.id);
        var ok = false;
        if (role !== 'noise') {
          var arr = toListType === 'figure1' ? state.figure1 : state.figure2;
          var idx = -1;
          for (var i = arr.length - 1; i >= 0; i--) {
            if (arr[i] && arr[i].id === ref.id) { idx = i; break; }
          }
          var expected = null;
          if (toListType === 'figure1') {
            if (idx === 0) expected = 'figure-open';
            else if (idx === 1) expected = 'img-workspace';
            else if (idx === 2) expected = 'figcaption-workspace';
            else if (idx === 3) expected = 'figure-close';
          } else {
            if (idx === 0) expected = 'figure-open';
            else if (idx === 1) expected = 'img-team';
            else if (idx === 2) expected = 'figcaption-team';
            else if (idx === 3) expected = 'figure-close';
          }
          ok = !!(expected && role === expected);
        }
        if (R) { if (ok) R.hit(); else R.miss(); }
        if (C) { if (ok) C.hit(3); else C.miss(3, getCoachHint); }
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

  function onDrop(e, targetList) {
    e.preventDefault();
    e.currentTarget.classList.remove('drag-over');
    var id = e.dataTransfer.getData('text/plain');
    if (!id) return;
    var idx = (currentDropPanel === e.currentTarget && targetList !== 'pool') ? currentDropIndex : undefined;
    performMove(id, draggedFrom, targetList, idx);
    hideDropPreview();
    document.querySelectorAll('.drag-drop-target').forEach(function (z) { z.classList.remove('drag-over'); });
  }

  function init() {
    selectedId = null;
    selectedFrom = null;
    badgeShown = false;
    rewardShown = false;
    prevF1ok = false;
    prevF2ok = false;
    var fb = document.getElementById('mission3-feedback');
    if (fb) fb.classList.add('hidden');
    state = {
      pool: shuffleArray(ALL_SNIPPETS.map(function (s) { return { id: s.id, html: s.html, sortOrder: s.sortOrder }; })),
      figure1: [],
      figure2: [],
    };
    if (window.ARCHITECT_REWARDS) window.ARCHITECT_REWARDS.reset();
    if (window.ARCHITECT_COACH) window.ARCHITECT_COACH.reset(3);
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
        if (zoneEl) {
          var listType = zoneEl.getAttribute('data-list-type');
          if (listType && listType !== 'pool') {
            var idx = getDropIndex(zoneEl, y);
            showDropPreview(zoneEl, idx);
          } else hideDropPreview();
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
        var dropIdx = (toList && toList !== 'pool') ? getDropIndex(zoneEl, lastTouchY) : undefined;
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
          if (toList) performMove(selectedId, selectedFrom, toList);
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
        if (toList) performMove(selectedId, selectedFrom, toList);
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

  document.getElementById('mission3-reset').addEventListener('click', init);

  var badgeHomeBtn = document.getElementById('mission3-badge-home');
  if (badgeHomeBtn) badgeHomeBtn.addEventListener('click', hideBadgeOverlayAndGoHome);

  var resultOverlay = (function () {
    var overlay = document.getElementById('mission3-result-overlay');
    var card = document.getElementById('mission3-result-overlay-card');
    var content = document.getElementById('mission3-result-overlay-content');
    var dismissBtn = document.getElementById('mission3-result-dismiss');
    var backdrop = document.getElementById('mission3-result-overlay-backdrop');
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

  document.getElementById('mission3-deploy').addEventListener('click', function () {
    var result = computeIntegrity();
    var isValid = result.score >= 100 && result.f1ok && result.f2ok;
    var feedback = document.getElementById('mission3-feedback');
    var p = STORAGE.get();
    if (!p) return;

    var alreadyDeployed = (p.deploys || []).some(function (d) { return d.mission === 3; });

    if (isValid) {
      var score = CONFIG.missionScores[3] || 50;
      if (!alreadyDeployed) {
        FORM.send({ fullName: p.fullName, regNumber: p.regNumber, department: p.department, level: p.level, mission: '3', score: String(score), result: 'correct' });
        p.deploys = p.deploys || [];
        p.deploys.push({ mission: 3, score: score });
        STORAGE.set(p);
      }
      resultOverlay.show(true);
      feedback.innerHTML = '<div class="deploy-result deploy-result-correct"><span class="deploy-result-icon">✓</span><span class="deploy-result-text">Correct</span></div>';
      feedback.className = 'studio-feedback deploy-result-box deploy-result-correct-box';
      feedback.classList.remove('hidden');
      setTimeout(function () { window.location.href = 'dashboard.html'; }, 1800);
    } else {
      resultOverlay.show(false);
      feedback.innerHTML = '<div class="deploy-result deploy-result-wrong"><span class="deploy-result-icon">✗</span><span class="deploy-result-text">Wrong. Follow the rules and check both figures.</span></div>';
      feedback.className = 'studio-feedback deploy-result-box deploy-result-wrong-box';
      feedback.classList.remove('hidden');
    }
  });

  setupTouchAndTap();
  function runInit() {
    try {
      init();
    } catch (e) {
      console.error('Mission 3 init:', e);
      var container = document.getElementById('mission3-pool');
      if (container) container.innerHTML = '<p class="studio-preview-render--empty" style="color:#f7768e;">Load error. Refresh the page.</p>';
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', runInit);
  } else {
    runInit();
  }
})();
