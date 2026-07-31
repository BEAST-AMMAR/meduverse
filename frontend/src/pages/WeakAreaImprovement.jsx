import { Box, Card, CardContent, Typography, Grid, LinearProgress, Chip, useTheme } from '@mui/material';
import { TrendingUp, Warning } from '@mui/icons-material';
import { motion } from 'framer-motion';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { useApp } from '../context/AppContext';
import { getScoreColor, getScoreLabel, capitalize } from '../utils/helpers';

const WeakAreaImprovement = () => {
  const { subjectScores, weakAreas } = useApp();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const radarData = Object.entries(subjectScores).map(([subject, score]) => ({ subject: capitalize(subject), score, fullMark: 100 }));

  const getRecommendations = (score) => {
    if (score < 40) return ['Complete 20 additional MCQs', 'Review core flashcards', 'Watch video lectures', 'Practice 5 clinical cases'];
    if (score < 60) return ['Complete 15 targeted quizzes', 'Create mnemonics for key topics', 'Attempt 3 clinical simulations'];
    if (score < 75) return ['Practice 10 advanced MCQs', 'Review clinical correlations', 'Join group study session'];
    return ['Maintain with weekly review quizzes', 'Mentor peers in this subject'];
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5 }}>🎯 Weak Area Improvement</Typography>
        <Typography variant="body1" color="text.secondary">AI-powered weakness detection and adaptive learning recommendations</Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Radar Chart */}
        <Grid size={{ xs: 12, md: 5 }}>
          <Card sx={{ borderRadius: '16px', height: '100%' }}>
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>Subject Proficiency Map</Typography>
              <ResponsiveContainer width="100%" height={380}>
                <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="65%">
                  <PolarGrid stroke={isDark ? '#1E3A5F' : '#E3E8EF'} />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: isDark ? '#94A6B8' : '#546E7A', fontSize: 11 }} />
                  <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: isDark ? '#94A6B8' : '#546E7A', fontSize: 10 }} />
                  <Radar name="Score" dataKey="score" stroke="#1565C0" fill="#1565C0" fillOpacity={0.2} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
              <Box sx={{ mt: 1, display: 'flex', gap: 1, flexWrap: 'wrap', justifyContent: 'center' }}>
                <Chip size="small" label="Mastered (≥85%)" sx={{ backgroundColor: '#2E7D3220', color: '#2E7D32', fontWeight: 600 }} />
                <Chip size="small" label="Developing (60-84%)" sx={{ backgroundColor: '#1565C020', color: '#1565C0', fontWeight: 600 }} />
                <Chip size="small" label="Needs Work (<60%)" sx={{ backgroundColor: '#D32F2F20', color: '#D32F2F', fontWeight: 600 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Weak Areas List */}
        <Grid size={{ xs: 12, md: 7 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
            <Warning sx={{ color: '#ED6C02' }} /> Your Weak Areas ({weakAreas.length})
          </Typography>
          {Object.entries(subjectScores)
            .sort(([, a], [, b]) => a - b)
            .map(([subject, score], i) => (
              <motion.div key={subject} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}>
                <Card sx={{ borderRadius: '14px', mb: 2, borderLeft: `4px solid ${getScoreColor(score)}`, transition: 'all 0.2s', '&:hover': { boxShadow: theme.shadows[3] } }}>
                  <CardContent sx={{ p: 2.5 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                      <Box>
                        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>{capitalize(subject)}</Typography>
                        <Chip label={getScoreLabel(score)} size="small" sx={{ backgroundColor: `${getScoreColor(score)}15`, color: getScoreColor(score), fontWeight: 600, fontSize: '0.7rem', mt: 0.5 }} />
                      </Box>
                      <Box sx={{ textAlign: 'right' }}>
                        <Typography variant="h5" sx={{ fontWeight: 800, color: getScoreColor(score) }}>{score}%</Typography>
                        <Typography variant="caption" color="text.secondary">{score >= 85 ? 'Mastered' : `${85 - score}% to mastery`}</Typography>
                      </Box>
                    </Box>
                    <LinearProgress variant="determinate" value={score} sx={{ height: 8, borderRadius: 4, mb: 1.5, backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : '#E3E8EF', '& .MuiLinearProgress-bar': { borderRadius: 4, backgroundColor: getScoreColor(score) } }} />
                    {score < 85 && (
                      <Box sx={{ mt: 1 }}>
                        <Typography variant="caption" sx={{ fontWeight: 700, display: 'block', mb: 0.5 }}>📋 Recommendations:</Typography>
                        {getRecommendations(score).map((r) => (
                          <Typography key={r} variant="caption" color="text.secondary" sx={{ display: 'block', pl: 1 }}>• {r}</Typography>
                        ))}
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            ))}
        </Grid>
      </Grid>
    </motion.div>
  );
};

export default WeakAreaImprovement;
