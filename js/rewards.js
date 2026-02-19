/**
 * ARCHITECT // 5 — Rewards System (global)
 * Streak counter + combo tiers + richer sound design.
 *
 * Non-invasive: missions can call window.ARCHITECT_REWARDS.hit/miss/reset/complete.
 */
(function () {
  if (window.ARCHITECT_REWARDS) return;

  var state = {
    streak: 0,
    best: 0,
    combo: 1,
    lastHitAt: 0,
  };

  var COMBO_TIERS = [
    { at: 0, mult: 1 },
    { at: 3, mult: 1.25 },
    { at: 5, mult: 1.5 },
    { at: 8, mult: 2 },
    { at: 12, mult: 2.5 },
  ];

  function getComboForStreak(streak) {
    var mult = 1;
    for (var i = 0; i < COMBO_TIERS.length; i++) {
      if (streak >= COMBO_TIERS[i].at) mult = COMBO_TIERS[i].mult;
    }
    return mult;
  }

  function fmtMult(n) {
    if (n === 1) return 'x1';
    if (Math.round(n * 100) % 25 === 0) return 'x' + n.toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
    return 'x' + n.toFixed(2);
  }

  // ---------- Persistence (cross-module streak) ----------
  var STORAGE_KEY = 'architect_rewards_v1';
  function safeInt(n, fallback) {
    n = Number(n);
    if (!isFinite(n)) return fallback;
    n = Math.floor(n);
    return n < 0 ? 0 : n;
  }
  function safeNum(n, fallback) {
    n = Number(n);
    return isFinite(n) ? n : fallback;
  }
  function loadFromStorage() {
    try {
      if (!window.localStorage) return;
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      var data = JSON.parse(raw);
      if (!data || typeof data !== 'object') return;
      state.streak = safeInt(data.streak, 0);
      state.best = Math.max(safeInt(data.best, 0), state.streak);
      state.lastHitAt = safeInt(data.lastHitAt, 0);
      state.combo = getComboForStreak(state.streak);
    } catch (e) {}
  }
  function saveToStorage() {
    try {
      if (!window.localStorage) return;
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        streak: state.streak,
        best: state.best,
        combo: state.combo,
        lastHitAt: state.lastHitAt,
        updatedAt: Date.now(),
      }));
    } catch (e) {}
  }

  // ---------- UI ----------
  var ui = (function () {
    var el = null;
    var streakEl = null;
    var bestEl = null;
    var comboEl = null;
    var pulseEl = null;

    function ensure() {
      if (el) return;
      el = document.createElement('div');
      el.className = 'architect-reward-widget';
      el.setAttribute('aria-live', 'polite');
      el.innerHTML =
        '<div class="architect-reward-row">' +
          '<span class="architect-reward-label">Streak</span>' +
          '<span class="architect-reward-value" id="architect-streak">0</span>' +
        '</div>' +
        '<div class="architect-reward-row">' +
          '<span class="architect-reward-label">Combo</span>' +
          '<span class="architect-reward-value architect-reward-combo" id="architect-combo">x1</span>' +
        '</div>' +
        '<div class="architect-reward-row architect-reward-row--muted">' +
          '<span class="architect-reward-label">Best</span>' +
          '<span class="architect-reward-value" id="architect-best">0</span>' +
        '</div>' +
        '<div class="architect-reward-pulse" aria-hidden="true"></div>';
      document.body.appendChild(el);
      streakEl = document.getElementById('architect-streak');
      comboEl = document.getElementById('architect-combo');
      bestEl = document.getElementById('architect-best');
      pulseEl = el.querySelector('.architect-reward-pulse');
    }

    function render() {
      ensure();
      if (streakEl) streakEl.textContent = String(state.streak);
      if (bestEl) bestEl.textContent = String(state.best);
      if (comboEl) comboEl.textContent = fmtMult(state.combo);
      el.classList.toggle('architect-reward-widget--active', state.streak > 0);
      el.classList.toggle('architect-reward-widget--combo', state.combo > 1);
    }

    function pulse(kind) {
      ensure();
      el.classList.remove('architect-reward-widget--hit', 'architect-reward-widget--break', 'architect-reward-widget--tier');
      void el.offsetWidth; // reflow
      if (kind === 'hit') el.classList.add('architect-reward-widget--hit');
      else if (kind === 'break') el.classList.add('architect-reward-widget--break');
      else if (kind === 'tier') el.classList.add('architect-reward-widget--tier');
      if (pulseEl) {
        pulseEl.classList.remove('architect-reward-pulse--go');
        void pulseEl.offsetWidth;
        pulseEl.classList.add('architect-reward-pulse--go');
      }
    }

    function toast(text, kind) {
      ensure();
      var t = document.createElement('div');
      t.className = 'architect-reward-toast' + (kind ? (' architect-reward-toast--' + kind) : '');
      t.textContent = text;
      document.body.appendChild(t);
      requestAnimationFrame(function () {
        t.classList.add('architect-reward-toast--in');
      });
      setTimeout(function () {
        t.classList.remove('architect-reward-toast--in');
        t.classList.add('architect-reward-toast--out');
        setTimeout(function () {
          if (t.parentNode) t.parentNode.removeChild(t);
        }, 260);
      }, 1200);
    }

    return { render: render, pulse: pulse, toast: toast };
  })();

  // ---------- Sound (richer) ----------
  var sound = (function () {
    var ctx = null;
    function getCtx() {
      try {
        var C = window.AudioContext || window.webkitAudioContext;
        if (!C) return null;
        ctx = ctx || new C();
        if (ctx.state === 'suspended') ctx.resume().catch(function () {});
        return ctx;
      } catch (e) { return null; }
    }

    function env(g, t0, a, d, s, r, peak) {
      var now = t0;
      g.gain.cancelScheduledValues(now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(peak || 0.12, now + a);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0001, s), now + a + d);
      g.gain.exponentialRampToValueAtTime(0.0001, now + a + d + r);
    }

    function playNotes(notes, opts) {
      var c = getCtx();
      if (!c) return;
      var now = c.currentTime;
      var type = (opts && opts.type) || 'sine';
      var step = (opts && opts.step) || 0.055;
      var peak = (opts && opts.peak) || 0.14;
      for (var i = 0; i < notes.length; i++) {
        var osc = c.createOscillator();
        var g = c.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(notes[i], now + i * step);
        osc.connect(g);
        g.connect(c.destination);
        env(g, now + i * step, 0.01, 0.05, 0.03, 0.18, peak);
        osc.start(now + i * step);
        osc.stop(now + i * step + 0.28);
      }
    }

    function hit(intensity) {
      var base = intensity >= 2 ? 659.25 : 523.25;
      playNotes([base, base * 1.25, base * 1.5], { type: 'triangle', peak: intensity >= 2 ? 0.16 : 0.12 });
    }
    function tier() {
      playNotes([523.25, 659.25, 783.99, 1046.5], { type: 'sine', step: 0.06, peak: 0.18 });
    }
    function miss() {
      playNotes([311.13, 277.18, 246.94], { type: 'sawtooth', step: 0.04, peak: 0.08 });
    }
    function complete() {
      playNotes([523.25, 659.25, 783.99, 1046.5, 1318.51], { type: 'triangle', step: 0.07, peak: 0.2 });
    }

    return { hit: hit, tier: tier, miss: miss, complete: complete };
  })();

  function applyTierEffects(prevCombo, nextCombo) {
    if (nextCombo > prevCombo) {
      ui.pulse('tier');
      ui.toast('COMBO ' + fmtMult(nextCombo), 'tier');
      sound.tier();
      if (navigator.vibrate) navigator.vibrate([20, 20, 30]);
    }
  }

  function hit(meta) {
    var amount = (meta && meta.amount) || 1;
    var intensity = (meta && meta.intensity) || 1;
    var prevCombo = state.combo;
    state.streak += amount;
    state.best = Math.max(state.best, state.streak);
    state.combo = getComboForStreak(state.streak);
    state.lastHitAt = Date.now();
    ui.render();
    ui.pulse('hit');
    sound.hit(intensity);
    applyTierEffects(prevCombo, state.combo);
    saveToStorage();
  }

  function miss(meta) {
    if (state.streak > 0) {
      ui.toast('Streak broken', 'break');
      ui.pulse('break');
      sound.miss();
      if (navigator.vibrate) navigator.vibrate([40]);
    }
    state.streak = 0;
    state.combo = 1;
    ui.render();
    saveToStorage();
  }

  function reset(meta) {
    // Default behavior: keep streak across modules/pages.
    // Pass { force: true } to explicitly clear the streak.
    if (meta && meta.force) {
      state.streak = 0;
      state.combo = 1;
      ui.render();
      saveToStorage();
      return;
    }
    ui.render();
  }

  function complete(meta) {
    ui.toast('Level cleared', 'complete');
    ui.pulse('tier');
    sound.complete();
    saveToStorage();
  }

  // Start rendering once DOM is available
  function initUI() {
    try { ui.render(); } catch (e) {}
  }

  // Load persisted streak before first render
  loadFromStorage();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initUI);
  } else {
    initUI();
  }

  window.ARCHITECT_REWARDS = {
    hit: hit,
    miss: miss,
    reset: reset,
    complete: complete,
    getState: function () { return { streak: state.streak, best: state.best, combo: state.combo }; },
  };
})();

