/**
 * ARCHITECT // 5 — App bootstrap (used by index.html for redirect only)
 * Entry and dashboard pages run their own scripts.
 */
window.ARCHITECT_APP = {
  redirect: function () {
    var profile = window.ARCHITECT_STORAGE && window.ARCHITECT_STORAGE.get();
    if (profile && profile.architectId) {
      window.location.href = 'dashboard.html';
    } else {
      window.location.href = 'entry.html';
    }
  },
};
