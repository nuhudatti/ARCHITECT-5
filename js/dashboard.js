/**
 * ARCHITECT // 5 — Dashboard: live game-like UI, tags by level, progress, rank, deploys.
 */
(function () {
  var CONFIG = window.ARCHITECT_CONFIG;
  var STORAGE = window.ARCHITECT_STORAGE;

  function render() {
    var p = STORAGE.get();
    if (!p || !p.architectId) {
      window.location.href = 'entry.html';
      return;
    }

    var levelKey = p.level in CONFIG.levels ? p.level : 'Other';
    var missionIds = CONFIG.getMissionIdsForLevel(p.level);
    var deploys = p.deploys || [];
    var completedSet = {};
    deploys.forEach(function (d) { completedSet[d.mission] = true; });
    var nextMission = null;
    for (var i = 0; i < missionIds.length; i++) {
      if (!completedSet[missionIds[i]]) {
        nextMission = missionIds[i];
        break;
      }
    }

    var totalScore = STORAGE.getTotalScore();
    var rank = CONFIG.getRank(totalScore);

    // Identity
    document.getElementById('dash-name').textContent = p.fullName;
    document.getElementById('dash-id').textContent = p.architectId;
    document.getElementById('dash-dept').textContent = p.department + ' · Level ' + p.level;
    document.getElementById('dash-score').textContent = totalScore;
    document.getElementById('header-rank').textContent = rank.label;
    document.getElementById('header-level').textContent = 'Level ' + p.level;
    document.getElementById('dash-rank-icon').className = 'fas ' + rank.icon + ' text-xl sm:text-2xl text-accent';

    // Badges (e.g. Structure Master for mission 7; Links & Images for 2+3)
    var badgesEl = document.getElementById('dash-badges');
    if (badgesEl) {
      var badges = [];
      if (completedSet[7]) badges.push({ icon: 'fa-crown', label: 'Structure Master', class: 'bg-amber-100 text-amber-800 border-amber-300' });
      if (completedSet[2] && completedSet[3]) badges.push({ icon: 'fa-image', label: 'Links & Images Master', class: 'bg-cyan-100 text-cyan-800 border-cyan-300' });
      if (completedSet[4]) badges.push({ icon: 'fa-table', label: 'Data Grid Master', class: 'bg-amber-100 text-amber-800 border-amber-300' });
      if (completedSet[5]) badges.push({ icon: 'fa-paper-plane', label: 'Comms Engineer', class: 'bg-emerald-100 text-emerald-800 border-emerald-300' });
      if (badges.length) {
        badgesEl.innerHTML = badges.map(function (b) {
          return '<span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ' + b.class + '"><i class="fas ' + b.icon + '"></i>' + b.label + '</span>';
        }).join('');
        badgesEl.classList.remove('hidden');
      } else {
        badgesEl.innerHTML = '';
        badgesEl.classList.add('hidden');
      }
    }

    // Progress bar
    var doneCount = missionIds.filter(function (id) { return completedSet[id]; }).length;
    var pct = missionIds.length ? (doneCount / missionIds.length) * 100 : 0;
    document.getElementById('progress-bar').style.width = pct + '%';
    document.getElementById('progress-text').textContent = doneCount + ' / ' + missionIds.length + ' missions';

    // Tags
    var container = document.getElementById('tags-container');
    container.innerHTML = '';
    missionIds.forEach(function (missionId) {
      var tag = CONFIG.getTag(missionId);
      if (!tag) return;
      var done = !!completedSet[missionId];
      var locked = nextMission !== null && missionId !== nextMission && !done;
      var a = document.createElement('a');
      a.href = locked ? '#' : 'mission-' + missionId + '.html';
      a.className = 'tag-btn inline-flex items-center justify-center w-full sm:w-auto px-5 py-3 rounded-xl border-2 text-sm font-semibold no-underline ' +
        (done ? 'tag-done border-emerald-400 bg-emerald-50 text-emerald-800' :
         locked ? 'tag-locked border-stone-200 bg-stone-100 text-ink-muted pointer-events-none' :
         'border-accent text-accent bg-white hover:bg-accent hover:text-white');
      a.innerHTML = done ? '<i class="fas fa-check-circle mr-2"></i>' + tag.label :
        (locked ? '<i class="fas fa-lock mr-2"></i>' : '') + tag.label;
      if (locked) a.addEventListener('click', function (e) { e.preventDefault(); });
      container.appendChild(a);
    });

    // Deploys list
    var summaryEl = document.getElementById('deploys-summary');
    var listEl = document.getElementById('deploys-list');
    if (deploys.length === 0) {
      summaryEl.textContent = 'No deploys yet. Complete a mission and click Deploy to send your score.';
      listEl.innerHTML = '';
    } else {
      summaryEl.textContent = deploys.length + ' deploy(s) sent.';
      listEl.innerHTML = deploys.map(function (d) {
        var t = CONFIG.getTag(d.mission);
        var label = t ? t.label : 'Mission ' + d.mission;
        return '<li class="flex items-center gap-2"><i class="fas fa-paper-plane text-emerald-600"></i> ' + label + ' — ' + d.score + ' pts</li>';
      }).join('');
    }

    // Export: enable only when all missions for level are done
    var allDone = missionIds.every(function (id) { return completedSet[id]; });
    var exportBtn = document.getElementById('btn-export');
    if (allDone) {
      exportBtn.classList.remove('opacity-50', 'pointer-events-none');
      exportBtn.classList.add('border-accent', 'text-accent');
    } else {
      exportBtn.classList.add('opacity-50', 'pointer-events-none');
      exportBtn.classList.remove('border-accent', 'text-accent');
    }
  }

  document.getElementById('btn-logout').addEventListener('click', function (e) {
    e.preventDefault();
    if (confirm('Exit and clear your session? You can re-enter with the same details.')) {
      STORAGE.clear();
      window.location.href = 'entry.html';
    }
  });

  render();
})();
