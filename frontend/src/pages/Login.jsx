import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, TextField, Button, Typography, Link, Alert, CircularProgress,
  InputAdornment, IconButton, useTheme, Grid, Stack
} from '@mui/material';
import { Email, Lock, Visibility, VisibilityOff, MonitorHeart, Google } from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [email, setEmail] = useState('sarah@meduverse.edu');
  const [password, setPassword] = useState('password');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const { login, loginWithGoogle, loading } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email || !password) { setError('Please fill in all fields'); return; }
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch { setError('Login failed'); }
  };

  const handleGoogleLogin = async () => {
    setError('');
    try {
      await loginWithGoogle();
      navigate('/dashboard');
    } catch { 
      setError('Google login failed'); 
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
              Master <br />Clinical Skills <br />Faster.
            </Typography>
            <Typography sx={{ color: '#94A3B8', fontSize: '1.1rem', maxWidth: 320, lineHeight: 1.6 }}>
              Join thousands of medical students using AI-driven patient simulation and 3D anatomy to excel.
            </Typography>
          </Box>
          
          <Box sx={{ position: 'relative', zIndex: 1 }}>
            <Box sx={{ p: 3, bgcolor: 'rgba(255,255,255,0.05)', borderRadius: '16px', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.1)' }}>
              <Typography sx={{ fontStyle: 'italic', color: '#E2E8F0', mb: 2 }}>
                "MeduVerse completely changed how I approach polypharmacy and diagnostics. It feels like real clinical practice."
              </Typography>
              <Stack direction="row" spacing={2} alignItems="center">
                <Box sx={{ width: 40, height: 40, borderRadius: '50%', bgcolor: '#3B82F6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>S</Box>
                <Box>
                  <Typography sx={{ fontWeight: 600, fontSize: '0.9rem' }}>Sarah J.</Typography>
                  <Typography sx={{ fontSize: '0.8rem', color: '#94A3B8' }}>M4 Medical Student</Typography>
                </Box>
              </Stack>
            </Box>
          </Box>
        </Grid>

        {/* Right Side: Form */}
        <Grid item xs={12} md={7} lg={8} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', p: 3 }}>
          <Box sx={{ width: '100%', maxWidth: 440 }}>
            {/* Mobile Header */}
            <Stack direction="row" alignItems="center" justifyContent="center" spacing={1.5} mb={4} sx={{ display: { xs: 'flex', md: 'none' } }}>
              <Box sx={{ width: 36, height: 36, borderRadius: '10px', background: 'linear-gradient(135deg, #1E3A8A, #3B82F6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <MonitorHeart sx={{ color: '#FFF', fontSize: 20 }} />
              </Box>
              <Typography sx={{ fontWeight: 800, fontSize: '1.25rem', letterSpacing: '-0.5px' }}>MeduVerse</Typography>
            </Stack>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, color: isDark ? '#F8FAFC' : '#0F172A' }}>
                Welcome back
              </Typography>
              <Typography sx={{ color: isDark ? '#94A3B8' : '#64748B', mb: 4 }}>
                Enter your details to access your dashboard.
              </Typography>

              {error && <Alert severity="error" sx={{ mb: 3, borderRadius: '10px' }}>{error}</Alert>}

              <form onSubmit={handleSubmit}>
                <Typography sx={{ fontWeight: 600, fontSize: '0.85rem', mb: 1, color: isDark ? '#E2E8F0' : '#334155' }}>Email</Typography>
                <TextField
                  fullWidth type="email" value={email} placeholder="name@meduverse.edu"
                  onChange={(e) => setEmail(e.target.value)} sx={{ mb: 3 }}
                  InputProps={{
                    startAdornment: <InputAdornment position="start"><Email sx={{ color: 'text.secondary', fontSize: 20 }} /></InputAdornment>,
                    sx: { borderRadius: '12px', bgcolor: isDark ? 'rgba(255,255,255,0.03)' : '#FFF' }
                  }}
                />

                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                  <Typography sx={{ fontWeight: 600, fontSize: '0.85rem', color: isDark ? '#E2E8F0' : '#334155' }}>Password</Typography>
                  <Link href="#" underline="hover" sx={{ fontSize: '0.85rem', color: '#2563EB', fontWeight: 500 }}>
                    Forgot password?
                  </Link>
                </Stack>
                <TextField
                  fullWidth type={showPassword ? 'text' : 'password'} placeholder="••••••••"
                  value={password} onChange={(e) => setPassword(e.target.value)} sx={{ mb: 4 }}
                  InputProps={{
                    startAdornment: <InputAdornment position="start"><Lock sx={{ color: 'text.secondary', fontSize: 20 }} /></InputAdornment>,
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShowPassword(!showPassword)} edge="end" size="small">
                          {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                        </IconButton>
                      </InputAdornment>
                    ),
                    sx: { borderRadius: '12px', bgcolor: isDark ? 'rgba(255,255,255,0.03)' : '#FFF' }
                  }}
                />

                <Button
                  type="submit" fullWidth variant="contained" size="large" disabled={loading}
                  sx={{
                    py: 1.5, borderRadius: '12px', fontSize: '1rem', fontWeight: 600,
                    bgcolor: '#2563EB', color: '#FFF', boxShadow: '0 4px 14px rgba(37,99,235,0.3)',
                    '&:hover': { bgcolor: '#1D4ED8', boxShadow: '0 6px 20px rgba(37,99,235,0.4)' },
                    textTransform: 'none'
                  }}
                >
                  {loading ? <CircularProgress size={24} sx={{ color: '#fff' }} /> : 'Sign In'}
                </Button>
              </form>

              <Box sx={{ mt: 4, mb: 3, display: 'flex', alignItems: 'center' }}>
                <Box sx={{ flex: 1, height: '1px', bgcolor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' }} />
                <Typography variant="body2" sx={{ px: 2, color: 'text.secondary', fontSize: '0.8rem' }}>OR CONTINUE WITH</Typography>
                <Box sx={{ flex: 1, height: '1px', bgcolor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' }} />
              </Box>

              <Button
                fullWidth variant="outlined" size="large" disabled={loading}
                onClick={handleGoogleLogin} startIcon={<Google />}
                sx={{
                  py: 1.5, borderRadius: '12px', fontSize: '1rem', fontWeight: 600, textTransform: 'none',
                  color: isDark ? '#F8FAFC' : '#0F172A', 
                  borderColor: isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.2)',
                  '&:hover': { bgcolor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)', borderColor: isDark ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.3)' },
                }}
              >
                Google
              </Button>

              <Box sx={{ textAlign: 'center', mt: 4 }}>
                <Typography variant="body2" sx={{ color: isDark ? '#94A3B8' : '#64748B' }}>
                  Don't have an account?{' '}
                  <Link component="button" onClick={() => navigate('/register')} underline="hover" sx={{ fontWeight: 600, color: '#2563EB' }}>
                    Sign up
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

export default Login;
