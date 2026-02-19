/**
 * ARCHITECT // 5 — Mission 2: Attribute Intelligence — Link & Image.
 * Tags need attributes. User sees RENDERED PREVIEW ONLY.
 * Build: link (href + target="_blank"), image (src + alt). No paragraph.
 */
(function () {
  var CONFIG = window.ARCHITECT_CONFIG;
  var STORAGE = window.ARCHITECT_STORAGE;
  var FORM = window.ARCHITECT_FORM;

  /* Link: href + target="_blank". Image: src + alt. */
  var SNIPPETS = [
    /* --- Link (correct) --- */
    { id: 'a-open', html: '<a href="https://example.com" target="_blank">', block: 'link', sortOrder: 0 },
    { id: 'a-text', html: 'Visit Website', block: 'link', sortOrder: 1 },
    { id: 'a-close', html: '</a>', block: 'link', sortOrder: 2 },
    /* --- Image (correct) — single tag with attributes --- */
    { id: 'img-full', html: '<img src="image.jpg" alt="A laptop on a desk">', block: 'image', sortOrder: 3 },
    /* --- Decoys: broken / incomplete --- */
    { id: 'decoy-a-no-href', html: '<a target="_blank">', block: 'noise', sortOrder: 50 },
    { id: 'decoy-a-no-target', html: '<a href="https://example.com">', block: 'noise', sortOrder: 51 },
    { id: 'decoy-a-empty', html: '<a>', block: 'noise', sortOrder: 52 },
    { id: 'decoy-a-close', html: '</a>', block: 'noise', sortOrder: 53 },
    { id: 'decoy-href-raw', html: 'href=""', block: 'noise', sortOrder: 54 },
    { id: 'decoy-target-raw', html: 'target=""', block: 'noise', sortOrder: 55 },
    { id: 'decoy-blank', html: '_blank', block: 'noise', sortOrder: 56 },
    { id: 'decoy-img-no-alt', html: '<img src="image.jpg">', block: 'noise', sortOrder: 57 },
    { id: 'decoy-img-no-src', html: '<img alt="A laptop on a desk">', block: 'noise', sortOrder: 58 },
    { id: 'decoy-img-empty', html: '<img>', block: 'noise', sortOrder: 59 },
    { id: 'decoy-src-raw', html: 'src=""', block: 'noise', sortOrder: 60 },
    { id: 'decoy-alt-raw', html: 'alt=""', block: 'noise', sortOrder: 61 },
  ];
  var ALL_SNIPPETS = SNIPPETS;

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

  var state = { pool: [], link1: [], link2: [] };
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
  var prevValid = { link1: false, link2: false };
  var rewardShown = { link1: false, link2: false };
  var badgeShown = false;

  function getSnippetById(id) {
    var s = ALL_SNIPPETS.find(function (x) { return x.id === id; });
    if (s) return s;
    return state.pool.find(function (x) { return x.id === id; }) ||
      state.link1.find(function (x) { return x.id === id; }) ||
      state.link2.find(function (x) { return x.id === id; });
  }

  function joined(arr) {
    return arr.map(function (s) { return s.html; }).join('');
  }

  function validateLink(html) {
    if (!html || !html.trim()) return false;
    var h = html.trim();
    var hasHref = /href\s*=\s*["'][^"']*["']/i.test(h);
    var hasTargetBlank = /target\s*=\s*["']_blank["']/i.test(h);
    var hasOpen = /<a\s/i.test(h);
    var hasClose = /<\/a\s*>/i.test(h);
    return hasOpen && hasHref && hasTargetBlank && hasClose;
  }

  function validateImage(html) {
    if (!html || !html.trim()) return false;
    var h = html.trim();
    return /<img\s/i.test(h) && /src\s*=\s*["'][^"']+["']/i.test(h) && /alt\s*=\s*["'][^"']+["']/i.test(h);
  }

  function computeIntegrity() {
    var linkHtml = joined(state.link1);
    var imgHtml = joined(state.link2);
    var linkOk = validateLink(linkHtml);
    var imgOk = validateImage(imgHtml);
    var score = (linkOk ? 50 : 0) + (imgOk ? 50 : 0);
    return {
      score: score,
      breakdown: { link1: linkOk, link2: imgOk },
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

  function showMiniReward(which) {
    var label = which === 'link1' ? 'A' : 'B';
    var panel = document.getElementById(which === 'link1' ? 'mission2-link1' : 'mission2-link2');
    if (!panel) return;
    var rect = panel.getBoundingClientRect();
    var wrap = document.createElement('div');
    wrap.className = 'mission-2-links-mini-reward mission-2-attr-mini-reward';
    wrap.setAttribute('aria-live', 'polite');
    wrap.style.cssText = 'left:' + (rect.left + rect.width / 2) + 'px;top:' + (rect.top + rect.height / 2 - 20) + 'px;z-index:9999;';
    wrap.innerHTML = '<span class="mission-2-links-mini-reward-burst"></span><span class="mission-2-links-mini-reward-text">' + label + ' ✓</span>';
    document.body.appendChild(wrap);
    if (navigator.vibrate) navigator.vibrate([30, 20, 30]);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        wrap.classList.add('mission-2-links-mini-reward--visible');
      });
    });
    setTimeout(function () {
      wrap.classList.add('mission-2-links-mini-reward--out');
      setTimeout(function () {
        if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
      }, 400);
    }, 1200);
  }

  function showBadgeOverlay() {
    var overlay = document.getElementById('mission2-badge-overlay');
    var confettiEl = document.getElementById('mission2-badge-confetti');
    if (!overlay || !confettiEl) return;
    confettiEl.innerHTML = '';
    var colors = ['#8b5cf6', '#a78bfa', '#c4b5fd', '#fbbf24', '#34d399'];
    for (var i = 0; i < 50; i++) {
      var p = document.createElement('div');
      p.className = 'mission-2-links-confetti-piece';
      p.style.backgroundColor = colors[i % colors.length];
      p.style.left = (Math.random() * 100) + '%';
      p.style.animationDelay = (Math.random() * 0.5) + 's';
      p.style.transform = 'rotate(' + (Math.random() * 360) + 'deg)';
      confettiEl.appendChild(p);
    }
    overlay.classList.add('mission-2-links-badge-overlay--visible');
    overlay.setAttribute('aria-hidden', 'false');
    if (navigator.vibrate) navigator.vibrate([50, 30, 50, 30, 50]);
  }

  function hideBadgeOverlayAndGoHome() {
    var overlay = document.getElementById('mission2-badge-overlay');
    if (overlay) {
      overlay.classList.remove('mission-2-links-badge-overlay--visible');
      overlay.setAttribute('aria-hidden', 'true');
    }
    var p = STORAGE.get();
    if (p) {
      var score = CONFIG.missionScores[2] || 50;
      var alreadyDeployed = (p.deploys || []).some(function (d) { return d.mission === 2; });
      if (!alreadyDeployed) {
        FORM.send({ fullName: p.fullName, regNumber: p.regNumber, department: p.department, level: p.level, mission: '2', score: String(score), result: 'correct' });
        p.deploys = p.deploys || [];
        p.deploys.push({ mission: 2, score: score });
        STORAGE.set(p);
      }
    }
    window.location.href = 'dashboard.html';
  }

  function checkCompletionRewards(breakdown) {
    if (!breakdown) return;
    var a = !!breakdown.link1;
    var b = !!breakdown.link2;
    if (a && !prevValid.link1 && !rewardShown.link1) {
      rewardShown.link1 = true;
      try { playSound('structure'); } catch (e) {}
      try { showMiniReward('link1'); } catch (e) {}
    }
    if (b && !prevValid.link2 && !rewardShown.link2) {
      rewardShown.link2 = true;
      try { playSound('structure'); } catch (e) {}
      try { showMiniReward('link2'); } catch (e) {}
    }
    prevValid = { link1: a, link2: b };
    if (a && b && !badgeShown) {
      badgeShown = true;
      try { playSound('all'); } catch (e) {}
      try { showBadgeOverlay(); } catch (e) {}
    }
  }

  function makeSnippetEl(snip) {
    var el = document.createElement('span');
    el.className = 'mission-2-links-snippet mission-2-attr-snippet';
    el.draggable = true;
    el.dataset.id = snip.id;
    el.innerHTML = syntaxHighlight(snip.html);
    el.addEventListener('dragstart', onDragStart);
    return el;
  }

  function renderPool() {
    var container = document.getElementById('mission2-snippets');
    if (!container) return;
    container.innerHTML = '';
    state.pool.forEach(function (snip) {
      container.appendChild(makeSnippetEl(snip));
    });
  }

  function renderBlock(lineContainerId, listType) {
    var arr = listType === 'link1' ? state.link1 : state.link2;
    var container = document.getElementById(lineContainerId);
    if (!container) return;
    container.innerHTML = '';
    arr.forEach(function (snip, idx) {
      var line = document.createElement('div');
      line.className = 'mission-2-links-line mission-2-attr-line';
      line.dataset.id = snip.id;
      line.dataset.index = idx;
      line.draggable = true;
      line.addEventListener('dragstart', onDragStart);
      line.innerHTML = '<span class="mission-2-links-line-num">' + (idx + 1) + '</span><span class="mission-2-links-line-content">' + syntaxHighlight(snip.html) + '</span>';
      container.appendChild(line);
    });
  }

  function updateLivePreview() {
    var p1 = document.getElementById('mission2-preview-link1');
    var p2 = document.getElementById('mission2-preview-link2');
    if (!p1 || !p2) return;
    var html1 = joined(state.link1);
    var html2 = joined(state.link2);
    if (html1.trim()) {
      p1.innerHTML = html1;
      p1.classList.remove('mission-2-links-preview-render--empty');
    } else {
      p1.innerHTML = '<span class="mission-2-links-placeholder">Assemble link (href + target="_blank")</span>';
      p1.classList.add('mission-2-links-preview-render--empty');
    }
    if (html2.trim()) {
      p2.innerHTML = html2;
      p2.classList.remove('mission-2-links-preview-render--empty');
    } else {
      p2.innerHTML = '<span class="mission-2-links-placeholder">Assemble image (src + alt)</span>';
      p2.classList.add('mission-2-links-preview-render--empty');
    }
    var result = computeIntegrity();
    var valEl = document.getElementById('mission2-integrity-value');
    var breakEl = document.getElementById('mission2-integrity-breakdown');
    if (valEl) valEl.textContent = result.score + '%';
    if (breakEl) {
      breakEl.innerHTML =
        '<span class="' + (result.breakdown.link1 ? 'mission-2-links-diag-ok' : 'mission-2-links-diag-fail') + '">A</span> ' +
        '<span class="' + (result.breakdown.link2 ? 'mission-2-links-diag-ok' : 'mission-2-links-diag-fail') + '">B</span>';
    }
    checkCompletionRewards(result);
  }

  function render() {
    renderPool();
    renderBlock('mission2-link1-lines', 'link1');
    renderBlock('mission2-link2-lines', 'link2');
    updateSelectionUI();
    updateLivePreview();
  }

  function updateSelectionUI() {
    document.querySelectorAll('[data-id]').forEach(function (el) {
      el.classList.remove('mission-2-links-selected', 'mission-2-attr-selected');
    });
    document.querySelectorAll('.drag-drop-target').forEach(function (el) {
      el.classList.remove('mission-2-links-drop-ready', 'mission-2-attr-drop-ready');
    });
    if (selectedId) {
      var sel = document.querySelector('[data-id="' + selectedId + '"]');
      if (sel) sel.classList.add('mission-2-links-selected', 'mission-2-attr-selected');
      document.querySelectorAll('.drag-drop-target').forEach(function (z) {
        z.classList.add('mission-2-links-drop-ready', 'mission-2-attr-drop-ready');
      });
    }
  }

  function getZoneFromEl(el) {
    var zone = el && el.closest && el.closest('[data-list-type]');
    if (!zone) return null;
    var t = zone.getAttribute('data-list-type');
    if (t === 'pool' || t === 'link1' || t === 'link2') return t;
    return null;
  }

  function onDragStart(e) {
    var el = e.target.closest('[data-id]');
    if (!el) return;
    draggedId = el.dataset.id;
    var zone = el.closest('[data-list-type]');
    draggedFrom = zone ? zone.getAttribute('data-list-type') : 'pool';
    e.dataTransfer.setData('text/plain', el.dataset.id);
    e.dataTransfer.effectAllowed = 'move';
  }

  function performMove(id, fromZone, toListType) {
    var snip = getSnippetById(id);
    if (!snip) return;
    var ref = { id: snip.id, html: snip.html, block: snip.block, sortOrder: snip.sortOrder };
    if (fromZone === 'pool') state.pool = state.pool.filter(function (s) { return s.id !== id; });
    else if (fromZone === 'link1') state.link1 = state.link1.filter(function (s) { return s.id !== id; });
    else if (fromZone === 'link2') state.link2 = state.link2.filter(function (s) { return s.id !== id; });
    if (toListType === 'pool') state.pool.push(ref);
    else if (toListType === 'link1') state.link1.push(ref);
    else if (toListType === 'link2') state.link2.push(ref);
    if (navigator.vibrate) navigator.vibrate(10);
    render();
  }

  function onDrop(e, targetList) {
    e.preventDefault();
    e.currentTarget.classList.remove('mission-2-links-drag-over', 'mission-2-attr-drag-over');
    var id = e.dataTransfer.getData('text/plain');
    if (!id) return;
    performMove(id, draggedFrom, targetList);
    document.querySelectorAll('.drag-drop-target').forEach(function (z) {
      z.classList.remove('mission-2-links-drag-over', 'mission-2-attr-drag-over');
    });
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
    if (touchGhost && touchGhost.parentNode) touchGhost.parentNode.removeChild(touchGhost);
    touchGhost = null;
    badgeShown = false;
    rewardShown = { link1: false, link2: false };
    prevValid = { link1: false, link2: false };
    var fb = document.getElementById('mission2-feedback');
    if (fb) fb.classList.add('hidden');
    var poolList = ALL_SNIPPETS.map(function (s) {
      return { id: s.id, html: s.html, block: s.block || 'noise', sortOrder: s.sortOrder };
    });
    for (var i = poolList.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = poolList[i];
      poolList[i] = poolList[j];
      poolList[j] = tmp;
    }
    state = { pool: poolList, link1: [], link2: [] };
    render();
  }

  document.querySelectorAll('.drag-drop-target').forEach(function (target) {
    target.addEventListener('dragover', function (e) {
      e.preventDefault();
      e.currentTarget.classList.add('mission-2-links-drag-over', 'mission-2-attr-drag-over');
    });
    target.addEventListener('dragleave', function (e) {
      e.currentTarget.classList.remove('mission-2-links-drag-over', 'mission-2-attr-drag-over');
    });
    target.addEventListener('drop', function (e) {
      onDrop(e, e.currentTarget.getAttribute('data-list-type'));
    });
  });

  /* Click: use .drag-drop-target so clicking anywhere in a slot (including empty area) places the selected piece. Same as Lists. */
  function handleTapOrClick(e) {
    if (e.target.closest('button') || e.target.closest('a')) return;
    var zone = e.target.closest('.drag-drop-target');
    var snippet = e.target.closest('.mission-2-links-snippet, .mission-2-links-line');
    if (snippet && snippet.dataset.id) {
      if (selectedId === snippet.dataset.id) {
        selectedId = null;
        selectedFrom = null;
      } else {
        selectedId = snippet.dataset.id;
        selectedFrom = getZoneFromEl(snippet);
      }
      updateSelectionUI();
    } else if (zone && selectedId) {
      var toList = zone.getAttribute('data-list-type');
      if (toList) {
        performMove(selectedId, selectedFrom, toList);
        selectedId = null;
        selectedFrom = null;
      }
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
      var t = e.target.closest('.mission-2-links-snippet') || e.target.closest('.mission-2-links-line');
      if (!t || !t.dataset.id) return;
      var zone = getZoneFromEl(t);
      if (!zone) return;
      touchStart = { id: t.dataset.id, from: zone, x: e.touches[0].clientX, y: e.touches[0].clientY };
      touchDragging = false;
      touchGhost = null;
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
            touchGhost.className = (touchGhost.className || '') + ' puzzle-ghost mission-2-links-drop-preview';
            touchGhost.style.cssText = 'position:fixed;left:' + x + 'px;top:' + y + 'px;transform:translate(-50%,-50%);pointer-events:none;z-index:9999;opacity:0.9;';
            document.body.appendChild(touchGhost);
          }
        }
      }
      if (touchDragging && touchGhost) {
        touchGhost.style.left = x + 'px';
        touchGhost.style.top = y + 'px';
        touchGhost.style.transform = 'translate(-50%,-50%)';
        e.preventDefault();
      }
    }, { passive: false });

    document.addEventListener('touchend', function (e) {
      if (!touchStart) return;
      if (touchDragging && touchGhost) {
        var under = document.elementFromPoint(lastTouchX, lastTouchY);
        var zoneEl = under && under.closest && under.closest('.drag-drop-target');
        var toList = zoneEl ? zoneEl.getAttribute('data-list-type') : null;
        if (toList) performMove(touchStart.id, touchStart.from, toList);
        if (touchGhost && touchGhost.parentNode) touchGhost.parentNode.removeChild(touchGhost);
        touchGhost = null;
        e.preventDefault();
        e.stopPropagation();
        clickAfterTouch = true;
        setTimeout(function () { clickAfterTouch = false; }, 300);
      } else {
        var tapTarget = e.target.closest('.mission-2-links-snippet') || e.target.closest('.mission-2-links-line');
        var panelTarget = e.target.closest('.drag-drop-target');
        if (tapTarget && tapTarget.dataset.id) {
          if (selectedId === tapTarget.dataset.id) selectedId = null;
          else { selectedId = tapTarget.dataset.id; selectedFrom = getZoneFromEl(tapTarget); }
          updateSelectionUI();
        } else if (panelTarget && selectedId) {
          var toList = panelTarget.getAttribute('data-list-type');
          if (toList) {
            performMove(selectedId, selectedFrom, toList);
            selectedId = null;
            selectedFrom = null;
          }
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

  setupTouchAndTap();

  document.getElementById('mission2-reset').addEventListener('click', init);

  var resultOverlay = (function () {
    var overlay = document.getElementById('mission2-result-overlay');
    var card = document.getElementById('mission2-result-overlay-card');
    var content = document.getElementById('mission2-result-overlay-content');
    var dismissBtn = document.getElementById('mission2-result-dismiss');
    var backdrop = document.getElementById('mission2-result-overlay-backdrop');
    function hide() {
      if (overlay) {
        overlay.classList.remove('deploy-result-overlay--visible');
        overlay.classList.add('deploy-result-overlay--hidden');
        overlay.setAttribute('aria-hidden', 'true');
      }
    }
    function show(isCorrect) {
      if (!overlay || !card || !content) return;
      card.classList.remove('deploy-result-overlay--correct', 'deploy-result-overlay--wrong');
      card.classList.add(isCorrect ? 'deploy-result-overlay--correct' : 'deploy-result-overlay--wrong');
      content.innerHTML = isCorrect
        ? '<span class="deploy-result-overlay-icon" aria-hidden="true">✓</span><span class="deploy-result-overlay-text">Correct</span>'
        : '<span class="deploy-result-overlay-icon" aria-hidden="true">✗</span><span class="deploy-result-overlay-text">Check link (href + target) and image (src + alt).</span>';
      if (dismissBtn) dismissBtn.classList.toggle('deploy-result-overlay-dismiss--hidden', isCorrect);
      overlay.classList.remove('deploy-result-overlay--hidden');
      overlay.classList.add('deploy-result-overlay--visible');
      overlay.setAttribute('aria-hidden', 'false');
    }
    if (dismissBtn) dismissBtn.addEventListener('click', hide);
    if (backdrop) backdrop.addEventListener('click', hide);
    return { show: show, hide: hide };
  })();

  document.getElementById('mission2-deploy').addEventListener('click', function () {
    var result = computeIntegrity();
    var linkOk = result.breakdown.link1;
    var imgOk = result.breakdown.link2;
    var isValid = linkOk && imgOk;
    var feedback = document.getElementById('mission2-feedback');
    var p = STORAGE.get();
    if (!p) return;

    var alreadyDeployed = (p.deploys || []).some(function (d) { return d.mission === 2; });

    if (isValid) {
      var score = CONFIG.missionScores[2] || 50;
      if (!alreadyDeployed) {
        FORM.send({ fullName: p.fullName, regNumber: p.regNumber, department: p.department, level: p.level, mission: '2', score: String(score), result: 'correct' });
        p.deploys = p.deploys || [];
        p.deploys.push({ mission: 2, score: score });
        STORAGE.set(p);
      }
      resultOverlay.show(true);
      if (feedback) {
        feedback.innerHTML = '<div class="deploy-result deploy-result-correct"><span class="deploy-result-icon">✓</span><span class="deploy-result-text">Correct</span></div>';
        feedback.className = 'mission-2-links-feedback deploy-result-box deploy-result-correct-box';
        feedback.classList.remove('hidden');
      }
      setTimeout(function () { window.location.href = 'dashboard.html'; }, 1800);
    } else {
      resultOverlay.show(false);
      if (feedback) {
        feedback.innerHTML = '<div class="deploy-result deploy-result-wrong"><span class="deploy-result-icon">✗</span><span class="deploy-result-text">Incomplete. Link needs href + target="_blank"; image needs src + alt.</span></div>';
        feedback.className = 'mission-2-links-feedback deploy-result-box deploy-result-wrong-box';
        feedback.classList.remove('hidden');
      }
    }
  });

  var badgeHomeBtn = document.getElementById('mission2-badge-home');
  if (badgeHomeBtn) badgeHomeBtn.addEventListener('click', hideBadgeOverlayAndGoHome);

  init();
})();
