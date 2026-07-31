import { Box, Card, CardContent, Typography, Grid, LinearProgress, Chip, Table, TableBody, TableRow, TableCell, TableHead, Avatar, useTheme, CircularProgress } from '@mui/material';
import { EmojiEvents, LocalFireDepartment } from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useState, useEffect, useMemo } from 'react';
import { badges, levels, leaderboard as staticLeaderboard } from '../data/gamificationData';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const Achievements = () => {
  const { user } = useAuth();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const [leaderboard, setLeaderboard] = useState([]);
  const [loadingLB, setLoadingLB] = useState(true);
  const [isSeeded, setIsSeeded] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const data = await api.get('/achievements/leaderboard');
        if (data && data.leaderboard) {
          setLeaderboard(data.leaderboard);
          setIsSeeded(data.seeded);
        } else {
          setLeaderboard(data || []);
          setIsSeeded(data.length >= 5);
        }
      } catch (err) {
        console.error("Failed to fetch leaderboard", err);
        setLeaderboard(staticLeaderboard); // fallback
        setIsSeeded(true);
      } finally {
        setLoadingLB(false);
      }
    };
    fetchLeaderboard();
  }, []);

  // Find actual level from XP
  const userXP = user?.xp || 0;
  const actualLevel = [...levels].reverse().find((l) => userXP >= l.xpRequired) || levels[0];
  const nextLevel = levels.find((l) => l.level === actualLevel.level + 1);
  const xpProgress = nextLevel ? Math.max(0, Math.min(100, ((userXP - actualLevel.xpRequired) / (nextLevel.xpRequired - actualLevel.xpRequired)) * 100)) : 100;
  const currentLevel = actualLevel;

  const displayBadges = useMemo(() => {
    return badges.map(b => {
      let earned = b.earned;
      let progress = b.progress || 0;
      const userProgress = user?.progress;
      
      if (userProgress) {
        if (b.id === 1) { // Anatomy
          earned = userProgress.subject_scores?.anatomy >= 85;
          progress = Math.min(100, (userProgress.subject_scores?.anatomy || 0) / 85 * 100);
        } else if (b.id === 3) { // 20 cases
          earned = userProgress.cases_solved >= 20;
          progress = Math.min(100, (userProgress.cases_solved || 0) / 20 * 100);
        } else if (b.id === 5) { // 30-day streak
          earned = (user?.streak || 0) >= 30;
          progress = Math.min(100, (user?.streak || 0) / 30 * 100);
        } else if (b.id === 6) { // 500 questions
          earned = userProgress.questions_attempted >= 500;
          progress = Math.min(100, (userProgress.questions_attempted || 0) / 500 * 100);
        } else if (b.id === 10) { // Study hours > 100
          earned = userProgress.study_hours >= 100;
          progress = Math.min(100, (userProgress.study_hours || 0) / 100 * 100);
        }
      }
      
      const backendBadge = user?.badges?.find(ub => ub.id === String(b.id) || ub.name === b.name);
      if (backendBadge && backendBadge.earned) earned = true;
      
      return { ...b, earned, progress: Math.round(progress) };
    });
  }, [user]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5 }}>🏆 Achievements & Gamification</Typography>
        <Typography variant="body1" color="text.secondary">Track your achievements, badges, and compete on the leaderboard</Typography>
      </Box>

      {/* Level & XP Card */}
      <Card sx={{ borderRadius: '16px', mb: 3, background: isDark ? 'linear-gradient(135deg, #0D47A1, #006064)' : 'linear-gradient(135deg, #1565C0, #00897B)', color: '#fff' }}>
        <CardContent sx={{ p: 3 }}>
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} md={8}>
              <Typography variant="h5" sx={{ fontWeight: 800, mb: 0.5 }}>Level {currentLevel.level} — {currentLevel.title}</Typography>
              <Typography variant="body2" sx={{ opacity: 0.85, mb: 2 }}>{nextLevel ? `${nextLevel.xpRequired - (user?.xp || 0)} XP to Level ${nextLevel.level} (${nextLevel.title})` : 'Max level reached!'}</Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <LinearProgress variant="determinate" value={xpProgress} sx={{ flex: 1, height: 12, borderRadius: 6, backgroundColor: 'rgba(255,255,255,0.2)', '& .MuiLinearProgress-bar': { borderRadius: 6, background: 'linear-gradient(90deg, #FFD54F, #FF9800)' } }} />
                <Typography variant="body2" sx={{ fontWeight: 700, minWidth: 50 }}>{Math.round(xpProgress)}%</Typography>
              </Box>
            </Grid>
            <Grid item xs={12} md={4}>
              <Box sx={{ display: 'flex', gap: 2, justifyContent: { xs: 'flex-start', md: 'flex-end' } }}>
                <Box sx={{ textAlign: 'center', backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: '12px', p: 2, minWidth: 80 }}>
                  <Typography variant="h5" sx={{ fontWeight: 800 }}>{user?.xp || 0}</Typography>
                  <Typography variant="caption" sx={{ opacity: 0.8 }}>Total XP</Typography>
                </Box>
                <Box sx={{ textAlign: 'center', backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: '12px', p: 2, minWidth: 80 }}>
                  <Typography variant="h5" sx={{ fontWeight: 800 }}>{user?.streak || 0} 🔥</Typography>
                  <Typography variant="caption" sx={{ opacity: 0.8 }}>Streak</Typography>
                </Box>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Grid container spacing={3}>
        {/* Badges */}
        <Grid item xs={12} md={7}>
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>🎖️ Badges ({displayBadges.filter((b) => b.earned).length}/{displayBadges.length})</Typography>
          <Grid container spacing={2}>
            {displayBadges.map((badge, i) => (
              <Grid item xs={6} sm={4} key={badge.id}>
                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}>
                  <Card sx={{ borderRadius: '14px', textAlign: 'center', opacity: badge.earned ? 1 : 0.6, transition: 'all 0.3s', '&:hover': { transform: 'translateY(-4px)' } }}>
                    <CardContent sx={{ p: 2 }}>
                      <Typography sx={{ fontSize: '2rem', mb: 0.5 }}>{badge.icon}</Typography>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, fontSize: '0.8rem' }}>{badge.name}</Typography>
                      {badge.earned ? (
                        <Chip label="Earned ✓" size="small" color="success" sx={{ mt: 1, fontSize: '0.65rem' }} />
                      ) : (
                        <Box sx={{ mt: 1 }}>
                          <LinearProgress variant="determinate" value={badge.progress} sx={{ height: 4, borderRadius: 2, mb: 0.5 }} />
                          <Typography variant="caption" color="text.secondary">{badge.progress}%</Typography>
                        </Box>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              </Grid>
            ))}
          </Grid>
        </Grid>

        {/* Leaderboard */}
        <Grid item xs={12} md={5}>
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>🏅 Leaderboard</Typography>
          <Card sx={{ borderRadius: '14px' }}>
            {loadingLB ? (
               <Box sx={{ p: 4, display: 'flex', justifyContent: 'center' }}><CircularProgress /></Box>
            ) : !isSeeded ? (
               <Box sx={{ p: 4, textAlign: 'center' }}>
                 <Typography variant="h6" sx={{ mb: 1 }}>🌟 Early Adopter!</Typography>
                 <Typography variant="body2" color="text.secondary">
                   The leaderboard is currently seeding. Keep earning XP to be among the very first on the leaderboard!
                 </Typography>
               </Box>
            ) : (
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700 }}>#</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Student</TableCell>
                  <TableCell sx={{ fontWeight: 700 }} align="right">XP</TableCell>
                  <TableCell sx={{ fontWeight: 700 }} align="right">Streak</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {leaderboard.slice(0, 5).map((entry) => (
                  <TableRow key={entry.rank} sx={{ backgroundColor: entry.name === user?.fullName ? (isDark ? 'rgba(66,165,245,0.08)' : 'rgba(21,101,192,0.04)') : 'transparent' }}>
                    <TableCell>
                      {entry.rank <= 3 ? ['🥇', '🥈', '🥉'][entry.rank - 1] : entry.rank}
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography>{entry.avatar}</Typography>
                        <Box>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>{entry.name}</Typography>
                          <Typography variant="caption" color="text.secondary">Lvl {entry.level}</Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell align="right"><Typography variant="body2" sx={{ fontWeight: 700 }}>{entry.xp.toLocaleString()}</Typography></TableCell>
                    <TableCell align="right"><Chip label={`${entry.streak}🔥`} size="small" sx={{ fontWeight: 600 }} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            )}
          </Card>
        </Grid>
      </Grid>
    </motion.div>
  );
};

export default Achievements;
