/* Answer Atlas — mission answers + one-look explanations */
(function () {
  var $ = function (id) { return document.getElementById(id); };

  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function escapeAttr(s) {
    return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function highlightTagInner(inner) {
    var out = '';
    var j = 0;
    var seenTag = false;
    while (j < inner.length) {
      var ch = inner[j];
      if (/[\s=]/.test(ch)) {
        out += escapeHtml(ch);
        j++;
      } else if (ch === '"' || ch === "'") {
        var quote = ch;
        out += '<span class="code-bracket">' + escapeHtml(ch) + '</span>';
        j++;
        var qEnd = inner.indexOf(quote, j);
        if (qEnd === -1) qEnd = inner.length;
        out += '<span class="code-string">' + escapeHtml(inner.substring(j, qEnd)) + '</span>';
        out += '<span class="code-bracket">' + escapeHtml(quote) + '</span>';
        j = qEnd + 1;
      } else if (/[a-zA-Z]/.test(ch)) {
        var wordEnd = j;
        while (wordEnd < inner.length && /[a-zA-Z0-9_-]/.test(inner[wordEnd])) wordEnd++;
        var word = inner.substring(j, wordEnd);
        if (!seenTag) {
          out += '<span class="code-tag">' + escapeHtml(word) + '</span>';
          seenTag = true;
        } else {
          out += '<span class="code-attr">' + escapeHtml(word) + '</span>';
        }
        j = wordEnd;
      } else {
        out += escapeHtml(ch);
        j++;
      }
    }
    return out;
  }

  function syntaxHighlight(html) {
    var out = '';
    var i = 0;
    html = String(html || '');
    while (i < html.length) {
      if (html[i] === '<') {
        out += '<span class="code-bracket">&lt;</span>';
        i++;
        if (html[i] === '/') {
          out += '<span class="code-tag-close">/';
          i++;
          var closeEnd = html.indexOf('>', i);
          if (closeEnd === -1) closeEnd = html.length;
          var tagName = html.substring(i, closeEnd).replace(/^\s+|\s+$/g, '');
          out += escapeHtml(tagName) + '</span><span class="code-bracket">&gt;</span>';
          i = closeEnd + 1;
        } else {
          var end = html.indexOf('>', i);
          if (end === -1) end = html.length;
          var inner = html.substring(i, end);
          i = end + 1;
          out += highlightTagInner(inner) + '<span class="code-bracket">&gt;</span>';
        }
      } else {
        var nextLt = html.indexOf('<', i);
        if (nextLt === -1) nextLt = html.length;
        var text = html.substring(i, nextLt);
        if (text.length) out += '<span class="code-string">' + escapeHtml(text) + '</span>';
        i = nextLt;
      }
    }
    return out;
  }

  function formatHtml(html) {
    // Lightweight formatting for readability (not a full formatter).
    var h = String(html || '').trim();
    if (!h) return '';
    // Insert newlines after common closing/opening boundaries.
    h = h
      .replace(/></g, '>\n<')
      .replace(/<\/(li|dt|dd|tr|th|td|label|legend|p|button)>/g, function (m) { return m + '\n'; })
      .replace(/<li>/g, '  <li>')
      .replace(/<\/li>/g, '</li>')
      .replace(/<dt>/g, '  <dt>')
      .replace(/<dd>/g, '  <dd>')
      .replace(/<tr>/g, '  <tr>')
      .replace(/<th>/g, '    <th>')
      .replace(/<td>/g, '    <td>')
      .replace(/<label /g, '  <label ')
      .replace(/<input /g, '  <input ')
      .replace(/<textarea /g, '  <textarea ')
      .replace(/<p id=/g, '  <p id=')
      .replace(/<button /g, '  <button ')
      .replace(/<\/(ol|ul|dl|thead|tbody|table|fieldset|form|nav|ul)>/g, function (m) { return m + '\n'; });

    // Clean multiple blank lines.
    h = h.replace(/\n{3,}/g, '\n\n');
    return h.trim();
  }

  var CONTRACT_SETS = [
    {
      legend: 'Support request',
      nameLabel: 'Full name',
      emailLabel: 'Email',
      emailHelp: 'We will never share your email.',
      messageLabel: 'Message',
      buttonText: 'Send',
    },
    {
      legend: 'Incident report',
      nameLabel: 'Your name',
      emailLabel: 'Work email',
      emailHelp: 'Reply target: within 24 hours.',
      messageLabel: 'What happened?',
      buttonText: 'Transmit',
    },
    {
      legend: 'Feedback packet',
      nameLabel: 'Display name',
      emailLabel: 'Contact email',
      emailHelp: 'A human will read this message.',
      messageLabel: 'Details',
      buttonText: 'Submit',
    },
    {
      legend: 'Bug report',
      nameLabel: 'Reporter',
      emailLabel: 'Email address',
      emailHelp: 'We use this only to follow up.',
      messageLabel: 'Steps to reproduce',
      buttonText: 'Send report',
    },
    {
      legend: 'Access request',
      nameLabel: 'Full name',
      emailLabel: 'Email',
      emailHelp: 'Use your institutional email if possible.',
      messageLabel: 'Reason',
      buttonText: 'Request access',
    },
  ];

  var currentContractIndex = 0;

  function buildMission5Html(contract) {
    return '' +
      '<form action="/support" method="post">' +
        '<fieldset>' +
          '<legend>' + escapeHtml(contract.legend) + '</legend>' +
          '<label for="name">' + escapeHtml(contract.nameLabel) + '</label>' +
          '<input id="name" name="name" type="text" autocomplete="name" required>' +
          '<label for="email">' + escapeHtml(contract.emailLabel) + '</label>' +
          '<input id="email" name="email" type="email" autocomplete="email" aria-describedby="email-help" required>' +
          '<p id="email-help">' + escapeHtml(contract.emailHelp) + '</p>' +
          '<label for="message">' + escapeHtml(contract.messageLabel) + '</label>' +
          '<textarea id="message" name="message" rows="4" required></textarea>' +
          '<button type="submit">' + escapeHtml(contract.buttonText) + '</button>' +
        '</fieldset>' +
      '</form>';
  }

  var missions = [
    {
      id: 1,
      icon: 'fa-list-ol',
      title: 'Mission 1 — Lists',
      subtitle: 'The first structural skill: containers + items.',
      contractLabel: 'Structure',
      pills: [
        { icon: 'fa-box', label: '<ol>/<ul>', kind: 'violet' },
        { icon: 'fa-layer-group', label: '<li> children', kind: 'accent' },
        { icon: 'fa-check', label: 'Semantic grouping', kind: 'green' },
      ],
      insight: [
        { title: 'What to notice', icon: 'fa-lightbulb', body: 'Lists are <strong>containers</strong> plus <strong>items</strong>. Don’t use <span class="atlas-kbd">div</span> for list meaning.' },
        { title: 'Why it matters', icon: 'fa-compass-drafting', body: 'Screen readers announce list counts automatically. That’s structure you get for free.' },
      ],
      html: '' +
        '<ol>' +
          '<li>Open the editor</li>' +
          '<li>Create a new file</li>' +
          '<li>Save the project</li>' +
        '</ol>' +
        '<ul>' +
          '<li>Ingredients: flour, eggs, sugar</li>' +
          '<li>Tools: hammer, screwdriver</li>' +
          '<li>Languages: HTML, CSS, JS</li>' +
        '</ul>',
    },
    {
      id: 2,
      icon: 'fa-link',
      title: 'Mission 2 — Links & Images',
      subtitle: 'Attributes give tags real power (href/src/alt).',
      contractLabel: 'Attributes',
      pills: [
        { icon: 'fa-link', label: 'href + target', kind: 'accent' },
        { icon: 'fa-image', label: 'src + alt', kind: 'amber' },
        { icon: 'fa-universal-access', label: 'Accessible media', kind: 'green' },
      ],
      insight: [
        { title: 'One-look rule', icon: 'fa-bolt', body: '<strong>No attribute = no mission.</strong> A link without <span class="atlas-kbd">href</span> is a costume.' },
        { title: 'Accessibility', icon: 'fa-wheelchair', body: 'A meaningful <span class="atlas-kbd">alt</span> lets users “see” the image with assistive tech.' },
      ],
      html: '' +
        '<a href="https://example.com" target="_blank">Visit Website</a>' +
        '<img src="image.jpg" alt="A laptop on a desk">',
    },
    {
      id: 3,
      icon: 'fa-image',
      title: 'Mission 3 — Figures',
      subtitle: 'Bind media with context using figure + figcaption.',
      contractLabel: 'Context binding',
      pills: [
        { icon: 'fa-object-group', label: '<figure>', kind: 'violet' },
        { icon: 'fa-closed-captioning', label: '<figcaption>', kind: 'accent' },
        { icon: 'fa-sitemap', label: 'Correct order', kind: 'green' },
      ],
      insight: [
        { title: 'The “bind”', icon: 'fa-paperclip', body: '<span class="atlas-kbd">&lt;figure&gt;</span> creates a single meaning-unit: media + caption. That’s why the caption is not a paragraph.' },
        { title: 'Order matters', icon: 'fa-arrow-down-1-9', body: 'Wrapper → image → caption → close. It’s a contract, not decoration.' },
      ],
      html: '' +
        '<figure>' +
          '<img src="workspace.jpg" alt="Laptop on desk">' +
          '<figcaption>Laptop workspace setup</figcaption>' +
        '</figure>' +
        '<figure>' +
          '<img src="team.jpg" alt="Team meeting">' +
          '<figcaption>Team meeting</figcaption>' +
        '</figure>',
    },
    {
      id: 4,
      icon: 'fa-table',
      title: 'Mission 4 — Tables',
      subtitle: 'A table is a data grid with a caption and header semantics.',
      contractLabel: 'Grid semantics',
      pills: [
        { icon: 'fa-table', label: '<table>', kind: 'violet' },
        { icon: 'fa-heading', label: '<thead>/<th>', kind: 'accent' },
        { icon: 'fa-database', label: '<tbody>/<td>', kind: 'amber' },
      ],
      insight: [
        { title: 'Why caption exists', icon: 'fa-tag', body: '<span class="atlas-kbd">&lt;caption&gt;</span> is the table’s title. It’s announced by assistive tech and clarifies what the grid means.' },
        { title: 'Scale', icon: 'fa-arrows-up-to-line', body: 'When tables grow, thead/tbody separation keeps structure readable and maintainable.' },
      ],
      html: '' +
        '<table>' +
          '<caption>Week 1 schedule</caption>' +
          '<thead>' +
            '<tr>' +
              '<th>Day</th>' +
              '<th>Session</th>' +
              '<th>Topic</th>' +
            '</tr>' +
          '</thead>' +
          '<tbody>' +
            '<tr>' +
              '<td>Mon</td>' +
              '<td>AM</td>' +
              '<td>Kickoff</td>' +
            '</tr>' +
            '<tr>' +
              '<td>Tue</td>' +
              '<td>PM</td>' +
              '<td>Review</td>' +
            '</tr>' +
          '</tbody>' +
        '</table>',
    },
    {
      id: 5,
      icon: 'fa-envelope',
      title: 'Mission 5 — Forms',
      subtitle: 'Production-grade form engineering: labels, validation, a11y.',
      contractLabel: 'Session Contract',
      pills: [
        { icon: 'fa-shield-halved', label: 'Validation', kind: 'green' },
        { icon: 'fa-person-circle-check', label: 'Label bindings', kind: 'accent' },
        { icon: 'fa-asterisk', label: 'Required fields', kind: 'amber' },
      ],
      insight: [
        { title: 'The contract', icon: 'fa-scroll', body: 'Forms are a <strong>human-to-system protocol</strong>. Labels + ids are the handshake that makes it usable.' },
        { title: 'A11y upgrade', icon: 'fa-universal-access', body: '<span class="atlas-kbd">aria-describedby</span> binds help text so users get guidance at the right moment.' },
        { title: 'Anti-memorization', icon: 'fa-shuffle', body: 'In the real system, this mission randomizes required texts per session. The structure stays constant.' },
      ],
      html: buildMission5Html(CONTRACT_SETS[currentContractIndex]),
      contract: true,
    },
    {
      id: 6,
      icon: 'fa-list-alt',
      title: 'Mission 6 — Description Lists',
      subtitle: 'Glossary structure: terms (dt) and definitions (dd).',
      contractLabel: 'Pairing',
      pills: [
        { icon: 'fa-book', label: '<dl>/<dt>/<dd>', kind: 'violet' },
        { icon: 'fa-link', label: 'dt→dd pairing', kind: 'accent' },
        { icon: 'fa-check', label: 'No noise tags', kind: 'green' },
      ],
      insight: [
        { title: 'Key idea', icon: 'fa-key', body: 'A description list is not “just a list”. It’s a <strong>term–definition</strong> map.' },
        { title: 'Structure rule', icon: 'fa-code-branch', body: 'Each <span class="atlas-kbd">&lt;dt&gt;</span> must be followed by at least one <span class="atlas-kbd">&lt;dd&gt;</span>.' },
      ],
      html: '' +
        '<dl>' +
          '<dt>Stem</dt>' +
          '<dd>Supports leaves and flowers.</dd>' +
          '<dt>Photosynthesis</dt>' +
          '<dd>Light.</dd>' +
          '<dt>Root</dt>' +
          '<dd>Anchors the plant and absorbs water and nutrients from the soil.</dd>' +
        '</dl>',
    },
    {
      id: 7,
      icon: 'fa-layer-group',
      title: 'Mission 7 — Combine Structures',
      subtitle: 'Multiple semantic structures in one system.',
      contractLabel: 'Composition',
      pills: [
        { icon: 'fa-list-ol', label: 'Ordered', kind: 'accent' },
        { icon: 'fa-list', label: 'Unordered', kind: 'amber' },
        { icon: 'fa-book-open', label: 'Glossary', kind: 'violet' },
      ],
      insight: [
        { title: 'Why this exists', icon: 'fa-cubes', body: 'Real pages combine patterns. Your job is to keep <strong>each structure clean</strong>.' },
        { title: 'Glitch to avoid', icon: 'fa-triangle-exclamation', body: 'Mixing wrong tags breaks semantics fast. Keep ol/ul/dl separate.' },
      ],
      html: '' +
        '<ol>' +
          '<li>Alpha</li>' +
          '<li>Beta</li>' +
        '</ol>' +
        '<ul>' +
          '<li>Red</li>' +
          '<li>Blue</li>' +
        '</ul>' +
        '<dl>' +
          '<dt>The first term is a longer phrase that describes the concept in full detail</dt>' +
          '<dd>Ok.</dd>' +
          '<dt>Q</dt>' +
          '<dd>A full definition that explains the second term in complete detail here.</dd>' +
          '<dd>One more.</dd>' +
        '</dl>',
    },
    {
      id: 8,
      icon: 'fa-compass',
      title: 'Mission 8 — Navigation',
      subtitle: 'Semantic navbar: nav → ul → li → a[href].',
      contractLabel: 'Hierarchy',
      pills: [
        { icon: 'fa-compass', label: '<nav>', kind: 'violet' },
        { icon: 'fa-list', label: 'List hierarchy', kind: 'accent' },
        { icon: 'fa-link', label: 'Correct hrefs', kind: 'green' },
      ],
      insight: [
        { title: 'The “why”', icon: 'fa-route', body: 'Navigation is a system. <span class="atlas-kbd">&lt;nav&gt;</span> tells assistive tech “this block is for moving around.”' },
        { title: 'Hierarchy', icon: 'fa-sitemap', body: 'List-based nav scales: add/remove links without breaking structure.' },
      ],
      html: '' +
        '<nav>' +
          '<ul class="flex gap-4">' +
            '<li><a href="/">Home</a></li>' +
            '<li><a href="/about">About</a></li>' +
            '<li><a href="/services">Services</a></li>' +
            '<li><a href="/contact">Contact</a></li>' +
          '</ul>' +
        '</nav>',
    },
  ];

  function pillClass(kind) {
    if (kind === 'green') return 'atlas-pill atlas-pill--green';
    if (kind === 'amber') return 'atlas-pill atlas-pill--amber';
    if (kind === 'violet') return 'atlas-pill atlas-pill--violet';
    return 'atlas-pill atlas-pill--accent';
  }

  function buildPreviewSrcdoc(innerHtml) {
    var css = '' +
      'html,body{margin:0;padding:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#0b1020;color:#e5e7eb;}' +
      '.wrap{padding:18px;}' +
      '.card{background:rgba(255,255,255,.04);border:1px solid rgba(148,163,184,.18);border-radius:16px;padding:16px;}' +
      'a{color:#7dcfff} a:hover{text-decoration:underline}' +
      'img{max-width:100%;border-radius:12px;border:1px solid rgba(148,163,184,.16)}' +
      'figure{margin:0 0 14px 0;padding:12px;border-radius:14px;border:1px solid rgba(148,163,184,.14);background:rgba(255,255,255,.03)}' +
      'figcaption{margin-top:8px;color:#a1a1aa;font-size:14px}' +
      'table{width:100%;border-collapse:collapse;overflow:hidden;border-radius:14px;border:1px solid rgba(148,163,184,.16)}' +
      'caption{caption-side:top;text-align:left;font-weight:800;margin-bottom:10px;color:#e5e7eb}' +
      'th,td{padding:10px;border-bottom:1px solid rgba(148,163,184,.14)}' +
      'th{color:#dbeafe;text-align:left;background:rgba(124,58,237,.12)}' +
      'form{max-width:520px}' +
      'fieldset{border:1px solid rgba(148,163,184,.18);border-radius:14px;padding:14px}' +
      'legend{padding:0 8px;font-weight:900}' +
      'label{display:block;margin-top:12px;font-weight:800;color:#dbeafe}' +
      'input,textarea{width:100%;margin-top:6px;padding:10px 12px;border-radius:12px;border:1px solid rgba(148,163,184,.18);background:rgba(15,23,48,.7);color:#e5e7eb;outline:none}' +
      'button{margin-top:14px;min-height:44px;width:100%;border:0;border-radius:14px;background:#34d399;color:#0b1220;font-weight:900;cursor:pointer}' +
      'p{color:#a1a1aa;font-size:14px;margin:.6rem 0 0}' +
      'nav{border:1px solid rgba(148,163,184,.18);border-radius:16px;padding:12px;background:rgba(255,255,255,.03)}' +
      'ul{margin:0;padding-left:20px} .flex{display:flex}.gap-4{gap:16px}.flex.gap-4{list-style:none;padding-left:0;margin:0} .flex.gap-4 a{padding:10px 12px;border-radius:12px;background:rgba(124,58,237,.14);text-decoration:none}' +
      '.flex.gap-4 a:hover{background:rgba(124,58,237,.22)}';

    // Block navigation/submission in sandboxed iframe too (belt & suspenders).
    var js = '' +
      'var XR=false;' +
      'function setXray(on){XR=!!on;document.documentElement.classList.toggle("xray",XR);}' +
      'window.addEventListener("message",function(ev){' +
        'if(!ev||!ev.data)return;' +
        'if(ev.data.type==="atlas:xray"){setXray(!!ev.data.on);}' +
      '});' +
      'document.addEventListener("click",function(e){' +
        'var a=e.target.closest&&e.target.closest("a");if(a){e.preventDefault();}' +
      '});' +
      'document.addEventListener("submit",function(e){e.preventDefault();});';

    css += '' +
      'html.xray *{outline:1px dashed rgba(34,211,238,.45);outline-offset:2px}' +
      'html.xray form,html.xray nav,html.xray table,html.xray figure{outline:2px solid rgba(124,58,237,.55)}';

    return '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>' + css + '</style></head>' +
      '<body><div class="wrap"><div class="card">' + innerHtml + '</div></div>' +
      '<script>' + js + '<\/script></body></html>';
  }

  function toast(msg) {
    var el = $('atlas-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(toast.t);
    toast.t = setTimeout(function () { el.classList.remove('is-visible'); }, 1400);
  }

  function getProgressSet() {
    try {
      var p = null;
      if (window.ARCHITECT_STORAGE && window.ARCHITECT_STORAGE.get) p = window.ARCHITECT_STORAGE.get();
      else {
        var raw = localStorage.getItem('architect5');
        p = raw ? JSON.parse(raw) : null;
      }
      var deploys = p && p.deploys ? p.deploys : [];
      var set = {};
      deploys.forEach(function (d) { set[d.mission] = true; });
      return set;
    } catch (e) {
      return {};
    }
  }

  function renderHighlightedCode(codeText) {
    var lines = String(codeText || '').split('\n');
    var html = '<div class="atlas-code-lines">';
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      html += '<div class="atlas-code-line">' +
        '<span class="atlas-code-num">' + (i + 1) + '</span>' +
        '<span class="atlas-code-txt">' + (line.trim() ? syntaxHighlight(line) : '&nbsp;') + '</span>' +
      '</div>';
    }
    html += '</div>';
    return html;
  }

  function setActiveMission(id) {
    var m = missions.find(function (x) { return x.id === id; }) || missions[0];
    if (!m) return;

    // Special: mission 5 uses a contract set that can change.
    if (m.id === 5 && m.contract) {
      m.html = buildMission5Html(CONTRACT_SETS[currentContractIndex]);
    }

    $('atlas-title').textContent = m.title;
    $('atlas-subtitle').textContent = m.subtitle;
    $('atlas-contract-pill').textContent = m.id === 5 ? ('Contract: ' + CONTRACT_SETS[currentContractIndex].legend) : ('Contract: ' + m.contractLabel);

    var metrics = $('atlas-metrics');
    metrics.innerHTML = (m.pills || []).map(function (p) {
      return '<span class="' + pillClass(p.kind) + '"><i class="fas ' + p.icon + '" aria-hidden="true"></i>' + escapeHtml(p.label) + '</span>';
    }).join('');

    var code = formatHtml(m.html);
    $('atlas-code').dataset.raw = code;
    $('atlas-code').innerHTML = renderHighlightedCode(code);

    $('atlas-preview').srcdoc = buildPreviewSrcdoc(m.html);

    var insight = $('atlas-insight');
    insight.innerHTML = (m.insight || []).map(function (c) {
      return '<div class="atlas-insight-card">' +
        '<div class="atlas-insight-title"><i class="fas ' + c.icon + '" aria-hidden="true"></i><span>' + escapeHtml(c.title) + '</span></div>' +
        '<div class="atlas-insight-body">' + c.body + '</div>' +
      '</div>';
    }).join('');

    document.querySelectorAll('.atlas-mission').forEach(function (btn) {
      btn.classList.toggle('is-active', Number(btn.dataset.id) === m.id);
    });
    // Show shuffle button only for mission 5
    var shuffleBtn = $('atlas-randomize');
    if (shuffleBtn) shuffleBtn.style.display = (m.id === 5) ? '' : 'none';

    // Deep link
    try {
      var extra = (m.id === 5) ? ('&c=' + currentContractIndex) : '';
      history.replaceState(null, '', '#m=' + m.id + extra);
    } catch (e) {}
  }

  function renderNav() {
    var list = $('atlas-mission-list');
    var done = getProgressSet();
    list.innerHTML = missions.map(function (m) {
      var ok = !!done[m.id];
      return '' +
        '<button type="button" class="atlas-mission" data-id="' + m.id + '">' +
          '<span class="atlas-mission-icon"><i class="fas ' + m.icon + '" aria-hidden="true"></i></span>' +
          '<span class="atlas-mission-meta">' +
            '<span class="atlas-mission-name">Mission ' + m.id + (ok ? ' ✓' : '') + '</span>' +
            '<span class="atlas-mission-desc">' + escapeHtml(m.subtitle) + '</span>' +
          '</span>' +
        '</button>';
    }).join('');

    list.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () {
        setActiveMission(Number(b.dataset.id));
      });
    });
  }

  function setupControls() {
    var copyBtn = $('atlas-copy');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var text = ($('atlas-code').dataset.raw || '').trim();
        if (!text) return;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () { toast('Copied blueprint'); }).catch(function () { toast('Copy blocked'); });
        } else {
          toast('Clipboard unavailable');
        }
      });
    }

    var focus = $('atlas-mode-toggle');
    if (focus) {
      focus.addEventListener('click', function () {
        var on = document.body.classList.toggle('is-focus');
        focus.setAttribute('aria-pressed', on ? 'true' : 'false');
        toast(on ? 'Focus mode on' : 'Focus mode off');
      });
    }

    var shuf = $('atlas-randomize');
    if (shuf) {
      shuf.addEventListener('click', function () {
        currentContractIndex = (currentContractIndex + 1) % CONTRACT_SETS.length;
        setActiveMission(5);
        toast('New contract loaded');
      });
    }

    var xray = $('atlas-xray-toggle');
    if (xray) {
      xray.addEventListener('click', function () {
        var on = document.body.classList.toggle('atlas-xray');
        xray.setAttribute('aria-pressed', on ? 'true' : 'false');
        try {
          var frame = $('atlas-preview');
          if (frame && frame.contentWindow) frame.contentWindow.postMessage({ type: 'atlas:xray', on: on }, '*');
        } catch (e) {}
        toast(on ? 'X-Ray on' : 'X-Ray off');
      });
    }

    var search = $('atlas-search');
    if (search) {
      search.addEventListener('input', function () {
        var q = String(search.value || '').trim().toLowerCase();
        document.querySelectorAll('.atlas-mission').forEach(function (btn) {
          var id = Number(btn.dataset.id);
          var m = missions.find(function (x) { return x.id === id; });
          var hay = (m ? (m.title + ' ' + m.subtitle) : '').toLowerCase();
          btn.style.display = (!q || hay.indexOf(q) !== -1) ? '' : 'none';
        });
      });
    }
  }

  renderNav();
  setupControls();
  (function bootFromHash() {
    try {
      var h = (location.hash || '').replace(/^#/, '');
      var params = {};
      h.split('&').forEach(function (kv) {
        var p = kv.split('=');
        if (p[0]) params[p[0]] = p[1];
      });
      var m = params.m ? Number(params.m) : 1;
      if (params.c != null) currentContractIndex = Math.max(0, Math.min(CONTRACT_SETS.length - 1, Number(params.c) || 0));
      setActiveMission(m || 1);
    } catch (e) {
      setActiveMission(1);
    }
  })();
})();

