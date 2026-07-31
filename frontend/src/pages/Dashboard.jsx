import { Box, Card, CardContent, Typography, Grid, Avatar, LinearProgress, Chip, useTheme } from '@mui/material';
import { Biotech, Psychology, LocalPharmacy, MenuBook, SmartToy, Assessment, Analytics, TrendingUp, LocalFireDepartment, EmojiEvents, Star } from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';

const features = [
  { title: 'Anatomy Explorer', desc: 'Interactive 3D human anatomy learning', icon: <Biotech />, path: '/anatomy', gradient: 'linear-gradient(135deg, #3F51B5, #5C6BC0)', progress: 72 },
  { title: 'AI Patient Simulator', desc: 'Practice clinical reasoning with virtual patients', icon: <Psychology />, path: '/simulator', gradient: 'linear-gradient(135deg, #00897B, #4DB6AC)', progress: 45 },
  { title: 'Drug Interaction Lab', desc: 'Explore drug interactions and pharmacology', icon: <LocalPharmacy />, path: '/drugs', gradient: 'linear-gradient(135deg, #E91E63, #F06292)', progress: 38 },
  { title: 'Digital Library', desc: 'Access medical books, papers & resources', icon: <MenuBook />, path: '/library', gradient: 'linear-gradient(135deg, #FF9800, #FFB74D)', progress: 60 },
  { title: 'AI Tutor', desc: 'Get instant help from your AI medical tutor', icon: <SmartToy />, path: '/tutor', gradient: 'linear-gradient(135deg, #9C27B0, #BA68C8)', progress: 55 },
  { title: 'Assessments', desc: 'Test your knowledge with adaptive quizzes', icon: <Assessment />, path: '/assessments', gradient: 'linear-gradient(135deg, #1565C0, #42A5F5)', progress: 82 },
  { title: 'Progress Analytics', desc: 'Track your learning journey with insights', icon: <Analytics />, path: '/progress', gradient: 'linear-gradient(135deg, #2E7D32, #66BB6A)', progress: 90 },
  { title: 'Weak Area Improvement', desc: 'AI-powered weakness detection & improvement', icon: <TrendingUp />, path: '/weak-areas', gradient: 'linear-gradient(135deg, #F44336, #EF5350)', progress: 30 },
];

const container = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.4 } } };

const Dashboard = () => {
  const { user } = useAuth();
  const { studyHours, casesSolved, questionsAttempted } = useApp();
  const navigate = useNavigate();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const displayName = user?.full_name || user?.fullName || user?.displayName || user?.email?.split('@')[0] || 'Student';

  return (
    <motion.div variants={container} initial="hidden" animate="show">
      {/* Welcome Section */}
      <motion.div variants={item}>
        <Card sx={{
          mb: 3, borderRadius: '20px', overflow: 'hidden', position: 'relative',
          background: isDark ? 'linear-gradient(135deg, #0D47A1 0%, #006064 100%)' : 'linear-gradient(135deg, #1565C0 0%, #00897B 100%)',
          color: '#fff',
        }}>
          <Box sx={{ position: 'absolute', top: -50, right: -50, width: 200, height: 200, borderRadius: '50%', background: 'rgba(255,255,255,0.06)' }} />
          <Box sx={{ position: 'absolute', bottom: -30, right: 100, width: 120, height: 120, borderRadius: '50%', background: 'rgba(255,255,255,0.04)' }} />
          <CardContent sx={{ p: { xs: 3, md: 4 }, position: 'relative', zIndex: 1 }}>
             <Grid container spacing={3} alignItems="center">
              <Grid size={{ xs: 12, md: 7 }}>
                <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>
                  Welcome back, {displayName.split(' ')[0]}! 👋
                </Typography>
                <Typography variant="body1" sx={{ opacity: 0.9, mb: 2 }}>
                  Continue your medical learning journey. You're doing great!
                </Typography>
                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                  <Chip icon={<LocalFireDepartment />} label={`${user?.streak || 0} Day Streak`} sx={{ backgroundColor: 'rgba(255,255,255,0.2)', color: '#fff', fontWeight: 600, '& .MuiChip-icon': { color: '#FFD54F' } }} />
                  <Chip icon={<Star />} label={`Level ${user?.level || 1}`} sx={{ backgroundColor: 'rgba(255,255,255,0.2)', color: '#fff', fontWeight: 600, '& .MuiChip-icon': { color: '#FFD54F' } }} />
                  <Chip icon={<EmojiEvents />} label={`${user?.performanceScore || 0}% Performance`} sx={{ backgroundColor: 'rgba(255,255,255,0.2)', color: '#fff', fontWeight: 600, '& .MuiChip-icon': { color: '#FFD54F' } }} />
                </Box>
              </Grid>
              <Grid size={{ xs: 12, md: 5 }}>
                <Grid container spacing={2}>
                  {[
                    { label: 'Study Hours', value: `${studyHours || 0}`, icon: '📚' },
                    { label: 'Cases Solved', value: `${casesSolved || 0}`, icon: '🏥' },
                    { label: 'Questions', value: `${questionsAttempted || 0}`, icon: '❓' },
                    { label: 'XP Earned', value: `${user?.xp || 0}`, icon: '⚡' },
                  ].map((stat) => (
                    <Grid size={6} key={stat.label}>
                      <Box sx={{ backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: '12px', p: 1.5, textAlign: 'center', backdropFilter: 'blur(10px)' }}>
                        <Typography variant="h6" sx={{ fontSize: '1.1rem' }}>{stat.icon}</Typography>
                        <Typography variant="h6" sx={{ fontWeight: 800, fontSize: '1.2rem' }}>{stat.value}</Typography>
                        <Typography variant="caption" sx={{ opacity: 0.8, fontSize: '0.7rem' }}>{stat.label}</Typography>
                      </Box>
                    </Grid>
                  ))}
                </Grid>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </motion.div>

      {/* Feature Cards */}
      <Typography variant="h5" sx={{ fontWeight: 700, mb: 2 }}>Learning Modules</Typography>
      <Grid container spacing={2.5}>
        {features.map((feature) => (
          <Grid size={{ xs: 12, sm: 6, lg: 3 }} key={feature.title}>
            <motion.div variants={item}>
              <Card
                onClick={() => navigate(feature.path)}
                sx={{
                  cursor: 'pointer', borderRadius: '16px', height: '100%',
                  transition: 'all 0.3s ease',
                  '&:hover': { transform: 'translateY(-6px)', boxShadow: theme.shadows[4] },
                }}
              >
                <CardContent sx={{ p: 2.5 }}>
                  <Avatar sx={{ width: 48, height: 48, borderRadius: '14px', background: feature.gradient, mb: 2, boxShadow: `0 6px 16px ${feature.gradient.includes('#3F51B5') ? 'rgba(63,81,181,0.3)' : 'rgba(0,0,0,0.15)'}` }}>
                    {feature.icon}
                  </Avatar>
                  <Typography variant="h6" sx={{ fontWeight: 700, fontSize: '1rem', mb: 0.5 }}>{feature.title}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2, fontSize: '0.8rem', lineHeight: 1.5 }}>{feature.desc}</Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <LinearProgress variant="determinate" value={feature.progress} sx={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)', '& .MuiLinearProgress-bar': { borderRadius: 3, background: feature.gradient } }} />
                    <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', minWidth: 30 }}>{feature.progress}%</Typography>
                  </Box>
                </CardContent>
              </Card>
            </motion.div>
          </Grid>
        ))}
      </Grid>
    </motion.div>
  );
};

export default Dashboard;
