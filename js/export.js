/**
 * ARCHITECT // 5 - Export page: download portfolio.html from deploys.
 */
(function () {
  var CONFIG = window.ARCHITECT_CONFIG;
  var STORAGE = window.ARCHITECT_STORAGE;

  function escapeHtml(s) {
    var div = document.createElement('div');
    div.textContent = s;
    return div.innerHTML;
  }

  document.getElementById('btn-download').addEventListener('click', function () {
    var p = STORAGE.get();
    if (!p) {
      window.location.href = 'entry.html';
      return;
    }
    var name = p.fullName || 'Architect';
    var deploys = p.deploys || [];
    function status(n) {
      return deploys.some(function (d) { return d.mission === n; }) ? 'Completed' : '-';
    }
    var html = '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="utf-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1" />\n  <title>Portfolio - ' + escapeHtml(name) + '</title>\n  <style>\n    body { font-family: Georgia, serif; max-width: 720px; margin: 2rem auto; padding: 0 1rem; color: #1c1917; }\n  </style>\n</head>\n<body>\n  <h1>' + escapeHtml(name) + '</h1>\n  <p>Portfolio built with ARCHITECT // 5.</p>\n  <ul>\n    <li>Lists: ' + status(1) + '</li>\n    <li>Links: ' + status(2) + '</li>\n    <li>Images: ' + status(3) + '</li>\n    <li>Tables: ' + status(4) + '</li>\n    <li>Forms: ' + status(5) + '</li>\n  </ul>\n</body>\n</html>';
    var blob = new Blob([html], { type: 'text/html' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'portfolio.html';
    a.click();
    URL.revokeObjectURL(a.href);
  });
})();
