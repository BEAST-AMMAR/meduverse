export const calculateLevel = (xp) => {
  const levels = [0, 200, 500, 1000, 1600, 2400, 3200, 4000, 5000, 6200, 7500, 9000, 11000, 13500, 16500];
  for (let i = levels.length - 1; i >= 0; i--) {
    if (xp >= levels[i]) return { level: i + 1, currentXP: xp - levels[i], nextLevelXP: (levels[i + 1] || levels[i] + 3000) - levels[i] };
  }
  return { level: 1, currentXP: 0, nextLevelXP: 200 };
};

export const formatDate = (dateStr) => new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

export const getScoreColor = (score) => {
  if (score >= 85) return '#2E7D32';
  if (score >= 70) return '#1565C0';
  if (score >= 60) return '#ED6C02';
  return '#D32F2F';
};

export const getScoreLabel = (score) => {
  if (score >= 85) return 'Mastered';
  if (score >= 70) return 'Proficient';
  if (score >= 60) return 'Developing';
  return 'Needs Improvement';
};

export const getRiskColor = (severity) => {
  const map = { Safe: '#2E7D32', Minor: '#0288D1', Moderate: '#ED6C02', Severe: '#D32F2F', Dangerous: '#B71C1C', Unknown: '#757575' };
  return map[severity] || '#757575';
};

export const capitalize = (str) => str.charAt(0).toUpperCase() + str.slice(1);
