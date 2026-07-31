import React, { useEffect, useState } from 'react';
import { Box, Typography, Container, Stack, Chip, Button, Avatar, CircularProgress } from '@mui/material';
import { PlayArrow, MonitorHeart, Psychology, Air, CheckCircle, Assessment, EmojiEvents, LocalHospital, Schedule, ArrowForward } from '@mui/icons-material';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { useThemeMode } from '../context/ThemeContext';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const StudentDashboard = () => {
  const { subjectScores, casesSolved, averageScore, refreshProgress, studyHours, questionsAttempted } = useApp();
  const { user } = useAuth();
  const { isDark } = useThemeMode();
  const navigate = useNavigate();
  const [activeCases, setActiveCases] = useState([]);
  const [upcomingAssessments, setUpcomingAssessments] = useState([]);
  const [loadingCases, setLoadingCases] = useState(true);

  const bgMain = isDark ? '#0A0A0A' : '#F8FAFC';
  const cardBg = isDark ? '#111827' : '#FFFFFF';
  const borderLight = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)';
  const textMain = isDark ? '#F8FAFC' : '#0F172A';
  const textSecondary = isDark ? '#94A3B8' : '#64748B';
  const cardShadowSx = { boxShadow: isDark ? '0 10px 40px rgba(0,0,0,0.5)' : '0 10px 40px rgba(0,0,0,0.03)' };

  const rotations = [
    { name: 'Cardiology', icon: <MonitorHeart sx={{ color: '#EF4444' }} />, progress: subjectScores?.anatomy || 0, color: '#EF4444', route: '/anatomy' },
    { name: 'Neurology', icon: <Psychology sx={{ color: '#8B5CF6' }} />, progress: subjectScores?.physiology || 0, color: '#8B5CF6', route: '/anatomy' },
    { name: 'Pulmonology', icon: <Air sx={{ color: '#3B82F6' }} />, progress: subjectScores?.pathology || 0, color: '#3B82F6', route: '/anatomy' },
  ];

  // Fetch active simulator cases and upcoming assessments
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [activeRes, assessmentsRes] = await Promise.all([
          api.get('/simulator/attempts/active').catch(() => null),
          api.get('/assessments/upcoming').catch(() => [])
        ]);
        
        if (activeRes) {
          setActiveCases([{
            id: activeRes.id,
            age: activeRes.public_presentation?.demographics?.age || 'N/A',
            sex: activeRes.public_presentation?.demographics?.sex || 'N/A',
            status: activeRes.mode === 'template_guided' ? 'AI Generated Case' : 'Static Case',
            statusColor: '#3B82F6',
            statusBg: isDark ? 'rgba(59, 130, 246, 0.15)' : 'rgba(59, 130, 246, 0.1)',
            cc: activeRes.public_presentation?.chief_complaint || 'Unknown complaint',
            route: `/simulator`
          }]);
        }

        // Transform assessments data or use defaults
        if (assessmentsRes && assessmentsRes.length > 0) {
          setUpcomingAssessments(assessmentsRes.map(a => ({
            title: a.title,
            date: a.date,
            type: a.type || 'Quiz'
          })));
        } else {
          // Default upcoming assessments
          setUpcomingAssessments([
            { title: 'USMLE Step 1 Mock', date: 'Oct 24, 10:00 AM', type: 'Exam' },
            { title: 'Pharmacology Quiz', date: 'Oct 26, 2:00 PM', type: 'Quiz' }
          ]);
        }
      } catch (err) {
        console.error("Failed to fetch dashboard data", err);
        // Set defaults on error
        setUpcomingAssessments([
          { title: 'USMLE Step 1 Mock', date: 'Oct 24, 10:00 AM', type: 'Exam' },
          { title: 'Pharmacology Quiz', date: 'Oct 26, 2:00 PM', type: 'Quiz' }
        ]);
      } finally {
        setLoadingCases(false);
      }
    };

    if (user) {
      fetchDashboardData();
    }
  }, [user, isDark]);

  const handleNavigate = (path) => {
    navigate(path);
  };

  const handleRefresh = async () => {
    await refreshProgress();
    // Re-fetch dashboard data
    try {
      const activeRes = await api.get('/simulator/attempts/active').catch(() => null);
      if (activeRes) {
        setActiveCases([{
          id: activeRes.id,
          age: activeRes.public_presentation?.demographics?.age || 'N/A',
          sex: activeRes.public_presentation?.demographics?.sex || 'N/A',
          status: activeRes.mode === 'template_guided' ? 'AI Generated Case' : 'Static Case',
          statusColor: '#3B82F6',
          statusBg: isDark ? 'rgba(59, 130, 246, 0.15)' : 'rgba(59, 130, 246, 0.1)',
          cc: activeRes.public_presentation?.chief_complaint || 'Unknown complaint',
          route: `/simulator`
        }]);
      }
    } catch (err) {
      console.error("Failed to refresh dashboard", err);
    }
  };

  const displayName = user?.full_name || user?.fullName || user?.displayName || user?.email?.split('@')[0] || 'Student';
  const firstName = displayName.split(' ')[0];

  return (
    <Box sx={{ bgcolor: bgMain, minHeight: '100vh', py: 4, fontFamily: 'Inter, sans-serif' }}>
      <Container maxWidth="xl">
        {/* Header Section */}
        <Box sx={{ mb: 8, display: 'flex', flexDirection: { xs: 'column', md: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'flex-start', md: 'flex-end' }, gap: 4 }}>
          <Box>
            <Typography variant="h3" sx={{ fontWeight: 800, color: textMain, letterSpacing: '-1px', mb: 1, fontFamily: 'Playfair Display, serif', fontStyle: 'italic' }}>
              Welcome back, Dr. {firstName}
            </Typography>
            <Typography variant="body1" sx={{ color: textSecondary, fontSize: '1.1rem' }}>
              Your clinical progress and active rotations for this week.
            </Typography>
          </Box>
          
          <Box sx={{ 
            p: 3, borderRadius: '24px', bgcolor: cardBg, border: `1px solid ${borderLight}`, ...cardShadowSx,
            display: 'flex', alignItems: 'center', gap: 4
          }}>
            <Box>
              <Typography sx={{ color: textSecondary, fontSize: '0.85rem', fontWeight: 600, mb: 0.5 }}>Overall Accuracy</Typography>
              <Typography sx={{ color: '#10B981', fontSize: '2rem', fontWeight: 800, lineHeight: 1 }}>{averageScore}%</Typography>
            </Box>
            <Box sx={{ width: 1, height: 40, bgcolor: borderLight }} />
            <Box>
              <Typography sx={{ color: textSecondary, fontSize: '0.85rem', fontWeight: 600, mb: 0.5 }}>Cases Solved</Typography>
              <Typography sx={{ color: textMain, fontSize: '2rem', fontWeight: 800, lineHeight: 1 }}>{casesSolved}</Typography>
            </Box>
            <Button 
              variant="outlined" 
              size="small"
              startIcon={<PlayArrow />}
              onClick={handleRefresh}
              sx={{ borderRadius: '10px', fontWeight: 700, ml: 2, py: 1 }}
            >
              Refresh
            </Button>
          </Box>
        </Box>

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '2fr 1fr' }, gap: 4 }}>
          
          {/* Main Content Area */}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {/* Active Triage */}
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 800, color: textMain, mb: 3, letterSpacing: '-0.5px' }}>Active Triage</Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 3 }}>
                {loadingCases ? (
                  <>
                    <Box sx={{ p: 4, borderRadius: '24px', bgcolor: cardBg, border: `1px solid ${borderLight}`, ...cardShadowSx }}>
                      <CircularProgress size={24} />
                    </Box>
                    <Box sx={{ p: 4, borderRadius: '24px', bgcolor: cardBg, border: `1px solid ${borderLight}`, ...cardShadowSx }}>
                      <CircularProgress size={24} />
                    </Box>
                  </>
                ) : activeCases.length > 0 ? (
                  activeCases.map(pt => (
                    <Box key={pt.id} sx={{ 
                      p: 4, borderRadius: '24px', bgcolor: cardBg, border: `1px solid ${borderLight}`, ...cardShadowSx,
                      transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-4px)' }
                    }}>
                      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
                        <Chip label={pt.status} size="small" sx={{ bgcolor: pt.statusBg, color: pt.statusColor, fontWeight: 700, borderRadius: '8px' }} />
                        <Typography sx={{ color: textSecondary, fontSize: '0.8rem', fontWeight: 600 }}>{pt.id}</Typography>
                      </Stack>
                      <Typography variant="h5" sx={{ fontWeight: 800, color: textMain, mb: 1 }}>{pt.age}yo {pt.sex}</Typography>
                      <Typography sx={{ color: textSecondary, fontSize: '0.9rem', mb: 4, minHeight: 40 }}>CC: {pt.cc}</Typography>
                      <Button 
                        fullWidth 
                        variant="contained" 
                        endIcon={<PlayArrow />} 
                        onClick={() => handleNavigate(pt.route)}
                        sx={{ 
                          bgcolor: isDark ? '#1E293B' : '#F1F5F9', color: textMain, boxShadow: 'none', borderRadius: '12px', fontWeight: 700, py: 1.5,
                          '&:hover': { bgcolor: isDark ? '#334155' : '#E2E8F0', boxShadow: 'none' }
                        }}
                      >Resume Case</Button>
                    </Box>
                  ))
                ) : (
                  <>
                    <Box sx={{ p: 4, borderRadius: '24px', bgcolor: cardBg, border: `1px solid ${borderLight}`, ...cardShadowSx }}>
                      <Stack direction="row" alignItems="center" gap={2} mb={2}>
                        <Box sx={{ p: 1.5, borderRadius: '16px', bgcolor: '#3B82F615' }}>
                          <LocalHospital sx={{ color: '#3B82F6' }} />
                        </Box>
                        <Typography sx={{ fontWeight: 700, color: textMain, fontSize: '1.1rem' }}>No Active Cases</Typography>
                      </Stack>
                      <Typography sx={{ color: textSecondary, fontSize: '0.9rem', mb: 4 }}>Start a new patient simulation to see it here</Typography>
                      <Button 
                        fullWidth 
                        variant="contained" 
                        startIcon={<PlayArrow />} 
                        onClick={() => handleNavigate('/simulator')}
                        sx={{ 
                          bgcolor: isDark ? '#1E293B' : '#F1F5F9', color: textMain, boxShadow: 'none', borderRadius: '12px', fontWeight: 700, py: 1.5,
                          '&:hover': { bgcolor: isDark ? '#334155' : '#E2E8F0', boxShadow: 'none' }
                        }}
                      >Start New Case</Button>
                    </Box>
                    <Box sx={{ p: 4, borderRadius: '24px', bgcolor: cardBg, border: `1px solid ${borderLight}`, ...cardShadowSx }}>
                      <Stack direction="row" alignItems="center" gap={2} mb={2}>
                        <Box sx={{ p: 1.5, borderRadius: '16px', bgcolor: '#8B5CF615' }}>
                          <Schedule sx={{ color: '#8B5CF6' }} />
                        </Box>
                        <Typography sx={{ fontWeight: 700, color: textMain, fontSize: '1.1rem' }}>Scheduled Sessions</Typography>
                      </Stack>
                      <Typography sx={{ color: textSecondary, fontSize: '0.9rem', mb: 4 }}>No scheduled sessions at the moment</Typography>
                      <Button 
                        fullWidth 
                        variant="outlined"
                        onClick={() => handleNavigate('/assessments')}
                        sx={{ color: '#0D9488', fontWeight: 700, borderColor: borderLight, borderRadius: '12px', py: 1 }}
                      >View Assessment Center</Button>
                    </Box>
                  </>
                )}
              </Box>
            </Box>

            {/* Medical Rotation Hub */}
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 800, color: textMain, mb: 3, letterSpacing: '-0.5px' }}>Rotation Mastery</Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' }, gap: 3 }}>
                {rotations.map(rot => (
                  <Box key={rot.name} sx={{ p: 3, borderRadius: '24px', bgcolor: cardBg, border: `1px solid ${borderLight}`, ...cardShadowSx }}>
                    <Stack direction="row" alignItems="center" gap={2} mb={3}>
                      <Box sx={{ p: 1.5, borderRadius: '16px', bgcolor: `${rot.color}15` }}>{rot.icon}</Box>
                      <Typography sx={{ fontWeight: 700, color: textMain, fontSize: '1.1rem' }}>{rot.name}</Typography>
                    </Stack>
                    <Stack direction="row" justifyContent="space-between" mb={1}>
                      <Typography sx={{ color: textSecondary, fontSize: '0.85rem', fontWeight: 600 }}>Proficiency</Typography>
                      <Typography sx={{ color: rot.color, fontSize: '0.85rem', fontWeight: 800 }}>{rot.progress}%</Typography>
                    </Stack>
                    <Box sx={{ width: '100%', height: 6, borderRadius: 3, bgcolor: borderLight, overflow: 'hidden', mb: 3 }}>
                      <Box sx={{ width: `${rot.progress}%`, height: '100%', bgcolor: rot.color, borderRadius: 3 }} />
                    </Box>
                    {rot.progress >= 80 ? (
                      <Stack direction="row" alignItems="center" gap={1} justifyContent="center" sx={{ bgcolor: `${rot.color}10`, py: 1, borderRadius: '12px' }}>
                         <CheckCircle sx={{ fontSize: 18, color: rot.color }} />
                         <Typography sx={{ color: rot.color, fontWeight: 700, fontSize: '0.85rem' }}>Mastered</Typography>
                      </Stack>
                    ) : (
                      <Button 
                        fullWidth 
                        onClick={() => handleNavigate(rot.route)}
                        sx={{ color: rot.color, fontWeight: 700, bgcolor: `${rot.color}10`, borderRadius: '12px', py: 1 }}
                      >Review</Button>
                    )}
                  </Box>
                ))}
              </Box>
            </Box>
          </Box>

          {/* Right Sidebar */}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <Box sx={{ p: 4, borderRadius: '24px', bgcolor: cardBg, border: `1px solid ${borderLight}`, ...cardShadowSx }}>
              <Typography variant="h6" sx={{ fontWeight: 800, color: textMain, mb: 3 }}>Upcoming Assessments</Typography>
              <Stack gap={3}>
                {upcomingAssessments.map((item, i) => (
                  <Stack key={i} direction="row" gap={2} alignItems="center">
                    <Box sx={{ width: 48, height: 48, borderRadius: '16px', bgcolor: isDark ? '#1E293B' : '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Assessment sx={{ color: '#0D9488' }} />
                    </Box>
                    <Box>
                      <Typography sx={{ fontWeight: 700, color: textMain, fontSize: '0.9rem' }}>{item.title}</Typography>
                      <Typography sx={{ color: textSecondary, fontSize: '0.8rem' }}>{item.date}</Typography>
                    </Box>
                    <Chip label={item.type} size="small" sx={{ ml: 'auto', fontSize: '0.65rem', fontWeight: 600 }} />
                  </Stack>
                ))}
              </Stack>
              <Button 
                fullWidth 
                variant="outlined" 
                onClick={() => handleNavigate('/assessments')}
                sx={{ mt: 4, borderRadius: '12px', color: '#0D9488', borderColor: borderLight, fontWeight: 700 }}
              >View Calendar</Button>
            </Box>

            <Box sx={{ p: 4, borderRadius: '24px', background: 'linear-gradient(145deg, #6366F1, #8B5CF6)', color: '#FFF', ...cardShadowSx, position: 'relative', overflow: 'hidden' }}>
              <Box sx={{ position: 'absolute', top: -20, right: -20, opacity: 0.2 }}>
                <EmojiEvents sx={{ fontSize: 120 }} />
              </Box>
              <Typography variant="h6" sx={{ fontWeight: 800, mb: 1, position: 'relative', zIndex: 1 }}>Weekly Challenge</Typography>
              <Typography sx={{ fontSize: '0.9rem', mb: 3, opacity: 0.9, position: 'relative', zIndex: 1 }}>Solve 5 complex cardiology cases with 90% accuracy to earn the Heart Master badge.</Typography>
              <Button 
                onClick={() => handleNavigate('/simulator')}
                sx={{ bgcolor: '#FFF', color: '#6366F1', fontWeight: 800, borderRadius: '12px', px: 3, py: 1, '&:hover': { bgcolor: 'rgba(255,255,255,0.9)' } }}
              >Start Challenge</Button>
            </Box>
          </Box>

        </Box>
      </Container>
    </Box>
  );
};

export default StudentDashboard;
