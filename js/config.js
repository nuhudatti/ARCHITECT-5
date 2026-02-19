/**
 * ARCHITECT // 5 — Configuration
 * Enterprise-grade config: levels, tags, form endpoints, rank thresholds.
 */
window.ARCHITECT_CONFIG = {
  googleForm: {
    enabled: true,
    action: 'https://docs.google.com/forms/d/e/1FAIpQLSe_Xmicf5-8PleYitGAvkha7Mm8M5iBuKA3JsoCJ4hxayEucQ/viewform',
    entries: {
      fullName: 'entry.1721156538',
      regNumber: 'entry.152755770',
      department: 'entry.1692217248',
      level: 'entry.788105339',
      // Optional fields to log activity. Keep keys but replace entry IDs.
      mission: 'entry.1737160578', // "Registration" or mission number (e.g. "1")
      score: 'entry.951461590',   // points for correct deploys; "" for registration
      result: 'entry.1598149417',  // "correct" or "wrong"
    },
  },
  levels: {
    '100': [1, 6, 7, 2, 5],
    '200': [1, 6, 7, 2, 3, 4, 5, 8],
    '300': [1, 6, 7, 2, 3, 4, 5, 8],
    '400': [1, 6, 7, 2, 3, 4, 5, 8],
    '500': [1, 6, 7, 2, 3, 4, 5, 8],
    'Other': [1, 6, 7, 2, 3, 4, 5, 8],
  },
  tags: [
    { id: 1, slug: 'lists', label: 'Lists', icon: 'fa-list-ol', title: 'Restore order' },
    { id: 6, slug: 'description-lists', label: 'Description lists', icon: 'fa-list-alt', title: 'Build the glossary' },
    { id: 7, slug: 'combine-lists', label: 'Combine structures', icon: 'fa-layer-group', title: 'Ordered · Unordered · Glossary' },
    { id: 2, slug: 'links', label: 'Links', icon: 'fa-link', title: 'Reconnect portals' },
    { id: 3, slug: 'images', label: 'Images', icon: 'fa-image', title: 'Bind Visual Media to Context' },
    { id: 4, slug: 'tables', label: 'Tables', icon: 'fa-table', title: 'Wire the Data Grid' },
    { id: 5, slug: 'forms', label: 'Forms', icon: 'fa-envelope', title: 'Communication' },
    { id: 8, slug: 'navigation', label: 'Navigation', icon: 'fa-compass', title: 'Build a semantic navbar' },
  ],
  rankThresholds: [
    { minScore: 250, label: 'Master Architect', icon: 'fa-crown' },
    { minScore: 150, label: 'Architect', icon: 'fa-certificate' },
    { minScore: 100, label: 'System Designer', icon: 'fa-layer-group' },
    { minScore: 50, label: 'Engineer', icon: 'fa-wrench' },
    { minScore: 0, label: 'Builder', icon: 'fa-hammer' },
  ],
  missionScores: { 1: 50, 6: 50, 7: 75, 2: 50, 3: 50, 4: 50, 5: 50, 8: 75 },
};

window.ARCHITECT_CONFIG.getMissionIdsForLevel = function (level) {
  const key = level && this.levels[level] ? level : 'Other';
  return this.levels[key] || this.levels['Other'];
};

window.ARCHITECT_CONFIG.getTag = function (missionId) {
  return this.tags.find(function (t) { return t.id === missionId; });
};

window.ARCHITECT_CONFIG.getRank = function (totalScore) {
  const list = this.rankThresholds;
  for (let i = 0; i < list.length; i++) {
    if (totalScore >= list[i].minScore) return list[i];
  }
  return list[list.length - 1];
};
