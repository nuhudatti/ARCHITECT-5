/**
 * ARCHITECT // 5 — Complete the Interactive Node.
 * Attribute Intelligence: Link & Image. Tag shells with insertion slots.
 * 40% Structural · 40% Attribute · 20% Accessibility. Professional validation.
 */
(function () {
  var CONFIG = window.ARCHITECT_CONFIG;
  var STORAGE = window.ARCHITECT_STORAGE;
  var FORM = window.ARCHITECT_FORM;

  /* Attribute=value blocks. slot: which slot this is correct for; decoys have slot 'noise'. */
  var BLOCKS = [
    { id: 'href-ok', html: 'href="https://example.com"', slot: 'link-href', sortOrder: 0 },
    { id: 'target-ok', html: 'target="_blank"', slot: 'link-target', sortOrder: 1 },
    { id: 'src-ok', html: 'src="image.jpg"', slot: 'img-src', sortOrder: 2 },
    { id: 'alt-ok', html: 'alt="A laptop on a desk"', slot: 'img-alt', sortOrder: 3 },
    { id: 'href-hash', html: 'href="#"', slot: 'noise', sortOrder: 50 },
    { id: 'href-noproto', html: 'href="example.com"', slot: 'noise', sortOrder: 51 },
    { id: 'target-self', html: 'target="_self"', slot: 'noise', sortOrder: 52 },
    { id: 'target-top', html: 'target="_top"', slot: 'noise', sortOrder: 53 },
    { id: 'target-parent', html: 'target="_parent"', slot: 'noise', sortOrder: 54 },
    { id: 'src-wrong', html: 'src="photo.png"', slot: 'noise', sortOrder: 55 },
    { id: 'src-picture', html: 'src="picture.jpg"', slot: 'noise', sortOrder: 56 },
    { id: 'data-src', html: 'data-src="image.jpg"', slot: 'noise', sortOrder: 57 },
    { id: 'alt-empty', html: 'alt=""', slot: 'noise', sortOrder: 58 },
    { id: 'alt-short', html: 'alt="image"', slot: 'noise', sortOrder: 59 },
    { id: 'alt-desk', html: 'alt="A desk"', slot: 'noise', sortOrder: 60 },
    { id: 'style', html: 'style="color: blue;"', slot: 'noise', sortOrder: 61 },
    { id: 'action', html: 'action=""', slot: 'noise', sortOrder: 62 },
    { id: 'method', html: 'method="post"', slot: 'noise', sortOrder: 63 },
    { id: 'rel-noopener', html: 'rel="noopener"', slot: 'noise', sortOrder: 64 },
    { id: 'class-link', html: 'class="link"', slot: 'noise', sortOrder: 65 },
    { id: 'id-main', html: 'id="main"', slot: 'noise', sortOrder: 66 },
    { id: 'width', html: 'width="300"', slot: 'noise', sortOrder: 67 },
  ];
  var ALL_BLOCKS = BLOCKS;

  function escape(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  var state = {
    pool: [],
    'link-href': null,
    'link-target': null,
    'img-src': null,
    'img-alt': null,
  };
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
  var nodeCompletedShown = false;

  function getBlockById(id) {
    var b = ALL_BLOCKS.find(function (x) { return x.id === id; });
    if (b) return b;
    var inPool = state.pool.find(function (x) { return x.id === id; });
    if (inPool) return inPool;
    var slotNames = ['link-href', 'link-target', 'img-src', 'img-alt'];
    for (var i = 0; i < slotNames.length; i++) {
      var val = state[slotNames[i]];
      if (val && val.id === id) return val;
    }
    return null;
  }

  function getBlockInSlot(slotName) {
    var v = state[slotName];
    if (!v) return null;
    return typeof v === 'object' ? v : getBlockById(v);
  }

  function buildLinkHtml() {
    var h = getBlockInSlot('link-href');
    var t = getBlockInSlot('link-target');
    var hStr = h && h.html ? h.html.trim() : '';
    var tStr = t && t.html ? t.html.trim() : '';
    if (!hStr && !tStr) return '';
    return '<a ' + hStr + (hStr && tStr ? ' ' : '') + tStr + '>Visit Website</a>';
  }

  function buildImgHtml() {
    var s = getBlockInSlot('img-src');
    var a = getBlockInSlot('img-alt');
    var sStr = s && s.html ? s.html.trim() : '';
    var aStr = a && a.html ? a.html.trim() : '';
    if (!sStr && !aStr) return '';
    return '<img ' + sStr + (sStr && aStr ? ' ' : '') + aStr + '>';
  }

  function validateLink(html) {
    if (!html || !html.trim()) return { ok: false, href: false, target: false };
    var h = html.trim();
    var hasHref = /href\s*=\s*["'][^"']*["']/i.test(h);
    var hrefOk = hasHref && /href\s*=\s*["']https?:\/\/[^"']+["']/i.test(h);
    var hasTargetBlank = /target\s*=\s*["']_blank["']/i.test(h);
    return { ok: hrefOk && hasTargetBlank, href: hrefOk, target: hasTargetBlank };
  }

  function validateImage(html) {
    if (!html || !html.trim()) return { ok: false, src: false, alt: false };
    var h = html.trim();
    var hasSrc = /src\s*=\s*["'][^"']+["']/i.test(h);
    var hasAlt = /alt\s*=\s*["'][^"']+["']/i.test(h);
    var altMeaningful = /alt\s*=\s*["'][^"']{2,}["']/i.test(h);
    return { ok: hasSrc && altMeaningful, src: hasSrc, alt: altMeaningful };
  }

  function computeScore() {
    var linkHtml = buildLinkHtml();
    var imgHtml = buildImgHtml();
    var linkV = validateLink(linkHtml);
    var imgV = validateImage(imgHtml);

    var structural = 0;
    if (linkV.href && linkV.target) structural += 20;
    if (imgV.src && imgV.alt) structural += 20;

    var attribute = 0;
    if (linkV.ok) attribute += 20;
    if (imgV.ok) attribute += 20;

    var a11y = 0;
    if (imgV.alt) a11y = 20;

    var total = structural + attribute + a11y;
    return {
      total: total,
      structural: structural,
      attribute: attribute,
      a11y: a11y,
      linkOk: linkV.ok,
      imgOk: imgV.ok,
      linkV: linkV,
      imgV: imgV,
    };
  }

  function getValidationMessages(score) {
    var list = [];
    if (!score.linkV.href && (state['link-href'] || buildLinkHtml())) list.push({ type: 'functional', msg: 'Functional Incomplete — link requires href with a valid URL.' });
    if (!score.linkV.target && (state['link-target'] || buildLinkHtml())) list.push({ type: 'behavioral', msg: 'Behavioral Attribute Missing — link should open in new tab (target="_blank").' });
    if (!score.imgV.src && (state['img-src'] || buildImgHtml())) list.push({ type: 'structural', msg: 'Structural Error — image requires src.' });
    if (!score.imgV.alt && (state['img-alt'] || buildImgHtml())) list.push({ type: 'a11y', msg: 'Accessibility Failure — image requires meaningful alt text.' });
    if (score.linkV.href && !/https?:\/\//i.test((getBlockInSlot('link-href') || {}).html || '')) list.push({ type: 'functional', msg: 'Attribute Accuracy — href value should be a URL.' });
    return list;
  }

  function getCoachHint() {
    var score = computeScore();
    var msgs = getValidationMessages(score);
    if (msgs && msgs.length) return msgs[0].msg;
    if (!score.linkOk) return 'Link: you need a real URL in href (https://...) and target="_blank".';
    if (!score.imgOk) return 'Image: add src and a meaningful alt (not empty, not just “image”).';
    return 'Connect each chip to its correct slot: href → link, target → link, src → image, alt → image.';
  }

  function renderBlockEl(block) {
    var el = document.createElement('span');
    el.className = 'node-chip';
    el.draggable = true;
    el.dataset.id = block.id;
    el.textContent = block.html;
    el.addEventListener('dragstart', onDragStart);
    return el;
  }

  function renderPool() {
    var container = document.getElementById('node-pool-inner');
    if (!container) return;
    container.innerHTML = '';
    state.pool.forEach(function (b) {
      container.appendChild(renderBlockEl(b));
    });
  }

  function renderSlot(slotName) {
    var slotEl = document.getElementById('slot-' + slotName);
    if (!slotEl) return;
    var block = getBlockInSlot(slotName);
    slotEl.innerHTML = '';
    slotEl.setAttribute('data-slot', slotName);
    if (block) {
      var chip = renderBlockEl(block);
      chip.classList.add('node-chip--in-slot');
      slotEl.appendChild(chip);
      slotEl.classList.remove('node-slot--empty');
    } else {
      slotEl.classList.add('node-slot--empty');
    }
  }

  function renderSlots() {
    renderSlot('link-href');
    renderSlot('link-target');
    renderSlot('img-src');
    renderSlot('img-alt');
  }

  function updatePreview() {
    var linkEl = document.getElementById('node-preview-link');
    var imgEl = document.getElementById('node-preview-img');
    if (!linkEl || !imgEl) return;
    var linkHtml = buildLinkHtml();
    var imgHtml = buildImgHtml();
    if (linkHtml) {
      linkEl.innerHTML = linkHtml;
      linkEl.classList.remove('node-preview--empty');
    } else {
      linkEl.innerHTML = '<span class="node-placeholder">Link</span>';
      linkEl.classList.add('node-preview--empty');
    }
    if (imgHtml) {
      imgEl.innerHTML = imgHtml;
      imgEl.classList.remove('node-preview--empty');
    } else {
      imgEl.innerHTML = '<span class="node-placeholder">Image</span>';
      imgEl.classList.add('node-preview--empty');
    }
  }

  function updateScoreUI(score) {
    var totalEl = document.getElementById('node-score-total');
    var structEl = document.getElementById('node-structural');
    var accEl = document.getElementById('node-accuracy');
    var a11yEl = document.getElementById('node-a11y');
    if (totalEl) totalEl.textContent = score.total + '%';
    if (structEl) structEl.textContent = 'Structural integrity — ' + score.structural + '%';
    if (accEl) accEl.textContent = 'Attribute accuracy — ' + score.attribute + '%';
    if (a11yEl) a11yEl.textContent = 'Accessibility — ' + score.a11y + '%';

    var wrap = document.getElementById('node-score');
    if (wrap) {
      wrap.classList.toggle('node-score--100', score.total >= 100);
    }
  }

  function updateValidationUI(messages) {
    var el = document.getElementById('node-validation');
    if (!el) return;
    if (!messages.length) {
      el.innerHTML = '';
      el.classList.remove('node-validation--visible');
      return;
    }
    el.classList.add('node-validation--visible');
    el.innerHTML = messages.map(function (m) {
      return '<div class="node-validation-item node-validation-item--' + m.type + '">' + escape(m.msg) + '</div>';
    }).join('');
  }

  function showNodeCompleted() {
    if (nodeCompletedShown) return;
    nodeCompletedShown = true;
    var overlay = document.getElementById('node-completed');
    if (overlay) {
      overlay.classList.add('node-completed--visible');
      overlay.setAttribute('aria-hidden', 'false');
    }
    if (navigator.vibrate) navigator.vibrate([50, 30, 50, 30, 50]);
    if (window.ARCHITECT_REWARDS) window.ARCHITECT_REWARDS.complete();
  }

  function hideNodeCompletedAndGoHome() {
    var overlay = document.getElementById('node-completed');
    if (overlay) {
      overlay.classList.remove('node-completed--visible');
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

  function render() {
    renderPool();
    renderSlots();
    updatePreview();
    var score = computeScore();
    updateScoreUI(score);
    var messages = getValidationMessages(score);
    updateValidationUI(messages);
    if (score.total >= 100 && !nodeCompletedShown) showNodeCompleted();
    updateSelectionUI();
  }

  function updateSelectionUI() {
    document.querySelectorAll('.node-chip').forEach(function (el) {
      el.classList.toggle('node-chip--selected', el.dataset.id === selectedId);
    });
    document.querySelectorAll('.drag-drop-target').forEach(function (el) {
      el.classList.toggle('node-drop-ready', !!selectedId);
    });
  }

  function getSlotFromEl(el) {
    var z = el && el.closest && el.closest('[data-slot]');
    return z ? z.getAttribute('data-slot') : null;
  }

  function performMove(id, fromSlot, toSlot) {
    var block = getBlockById(id);
    if (!block) return;
    var ref = { id: block.id, html: block.html, slot: block.slot, sortOrder: block.sortOrder };

    if (fromSlot === 'pool') {
      state.pool = state.pool.filter(function (b) { return b.id !== id; });
    } else {
      state[fromSlot] = null;
    }

    if (toSlot === 'pool') {
      state.pool.push(ref);
    } else {
      if (state[toSlot]) {
        var old = typeof state[toSlot] === 'object' ? state[toSlot] : getBlockById(state[toSlot]);
        if (old) state.pool.push(old);
      }
      state[toSlot] = ref;
    }
    if (fromSlot === 'pool' && toSlot !== 'pool') {
      var R = window.ARCHITECT_REWARDS;
      var C = window.ARCHITECT_COACH;
      if (R || C) {
        var ok = ref.slot === toSlot;
        if (R) { if (ok) R.hit(); else R.miss(); }
        if (C) { if (ok) C.hit(2); else C.miss(2, getCoachHint); }
      }
    }
    if (navigator.vibrate) navigator.vibrate(10);
    render();
  }

  function onDragStart(e) {
    var el = e.target.closest('.node-chip');
    if (!el) return;
    draggedId = el.dataset.id;
    var z = el.closest('[data-slot]');
    draggedFrom = z ? z.getAttribute('data-slot') : 'pool';
    e.dataTransfer.setData('text/plain', el.dataset.id);
    e.dataTransfer.effectAllowed = 'move';
  }

  function onDrop(e, toSlot) {
    e.preventDefault();
    e.currentTarget.classList.remove('node-drag-over');
    var id = e.dataTransfer.getData('text/plain');
    if (!id) return;
    performMove(id, draggedFrom, toSlot);
    document.querySelectorAll('.drag-drop-target').forEach(function (z) { z.classList.remove('node-drag-over'); });
  }

  function handleTapOrClick(e) {
    if (e.target.closest('button') || e.target.closest('a')) return;
    var zone = e.target.closest('.drag-drop-target');
    var chip = e.target.closest('.node-chip');
    if (chip && chip.dataset.id) {
      if (selectedId === chip.dataset.id) {
        selectedId = null;
        selectedFrom = null;
      } else {
        selectedId = chip.dataset.id;
        selectedFrom = getSlotFromEl(chip) || 'pool';
      }
      updateSelectionUI();
    } else if (zone && selectedId) {
      var toSlot = zone.getAttribute('data-slot');
      if (toSlot) {
        performMove(selectedId, selectedFrom, toSlot);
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
      var t = e.target.closest('.node-chip');
      if (!t || !t.dataset.id) return;
      var slot = getSlotFromEl(t) || 'pool';
      touchStart = { id: t.dataset.id, from: slot, x: e.touches[0].clientX, y: e.touches[0].clientY };
      touchDragging = false;
      touchGhost = null;
    }, { passive: true });

    document.addEventListener('touchmove', function (e) {
      if (!touchStart) return;
      var x = e.touches[0].clientX, y = e.touches[0].clientY;
      lastTouchX = x; lastTouchY = y;
      if (!touchDragging) {
        var dx = x - touchStart.x, dy = y - touchStart.y;
        if (dx * dx + dy * dy > MOVE_THRESHOLD * MOVE_THRESHOLD) {
          touchDragging = true;
          var orig = document.querySelector('.node-chip[data-id="' + touchStart.id + '"]');
          if (orig) {
            touchGhost = orig.cloneNode(true);
            touchGhost.className = touchGhost.className + ' node-ghost';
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
        var zoneEl = under && under.closest && under.closest('[data-slot]');
        var toSlot = zoneEl ? zoneEl.getAttribute('data-slot') : null;
        if (toSlot) performMove(touchStart.id, touchStart.from, toSlot);
        if (touchGhost && touchGhost.parentNode) touchGhost.parentNode.removeChild(touchGhost);
        touchGhost = null;
        e.preventDefault();
        e.stopPropagation();
        clickAfterTouch = true;
        setTimeout(function () { clickAfterTouch = false; }, 300);
      } else {
        var tapTarget = e.target.closest('.node-chip');
        var panelTarget = e.target.closest('.drag-drop-target');
        if (tapTarget && tapTarget.dataset.id) {
          if (selectedId === tapTarget.dataset.id) selectedId = null;
          else { selectedId = tapTarget.dataset.id; selectedFrom = getSlotFromEl(tapTarget) || 'pool'; }
          updateSelectionUI();
        } else if (panelTarget && selectedId) {
          var toSlot = panelTarget.getAttribute('data-slot');
          if (toSlot) { performMove(selectedId, selectedFrom, toSlot); selectedId = null; selectedFrom = null; }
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
    nodeCompletedShown = false;
    if (touchGhost && touchGhost.parentNode) touchGhost.parentNode.removeChild(touchGhost);
    touchGhost = null;

    var poolList = ALL_BLOCKS.map(function (b) {
      return { id: b.id, html: b.html, slot: b.slot, sortOrder: b.sortOrder };
    });
    for (var i = poolList.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = poolList[i];
      poolList[i] = poolList[j];
      poolList[j] = tmp;
    }
    state = {
      pool: poolList,
      'link-href': null,
      'link-target': null,
      'img-src': null,
      'img-alt': null,
    };
    if (window.ARCHITECT_REWARDS) window.ARCHITECT_REWARDS.reset();
    if (window.ARCHITECT_COACH) window.ARCHITECT_COACH.reset(2);
    render();
  }

  document.querySelectorAll('.drag-drop-target').forEach(function (target) {
    target.addEventListener('dragover', function (e) {
      e.preventDefault();
      e.currentTarget.classList.add('node-drag-over');
    });
    target.addEventListener('dragleave', function (e) {
      e.currentTarget.classList.remove('node-drag-over');
    });
    target.addEventListener('drop', function (e) {
      var slot = e.currentTarget.getAttribute('data-slot');
      onDrop(e, slot || 'pool');
    });
  });

  document.getElementById('node-reset').addEventListener('click', init);
  document.getElementById('node-completed-home').addEventListener('click', hideNodeCompletedAndGoHome);

  document.getElementById('node-deploy').addEventListener('click', function () {
    var score = computeScore();
    var valid = score.total >= 100;
    var p = STORAGE.get();
    if (!p) return;
    var alreadyDeployed = (p.deploys || []).some(function (d) { return d.mission === 2; });
    if (valid) {
      var s = CONFIG.missionScores[2] || 50;
      if (!alreadyDeployed) {
        FORM.send({ fullName: p.fullName, regNumber: p.regNumber, department: p.department, level: p.level, mission: '2', score: String(s), result: 'correct' });
        p.deploys = p.deploys || [];
        p.deploys.push({ mission: 2, score: s });
        STORAGE.set(p);
      }
      showNodeCompleted();
    } else {
      var msg = document.getElementById('node-validation');
      if (msg) msg.classList.add('node-validation--visible');
    }
  });

  setupTouchAndTap();
  init();
})();
