import { Box, Card, CardContent, Typography, Grid, useTheme } from '@mui/material';
import { motion } from 'framer-motion';
import { LineChart, Line, BarChart, Bar, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useApp } from '../context/AppContext';
import { capitalize } from '../utils/helpers';

const KPI = ({ icon, label, value, color }) => {
  return (
    <Card sx={{ borderRadius: '14px', height: '100%' }}>
      <CardContent sx={{ p: 2.5, textAlign: 'center' }}>
        <Typography sx={{ fontSize: '1.8rem', mb: 0.5 }}>{icon}</Typography>
        <Typography variant="h5" sx={{ fontWeight: 800, color }}>{value}</Typography>
        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>{label}</Typography>
      </CardContent>
    </Card>
  );
};

const ProgressAnalytics = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const axisColor = isDark ? '#94A6B8' : '#546E7A';
  const gridColor = isDark ? '#1E3A5F' : '#E3E8EF';
  
  const { subjectScores, studyHours, casesSolved, questionsAttempted, masteredTopics, averageScore } = useApp();

  // Build radar data from real subject scores
  const subjectPerformance = Object.entries(subjectScores).map(([subject, score]) => ({
    subject: capitalize(subject),
    score,
    fullMark: 100
  }));

  // Build weekly progress from subject scores (showing current performance across subjects as a proxy)
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const subjectEntries = Object.entries(subjectScores);
  const weeklyProgress = days.map((day, i) => {
    // Distribute subject data across the week for visual representation
    const subjectIndex = i % subjectEntries.length;
    const [, score] = subjectEntries[subjectIndex] || ['', 0];
    return {
      day,
      score: score || 0,
      hours: Math.round((studyHours / 7) * 10) / 10 || 0
    };
  });

  // Monthly progress — show average score trend (currently just one data point per month, will build up over time)
  const now = new Date();
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const currentMonth = now.getMonth();
  const monthlyProgress = [];
  for (let i = 5; i >= 0; i--) {
    const mIdx = (currentMonth - i + 12) % 12;
    monthlyProgress.push({
      month: monthNames[mIdx],
      score: i === 0 ? averageScore : 0  // Only current month has real data
    });
  }

  // Clinical simulation performance from subject scores
  const clinicalSimPerformance = [
    { metric: 'History Taking', score: subjectScores?.medicine || 0 },
    { metric: 'Physical Exam', score: subjectScores?.anatomy || 0 },
    { metric: 'Investigations', score: subjectScores?.pathology || 0 },
    { metric: 'Diagnosis', score: Math.round((subjectScores?.medicine || 0 + subjectScores?.pathology || 0) / 2) },
    { metric: 'Management', score: subjectScores?.pharmacology || 0 },
    { metric: 'Communication', score: subjectScores?.surgery || 0 },
  ];

  const masteredCount = Object.values(subjectScores).filter(s => s >= 85).length;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5 }}>📊 Progress Analytics</Typography>
        <Typography variant="body1" color="text.secondary">Track your learning journey with detailed insights</Typography>
      </Box>

      {/* KPIs */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {[
          { icon: '📚', label: 'Study Hours', value: `${studyHours || 0}h`, color: '#1565C0' },
          { icon: '🏥', label: 'Cases Solved', value: `${casesSolved || 0}`, color: '#00897B' },
          { icon: '❓', label: 'Questions', value: `${questionsAttempted || 0}`, color: '#9C27B0' },
          { icon: '📈', label: 'Avg Score', value: `${averageScore}%`, color: '#2E7D32' },
          { icon: '🎯', label: 'Mastered Topics', value: `${masteredCount}`, color: '#E91E63' },
        ].map((kpi) => (
          <Grid size={{ xs: 6, sm: 4, md: 2.4 }} key={kpi.label}><KPI {...kpi} /></Grid>
        ))}
      </Grid>

      <Grid container spacing={2.5}>
        {/* Weekly Progress */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={{ borderRadius: '16px' }}>
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Weekly Progress</Typography>
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={weeklyProgress}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis dataKey="day" tick={{ fill: axisColor, fontSize: 12 }} />
                  <YAxis tick={{ fill: axisColor, fontSize: 12 }} />
                  <Tooltip contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', backgroundColor: isDark ? '#0F2744' : '#fff' }} />
                  <Line type="monotone" dataKey="score" stroke="#1565C0" strokeWidth={3} dot={{ r: 5, fill: '#1565C0' }} activeDot={{ r: 7 }} />
                  <Line type="monotone" dataKey="hours" stroke="#00897B" strokeWidth={2} dot={{ r: 4, fill: '#00897B' }} />
                  <Legend />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Monthly Progress */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={{ borderRadius: '16px' }}>
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Monthly Progress</Typography>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={monthlyProgress}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis dataKey="month" tick={{ fill: axisColor, fontSize: 12 }} />
                  <YAxis tick={{ fill: axisColor, fontSize: 12 }} />
                  <Tooltip contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', backgroundColor: isDark ? '#0F2744' : '#fff' }} />
                  <Bar dataKey="score" fill="url(#blueGrad)" radius={[6, 6, 0, 0]} />
                  <defs><linearGradient id="blueGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#1565C0" /><stop offset="100%" stopColor="#42A5F5" /></linearGradient></defs>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Subject Performance Radar */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={{ borderRadius: '16px' }}>
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Subject Performance</Typography>
              <ResponsiveContainer width="100%" height={340}>
                <RadarChart data={subjectPerformance} cx="50%" cy="50%" outerRadius="55%">
                  <PolarGrid stroke={gridColor} />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: axisColor, fontSize: 10 }} />
                  <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: axisColor, fontSize: 10 }} />
                  <Radar name="Score" dataKey="score" stroke="#1565C0" fill="#1565C0" fillOpacity={0.25} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Clinical Sim Performance */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={{ borderRadius: '16px' }}>
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Clinical Simulation Performance</Typography>
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={clinicalSimPerformance} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis type="number" domain={[0, 100]} tick={{ fill: axisColor, fontSize: 12 }} />
                  <YAxis type="category" dataKey="metric" tick={{ fill: axisColor, fontSize: 11 }} width={100} />
                  <Tooltip contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', backgroundColor: isDark ? '#0F2744' : '#fff' }} />
                  <Bar dataKey="score" fill="url(#tealGrad)" radius={[0, 6, 6, 0]} />
                  <defs><linearGradient id="tealGrad" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor="#00897B" /><stop offset="100%" stopColor="#4DB6AC" /></linearGradient></defs>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </motion.div>
  );
};

export default ProgressAnalytics;
