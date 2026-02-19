/**
 * ARCHITECT // 5 — Mission 6: Description lists (Studio).
 * Reference Architecture + Tag Bank (with noise) + Live Preview + Integrity + Code View.
 */
(function () {
  var CONFIG = window.ARCHITECT_CONFIG;
  var STORAGE = window.ARCHITECT_STORAGE;
  var FORM = window.ARCHITECT_FORM;

  /* Lengths mixed: some dt LONGER than dd, some dd longer than dt — cannot guess "dt short, dd long". */
  var SNIPPETS = [
    { id: 'dl-open', html: '<dl>', sortOrder: 0 },
    { id: 'dl-close', html: '</dl>', sortOrder: 99 },
    { id: 'dt-1', html: '<dt>Stem</dt>', sortOrder: 1 },
    { id: 'dt-2', html: '<dt>Photosynthesis</dt>', sortOrder: 3 },
    { id: 'dt-3', html: '<dt>Root</dt>', sortOrder: 5 },
    { id: 'dd-1', html: '<dd>Supports leaves and flowers.</dd>', sortOrder: 2 },
    { id: 'dd-2', html: '<dd>Light.</dd>', sortOrder: 4 },
    { id: 'dd-3', html: '<dd>Anchors the plant and absorbs water and nutrients from the soil.</dd>', sortOrder: 6 },
    { id: 'dd-alt1', html: '<dd>Axis.</dd>', sortOrder: 7 },
    { id: 'dd-alt2', html: '<dd>Sun.</dd>', sortOrder: 8 },
    { id: 'dd-alt3', html: '<dd>Below ground.</dd>', sortOrder: 9 },
  ];
  var REQUIRED_IDS = ['dl-open', 'dl-close', 'dt-1', 'dt-2', 'dt-3'];
  /* Decoys: wrong tags, single-dd "headers", same word in wrong role, extra dt/dd, other tags. No overlap with sample (cooking) or snippets (botany). */
  var NOISE = [
    { id: 'ul-open', html: '<ul>', sortOrder: 50 },
    { id: 'ul-close', html: '</ul>', sortOrder: 51 },
    { id: 'li-item', html: '<li>Item</li>', sortOrder: 52 },
    { id: 'div-open', html: '<div>', sortOrder: 53 },
    { id: 'span-wrap', html: '<span>term</span>', sortOrder: 54 },
    { id: 'decoy-dd-single1', html: '<dd>Glossary</dd>', sortOrder: 55 },
    { id: 'decoy-dd-single2', html: '<dd>List</dd>', sortOrder: 56 },
    { id: 'decoy-dd-single3', html: '<dd>Terms</dd>', sortOrder: 57 },
    { id: 'decoy-dd-stem', html: '<dd>Stem</dd>', sortOrder: 58 },
    { id: 'decoy-dd-root', html: '<dd>Root</dd>', sortOrder: 59 },
    { id: 'decoy-dt-leaf', html: '<dt>Leaf</dt>', sortOrder: 60 },
    { id: 'decoy-p', html: '<p>Photosynthesis</p>', sortOrder: 61 },
    { id: 'decoy-div', html: '<div>Supports leaves.</div>', sortOrder: 62 },
    { id: 'decoy-dl-close-extra', html: '</dl>', sortOrder: 63 },
    { id: 'decoy-dt-extra', html: '<dt>Seed</dt>', sortOrder: 64 },
    { id: 'decoy-dd-long', html: '<dd>The part of the plant that grows underground and takes in water.</dd>', sortOrder: 65 },
  ];
  var ALL_SNIPPETS = SNIPPETS.concat(NOISE);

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
    if (h === '<dl>') return 'dl-open';
    if (h === '</dl>') return 'dl-close';
    if (/^<dt>[\s\S]*<\/dt>$/i.test(h)) return 'dt';
    if (/^<dd>[\s\S]*<\/dd>$/i.test(h)) return 'dd';
    if (h === '<ul>') return 'ul-open';
    if (h === '</ul>') return 'ul-close';
    if (/^<li>[\s\S]*<\/li>$/i.test(h)) return 'li';
    if (h === '<div>') return 'div';
    if (/^<span>[\s\S]*<\/span>$/i.test(h)) return 'span';
    if (/^<p>[\s\S]*<\/p>$/i.test(h)) return 'other';
    if (/^<div>[\s\S]*<\/div>$/i.test(h)) return 'other';
    return 'other';
  }

  function getDisplayOrder(snip) {
    var t = getTagType(snip.html);
    if (t === 'dl-open') return 0;
    if (t === 'dl-close') return 999;
    if (t === 'dt') return 1;
    if (t === 'dd') return 2;
    return snip.sortOrder != null ? snip.sortOrder : 1;
  }

  var state = { pool: [], dl: [] };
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
  var prevValid = false;
  var rewardShown = false;
  var badgeShown = false;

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
    el.innerHTML = syntaxHighlight(snip.html);
    el.addEventListener('dragstart', onDragStart);
    return el;
  }

  function renderPool() {
    var container = document.getElementById('mission6-snippets');
    if (!container) return;
    container.innerHTML = '';
    state.pool.forEach(function (snip) {
      container.appendChild(makeSnippetEl(snip, true));
    });
  }

  function renderZone(lineContainerId, listType) {
    var arr = state.dl;
    var container = document.getElementById(lineContainerId);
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

  function isValidDlTag(t) {
    return t === 'dl-open' || t === 'dl-close' || t === 'dt' || t === 'dd';
  }
  function hasNoiseTags(types) {
    return types.some(function (t) { return !isValidDlTag(t); });
  }
  /** Returns true if middle is valid dt/dd pairing: each dt followed by at least one dd before next dt. */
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
  function computeIntegrity() {
    var types = state.dl.map(function (s) { return getTagType(s.html); });
    var hasNoise = hasNoiseTags(types);
    var onlyValid = types.every(isValidDlTag);
    var dlOpen = types.filter(function (t) { return t === 'dl-open'; }).length;
    var dlClose = types.filter(function (t) { return t === 'dl-close'; }).length;
    var firstLast = types[0] === 'dl-open' && types[types.length - 1] === 'dl-close';
    var middle = types.slice(1, -1);
    var pairingOk = checkDtDdPairing(middle);
    var containerOk = dlOpen === 1 && dlClose === 1;
    var breakdown = {
      container: containerOk && onlyValid,
      pairs: pairingOk && middle.length >= 2,
      order: firstLast,
    };
    if (hasNoise || !onlyValid) return { score: 0, breakdown: { container: false, pairs: false, order: false } };
    if (state.dl.length === 0) return { score: 0, breakdown: { container: false, pairs: false, order: false } };
    var score = 0;
    if (containerOk) score += 34;
    if (pairingOk) score += 33;
    if (firstLast) score += 33;
    return { score: Math.min(100, score), breakdown: breakdown };
  }

  function getCoachHint() {
    if (!state.dl.length) return 'Build the glossary as: <dl> at the top, then repeat ( <dt> term, then one-or-more <dd> definitions ), then </dl> at the bottom.';

    var types = state.dl.map(function (s) { return getTagType(s.html); });
    var hasNoise = hasNoiseTags(types) || !types.every(isValidDlTag);
    if (hasNoise) return 'Remove non-glossary tags. Inside <dl>, you can only use <dt> and <dd> (no <ul>, <li>, <div>, <p>, etc.).';

    var r = computeIntegrity();
    if (!r.breakdown.order) return 'Order rule: <dl> must be the very first line, and </dl> must be the very last line.';
    if (!r.breakdown.pairs) return 'Pairing rule: every <dt> must be followed by at least one <dd> before the next <dt>.';
    if (!r.breakdown.container) return 'Container rule: you need exactly one <dl> opening tag and one </dl> closing tag.';

    return 'You’re close. Keep the pattern: <dl> → <dt> → <dd> (one or more) → next <dt> → ... → </dl>.';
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

  function showMiniReward() {
    var panel = document.getElementById('mission6-dl');
    if (!panel) return;
    var rect = panel.getBoundingClientRect();
    var wrap = document.createElement('div');
    wrap.className = 'mission6-mini-reward';
    wrap.setAttribute('aria-live', 'polite');
    wrap.style.cssText = 'left:' + (rect.left + rect.width / 2) + 'px;top:' + (rect.top + rect.height / 2 - 20) + 'px;z-index:9999;';
    wrap.innerHTML = '<span class="mission6-mini-reward-burst"></span><span class="mission6-mini-reward-text">A ✓</span>';
    document.body.appendChild(wrap);
    if (navigator.vibrate) navigator.vibrate([30, 20, 30]);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        wrap.classList.add('mission6-mini-reward--visible');
      });
    });
    setTimeout(function () {
      wrap.classList.add('mission6-mini-reward--out');
      setTimeout(function () {
        if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
      }, 400);
    }, 1200);
  }

  function showBadgeOverlay() {
    var overlay = document.getElementById('mission6-badge-overlay');
    var confettiEl = document.getElementById('mission6-badge-confetti');
    if (!overlay || !confettiEl) return;
    confettiEl.innerHTML = '';
    var colors = ['#7dcfff', '#b4f9f8', '#fbbf24', '#f59e0b', '#a78bfa', '#c4b5fd'];
    for (var i = 0; i < 50; i++) {
      var p = document.createElement('div');
      p.className = 'mission6-confetti-piece';
      p.style.backgroundColor = colors[i % colors.length];
      p.style.left = (Math.random() * 100) + '%';
      p.style.animationDelay = (Math.random() * 0.5) + 's';
      p.style.transform = 'rotate(' + (Math.random() * 360) + 'deg)';
      confettiEl.appendChild(p);
    }
    overlay.classList.add('mission6-badge-overlay--visible');
    overlay.setAttribute('aria-hidden', 'false');
    if (navigator.vibrate) navigator.vibrate([50, 30, 50, 30, 50]);
  }

  function hideBadgeOverlayAndGoHome() {
    var overlay = document.getElementById('mission6-badge-overlay');
    if (overlay) {
      overlay.classList.remove('mission6-badge-overlay--visible');
      overlay.setAttribute('aria-hidden', 'true');
    }
    var p = STORAGE.get();
    if (p) {
      var score = CONFIG.missionScores[6] || 50;
      var alreadyDeployed = (p.deploys || []).some(function (d) { return d.mission === 6; });
      if (!alreadyDeployed) {
        FORM.send({ fullName: p.fullName, regNumber: p.regNumber, department: p.department, level: p.level, mission: '6', score: String(score), result: 'correct' });
        p.deploys = p.deploys || [];
        p.deploys.push({ mission: 6, score: score });
        STORAGE.set(p);
      }
    }
    window.location.href = 'dashboard.html';
  }

  function checkCompletionRewards(result) {
    if (!result || result.score < 100) return;
    if (!rewardShown) {
      rewardShown = true;
      try { playSound('structure'); } catch (e) {}
      try { showMiniReward(); } catch (e) {}
    }
    if (!badgeShown) {
      badgeShown = true;
      try { playSound('all'); } catch (e) {}
      try { showBadgeOverlay(); } catch (e) {}
      if (window.ARCHITECT_REWARDS) window.ARCHITECT_REWARDS.complete();
    }
  }

  function updateLivePreview() {
    var el = document.getElementById('mission6-preview-dl');
    if (!el) return;
    var html = state.dl.map(function (s) { return s.html; }).join('');
    var types = state.dl.map(function (s) { return getTagType(s.html); });
    var hasNoise = hasNoiseTags(types);
    el.classList.remove('studio-preview-render--broken', 'studio-preview-render--empty');
    if (html.trim()) {
      el.innerHTML = html;
      if (hasNoise || !types.every(isValidDlTag)) el.classList.add('studio-preview-render--broken');
    } else {
      el.innerHTML = '<span class="live-webview-placeholder">Place snippets here</span>';
      el.classList.add('studio-preview-render--empty');
    }
    var result = computeIntegrity();
    var integrityVal = document.getElementById('mission6-integrity-value');
    var integrityBreak = document.getElementById('mission6-integrity-breakdown');
    if (integrityVal) integrityVal.textContent = result.score + '%';
    if (integrityBreak) {
      integrityBreak.innerHTML = '<span class="' + (result.breakdown.container ? 'studio-diag-ok' : 'studio-diag-fail') + '">A</span> ' +
        '<span class="' + (result.breakdown.pairs ? 'studio-diag-ok' : 'studio-diag-fail') + '">B</span> ' +
        '<span class="' + (result.breakdown.order ? 'studio-diag-ok' : 'studio-diag-fail') + '">C</span>';
    }
    checkCompletionRewards(result);
  }

  function render() {
    renderPool();
    renderZone('mission6-dl-lines', 'dl');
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
    var zone = el.closest('.code-panel-body') || el.closest('.drag-drop-target');
    if (zone) {
      if (zone.id === 'mission6-pool') draggedFrom = 'pool';
      else if (zone.id === 'mission6-dl') draggedFrom = 'dl';
      else draggedFrom = 'pool';
    } else draggedFrom = 'pool';
    e.dataTransfer.setData('text/plain', el.dataset.id);
    e.dataTransfer.effectAllowed = 'move';
  }

  function getSnippetById(id) {
    var s = ALL_SNIPPETS.find(function (x) { return x.id === id; });
    if (s) return s;
    return state.pool.find(function (x) { return x.id === id; }) || state.dl.find(function (x) { return x.id === id; });
  }

  function getZoneFromEl(el) {
    var zone = el && el.closest && (el.closest('.code-panel-body') || el.closest('.drag-drop-target'));
    if (!zone) return null;
    if (zone.id === 'mission6-pool') return 'pool';
    if (zone.id === 'mission6-dl') return 'dl';
    return null;
  }

  function performMove(id, fromZone, toListType, insertIndex) {
    var snip = getSnippetById(id);
    if (!snip) return;
    var beforeScore = computeIntegrity().score;
    var ref = { id: snip.id, html: snip.html, sortOrder: snip.sortOrder };
    if (fromZone === 'pool') state.pool = state.pool.filter(function (s) { return s.id !== id; });
    else if (fromZone === 'dl') state.dl = state.dl.filter(function (s) { return s.id !== id; });
    if (toListType === 'pool') state.pool.push(ref);
    else if (toListType === 'dl') {
      if (insertIndex != null && insertIndex >= 0 && insertIndex <= state.dl.length) state.dl.splice(insertIndex, 0, ref);
      else state.dl.push(ref);
    }

    if (fromZone === 'pool' && toListType === 'dl') {
      var R = window.ARCHITECT_REWARDS;
      var C = window.ARCHITECT_COACH;
      if (R || C) {
        var t = getTagType(ref.html);
        var afterScore = computeIntegrity().score;
        var isNoise = !t || !isValidDlTag(t);
        var ok = !isNoise && afterScore >= beforeScore;
        if (R) { if (ok) R.hit(); else R.miss(); }
        if (C) { if (ok) C.hit(6); else C.miss(6, getCoachHint); }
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
    var p = STORAGE.get();
    if (!p || !p.architectId) {
      window.location.href = 'entry.html';
      return;
    }
    selectedId = null;
    selectedFrom = null;
    badgeShown = false;
    rewardShown = false;
    prevValid = false;
    var fb = document.getElementById('mission6-feedback');
    if (fb) fb.classList.add('hidden');
    state = {
      pool: shuffleArray(ALL_SNIPPETS.map(function (s) { return { id: s.id, html: s.html, sortOrder: s.sortOrder }; })),
      dl: [],
    };
    if (window.ARCHITECT_REWARDS) window.ARCHITECT_REWARDS.reset();
    if (window.ARCHITECT_COACH) window.ARCHITECT_COACH.reset(6);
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
        var zoneEl = under && under.closest && (under.closest('.code-panel-body') || under.closest('.drag-drop-target'));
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
        var zoneEl = under && under.closest && (under.closest('.code-panel-body') || under.closest('.drag-drop-target'));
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
        var panelTarget = e.target.closest('.code-panel-body');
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
    }, { passive: true });

    document.addEventListener('click', function (e) {
      if (clickAfterTouch) return;
      if (e.target.closest('button') || e.target.closest('a')) return;
      var panelTarget = e.target.closest('.code-panel-body') || e.target.closest('.drag-drop-target');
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

  document.getElementById('mission6-reset').addEventListener('click', init);

  var badgeHomeBtn = document.getElementById('mission6-badge-home');
  if (badgeHomeBtn) badgeHomeBtn.addEventListener('click', hideBadgeOverlayAndGoHome);

  var resultOverlay = (function () {
    var overlay = document.getElementById('mission6-result-overlay');
    var card = document.getElementById('mission6-result-overlay-card');
    var content = document.getElementById('mission6-result-overlay-content');
    var dismissBtn = document.getElementById('mission6-result-dismiss');
    var backdrop = document.getElementById('mission6-result-overlay-backdrop');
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

  document.getElementById('mission6-deploy').addEventListener('click', function () {
    var types = state.dl.map(function (s) { return getTagType(s.html); });
    var dlOpen = types.filter(function (t) { return t === 'dl-open'; }).length;
    var dlClose = types.filter(function (t) { return t === 'dl-close'; }).length;
    var onlyValid = types.every(isValidDlTag);
    var ddCount = types.filter(function (t) { return t === 'dd'; }).length;
    var requiredUsed = REQUIRED_IDS.every(function (id) { return state.dl.some(function (d) { return d.id === id; }); });
    var threeDdUsed = ddCount === 3;
    var middle = types.slice(1, -1);
    var structureOk = onlyValid && dlOpen === 1 && dlClose === 1 &&
      types[0] === 'dl-open' && types[types.length - 1] === 'dl-close' &&
      checkDtDdPairing(middle) && middle.length >= 2;
    var isValid = requiredUsed && threeDdUsed && structureOk;
    var feedback = document.getElementById('mission6-feedback');
    var p = STORAGE.get();
    if (!p) return;

    var alreadyDeployed = (p.deploys || []).some(function (d) { return d.mission === 6; });

    if (isValid) {
      var score = CONFIG.missionScores[6] || 50;
      if (!alreadyDeployed) {
        FORM.send({ fullName: p.fullName, regNumber: p.regNumber, department: p.department, level: p.level, mission: '6', score: String(score), result: 'correct' });
        p.deploys = p.deploys || [];
        p.deploys.push({ mission: 6, score: score });
        STORAGE.set(p);
      }
      resultOverlay.show(true);
      feedback.innerHTML = '<div class="deploy-result deploy-result-correct"><span class="deploy-result-icon">✓</span><span class="deploy-result-text">Correct</span></div>';
      feedback.className = 'mt-6 p-6 code-feedback deploy-result-box deploy-result-correct-box';
      feedback.classList.remove('hidden');
      setTimeout(function () { window.location.href = 'dashboard.html'; }, 1800);
    } else {
      resultOverlay.show(false);
      feedback.innerHTML = '<div class="deploy-result deploy-result-wrong"><span class="deploy-result-icon">✗</span><span class="deploy-result-text">Wrong. Try again.</span></div>';
      feedback.className = 'mt-6 p-6 code-feedback deploy-result-box deploy-result-wrong-box';
      feedback.classList.remove('hidden');
    }
  });

  setupTouchAndTap();
  init();
})();
