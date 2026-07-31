import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, TextField, Button, Typography, Link, Alert, CircularProgress,
  InputAdornment, IconButton, useTheme, ToggleButtonGroup, ToggleButton, Grid, Stack
} from '@mui/material';
import { Person, Email, Lock, School, CalendarMonth, Visibility, VisibilityOff, MonitorHeart, Google } from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const [form, setForm] = useState({ fullName: '', email: '', university: '', yearOfStudy: '', password: '', confirmPassword: '', role: 'Medical Student' });
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const { register, loginWithGoogle, loading } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const handleChange = (f) => (e) => setForm({ ...form, [f]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('');
    if (Object.values(form).some((v) => !v)) { setError('Please fill in all fields'); return; }
    if (form.password !== form.confirmPassword) { setError('Passwords do not match'); return; }
    try { await register(form); navigate('/dashboard'); } catch { setError('Registration failed'); }
  };

  const handleGoogleRegister = async () => {
    setError('');
    try {
      await loginWithGoogle();
      navigate('/dashboard');
    } catch { 
      setError('Google sign up failed'); 
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', bgcolor: isDark ? '#0F172A' : '#FAFAFA' }}>
      <Grid container sx={{ flex: 1 }}>
        
        {/* Left Side: Presentation Panel */}
        <Grid item xs={12} md={5} lg={4} sx={{
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: 'linear-gradient(135deg, #1E3A8A 0%, #0F172A 100%)',
          color: '#FFF',
          p: 6,
          position: 'relative',
          overflow: 'hidden'
        }}>
          {/* Subtle Grid Pattern */}
          <Box sx={{
            position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.1,
            backgroundImage: 'linear-gradient(rgba(255, 255, 255, 0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.2) 1px, transparent 1px)',
            backgroundSize: '40px 40px', zIndex: 0
          }} />

          <Box sx={{ position: 'relative', zIndex: 1 }}>
            <Stack direction="row" alignItems="center" spacing={1.5} mb={8} sx={{ cursor: 'pointer' }} onClick={() => navigate('/')}>
              <Box sx={{ width: 40, height: 40, borderRadius: '10px', background: 'linear-gradient(135deg, #3B82F6, #2563EB)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <MonitorHeart sx={{ color: '#FFF', fontSize: 24 }} />
              </Box>
              <Typography sx={{ fontWeight: 800, fontSize: '1.5rem', letterSpacing: '-0.5px' }}>MeduVerse</Typography>
            </Stack>
            
            <Typography variant="h3" sx={{ fontWeight: 700, mb: 3, lineHeight: 1.2 }}>
              Build the <br />Future of <br />Medicine.
            </Typography>
            <Typography sx={{ color: '#94A3B8', fontSize: '1.1rem', maxWidth: 320, lineHeight: 1.6 }}>
              Experience the next generation of medical education. Free to join for students and faculty.
            </Typography>
          </Box>
          
          <Box sx={{ position: 'relative', zIndex: 1 }}>
            <Box sx={{ p: 3, bgcolor: 'rgba(255,255,255,0.05)', borderRadius: '16px', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.1)' }}>
              <Typography sx={{ fontStyle: 'italic', color: '#E2E8F0', mb: 2 }}>
                "The 3D Anatomy models and AI Tutor accelerated my learning more than any textbook ever could."
              </Typography>
              <Stack direction="row" spacing={2} alignItems="center">
                <Box sx={{ width: 40, height: 40, borderRadius: '50%', bgcolor: '#10B981', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>D</Box>
                <Box>
                  <Typography sx={{ fontWeight: 600, fontSize: '0.9rem' }}>David L.</Typography>
                  <Typography sx={{ fontSize: '0.8rem', color: '#94A3B8' }}>First Year Medical Student</Typography>
                </Box>
              </Stack>
            </Box>
          </Box>
        </Grid>

        {/* Right Side: Form */}
        <Grid item xs={12} md={7} lg={8} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', p: 3, py: 6 }}>
          <Box sx={{ width: '100%', maxWidth: 520 }}>
            {/* Mobile Header */}
            <Stack direction="row" alignItems="center" justifyContent="center" spacing={1.5} mb={4} sx={{ display: { xs: 'flex', md: 'none' } }}>
              <Box sx={{ width: 36, height: 36, borderRadius: '10px', background: 'linear-gradient(135deg, #1E3A8A, #3B82F6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <MonitorHeart sx={{ color: '#FFF', fontSize: 20 }} />
              </Box>
              <Typography sx={{ fontWeight: 800, fontSize: '1.25rem', letterSpacing: '-0.5px' }}>MeduVerse</Typography>
            </Stack>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, color: isDark ? '#F8FAFC' : '#0F172A' }}>
                Create an account
              </Typography>
              <Typography sx={{ color: isDark ? '#94A3B8' : '#64748B', mb: 4 }}>
                Join the platform to access clinical simulations and more.
              </Typography>

              {error && <Alert severity="error" sx={{ mb: 3, borderRadius: '10px' }}>{error}</Alert>}

              <form onSubmit={handleSubmit}>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <Typography sx={{ fontWeight: 600, fontSize: '0.85rem', mb: 1, color: isDark ? '#E2E8F0' : '#334155' }}>Full Name</Typography>
                    <TextField fullWidth value={form.fullName} onChange={handleChange('fullName')} placeholder="Dr. Sarah Johnson" InputProps={{ startAdornment: <InputAdornment position="start"><Person sx={{ fontSize: 20, color: 'text.secondary' }} /></InputAdornment>, sx: { borderRadius: '12px', bgcolor: isDark ? 'rgba(255,255,255,0.03)' : '#FFF' } }} />
                  </Grid>
                  <Grid item xs={12}>
                    <Typography sx={{ fontWeight: 600, fontSize: '0.85rem', mb: 1, color: isDark ? '#E2E8F0' : '#334155' }}>Email Address</Typography>
                    <TextField fullWidth type="email" value={form.email} onChange={handleChange('email')} placeholder="sarah@university.edu" InputProps={{ startAdornment: <InputAdornment position="start"><Email sx={{ fontSize: 20, color: 'text.secondary' }} /></InputAdornment>, sx: { borderRadius: '12px', bgcolor: isDark ? 'rgba(255,255,255,0.03)' : '#FFF' } }} />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography sx={{ fontWeight: 600, fontSize: '0.85rem', mb: 1, color: isDark ? '#E2E8F0' : '#334155' }}>University</Typography>
                    <TextField fullWidth value={form.university} onChange={handleChange('university')} placeholder="Johns Hopkins" InputProps={{ startAdornment: <InputAdornment position="start"><School sx={{ fontSize: 20, color: 'text.secondary' }} /></InputAdornment>, sx: { borderRadius: '12px', bgcolor: isDark ? 'rgba(255,255,255,0.03)' : '#FFF' } }} />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography sx={{ fontWeight: 600, fontSize: '0.85rem', mb: 1, color: isDark ? '#E2E8F0' : '#334155' }}>Year of Study</Typography>
                    <TextField fullWidth value={form.yearOfStudy} onChange={handleChange('yearOfStudy')} placeholder="M2" InputProps={{ startAdornment: <InputAdornment position="start"><CalendarMonth sx={{ fontSize: 20, color: 'text.secondary' }} /></InputAdornment>, sx: { borderRadius: '12px', bgcolor: isDark ? 'rgba(255,255,255,0.03)' : '#FFF' } }} />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography sx={{ fontWeight: 600, fontSize: '0.85rem', mb: 1, color: isDark ? '#E2E8F0' : '#334155' }}>Password</Typography>
                    <TextField fullWidth type={showPw ? 'text' : 'password'} value={form.password} onChange={handleChange('password')} placeholder="••••••••" InputProps={{ startAdornment: <InputAdornment position="start"><Lock sx={{ fontSize: 20, color: 'text.secondary' }} /></InputAdornment>, endAdornment: <InputAdornment position="end"><IconButton onClick={() => setShowPw(!showPw)} size="small">{showPw ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}</IconButton></InputAdornment>, sx: { borderRadius: '12px', bgcolor: isDark ? 'rgba(255,255,255,0.03)' : '#FFF' } }} />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography sx={{ fontWeight: 600, fontSize: '0.85rem', mb: 1, color: isDark ? '#E2E8F0' : '#334155' }}>Confirm Password</Typography>
                    <TextField fullWidth type="password" value={form.confirmPassword} onChange={handleChange('confirmPassword')} placeholder="••••••••" InputProps={{ startAdornment: <InputAdornment position="start"><Lock sx={{ fontSize: 20, color: 'text.secondary' }} /></InputAdornment>, sx: { borderRadius: '12px', bgcolor: isDark ? 'rgba(255,255,255,0.03)' : '#FFF' } }} />
                  </Grid>
                  <Grid item xs={12}>
                    <Typography sx={{ fontWeight: 600, fontSize: '0.85rem', mb: 1, color: isDark ? '#E2E8F0' : '#334155' }}>I am a:</Typography>
                    <ToggleButtonGroup value={form.role} exclusive onChange={(_, v) => v && setForm({ ...form, role: v })} fullWidth sx={{ '& .MuiToggleButton-root': { borderRadius: '10px !important', py: 1, fontWeight: 600, textTransform: 'none', borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)', color: isDark ? '#F8FAFC' : '#0F172A', '&.Mui-selected': { bgcolor: isDark ? 'rgba(37,99,235,0.2)' : 'rgba(37,99,235,0.1)', color: '#2563EB', borderColor: '#2563EB' } } }}>
                      <ToggleButton value="Medical Student">🎓 Medical Student</ToggleButton>
                      <ToggleButton value="Faculty">👨‍🏫 Faculty</ToggleButton>
                    </ToggleButtonGroup>
                  </Grid>
                </Grid>

                <Button
                  type="submit" fullWidth variant="contained" size="large" disabled={loading}
                  sx={{
                    mt: 4, py: 1.5, borderRadius: '12px', fontSize: '1rem', fontWeight: 600,
                    bgcolor: '#2563EB', color: '#FFF', boxShadow: '0 4px 14px rgba(37,99,235,0.3)',
                    '&:hover': { bgcolor: '#1D4ED8', boxShadow: '0 6px 20px rgba(37,99,235,0.4)' },
                    textTransform: 'none'
                  }}
                >
                  {loading ? <CircularProgress size={24} sx={{ color: '#fff' }} /> : 'Create Account'}
                </Button>
              </form>

              <Box sx={{ mt: 4, mb: 3, display: 'flex', alignItems: 'center' }}>
                <Box sx={{ flex: 1, height: '1px', bgcolor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' }} />
                <Typography variant="body2" sx={{ px: 2, color: 'text.secondary', fontSize: '0.8rem' }}>OR CONTINUE WITH</Typography>
                <Box sx={{ flex: 1, height: '1px', bgcolor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' }} />
              </Box>

              <Button
                fullWidth variant="outlined" size="large" disabled={loading}
                onClick={handleGoogleRegister} startIcon={<Google />}
                sx={{
                  py: 1.5, borderRadius: '12px', fontSize: '1rem', fontWeight: 600, textTransform: 'none',
                  color: isDark ? '#F8FAFC' : '#0F172A', 
                  borderColor: isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.2)',
                  '&:hover': { bgcolor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)', borderColor: isDark ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.3)' },
                }}
              >
                Sign up with Google
              </Button>

              <Box sx={{ textAlign: 'center', mt: 4 }}>
                <Typography variant="body2" sx={{ color: isDark ? '#94A3B8' : '#64748B' }}>
                  Already have an account?{' '}
                  <Link component="button" onClick={() => navigate('/login')} underline="hover" sx={{ fontWeight: 600, color: '#2563EB' }}>
                    Sign in
                  </Link>
                </Typography>
              </Box>

            </motion.div>
          </Box>
        </Grid>

      </Grid>
    </Box>
  );
};

export default Register;
