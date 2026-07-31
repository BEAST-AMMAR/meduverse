import { useState, useMemo } from 'react';
import { Box, Card, CardContent, Typography, Grid, TextField, Button, Avatar, Chip, Divider, useTheme } from '@mui/material';
import { Edit, Save, School, CalendarMonth, Email } from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { badges } from '../data/gamificationData';

const Profile = () => {
  const { user, refreshProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ 
    fullName: user?.full_name || user?.fullName || '', 
    university: user?.university || '', 
    yearOfStudy: user?.year_of_study || user?.yearOfStudy || '' 
  });
  
  const displayName = user?.full_name || user?.fullName || user?.displayName || user?.email?.split('@')[0] || 'Student';
  
  const handleSave = async () => {
    try {
      // Use api from services instead of fetch
      const api = (await import('../services/api')).default;
      await api.put('/auth/profile', form);
      if (refreshProfile) await refreshProfile();
      setEditing(false);
    } catch (error) {
      console.error("Failed to update profile", error);
    }
  };
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  
  const earnedBadges = useMemo(() => {
    return badges.map(b => {
      let earned = b.earned;
      const userProgress = user?.progress;
      if (userProgress) {
        if (b.id === 1) earned = userProgress.subject_scores?.anatomy >= 85;
        else if (b.id === 3) earned = userProgress.cases_solved >= 20;
        else if (b.id === 5) earned = (user?.streak || 0) >= 30;
        else if (b.id === 6) earned = userProgress.questions_attempted >= 500;
        else if (b.id === 10) earned = userProgress.study_hours >= 100;
      }
      const backendBadge = user?.badges?.find(ub => ub.id === String(b.id) || ub.name === b.name);
      if (backendBadge && backendBadge.earned) earned = true;
      return { ...b, earned };
    }).filter(b => b.earned);
  }, [user]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5 }}>👤 Profile</Typography>
        <Typography variant="body1" color="text.secondary">Manage your profile and view your learning history</Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Profile Card */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ borderRadius: '16px', textAlign: 'center' }}>
            <Box sx={{ background: isDark ? 'linear-gradient(135deg, #0D47A1, #006064)' : 'linear-gradient(135deg, #1565C0, #00897B)', p: 4, pb: 6, position: 'relative' }}>
              <Avatar sx={{ width: 90, height: 90, mx: 'auto', fontSize: '2.2rem', fontWeight: 800, background: 'rgba(255,255,255,0.2)', border: '4px solid rgba(255,255,255,0.4)', backdropFilter: 'blur(10px)' }}>
                {displayName.charAt(0).toUpperCase()}
              </Avatar>
            </Box>
            <CardContent sx={{ mt: -3, position: 'relative', zIndex: 1 }}>
              <Typography variant="h5" sx={{ fontWeight: 800, mt: 1 }}>{displayName}</Typography>
              <Chip label={user?.role || 'Medical Student'} size="small" color="primary" sx={{ mt: 0.5, mb: 2 }} />
              <Box sx={{ display: 'flex', justifyContent: 'center', gap: 3, mb: 2 }}>
                <Box sx={{ textAlign: 'center' }}><Typography variant="h6" sx={{ fontWeight: 800 }}>{user?.level || 1}</Typography><Typography variant="caption" color="text.secondary">Level</Typography></Box>
                <Divider orientation="vertical" flexItem />
                <Box sx={{ textAlign: 'center' }}><Typography variant="h6" sx={{ fontWeight: 800 }}>{user?.xp || 0}</Typography><Typography variant="caption" color="text.secondary">XP</Typography></Box>
                <Divider orientation="vertical" flexItem />
                <Box sx={{ textAlign: 'center' }}><Typography variant="h6" sx={{ fontWeight: 800 }}>{user?.streak || 0}🔥</Typography><Typography variant="caption" color="text.secondary">Streak</Typography></Box>
              </Box>
              <Divider sx={{ my: 2 }} />
              <Box sx={{ textAlign: 'left' }}>
                {[
                  { icon: <Email fontSize="small" />, label: 'Email', value: user?.email },
                  { icon: <School fontSize="small" />, label: 'University', value: user?.university },
                  { icon: <CalendarMonth fontSize="small" />, label: 'Year', value: user?.year_of_study || user?.yearOfStudy || 'Not Specified' },
                ].map((item) => (
                  <Box key={item.label} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
                    <Box sx={{ color: 'text.secondary' }}>{item.icon}</Box>
                    <Box><Typography variant="caption" color="text.secondary">{item.label}</Typography><Typography variant="body2" sx={{ fontWeight: 600 }}>{item.value}</Typography></Box>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Details */}
        <Grid size={{ xs: 12, md: 8 }}>
          {/* Edit Profile */}
          <Card sx={{ borderRadius: '16px', mb: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>Edit Profile</Typography>
                {editing ? (
                  <Button startIcon={<Save />} variant="contained" size="small" onClick={handleSave} sx={{ borderRadius: '10px' }}>
                    Save
                  </Button>
                ) : (
                  <Button startIcon={<Edit />} variant="outlined" size="small" onClick={() => setEditing(true)} sx={{ borderRadius: '10px' }}>
                    Edit
                  </Button>
                )}
              </Box>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Full Name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} disabled={!editing} /></Grid>
                <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="University" value={form.university} onChange={(e) => setForm({ ...form, university: e.target.value })} disabled={!editing} /></Grid>
                <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Year of Study" value={form.yearOfStudy} onChange={(e) => setForm({ ...form, yearOfStudy: e.target.value })} disabled={!editing} /></Grid>
                <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Email" value={user?.email || ''} disabled /></Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* Earned Badges */}
          <Card sx={{ borderRadius: '16px', mb: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>🎖️ Earned Badges ({earnedBadges.length})</Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                {earnedBadges.map((b) => (
                  <Box key={b.id} sx={{ textAlign: 'center', p: 1.5, borderRadius: '12px', border: `1px solid ${theme.palette.divider}`, minWidth: 90 }}>
                    <Typography sx={{ fontSize: '1.8rem' }}>{b.icon}</Typography>
                    <Typography variant="caption" sx={{ fontWeight: 700, display: 'block' }}>{b.name}</Typography>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>

          {/* Performance Summary */}
          <Card sx={{ borderRadius: '16px' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>📊 Performance Summary</Typography>
              <Grid container spacing={2}>
                {[
                  { label: 'Overall Score', value: `${user?.performanceScore || user?.performance_score || 0}%`, color: '#1565C0' },
                  { label: 'Study Hours', value: user?.progress?.study_hours || '0', color: '#00897B' },
                  { label: 'Cases Solved', value: user?.progress?.cases_solved || '0', color: '#9C27B0' },
                  { label: 'Questions Attempted', value: user?.progress?.questions_attempted || '0', color: '#E91E63' },
                ].map((stat) => (
                  <Grid size={{ xs: 6, sm: 3 }} key={stat.label}>
                    <Box sx={{ textAlign: 'center', p: 2, borderRadius: '12px', backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : '#F8FAFC' }}>
                      <Typography variant="h5" sx={{ fontWeight: 800, color: stat.color }}>{stat.value}</Typography>
                      <Typography variant="caption" color="text.secondary">{stat.label}</Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </motion.div>
  );
};

export default Profile;
