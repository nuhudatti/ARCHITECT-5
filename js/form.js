/**
 * ARCHITECT // 5 — Submit to Google Form (registration or deploy)
 * Each deploy sends once.
 */
window.ARCHITECT_FORM = {
  send: function (data) {
    var CONFIG = window.ARCHITECT_CONFIG;
    if (!CONFIG || !CONFIG.googleForm || !CONFIG.googleForm.enabled) return Promise.resolve();
    if (CONFIG.googleForm.action.indexOf('YOUR_FORM_ID') !== -1) return Promise.resolve();

    var formData = new FormData();
    var e = CONFIG.googleForm.entries;
    formData.append(e.fullName, data.fullName || '');
    formData.append(e.regNumber, data.regNumber || '');
    formData.append(e.department, data.department || '');
    formData.append(e.level, data.level || '');
    if (e.mission) formData.append(e.mission, data.mission !== undefined ? String(data.mission) : '');
    if (e.score) formData.append(e.score, data.score !== undefined ? String(data.score) : '');
    if (e.result) formData.append(e.result, data.result !== undefined ? String(data.result) : '');

    return fetch(CONFIG.googleForm.action, {
      method: 'POST',
      mode: 'no-cors',
      body: formData,
    }).catch(function (err) {
      console.warn('ARCHITECT_FORM.send', err);
    });
  },
};
