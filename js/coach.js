/**
 * ARCHITECT // 5 — Coach (global)
 * Personalized hints powered by mission logic (no guessing, no LLM).
 *
 * API:
 * - window.ARCHITECT_COACH.hit(missionId)
 * - window.ARCHITECT_COACH.miss(missionId, getHintFn)
 * - window.ARCHITECT_COACH.reset(missionId)
 * - window.ARCHITECT_COACH.nudge(missionId, hintText)
 */
(function () {
  if (window.ARCHITECT_COACH) return;

  var state = {
    misses: {},          // missionId -> count since last hit
    lastShownAt: 0,
    lastHint: {},        // missionId -> string
  };

  var UI = (function () {
    var el = null;
    var textEl = null;
    var titleEl = null;
    var closeBtn = null;
    var timer = null;

    function ensure() {
      if (el) return;
      el = document.createElement('div');
      el.className = 'architect-coach';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      el.setAttribute('aria-hidden', 'true');
      el.innerHTML =
        '<div class="architect-coach-inner">' +
          '<div class="architect-coach-head">' +
            '<div class="architect-coach-title" id="architect-coach-title">Coach</div>' +
            '<button type="button" class="architect-coach-close" aria-label="Dismiss hint">×</button>' +
          '</div>' +
          '<div class="architect-coach-text" id="architect-coach-text"></div>' +
          '<div class="architect-coach-foot">' +
            '<div class="architect-coach-meta" id="architect-coach-meta"></div>' +
            '<button type="button" class="architect-coach-ok">Got it</button>' +
          '</div>' +
        '</div>';
      document.body.appendChild(el);
      textEl = document.getElementById('architect-coach-text');
      titleEl = document.getElementById('architect-coach-title');
      closeBtn = el.querySelector('.architect-coach-close');
      var okBtn = el.querySelector('.architect-coach-ok');

      function hide() {
        if (!el) return;
        el.classList.remove('architect-coach--visible');
        el.setAttribute('aria-hidden', 'true');
        if (timer) { clearTimeout(timer); timer = null; }
      }
      if (closeBtn) closeBtn.addEventListener('click', hide);
      if (okBtn) okBtn.addEventListener('click', hide);
      el.addEventListener('click', function (e) {
        // Tap the card to dismiss on mobile
        if (e.target === el) hide();
      });

      UI.hide = hide;
    }

    function show(payload) {
      ensure();
      if (!el || !textEl) return;
      var title = (payload && payload.title) || 'Coach';
      var text = (payload && payload.text) || '';
      var meta = (payload && payload.meta) || '';
      if (titleEl) titleEl.textContent = title;
      textEl.textContent = text;
      var metaEl = document.getElementById('architect-coach-meta');
      if (metaEl) metaEl.textContent = meta;
      el.classList.add('architect-coach--visible');
      el.setAttribute('aria-hidden', 'false');
      if (timer) clearTimeout(timer);
      timer = setTimeout(function () {
        if (UI.hide) UI.hide();
      }, 5200);
    }

    return { show: show, ensure: ensure, hide: function () {} };
  })();

  function now() { return Date.now(); }

  function safeHint(getHintFn) {
    try {
      if (typeof getHintFn === 'function') return String(getHintFn() || '').trim();
      return '';
    } catch (e) { return ''; }
  }

  function shouldShow(missionId, hint) {
    if (!hint) return false;
    var t = now();
    if (t - state.lastShownAt < 1100) return false;
    if (state.lastHint[missionId] === hint && t - state.lastShownAt < 4500) return false;
    return true;
  }

  function showHint(missionId, hint, misses) {
    state.lastShownAt = now();
    state.lastHint[missionId] = hint;
    UI.show({
      title: 'Coach',
      text: hint,
      meta: misses >= 3 ? ('Try #' + misses) : '',
    });
    if (navigator.vibrate) navigator.vibrate([12, 14, 12]);
  }

  function hit(missionId) {
    var k = String(missionId || '');
    if (!k) return;
    state.misses[k] = 0;
  }

  function reset(missionId) {
    var k = String(missionId || '');
    if (!k) return;
    state.misses[k] = 0;
  }

  function miss(missionId, getHintFn) {
    var k = String(missionId || '');
    if (!k) return;
    state.misses[k] = (state.misses[k] || 0) + 1;

    // Show only when the student is stuck (after 2 misses).
    if (state.misses[k] < 2) return;

    var hint = safeHint(getHintFn);
    if (!shouldShow(k, hint)) return;
    showHint(k, hint, state.misses[k]);
  }

  function nudge(missionId, hintText) {
    var k = String(missionId || '');
    var hint = String(hintText || '').trim();
    if (!k || !hint) return;
    if (!shouldShow(k, hint)) return;
    showHint(k, hint, state.misses[k] || 0);
  }

  // Ensure DOM-ready
  function initUI() {
    try { UI.ensure(); } catch (e) {}
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initUI);
  } else {
    initUI();
  }

  window.ARCHITECT_COACH = {
    hit: hit,
    miss: miss,
    reset: reset,
    nudge: nudge,
  };
})();

