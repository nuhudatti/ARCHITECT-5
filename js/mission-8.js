/**
 * ARCHITECT // 5 — Mission 8: Navigation Architect.
 * Build a semantic navbar: <nav> > <ul class="flex gap-4"> > 4× <li><a href>...</a></li>
 * Scoring: Semantic 40%, Attribute 30%, Hierarchy 30%. Construction-based, no typing.
 */
(function () {
  var CONFIG = window.ARCHITECT_CONFIG;
  var STORAGE = window.ARCHITECT_STORAGE;
  var FORM = window.ARCHITECT_FORM;

  var SNIPPETS = [
    { id: 'nav-open', html: '<nav>', sortOrder: 0 },
    { id: 'ul-class', html: '<ul class="flex gap-4">', sortOrder: 1 },
    { id: 'li-home', html: '<li><a href="/">Home</a></li>', sortOrder: 2 },
    { id: 'li-about', html: '<li><a href="/about">About</a></li>', sortOrder: 3 },
    { id: 'li-services', html: '<li><a href="/services">Services</a></li>', sortOrder: 4 },
    { id: 'li-contact', html: '<li><a href="/contact">Contact</a></li>', sortOrder: 5 },
    { id: 'ul-close', html: '</ul>', sortOrder: 6 },
    { id: 'nav-close', html: '</nav>', sortOrder: 7 },
    { id: 'decoy-ul', html: '<ul>', sortOrder: 50 },
    { id: 'decoy-li', html: '<li></li>', sortOrder: 51 },
    { id: 'decoy-a', html: '<a href="/">Home</a>', sortOrder: 52 },
    { id: 'decoy-div', html: '<div>', sortOrder: 53 },
    { id: 'decoy-section', html: '<section>', sortOrder: 54 },
    { id: 'decoy-li-wrong', html: '<li><a href="/other">Other</a></li>', sortOrder: 55 },
    { id: 'decoy-close-div', html: '</div>', sortOrder: 56 },
  ];
  var ALL_SNIPPETS = SNIPPETS;

  var REQUIRED_HREFS = ['/', '/about', '/services', '/contact'];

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

  var state = { pool: [], editor: [] };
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
  var currentDropIndex = null;
  var currentDropPanel = null;
  var prevScore = 0;
  var badgeShown = false;

  function getSnippetById(id) {
    var s = ALL_SNIPPETS.find(function (x) { return x.id === id; });
    if (s) return s;
    return state.pool.find(function (x) { return x.id === id; }) || state.editor.find(function (x) { return x.id === id; });
  }

  function getEditorHtml() {
    return state.editor.map(function (s) { return s.html; }).join('');
  }

  function computeScore() {
    var html = getEditorHtml().trim();
    if (!html) return { total: 0, semantic: 0, attribute: 0, hierarchy: 0, valid: false };

    var semantic = 0;
    var attribute = 0;
    var hierarchy = 0;

    var hasNav = /<nav\s*>/i.test(html) && /<\/nav\s*>/i.test(html);
    var hasUl = /<ul\s[^>]*class\s*=/i.test(html) && /<\/ul\s*>/i.test(html);
    var liWithA = html.match(/<li\s*>\s*<a\s[^>]*href\s*=\s*["'][^"']*["'][^>]*>/gi);
    var linkCount = liWithA ? liWithA.length : 0;
    var fourLiWithA = linkCount >= 4;

    if (hasNav) semantic += 10;
    if (hasUl) semantic += 15;
    if (fourLiWithA) semantic += 15;
    semantic = Math.min(40, semantic);

    var ulHasClass = /<ul\s[^>]*class\s*=\s*["'][^"']*["']/i.test(html);
    var hrefs = [];
    var aTags = html.match(/<a\s[^>]*href\s*=\s*["']([^"']*)["']/gi);
    if (aTags) aTags.forEach(function (a) {
      var m = a.match(/href\s*=\s*["']([^"']*)["']/i);
      if (m) hrefs.push(m[1]);
    });
    var requiredFound = 0;
    REQUIRED_HREFS.forEach(function (path) {
      if (hrefs.indexOf(path) !== -1) requiredFound++;
    });
    if (ulHasClass) attribute += 10;
    if (requiredFound >= 4) attribute += 20;
    attribute = Math.min(30, attribute);

    var startsNav = /^\s*<nav\s*>/i.test(html);
    var endsNav = /<\/nav\s*>\s*$/i.test(html);
    var hasUlInsideNav = /<nav\s*>[\s\S]*<ul/i.test(html);
    var hasFourLi = (html.match(/<li\s*>/gi) || []).length >= 4;
    if (startsNav && endsNav) hierarchy += 10;
    if (hasUlInsideNav) hierarchy += 10;
    if (hasFourLi) hierarchy += 10;
    hierarchy = Math.min(30, hierarchy);

    var total = semantic + attribute + hierarchy;
    var valid = total >= 100 || (semantic === 40 && attribute === 30 && hierarchy === 30);
    return { total: total, semantic: semantic, attribute: attribute, hierarchy: hierarchy, valid: valid };
  }

  function getValidationMessages(score) {
    var list = [];
    var html = getEditorHtml().trim();
    if (!html) {
      list.push({ type: 'structure', msg: 'Place tags to build the nav structure.' });
      return list;
    }
    if (!/<nav\s*>/i.test(html)) list.push({ type: 'semantic', msg: 'Semantic structure — use <nav> as the outer container.' });
    if (!/<\/nav\s*>/i.test(html)) list.push({ type: 'semantic', msg: 'Close the <nav> with </nav>.' });
    if (!/<ul\s[^>]*class\s*=/i.test(html)) list.push({ type: 'attribute', msg: 'Attribute — <ul> must have a class (e.g. class="flex gap-4").' });
    var aCount = (html.match(/<a\s[^>]*href\s*=/gi) || []).length;
    if (aCount < 4) list.push({ type: 'hierarchy', msg: 'Hierarchy — include four list items, each with a link (href).' });
    var hrefs = [];
    var aTags = html.match(/<a\s[^>]*href\s*=\s*["']([^"']*)["']/gi);
    if (aTags) aTags.forEach(function (a) {
      var m = a.match(/href\s*=\s*["']([^"']*)["']/i);
      if (m) hrefs.push(m[1]);
    });
    var missing = REQUIRED_HREFS.filter(function (path) { return hrefs.indexOf(path) === -1; });
    if (missing.length) list.push({ type: 'attribute', msg: 'Attribute accuracy — links need href="/", "/about", "/services", "/contact".' });
    return list;
  }

  function getCoachHint() {
    var score = computeScore();
    var msgs = getValidationMessages(score);
    if (msgs && msgs.length) return msgs[0].msg;
    var html = getEditorHtml();
    if (!/<nav\s*>/i.test(html)) return 'Use <nav> as the outer container.';
    if (!/<ul\s[^>]*class\s*=/i.test(html)) return 'Your <ul> must include a class, like class="flex gap-4".';
    return 'Hierarchy rule: each <a> must be inside <li>, and the <li> must be inside the <ul> inside <nav>.';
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

  function showBadgeOverlay() {
    var overlay = document.getElementById('mission8-badge-overlay');
    var confettiEl = document.getElementById('mission8-badge-confetti');
    if (!overlay || !confettiEl) return;
    confettiEl.innerHTML = '';
    var colors = ['#0ea5e9', '#38bdf8', '#f59e0b', '#34d399', '#a78bfa'];
    for (var i = 0; i < 50; i++) {
      var p = document.createElement('div');
      p.className = 'nav-confetti-piece';
      p.style.backgroundColor = colors[i % colors.length];
      p.style.left = (Math.random() * 100) + '%';
      p.style.animationDelay = (Math.random() * 0.5) + 's';
      confettiEl.appendChild(p);
    }
    overlay.classList.add('nav-badge-overlay--visible');
    overlay.setAttribute('aria-hidden', 'false');
    if (navigator.vibrate) navigator.vibrate([50, 30, 50]);
  }

  function hideBadgeAndGoHome() {
    var overlay = document.getElementById('mission8-badge-overlay');
    if (overlay) {
      overlay.classList.remove('nav-badge-overlay--visible');
      overlay.setAttribute('aria-hidden', 'true');
    }
    var p = STORAGE.get();
    if (p) {
      var score = CONFIG.missionScores[8] || 75;
      var alreadyDeployed = (p.deploys || []).some(function (d) { return d.mission === 8; });
      if (!alreadyDeployed) {
        FORM.send({ fullName: p.fullName, regNumber: p.regNumber, department: p.department, level: p.level, mission: '8', score: String(score), result: 'correct' });
        p.deploys = p.deploys || [];
        p.deploys.push({ mission: 8, score: score });
        STORAGE.set(p);
      }
    }
    window.location.href = 'dashboard.html';
  }

  function makeSnippetEl(snip) {
    var el = document.createElement('span');
    el.className = 'code-snippet nav-snippet';
    el.draggable = true;
    el.dataset.id = snip.id;
    el.innerHTML = syntaxHighlight(snip.html);
    el.addEventListener('dragstart', onDragStart);
    return el;
  }

  function renderPool() {
    var container = document.getElementById('mission8-snippets');
    if (!container) return;
    container.innerHTML = '';
    state.pool.forEach(function (snip) {
      container.appendChild(makeSnippetEl(snip));
    });
  }

  function getDropIndex(container, clientY) {
    var lines = container.querySelectorAll('.nav-line');
    for (var i = 0; i < lines.length; i++) {
      var rect = lines[i].getBoundingClientRect();
      if (clientY < rect.top + rect.height / 2) return i;
    }
    return lines.length;
  }

  function renderEditor() {
    var container = document.getElementById('mission8-editor-lines');
    if (!container) return;
    container.innerHTML = '';
    state.editor.forEach(function (snip, idx) {
      var line = document.createElement('div');
      line.className = 'code-line nav-line';
      line.dataset.id = snip.id;
      line.dataset.index = idx;
      line.draggable = true;
      line.addEventListener('dragstart', onDragStart);
      line.innerHTML = '<span class="code-line-num">' + (idx + 1) + '</span><span class="code-line-content">' + syntaxHighlight(snip.html) + '</span>';
      container.appendChild(line);
    });
  }

  function updatePreview() {
    var out = document.getElementById('mission8-preview-output');
    if (!out) return;
    var html = getEditorHtml();
    if (html.trim()) {
      out.innerHTML = html;
      out.classList.remove('nav-preview-output--empty');
    } else {
      out.innerHTML = '<span class="nav-placeholder">Your nav will render here</span>';
      out.classList.add('nav-preview-output--empty');
    }
  }

  function updateScoreUI(score) {
    var totalEl = document.getElementById('mission8-score-total');
    var semEl = document.getElementById('mission8-semantic');
    var attrEl = document.getElementById('mission8-attribute');
    var hierEl = document.getElementById('mission8-hierarchy');
    if (totalEl) totalEl.textContent = score.total + '%';
    if (semEl) semEl.textContent = 'Semantic structure — ' + score.semantic + '%';
    if (attrEl) attrEl.textContent = 'Attribute accuracy — ' + score.attribute + '%';
    if (hierEl) hierEl.textContent = 'Hierarchy integrity — ' + score.hierarchy + '%';
  }

  function updateValidationUI(messages) {
    var el = document.getElementById('mission8-validation');
    if (!el) return;
    if (!messages.length) {
      el.innerHTML = '';
      el.classList.remove('nav-validation--visible');
      return;
    }
    el.classList.add('nav-validation--visible');
    el.innerHTML = messages.map(function (m) {
      return '<div class="nav-validation-item nav-validation-item--' + m.type + '">' + escape(m.msg) + '</div>';
    }).join('');
  }

  function render() {
    renderPool();
    renderEditor();
    updatePreview();
    var score = computeScore();
    updateScoreUI(score);
    updateValidationUI(getValidationMessages(score));
    if (score.total >= 100 && score.total > prevScore && !badgeShown) {
      badgeShown = true;
      try { playSound('all'); } catch (e) {}
      try { showBadgeOverlay(); } catch (e) {}
      if (window.ARCHITECT_REWARDS) window.ARCHITECT_REWARDS.complete();
    }
    prevScore = score.total;
    updateSelectionUI();
  }

  function updateSelectionUI() {
    document.querySelectorAll('.nav-snippet, .nav-line').forEach(function (el) {
      el.classList.toggle('puzzle-selected', el.dataset.id === selectedId);
    });
    document.querySelectorAll('.drag-drop-target').forEach(function (el) {
      el.classList.toggle('puzzle-drop-ready', !!selectedId);
    });
  }

  function getZoneFromEl(el) {
    if (el && el.classList && el.classList.contains('nav-line')) return 'editor';
    var zone = el && el.closest && (el.closest('#mission8-pool') || el.closest('#mission8-editor'));
    if (!zone) return null;
    if (zone.id === 'mission8-pool') return 'pool';
    if (zone.id === 'mission8-editor') return 'editor';
    return null;
  }

  function performMove(id, fromZone, toZone, insertIndex) {
    var snip = getSnippetById(id);
    if (!snip) return;
    var beforeTotal = computeScore().total;
    var ref = { id: snip.id, html: snip.html, sortOrder: snip.sortOrder };

    if (fromZone === 'pool') state.pool = state.pool.filter(function (s) { return s.id !== id; });
    else state.editor = state.editor.filter(function (s) { return s.id !== id; });

    if (toZone === 'pool') {
      state.pool.push(ref);
    } else {
      if (insertIndex != null && insertIndex >= 0 && insertIndex <= state.editor.length) {
        state.editor.splice(insertIndex, 0, ref);
      } else {
        state.editor.push(ref);
      }
    }

    if (fromZone === 'pool' && toZone !== 'pool') {
      var R = window.ARCHITECT_REWARDS;
      var C = window.ARCHITECT_COACH;
      if (R || C) {
        var afterTotal = computeScore().total;
        var isDecoy = ref.id.indexOf('decoy-') === 0;
        var ok = !isDecoy && afterTotal >= beforeTotal;
        if (R) { if (ok && afterTotal > beforeTotal) R.hit(); else if (!ok) R.miss(); }
        if (C) { if (ok && afterTotal > beforeTotal) C.hit(8); else if (!ok) C.miss(8, getCoachHint); }
      }
    }
    if (navigator.vibrate) navigator.vibrate(10);
    render();
  }

  function onDragStart(e) {
    var el = e.target.closest('[data-id]');
    if (!el) return;
    draggedId = el.dataset.id;
    draggedFrom = el.classList && el.classList.contains('nav-line') ? 'editor' : 'pool';
    e.dataTransfer.setData('text/plain', el.dataset.id);
    e.dataTransfer.effectAllowed = 'move';
  }

  function showDropPreview(panel, index) {
    var el = document.getElementById('mission8-drop-preview');
    if (!el) return;
    el.textContent = 'Drop as #' + (index + 1);
    el.classList.add('nav-drop-preview--visible');
    var r = panel.getBoundingClientRect();
    el.style.left = (r.left + 16) + 'px';
    el.style.top = (r.top - 8) + 'px';
  }
  function hideDropPreview() {
    var el = document.getElementById('mission8-drop-preview');
    if (el) el.classList.remove('nav-drop-preview--visible');
    currentDropIndex = null;
    currentDropPanel = null;
  }

  function onDrop(e, toZone, dropIndex) {
    e.preventDefault();
    e.currentTarget.classList.remove('nav-drag-over');
    var id = e.dataTransfer.getData('text/plain');
    if (!id) return;
    var insertIdx = toZone === 'editor' ? (currentDropPanel === e.currentTarget ? currentDropIndex : getDropIndex(e.currentTarget, e.clientY)) : undefined;
    performMove(id, draggedFrom, toZone, insertIdx);
    hideDropPreview();
    document.querySelectorAll('.drag-drop-target').forEach(function (z) { z.classList.remove('nav-drag-over'); });
  }

  function handleTapOrClick(e) {
    if (e.target.closest('button') || e.target.closest('a')) return;
    var chip = e.target.closest('.nav-snippet, .nav-line');
    var zone = e.target.closest('.drag-drop-target');
    if (chip && chip.dataset.id) {
      if (selectedId === chip.dataset.id) { selectedId = null; selectedFrom = null; }
      else { selectedId = chip.dataset.id; selectedFrom = getZoneFromEl(chip); }
      updateSelectionUI();
    } else if (zone && selectedId) {
      var toZone = zone.getAttribute('data-list-type');
      if (toZone === 'pool') performMove(selectedId, selectedFrom, 'pool');
      else if (toZone === 'editor') {
        var editorEl = document.getElementById('mission8-editor');
        var idx = zone.id === 'mission8-editor' ? getDropIndex(editorEl, e.clientY) : state.editor.length;
        performMove(selectedId, selectedFrom, 'editor', idx);
      }
      selectedId = null;
      selectedFrom = null;
      updateSelectionUI();
    } else {
      selectedId = null;
      selectedFrom = null;
      updateSelectionUI();
    }
  }

  function setupTouchAndTap() {
    var MOVE_THRESHOLD = 15;
    document.addEventListener('touchstart', function (e) {
      var t = e.target.closest('.nav-snippet, .nav-line');
      if (!t || !t.dataset.id) return;
      touchStart = { id: t.dataset.id, from: getZoneFromEl(t) || 'pool', x: e.touches[0].clientX, y: e.touches[0].clientY };
      touchDragging = false;
      touchGhost = null;
      hideDropPreview();
    }, { passive: true });
    document.addEventListener('touchmove', function (e) {
      if (!touchStart) return;
      var x = e.touches[0].clientX, y = e.touches[0].clientY;
      lastTouchX = x; lastTouchY = y;
      if (!touchDragging) {
        var dx = x - touchStart.x, dy = y - touchStart.y;
        if (dx * dx + dy * dy > MOVE_THRESHOLD * MOVE_THRESHOLD) {
          touchDragging = true;
          var orig = document.querySelector('[data-id="' + touchStart.id + '"]');
          if (orig) {
            touchGhost = orig.cloneNode(true);
            touchGhost.className = (touchGhost.className || '') + ' puzzle-ghost';
            touchGhost.style.cssText = 'position:fixed;left:' + x + 'px;top:' + y + 'px;transform:translate(-50%,-50%);pointer-events:none;z-index:9999;opacity:0.9;';
            document.body.appendChild(touchGhost);
          }
        }
      }
      if (touchDragging && touchGhost) {
        touchGhost.style.left = x + 'px'; touchGhost.style.top = y + 'px';
        touchGhost.style.transform = 'translate(-50%,-50%)';
        e.preventDefault();
      }
    }, { passive: false });
    document.addEventListener('touchend', function (e) {
      if (!touchStart) return;
      if (touchDragging && touchGhost) {
        var under = document.elementFromPoint(lastTouchX, lastTouchY);
        var zoneEl = under && under.closest && (under.closest('#mission8-pool') || under.closest('#mission8-editor'));
        var toZone = zoneEl ? (zoneEl.id === 'mission8-pool' ? 'pool' : 'editor') : null;
        if (toZone) {
          var insertIdx = toZone === 'editor' && zoneEl.id === 'mission8-editor' ? getDropIndex(zoneEl, lastTouchY) : undefined;
          performMove(touchStart.id, touchStart.from, toZone, insertIdx);
        }
        if (touchGhost && touchGhost.parentNode) touchGhost.parentNode.removeChild(touchGhost);
        touchGhost = null;
        e.preventDefault();
        e.stopPropagation();
        clickAfterTouch = true;
        setTimeout(function () { clickAfterTouch = false; }, 300);
      } else {
        var tapTarget = e.target.closest('.nav-snippet, .nav-line');
        var panelTarget = e.target.closest('.drag-drop-target');
        if (tapTarget && tapTarget.dataset.id) {
          if (selectedId === tapTarget.dataset.id) selectedId = null;
          else { selectedId = tapTarget.dataset.id; selectedFrom = getZoneFromEl(tapTarget) || 'pool'; }
          updateSelectionUI();
        } else if (panelTarget && selectedId) {
          var toZone = panelTarget.getAttribute('data-list-type');
          if (toZone === 'pool') performMove(selectedId, selectedFrom, 'pool');
          else if (toZone === 'editor') {
            var editorEl = document.getElementById('mission8-editor');
            var idx = getDropIndex(editorEl, lastTouchY);
            performMove(selectedId, selectedFrom, 'editor', idx);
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
    }, { passive: true });
    document.addEventListener('click', function (e) {
      if (clickAfterTouch) return;
      handleTapOrClick(e);
    });
  }

  function shuffle(arr) {
    var out = arr.slice();
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = out[i];
      out[i] = out[j];
      out[j] = t;
    }
    return out;
  }

  function init() {
    var p = STORAGE.get();
    if (!p || !p.architectId) {
      window.location.href = 'entry.html';
      return;
    }
    selectedId = null;
    selectedFrom = null;
    touchStart = null;
    touchDragging = false;
    badgeShown = false;
    prevScore = 0;
    if (touchGhost && touchGhost.parentNode) touchGhost.parentNode.removeChild(touchGhost);
    touchGhost = null;
    var flat = ALL_SNIPPETS.map(function (s) { return { id: s.id, html: s.html, sortOrder: s.sortOrder }; });
    state = { pool: shuffle(flat), editor: [] };
    if (window.ARCHITECT_REWARDS) window.ARCHITECT_REWARDS.reset();
    if (window.ARCHITECT_COACH) window.ARCHITECT_COACH.reset(8);
    render();

    document.querySelectorAll('.drag-drop-target').forEach(function (target) {
      target.addEventListener('dragover', function (e) {
        e.preventDefault();
        e.currentTarget.classList.add('nav-drag-over');
        var listType = e.currentTarget.getAttribute('data-list-type');
        if (listType === 'editor') {
          currentDropPanel = e.currentTarget;
          currentDropIndex = getDropIndex(e.currentTarget, e.clientY);
          showDropPreview(e.currentTarget, currentDropIndex);
        } else hideDropPreview();
      });
      target.addEventListener('dragleave', function (e) {
        e.currentTarget.classList.remove('nav-drag-over');
        if (!e.currentTarget.contains(e.relatedTarget)) hideDropPreview();
      });
      target.addEventListener('drop', function (e) {
        onDrop(e, e.currentTarget.getAttribute('data-list-type'));
      });
    });
  }

  document.getElementById('mission8-reset').addEventListener('click', init);

  var resultOverlay = (function () {
    var overlay = document.getElementById('mission8-result-overlay');
    var card = document.getElementById('mission8-result-overlay-card');
    var content = document.getElementById('mission8-result-overlay-content');
    var dismiss = document.getElementById('mission8-result-dismiss');
    var backdrop = document.getElementById('mission8-result-overlay-backdrop');
    function hide() {
      if (overlay) {
        overlay.classList.remove('deploy-result-overlay--visible');
        overlay.classList.add('deploy-result-overlay--hidden');
        overlay.setAttribute('aria-hidden', 'true');
      }
    }
    function show(ok) {
      if (!overlay || !card || !content) return;
      card.classList.remove('deploy-result-overlay--correct', 'deploy-result-overlay--wrong');
      card.classList.add(ok ? 'deploy-result-overlay--correct' : 'deploy-result-overlay--wrong');
      content.innerHTML = ok
        ? '<span class="deploy-result-overlay-icon" aria-hidden="true">✓</span><span class="deploy-result-overlay-text">Correct</span>'
        : '<span class="deploy-result-overlay-icon" aria-hidden="true">✗</span><span class="deploy-result-overlay-text">Check structure, attributes, and hierarchy.</span>';
      if (dismiss) dismiss.classList.toggle('deploy-result-overlay-dismiss--hidden', ok);
      overlay.classList.remove('deploy-result-overlay--hidden');
      overlay.classList.add('deploy-result-overlay--visible');
      overlay.setAttribute('aria-hidden', 'false');
    }
    if (dismiss) dismiss.addEventListener('click', hide);
    if (backdrop) backdrop.addEventListener('click', hide);
    return { show: show, hide: hide };
  })();

  document.getElementById('mission8-deploy').addEventListener('click', function () {
    var score = computeScore();
    var valid = score.total >= 100;
    var p = STORAGE.get();
    if (!p) return;
    var alreadyDeployed = (p.deploys || []).some(function (d) { return d.mission === 8; });
    if (valid) {
      var s = CONFIG.missionScores[8] || 75;
      if (!alreadyDeployed) {
        FORM.send({ fullName: p.fullName, regNumber: p.regNumber, department: p.department, level: p.level, mission: '8', score: String(s), result: 'correct' });
        p.deploys = p.deploys || [];
        p.deploys.push({ mission: 8, score: s });
        STORAGE.set(p);
      }
      resultOverlay.show(true);
      setTimeout(function () { window.location.href = 'dashboard.html'; }, 1800);
    } else {
      resultOverlay.show(false);
    }
  });

  document.getElementById('mission8-badge-home').addEventListener('click', hideBadgeAndGoHome);

  setupTouchAndTap();
  init();
})();
