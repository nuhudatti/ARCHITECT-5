/**
 * ARCHITECT // 5 — Profile storage (localStorage)
 */
window.ARCHITECT_STORAGE = {
  key: 'architect5',

  get: function () {
    try {
      var raw = localStorage.getItem(this.key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  },

  set: function (data) {
    try {
      localStorage.setItem(this.key, JSON.stringify(data));
    } catch (e) {
      console.warn('ARCHITECT_STORAGE.set failed', e);
    }
  },

  clear: function () {
    localStorage.removeItem(this.key);
  },

  generateId: function () {
    var s = function () { return Math.random().toString(36).slice(2, 6); };
    return 'ARCH-5-' + s() + '-' + s();
  },

  getTotalScore: function () {
    var p = this.get();
    if (!p || !p.deploys) return 0;
    return p.deploys.reduce(function (sum, d) { return sum + (d.score || 0); }, 0);
  },
};
