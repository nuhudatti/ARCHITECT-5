/**
 * ARCHITECT // 5 — Entry page: user input only. On submit → save profile, send registration, redirect to dashboard.
 */
(function () {
  var form = document.getElementById('form-entry');
  var btn = document.getElementById('btn-submit');
  if (!form || !btn) return;

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var fullName = document.getElementById('fullName').value.trim();
    var regNumber = document.getElementById('regNumber').value.trim();
    var department = document.getElementById('department').value.trim();
    var level = document.getElementById('level').value;

    btn.disabled = true;
    btn.textContent = 'Entering…';

    window.ARCHITECT_FORM.send({
      fullName: fullName,
      regNumber: regNumber,
      department: department,
      level: level,
      mission: 'Registration',
      score: '',
    }).then(function () {
      var profile = {
        architectId: window.ARCHITECT_STORAGE.generateId(),
        fullName: fullName,
        regNumber: regNumber,
        department: department,
        level: level,
        deploys: [],
        joinedAt: new Date().toISOString(),
      };
      window.ARCHITECT_STORAGE.set(profile);
      window.location.href = 'dashboard.html';
    }).catch(function () {
      var profile = {
        architectId: window.ARCHITECT_STORAGE.generateId(),
        fullName: fullName,
        regNumber: regNumber,
        department: department,
        level: level,
        deploys: [],
        joinedAt: new Date().toISOString(),
      };
      window.ARCHITECT_STORAGE.set(profile);
      window.location.href = 'dashboard.html';
    });
  });
})();
