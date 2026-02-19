/**
 * ARCHITECT // 5 — Mission 1: Arrange HTML tag snippets like code.
 * Snippets are real tags; panels show syntax-highlighted code. Gamified, code-exact.
 */
(function () {
  var CONFIG = window.ARCHITECT_CONFIG;
  var STORAGE = window.ARCHITECT_STORAGE;
  var FORM = window.ARCHITECT_FORM;

  /** Required snippet ids that must be placed to pass. Decoys may stay in pool. */
  var REQUIRED_IDS = [
    'ol-open', 'ol-li1', 'ol-li2', 'ol-li3', 'ol-close',
    'ul-open', 'ul-li1', 'ul-li2', 'ul-li3', 'ul-close',
  ];

  var SNIPPETS = [
    /* First list (ordered) */
    { id: 'ol-open', html: '<ol>', correctList: 'ol', sortOrder: 0 },
    { id: 'ol-li1', html: '<li>Open the editor</li>', correctList: 'ol', sortOrder: 1 },
    { id: 'ol-li2', html: '<li>Create a new file</li>', correctList: 'ol', sortOrder: 2 },
    { id: 'ol-li3', html: '<li>Save the project</li>', correctList: 'ol', sortOrder: 3 },
    { id: 'ol-close', html: '</ol>', correctList: 'ol', sortOrder: 4 },
    /* Second list (unordered) */
    { id: 'ul-open', html: '<ul>', correctList: 'ul', sortOrder: 0 },
    { id: 'ul-li1', html: '<li>Ingredients: flour, eggs, sugar</li>', correctList: 'ul', sortOrder: 1 },
    { id: 'ul-li2', html: '<li>Tools: hammer, screwdriver</li>', correctList: 'ul', sortOrder: 2 },
    { id: 'ul-li3', html: '<li>Languages: HTML, CSS, JS</li>', correctList: 'ul', sortOrder: 3 },
    { id: 'ul-close', html: '</ul>', correctList: 'ul', sortOrder: 4 },
    /* Decoys: wrong tags, similar text — pick the right ones */
    { id: 'decoy-p1', html: '<p>Open the editor</p>', correctList: 'noise', sortOrder: 50 },
    { id: 'decoy-p2', html: '<p>Create a new file</p>', correctList: 'noise', sortOrder: 51 },
    { id: 'decoy-div1', html: '<div>Ingredients: flour, eggs, sugar</div>', correctList: 'noise', sortOrder: 52 },
    { id: 'decoy-div2', html: '<div>Tools: hammer, screwdriver</div>', correctList: 'noise', sortOrder: 53 },
    { id: 'decoy-li-extra1', html: '<li>Close the file</li>', correctList: 'noise', sortOrder: 54 },
    { id: 'decoy-li-extra2', html: '<li>Run the app</li>', correctList: 'noise', sortOrder: 55 },
    { id: 'decoy-span', html: '<span>Languages: HTML, CSS, JS</span>', correctList: 'noise', sortOrder: 56 },
    { id: 'decoy-ol-close-extra', html: '</ol>', correctList: 'noise', sortOrder: 57 },
    { id: 'decoy-ul-close-extra', html: '</ul>', correctList: 'noise', sortOrder: 58 },
  ];

  /** Classify snippet by tag only; content inside tags is ignored. */
  function getTagType(html) {
    if (!html || typeof html !== 'string') return null;
    var h = html.trim();
    if (h === '<ol>') return 'ol-open';
    if (h === '</ol>') return 'ol-close';
    if (h === '<ul>') return 'ul-open';
    if (h === '</ul>') return 'ul-close';
    if (/^<li>[\s\S]*<\/li>$/i.test(h)) return 'li';
    if (/^<p>[\s\S]*<\/p>$/i.test(h)) return 'other';
    if (/^<div>[\s\S]*<\/div>$/i.test(h)) return 'other';
    if (/^<span>[\s\S]*<\/span>$/i.test(h)) return 'other';
    return 'other';
  }

  function getDisplayOrder(snip) {
    var t = getTagType(snip.html);
    if (t === 'ol-open' || t === 'ul-open') return 0;
    if (t === 'li') return 1;
    if (t === 'ol-close' || t === 'ul-close') return 2;
    return snip.sortOrder != null ? snip.sortOrder : 1;
  }

  var state = { pool: [], ol: [], ul: [] };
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
  var prevValid = { ol: false, ul: false };
  var rewardShown = { ol: false, ul: false };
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
    el.dataset.correctList = snip.correctList;
    el.innerHTML = syntaxHighlight(snip.html);
    el.addEventListener('dragstart', onDragStart);
    return el;
  }

  function renderPool() {
    var container = document.getElementById('mission1-snippets');
    if (!container) return;
    container.innerHTML = '';
    state.pool.forEach(function (snip) {
      container.appendChild(makeSnippetEl(snip));
    });
  }

  function renderZone(zoneId, lineContainerId, listType) {
    var arr = listType === 'ol' ? state.ol : state.ul;
    var container = document.getElementById(lineContainerId);
    if (!container) return;
    container.innerHTML = '';
    arr.forEach(function (snip, idx) {
      var line = document.createElement('div');
      line.className = 'code-line';
      line.dataset.id = snip.id;
      line.dataset.correctList = snip.correctList;
      line.dataset.index = idx;
      line.draggable = true;
      line.addEventListener('dragstart', onDragStart);
      line.innerHTML = '<span class="code-line-num">' + (idx + 1) + '</span><span class="code-line-content">' + syntaxHighlight(snip.html) + '</span>';
      container.appendChild(line);
    });
  }

  function computeIntegrity() {
    var olTypes = state.ol.map(function (s) { return getTagType(s.html); });
    var ulTypes = state.ul.map(function (s) { return getTagType(s.html); });
    var olOnly = olTypes.every(function (t) { return t === 'ol-open' || t === 'ol-close' || t === 'li'; });
    var ulOnly = ulTypes.every(function (t) { return t === 'ul-open' || t === 'ul-close' || t === 'li'; });
    var olOpen = olTypes.filter(function (t) { return t === 'ol-open'; }).length;
    var olClose = olTypes.filter(function (t) { return t === 'ol-close'; }).length;
    var olLi = olTypes.filter(function (t) { return t === 'li'; }).length;
    var ulOpen = ulTypes.filter(function (t) { return t === 'ul-open'; }).length;
    var ulClose = ulTypes.filter(function (t) { return t === 'ul-close'; }).length;
    var ulLi = ulTypes.filter(function (t) { return t === 'li'; }).length;
    var olOk = olOnly && olOpen === 1 && olClose === 1 && olLi >= 1;
    var ulOk = ulOnly && ulOpen === 1 && ulClose === 1 && ulLi >= 1;
    var score = (olOk ? 50 : 0) + (ulOk ? 50 : 0);
    return { score: score, breakdown: { ol: olOk, ul: ulOk } };
  }

  function getCoachHint() {
    var r = computeIntegrity();
    var olTypes = state.ol.map(function (s) { return getTagType(s.html); });
    var ulTypes = state.ul.map(function (s) { return getTagType(s.html); });

    function hintForList(listLabel, openType, closeType, types, zoneName) {
      if (!types.length) return listLabel + ': start with <' + zoneName + '>, then add <li> items, then close with </' + zoneName + '>.';
      var openCount = types.filter(function (t) { return t === openType; }).length;
      var closeCount = types.filter(function (t) { return t === closeType; }).length;
      var liCount = types.filter(function (t) { return t === 'li'; }).length;
      var hasOther = types.some(function (t) { return t === 'other'; });
      if (hasOther) return listLabel + ': only <' + zoneName + '>, </' + zoneName + '>, and <li> belong here. Remove the decoy tags.';
      if (openCount !== 1) return listLabel + ': you need exactly one <' + zoneName + '> opening tag.';
      if (closeCount !== 1) return listLabel + ': you need exactly one </' + zoneName + '> closing tag.';
      if (liCount < 1) return listLabel + ': add at least one <li> inside the list.';
      return listLabel + ': keep <' + zoneName + '> at the top and </' + zoneName + '> at the bottom.';
    }

    if (!r.breakdown.ol) return hintForList('Panel A (ordered list)', 'ol-open', 'ol-close', olTypes, 'ol');
    if (!r.breakdown.ul) return hintForList('Panel B (unordered list)', 'ul-open', 'ul-close', ulTypes, 'ul');

    // Structure is correct. Deploy also requires the exact mission lines (decoys don’t count).
    var placedIds = state.ol.map(function (s) { return s.id; }).concat(state.ul.map(function (s) { return s.id; }));
    var missing = REQUIRED_IDS.filter(function (id) { return placedIds.indexOf(id) === -1; });
    if (missing.length) return 'Structure is fine, but Deploy checks exact required lines. Use the real <li> mission steps/items (not the decoy <p>/<div>/<span> snippets).';

    return 'You’re close. Keep each list as: open tag → <li> items → closing tag, and avoid decoy tags.';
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

  function showMiniReward(which) {
    var label = which === 'ol' ? 'A' : 'B';
    var panel = document.getElementById(which === 'ol' ? 'mission1-ol' : 'mission1-ul');
    if (!panel) return;
    var rect = panel.getBoundingClientRect();
    var wrap = document.createElement('div');
    wrap.className = 'mission1-mini-reward';
    wrap.setAttribute('aria-live', 'polite');
    wrap.style.cssText = 'left:' + (rect.left + rect.width / 2) + 'px;top:' + (rect.top + rect.height / 2 - 20) + 'px;z-index:9999;';
    wrap.innerHTML = '<span class="mission1-mini-reward-burst"></span><span class="mission1-mini-reward-text">' + label + ' ✓</span>';
    document.body.appendChild(wrap);
    if (navigator.vibrate) navigator.vibrate([30, 20, 30]);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        wrap.classList.add('mission1-mini-reward--visible');
      });
    });
    setTimeout(function () {
      wrap.classList.add('mission1-mini-reward--out');
      setTimeout(function () {
        if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
      }, 400);
    }, 1200);
  }

  function showBadgeOverlay() {
    var overlay = document.getElementById('mission1-badge-overlay');
    var confettiEl = document.getElementById('mission1-badge-confetti');
    if (!overlay || !confettiEl) return;
    confettiEl.innerHTML = '';
    var colors = ['#22d3ee', '#67e8f9', '#fbbf24', '#f59e0b', '#a78bfa', '#c4b5fd'];
    for (var i = 0; i < 50; i++) {
      var p = document.createElement('div');
      p.className = 'mission1-confetti-piece';
      p.style.backgroundColor = colors[i % colors.length];
      p.style.left = (Math.random() * 100) + '%';
      p.style.animationDelay = (Math.random() * 0.5) + 's';
      p.style.transform = 'rotate(' + (Math.random() * 360) + 'deg)';
      confettiEl.appendChild(p);
    }
    overlay.classList.add('mission1-badge-overlay--visible');
    overlay.setAttribute('aria-hidden', 'false');
    if (navigator.vibrate) navigator.vibrate([50, 30, 50, 30, 50]);
  }

  function hideBadgeOverlayAndGoHome() {
    var overlay = document.getElementById('mission1-badge-overlay');
    if (overlay) {
      overlay.classList.remove('mission1-badge-overlay--visible');
      overlay.setAttribute('aria-hidden', 'true');
    }
    var p = STORAGE.get();
    if (p) {
      var score = CONFIG.missionScores[1] || 50;
      var alreadyDeployed = (p.deploys || []).some(function (d) { return d.mission === 1; });
      if (!alreadyDeployed) {
        FORM.send({ fullName: p.fullName, regNumber: p.regNumber, department: p.department, level: p.level, mission: '1', score: String(score), result: 'correct' });
        p.deploys = p.deploys || [];
        p.deploys.push({ mission: 1, score: score });
        STORAGE.set(p);
      }
    }
    window.location.href = 'dashboard.html';
  }

  function checkCompletionRewards(breakdown) {
    if (!breakdown) return;
    var olOk = !!breakdown.ol;
    var ulOk = !!breakdown.ul;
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
    prevValid = { ol: olOk, ul: ulOk };
    if (olOk && ulOk && !badgeShown) {
      badgeShown = true;
      try { playSound('all'); } catch (e) {}
      try { showBadgeOverlay(); } catch (e) {}
      if (window.ARCHITECT_REWARDS) window.ARCHITECT_REWARDS.complete();
    }
  }

  function updateLivePreview() {
    var olEl = document.getElementById('mission1-preview-ol');
    var ulEl = document.getElementById('mission1-preview-ul');
    if (!olEl || !ulEl) return;
    var olHtml = state.ol.map(function (s) { return s.html; }).join('');
    var ulHtml = state.ul.map(function (s) { return s.html; }).join('');
    if (olHtml.trim()) {
      olEl.innerHTML = olHtml;
      olEl.classList.remove('live-webview-render--empty');
    } else {
      olEl.innerHTML = '<span class="live-webview-placeholder">Place snippets here</span>';
      olEl.classList.add('live-webview-render--empty');
    }
    if (ulHtml.trim()) {
      ulEl.innerHTML = ulHtml;
      ulEl.classList.remove('live-webview-render--empty');
    } else {
      ulEl.innerHTML = '<span class="live-webview-placeholder">Place snippets here</span>';
      ulEl.classList.add('live-webview-render--empty');
    }
    var result = computeIntegrity();
    var integrityVal = document.getElementById('mission1-integrity-value');
    var integrityBreak = document.getElementById('mission1-integrity-breakdown');
    if (integrityVal) integrityVal.textContent = result.score + '%';
    if (integrityBreak) {
      integrityBreak.innerHTML =
        '<span class="' + (result.breakdown.ol ? 'mission1-diag-ok' : 'mission1-diag-fail') + '">A</span> ' +
        '<span class="' + (result.breakdown.ul ? 'mission1-diag-ok' : 'mission1-diag-fail') + '">B</span>';
    }
    checkCompletionRewards(result.breakdown);
  }

  function render() {
    renderPool();
    renderZone('ol', 'mission1-ol-lines', 'ol');
    renderZone('ul', 'mission1-ul-lines', 'ul');
    updateSelectionUI();
    updateLivePreview();
  }

  function updateSelectionUI() {
    document.querySelectorAll('.puzzle-selected').forEach(function (el) { el.classList.remove('puzzle-selected'); });
    document.querySelectorAll('.puzzle-drop-ready').forEach(function (el) { el.classList.remove('puzzle-drop-ready'); });
    if (selectedId) {
      var sel = document.querySelector('[data-id="' + selectedId + '"]');
      if (sel) sel.classList.add('puzzle-selected');
      document.querySelectorAll('.code-panel-body').forEach(function (z) { z.classList.add('puzzle-drop-ready'); });
    }
  }

  function onDragStart(e) {
    var el = e.target.closest('[data-id]');
    if (!el) return;
    draggedId = el.dataset.id;
    var zone = el.closest('.code-panel-body');
    if (zone) {
      if (zone.id === 'mission1-pool') draggedFrom = 'pool';
      else if (zone.id === 'mission1-ol') draggedFrom = 'ol';
      else if (zone.id === 'mission1-ul') draggedFrom = 'ul';
      else draggedFrom = 'pool';
    } else draggedFrom = 'pool';
    e.dataTransfer.setData('text/plain', el.dataset.id);
    e.dataTransfer.effectAllowed = 'move';
  }

  function getSnippetById(id) {
    var s = SNIPPETS.find(function (x) { return x.id === id; });
    if (s) return s;
    return state.pool.find(function (x) { return x.id === id; }) || state.ol.find(function (x) { return x.id === id; }) || state.ul.find(function (x) { return x.id === id; });
  }

  function getZoneFromEl(el) {
    var zone = el && el.closest && el.closest('.code-panel-body');
    if (!zone) return null;
    if (zone.id === 'mission1-pool') return 'pool';
    if (zone.id === 'mission1-ol') return 'ol';
    if (zone.id === 'mission1-ul') return 'ul';
    return null;
  }

  function performMove(id, fromZone, toListType, insertIndex) {
    var snip = getSnippetById(id);
    if (!snip) return;
    var ref = { id: snip.id, html: snip.html, correctList: snip.correctList, sortOrder: snip.sortOrder };
    if (fromZone === 'pool') state.pool = state.pool.filter(function (s) { return s.id !== id; });
    else if (fromZone === 'ol') state.ol = state.ol.filter(function (s) { return s.id !== id; });
    else if (fromZone === 'ul') state.ul = state.ul.filter(function (s) { return s.id !== id; });
    if (toListType === 'pool') state.pool.push(ref);
    else if (toListType === 'ol') {
      if (insertIndex != null && insertIndex >= 0 && insertIndex <= state.ol.length) state.ol.splice(insertIndex, 0, ref);
      else state.ol.push(ref);
    } else if (toListType === 'ul') {
      if (insertIndex != null && insertIndex >= 0 && insertIndex <= state.ul.length) state.ul.splice(insertIndex, 0, ref);
      else state.ul.push(ref);
    }
    if (fromZone === 'pool' && toListType !== 'pool') {
      var R = window.ARCHITECT_REWARDS;
      var C = window.ARCHITECT_COACH;
      if (R || C) {
        var ok = ref.correctList === toListType;
        if (R) { if (ok) R.hit(); else R.miss(); }
        if (C) { if (ok) C.hit(1); else C.miss(1, getCoachHint); }
      }
    }
    if (navigator.vibrate) navigator.vibrate(10);
    render();
  }

  function getDropIndex(panelBody, clientY) {
    var lines = panelBody.querySelectorAll('.code-line');
    var rect;
    for (var i = 0; i < lines.length; i++) {
      rect = lines[i].getBoundingClientRect();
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
    document.querySelectorAll('.code-panel-body').forEach(function (z) { z.classList.remove('drag-over'); });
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
    rewardShown = { ol: false, ul: false };
    prevValid = { ol: false, ul: false };
    var fb = document.getElementById('mission1-feedback');
    if (fb) fb.classList.add('hidden');
    var poolList = SNIPPETS.map(function (s) {
      var cl = s.correctList || (s.id.indexOf('ol-') === 0 ? 'ol' : (s.id.indexOf('ul-') === 0 ? 'ul' : 'noise'));
      return { id: s.id, html: s.html, correctList: cl, sortOrder: s.sortOrder };
    });
    for (var i = poolList.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = poolList[i];
      poolList[i] = poolList[j];
      poolList[j] = tmp;
    }
    state = { pool: poolList, ol: [], ul: [] };
    if (window.ARCHITECT_REWARDS) window.ARCHITECT_REWARDS.reset();
    if (window.ARCHITECT_COACH) window.ARCHITECT_COACH.reset(1);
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
        var zoneEl = under && under.closest && under.closest('.code-panel-body');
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
        var zoneEl = under && under.closest && under.closest('.code-panel-body');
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
      var panelTarget = e.target.closest('.code-panel-body');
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

  document.getElementById('mission1-reset').addEventListener('click', init);

  var badgeHomeBtn = document.getElementById('mission1-badge-home');
  if (badgeHomeBtn) badgeHomeBtn.addEventListener('click', hideBadgeOverlayAndGoHome);

  var mission1ResultOverlay = (function () {
    var overlay = document.getElementById('mission1-result-overlay');
    var card = document.getElementById('mission1-result-overlay-card');
    var content = document.getElementById('mission1-result-overlay-content');
    var dismissBtn = document.getElementById('mission1-result-dismiss');
    var backdrop = document.getElementById('mission1-result-overlay-backdrop');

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

  document.getElementById('mission1-deploy').addEventListener('click', function () {
    var olTypes = state.ol.map(function (s) { return getTagType(s.html); });
    var ulTypes = state.ul.map(function (s) { return getTagType(s.html); });
    var olOpen = olTypes.filter(function (t) { return t === 'ol-open'; }).length;
    var olClose = olTypes.filter(function (t) { return t === 'ol-close'; }).length;
    var olLi = olTypes.filter(function (t) { return t === 'li'; }).length;
    var ulOpen = ulTypes.filter(function (t) { return t === 'ul-open'; }).length;
    var ulClose = ulTypes.filter(function (t) { return t === 'ul-close'; }).length;
    var ulLi = ulTypes.filter(function (t) { return t === 'li'; }).length;
    var olOnlyValidTags = olTypes.every(function (t) { return t === 'ol-open' || t === 'ol-close' || t === 'li'; });
    var ulOnlyValidTags = ulTypes.every(function (t) { return t === 'ul-open' || t === 'ul-close' || t === 'li'; });
    var olCorrect = olOnlyValidTags && olOpen === 1 && olClose === 1 && olLi >= 1;
    var ulCorrect = ulOnlyValidTags && ulOpen === 1 && ulClose === 1 && ulLi >= 1;
    var placedIds = state.ol.map(function (s) { return s.id; }).concat(state.ul.map(function (s) { return s.id; }));
    var allRequiredPlaced = REQUIRED_IDS.every(function (id) { return placedIds.indexOf(id) !== -1; });
    var isValid = allRequiredPlaced && olCorrect && ulCorrect;
    var feedback = document.getElementById('mission1-feedback');
    var p = STORAGE.get();
    if (!p) return;

    var alreadyDeployed = (p.deploys || []).some(function (d) { return d.mission === 1; });

    if (isValid) {
      var score = CONFIG.missionScores[1] || 50;
      if (!alreadyDeployed) {
        FORM.send({ fullName: p.fullName, regNumber: p.regNumber, department: p.department, level: p.level, mission: '1', score: String(score), result: 'correct' });
        p.deploys = p.deploys || [];
        p.deploys.push({ mission: 1, score: score });
        STORAGE.set(p);
      }
      mission1ResultOverlay.show(true);
      feedback.innerHTML = '<div class="deploy-result deploy-result-correct"><span class="deploy-result-icon">✓</span><span class="deploy-result-text">Correct</span></div>';
      feedback.className = 'mt-6 p-6 code-feedback deploy-result-box deploy-result-correct-box';
      feedback.classList.remove('hidden');
      setTimeout(function () { window.location.href = 'dashboard.html'; }, 1800);
    } else {
      mission1ResultOverlay.show(false);
      feedback.innerHTML = '<div class="deploy-result deploy-result-wrong"><span class="deploy-result-icon">✗</span><span class="deploy-result-text">Wrong. Try again.</span></div>';
      feedback.className = 'mt-6 p-6 code-feedback deploy-result-box deploy-result-wrong-box';
      feedback.classList.remove('hidden');
    }
  });

  setupTouchAndTap();
  init();
})();
