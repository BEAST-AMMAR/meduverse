import { useState, useEffect } from 'react';
import { 
  Box, Typography, Button, Container, Stack, Grid, useTheme, IconButton, Avatar 
} from '@mui/material';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import Particles, { initParticlesEngine } from "@tsparticles/react";
import { loadSlim } from "@tsparticles/slim";
import { useThemeMode } from '../context/ThemeContext';
import {
  MonitorHeart, Psychology, Science, MenuBook, 
  Visibility, DarkMode, LightMode, ArrowForward
} from '@mui/icons-material';

// --- FONTS ---
// Import Playfair Display for editorial italic highlights
const fontStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400;1,600;1,700&display=swap');
  
  .editorial-italic {
    font-family: 'Playfair Display', serif;
    font-style: italic;
    font-weight: 600;
  }
`;

// --- ANIMATION WRAPPERS ---
const FadeUp = ({ children, delay = 0, y = 30 }) => (
  <motion.div
    initial={{ opacity: 0, y }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-50px" }}
    transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}
  >
    {children}
  </motion.div>
);

const LandingPage = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { toggleTheme } = useThemeMode();
  const isDark = theme.palette.mode === 'dark';
  const [init, setInit] = useState(false);
  const { scrollY } = useScroll();
  
  // Parallax effects
  const heroY = useTransform(scrollY, [0, 500], [0, 150]);
  const heroOpacity = useTransform(scrollY, [0, 300], [1, 0]);

  useEffect(() => {
    initParticlesEngine(async (engine) => {
      await loadSlim(engine);
    }).then(() => {
      setInit(true);
    });
  }, []);

  const particlesOptions = {
    fullScreen: { enable: false },
    background: { color: { value: "transparent" } },
    fpsLimit: 120,
    interactivity: {
      events: {
        onHover: { enable: true, mode: "grab" },
        onClick: { enable: true, mode: "push" },
      },
      modes: {
        grab: { distance: 150, links: { opacity: 0.5 } },
        push: { quantity: 4 }
      },
    },
    particles: {
      color: { value: isDark ? "#0D9488" : "#0F766E" }, // Teal
      links: {
        color: isDark ? "#6366F1" : "#4F46E5", // Indigo
        distance: 150,
        enable: true,
        opacity: isDark ? 0.3 : 0.2,
        width: 1,
      },
      move: {
        direction: "none",
        enable: true,
        outModes: { default: "bounce" },
        random: true,
        speed: 0.8,
        straight: false,
      },
      number: { density: { enable: true, area: 1000 }, value: 60 },
      opacity: { value: isDark ? 0.6 : 0.4 },
      shape: { type: "circle" },
      size: { value: { min: 1, max: 3 } },
    },
    detectRetina: true,
  };

  // --- AMBITIO COLOR PALETTE & STYLES ---
  const bgMain = isDark ? '#0A0A0A' : '#FAFAFA'; // Deep space black or warm off-white
  const textMain = isDark ? '#FFFFFF' : '#171717';
  const textSecondary = isDark ? '#A3A3A3' : '#525252';
  const borderLight = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
  const cardBg = isDark ? 'rgba(23, 23, 23, 0.4)' : '#FFFFFF';
  
  // Ambitio Skeuomorphic Button Styles
  const primaryButtonSx = {
    bgcolor: '#0F766E', // Teal 700
    color: '#FFF',
    fontWeight: 700,
    px: 4, py: 1.5,
    borderRadius: '12px',
    textTransform: 'none',
    boxShadow: '0 4px 0 0 #042F2E', // Skeuomorphic deep shadow
    border: '1px solid #115E59',
    transition: 'all 0.1s ease',
    '&:hover': { 
      bgcolor: '#115E59',
      transform: 'translateY(2px)',
      boxShadow: '0 2px 0 0 #042F2E',
    },
    '&:active': {
      transform: 'translateY(4px)',
      boxShadow: '0 0 0 0 #042F2E',
    }
  };

  // Glassmorphic Inner Shadow for Cards
  const cardShadowSx = {
    boxShadow: isDark 
      ? 'inset 0 1px 0 0 rgba(255,255,255,0.05), 0 10px 30px -10px rgba(0,0,0,0.5)'
      : 'inset 0 1px 0 0 rgba(255,255,255,1), 0 10px 30px -10px rgba(0,0,0,0.05)'
  };

  return (
    <Box sx={{ 
      minHeight: '100vh', bgcolor: bgMain, color: textMain,
      fontFamily: "'Inter', sans-serif", overflowX: 'hidden' 
    }}>
      <style>{fontStyles}</style>
      
      {/* Detached Blurred Navbar */}
      <Box sx={{ 
        position: 'fixed', top: 20, left: 0, right: 0, zIndex: 1000, 
        display: 'flex', justifyContent: 'center', px: 2 
      }}>
        <Box sx={{ 
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', 
          width: '100%', maxWidth: 1200, 
          bgcolor: isDark ? 'rgba(10, 10, 10, 0.7)' : 'rgba(250, 250, 250, 0.8)', 
          backdropFilter: 'blur(24px)', 
          border: `1px solid ${borderLight}`,
          borderRadius: '100px', px: 3, py: 1.5,
          boxShadow: isDark ? '0 10px 30px rgba(0,0,0,0.5)' : '0 10px 30px rgba(0,0,0,0.05)'
        }}>
          <Stack direction="row" alignItems="center" spacing={1.5} sx={{ cursor: 'pointer' }} onClick={() => window.scrollTo({top:0, behavior:'smooth'})}>
            <Box sx={{ width: 36, height: 36, borderRadius: '12px', background: 'linear-gradient(135deg, #0F766E, #0D9488)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <MonitorHeart sx={{ color: '#FFF', fontSize: 20 }} />
            </Box>
            <Typography sx={{ fontWeight: 800, fontSize: '1.2rem', letterSpacing: '-0.5px', display: { xs: 'none', sm: 'block' } }}>MeduVerse</Typography>
          </Stack>

          {/* Feature Navigation Links */}
          <Stack direction="row" spacing={1} sx={{ display: { xs: 'none', lg: 'flex' } }}>
            {['Simulator', 'Anatomy', 'Drug Lab', 'Library', 'Tutor', 'Analytics'].map((item) => (
              <Button 
                key={item}
                onClick={() => {
                  document.getElementById('ecosystem')?.scrollIntoView({ behavior: 'smooth' });
                }}
                sx={{ 
                  color: textSecondary, fontWeight: 600, textTransform: 'none', fontSize: '0.9rem',
                  px: 1.5,
                  '&:hover': { color: textMain, bgcolor: 'transparent' }
                }}
              >
                {item}
              </Button>
            ))}
          </Stack>
          
          <Stack direction="row" spacing={2} alignItems="center">
            <IconButton onClick={toggleTheme} sx={{ color: textSecondary }}>
              {isDark ? <LightMode fontSize="small" /> : <DarkMode fontSize="small" />}
            </IconButton>
            <Button onClick={() => navigate('/login')} sx={{ 
              color: textMain, fontWeight: 600, textTransform: 'none', display: { xs: 'none', md: 'block' }
            }}>Sign In</Button>
            <Button onClick={() => navigate('/register')} sx={{ 
              bgcolor: '#0F766E', color: '#FFF', fontWeight: 600, textTransform: 'none', borderRadius: '50px',
              px: 3, py: 1, boxShadow: '0 4px 14px rgba(15, 118, 110, 0.3)', 
              transition: 'all 0.2s',
              '&:hover': { bgcolor: '#115E59', transform: 'translateY(-1px)', boxShadow: '0 6px 20px rgba(15, 118, 110, 0.4)' }
            }}>
              Get Started
            </Button>
          </Stack>
        </Box>
      </Box>

      {/* Hero Section */}
      <Box sx={{ 
        position: 'relative', pt: { xs: 24, md: 32 }, pb: { xs: 15, md: 24 }, px: 3, 
        overflow: 'hidden', minHeight: '100vh', display: 'flex', alignItems: 'center',
      }}>
        {/* Soft Radial Orbs */}
        <Box sx={{ position: 'absolute', top: '-10%', left: '10%', width: '40vw', height: '40vw', background: isDark ? 'radial-gradient(circle, rgba(13, 148, 136, 0.15) 0%, transparent 70%)' : 'radial-gradient(circle, rgba(13, 148, 136, 0.1) 0%, transparent 70%)', zIndex: 0, filter: 'blur(60px)' }} />
        <Box sx={{ position: 'absolute', top: '20%', right: '10%', width: '40vw', height: '40vw', background: isDark ? 'radial-gradient(circle, rgba(99, 102, 241, 0.15) 0%, transparent 70%)' : 'radial-gradient(circle, rgba(99, 102, 241, 0.1) 0%, transparent 70%)', zIndex: 0, filter: 'blur(60px)' }} />

        {/* Particles */}
        <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 0 }}>
          {init && <Particles id="tsparticles" options={particlesOptions} />}
        </Box>

        <Container maxWidth="md" sx={{ position: 'relative', zIndex: 2, textAlign: 'center' }}>
          <motion.div style={{ y: heroY, opacity: heroOpacity }}>
            <FadeUp>
              <Typography sx={{ 
                display: 'inline-block', py: 0.75, px: 2.5, mb: 4, borderRadius: '50px',
                bgcolor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)',
                border: `1px solid ${borderLight}`,
                color: textMain, fontWeight: 600, fontSize: '0.85rem', letterSpacing: '0.5px'
              }}>
                Introducing MeduVerse 2.0 ✨
              </Typography>
              
              <Typography variant="h1" sx={{ 
                fontWeight: 800, fontSize: { xs: '3.5rem', sm: '4.5rem', md: '5.5rem' }, 
                lineHeight: 1.05, letterSpacing: '-2px', mb: 4, color: textMain
              }}>
                The Next Generation of <br />
                <Box component="span" className="editorial-italic" sx={{ color: '#0D9488', fontWeight: 600 }}>
                  Medical Training
                </Box>
              </Typography>
            </FadeUp>
            
            <FadeUp delay={0.1}>
              <Typography sx={{ 
                fontSize: { xs: '1.1rem', md: '1.25rem' }, color: textSecondary, 
                maxWidth: 600, mx: 'auto', mb: 6, lineHeight: 1.6, fontWeight: 500
              }}>
                Master clinical skills with AI patient simulators, dynamic drug interaction labs, and immersive 3D anatomy. Built exclusively for the modern medical student.
              </Typography>
            </FadeUp>

            <FadeUp delay={0.2}>
              <Box sx={{ display: 'flex', justifyContent: 'center', width: '100%', pl: { sm: 2 } }}>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} alignItems="center">
                  <Button onClick={() => navigate('/register')} sx={{ ...primaryButtonSx, fontSize: '1.1rem' }}>
                    Start Learning Free
                  </Button>
                  <Button variant="text" onClick={() => document.getElementById('ecosystem').scrollIntoView({ behavior: 'smooth' })} endIcon={<ArrowForward />} sx={{ 
                    color: textMain, px: 3, py: 2, fontSize: '1.1rem', fontWeight: 600, 
                    borderRadius: '12px', textTransform: 'none',
                    '&:hover': { bgcolor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)' }, transition: 'all 0.3s'
                  }}>
                    Explore the Platform
                  </Button>
                </Stack>
              </Box>
            </FadeUp>
          </motion.div>
        </Container>
      </Box>

      {/* Ambitio Style Split Walkthrough */}
      <Box sx={{ py: { xs: 15, md: 24 }, px: 3, borderTop: `1px solid ${borderLight}` }}>
        <Container maxWidth="lg">
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: { xs: 6, md: 10 } }}>
            {/* Left Image Container */}
            <Box sx={{ height: '100%', display: 'flex', alignItems: 'center' }}>
              <Box sx={{ 
                width: '100%', height: 'auto', borderRadius: '32px', p: 0,
                bgcolor: cardBg, border: `1px solid ${borderLight}`,
                ...cardShadowSx, overflow: 'hidden',
              }}>
                <Box component="img" src="/clinical_mockup.png" alt="Clinical Environment Mockup" sx={{ width: '100%', height: 'auto', display: 'block' }} />
              </Box>
            </Box>
            
            {/* Scrolling Right: Steps */}
            <Box sx={{ pt: { xs: 0, md: 2 } }}>
                <FadeUp>
                  <Typography sx={{ color: '#0D9488', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', fontSize: '0.85rem', mb: 1 }}>
                    How it works
                  </Typography>
                  <Typography variant="h2" sx={{ fontWeight: 800, fontSize: { xs: '2.5rem', md: '3.5rem' }, mb: 4, letterSpacing: '-1.5px', lineHeight: 1.1 }}>
                    From theory to <span className="editorial-italic" style={{ color: '#6366F1' }}>practice</span> in minutes.
                  </Typography>
                </FadeUp>

                {[
                  { step: '01', title: 'Select a Patient Case', desc: 'Choose from hundreds of dynamic, medically accurate patient scenarios covering various specialties.' },
                  { step: '02', title: 'Run Diagnostics', desc: 'Interact naturally with the AI patient. Order labs, review imaging, and identify pathophysiologies.' },
                  { step: '03', title: 'Prescribe & Verify', desc: 'Use our Drug Interaction Lab to ensure your treatment plan is safe, checking for contraindications instantly.' },
                  { step: '04', title: 'Master the Skills', desc: 'Review your progress analytics to identify weak areas. Consult the AI Tutor for personalized 24/7 mentoring.' }
                ].map((item, idx) => (
                  <FadeUp key={idx} delay={idx * 0.1}>
                    <Box sx={{ mb: 4, pl: 4, borderLeft: `2px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}`, position: 'relative' }}>
                      <Box sx={{ 
                        position: 'absolute', left: -18, top: 0, width: 34, height: 34, borderRadius: '50%', 
                        bgcolor: bgMain, border: `2px solid ${borderLight}`, display: 'flex', alignItems: 'center', justifyContent: 'center'
                      }}>
                        <Typography sx={{ fontSize: '0.75rem', fontWeight: 800, color: textSecondary }}>{item.step}</Typography>
                      </Box>
                      <Typography variant="h4" sx={{ fontWeight: 800, mb: 2, letterSpacing: '-1px' }}>{item.title}</Typography>
                      <Typography sx={{ color: textSecondary, fontSize: '1.1rem', lineHeight: 1.6 }}>{item.desc}</Typography>
                    </Box>
                  </FadeUp>
                ))}
              </Box>
            </Box>
        </Container>
      </Box>

      {/* Ecosystem Bento Grid 2.0 (Ambitio Glassmorphism) */}
      <Box id="ecosystem" sx={{ py: { xs: 15, md: 20 }, position: 'relative', bgcolor: isDark ? '#0A0A0A' : '#F5F5F5', borderTop: `1px solid ${borderLight}` }}>
        <Container maxWidth="lg">
          <FadeUp>
            <Typography variant="h2" sx={{ fontWeight: 800, fontSize: { xs: '2.5rem', md: '3.5rem' }, mb: 8, textAlign: 'center', letterSpacing: '-1.5px', lineHeight: 1.1 }}>
              Everything you need to <br/>become an <span className="editorial-italic" style={{ color: '#0D9488' }}>exceptional doctor</span>.
            </Typography>
          </FadeUp>

          <Box sx={{ 
            display: 'grid', 
            gridTemplateColumns: { xs: '1fr', md: 'repeat(12, 1fr)' }, 
            gap: 3 
          }}>
            {/* Card 1: AI Patient Simulator (Spans 8 columns) */}
            <Box sx={{ gridColumn: { xs: 'span 1', md: 'span 8' }, display: 'flex', flexDirection: 'column' }}>
              <FadeUp delay={0.1}>
                <Box sx={{ 
                  height: '100%', minHeight: 400, borderRadius: '32px', p: 5,
                  bgcolor: cardBg, border: `1px solid ${borderLight}`, ...cardShadowSx,
                  position: 'relative', overflow: 'hidden',
                  transition: 'transform 0.4s ease',
                  '&:hover': { transform: 'translateY(-4px)' }
                }}>
                  <Box sx={{ position: 'absolute', top: '10%', right: '10%', width: '40%', height: '80%', background: 'radial-gradient(circle, rgba(13,148,136,0.15) 0%, transparent 70%)', zIndex: 0, filter: 'blur(40px)' }} />
                  <Box sx={{ position: 'relative', zIndex: 1, height: '100%', display: 'flex', flexDirection: 'column' }}>
                    <Psychology sx={{ fontSize: 40, color: '#0D9488', mb: 3 }} />
                    <Typography variant="h4" sx={{ fontWeight: 800, mb: 2, letterSpacing: '-1px' }}>AI Patient Simulator</Typography>
                    <Typography sx={{ color: textSecondary, fontSize: '1.1rem', maxWidth: 400, mb: 4, lineHeight: 1.6 }}>
                      Diagnose, prescribe, and learn in a risk-free clinical environment with advanced conversational AI.
                    </Typography>
                  </Box>
                </Box>
              </FadeUp>
            </Box>

            {/* Card 2: 3D Anatomy (Spans 4 columns) */}
            <Box sx={{ gridColumn: { xs: 'span 1', md: 'span 4' }, display: 'flex', flexDirection: 'column' }}>
              <FadeUp delay={0.2}>
                <Box sx={{ 
                  height: '100%', minHeight: 400, borderRadius: '32px', p: 5,
                  bgcolor: cardBg, border: `1px solid ${borderLight}`, ...cardShadowSx,
                  position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column',
                  transition: 'transform 0.4s ease',
                  '&:hover': { transform: 'translateY(-4px)' }
                }}>
                  <Box sx={{ position: 'absolute', bottom: '10%', left: '10%', width: '80%', height: '80%', background: 'radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)', zIndex: 0, filter: 'blur(40px)' }} />
                  <Box sx={{ position: 'relative', zIndex: 1, flexGrow: 1 }}>
                    <Visibility sx={{ fontSize: 40, color: '#6366F1', mb: 3 }} />
                    <Typography variant="h4" sx={{ fontWeight: 800, mb: 2, letterSpacing: '-1px' }}>3D Anatomy</Typography>
                    <Typography sx={{ color: textSecondary, fontSize: '1.1rem', lineHeight: 1.6 }}>
                      High-fidelity, interactive models replacing static textbooks.
                    </Typography>
                  </Box>
                </Box>
              </FadeUp>
            </Box>

            {/* Card 3: Drug Interaction */}
            <Box sx={{ gridColumn: { xs: 'span 1', md: 'span 4' }, display: 'flex', flexDirection: 'column' }}>
              <FadeUp delay={0.1}>
                 <Box sx={{ 
                  height: '100%', minHeight: 300, borderRadius: '32px', p: 5,
                  bgcolor: cardBg, border: `1px solid ${borderLight}`, ...cardShadowSx,
                  transition: 'transform 0.4s ease',
                  '&:hover': { transform: 'translateY(-4px)' }
                }}>
                  <Science sx={{ fontSize: 40, color: '#10B981', mb: 3 }} />
                  <Typography variant="h5" sx={{ fontWeight: 800, mb: 2, letterSpacing: '-0.5px' }}>Drug Interaction Lab</Typography>
                  <Typography sx={{ color: textSecondary, lineHeight: 1.6 }}>
                    Simulate polypharmacy scenarios to understand critical contraindications dynamically.
                  </Typography>
                </Box>
              </FadeUp>
            </Box>

            {/* Card 4: Digital Library */}
            <Box sx={{ gridColumn: { xs: 'span 1', md: 'span 4' }, display: 'flex', flexDirection: 'column' }}>
              <FadeUp delay={0.2}>
                 <Box sx={{ 
                  height: '100%', minHeight: 300, borderRadius: '32px', p: 5,
                  bgcolor: cardBg, border: `1px solid ${borderLight}`, ...cardShadowSx,
                  transition: 'transform 0.4s ease',
                  '&:hover': { transform: 'translateY(-4px)' }
                }}>
                  <MenuBook sx={{ fontSize: 40, color: '#F59E0B', mb: 3 }} />
                  <Typography variant="h5" sx={{ fontWeight: 800, mb: 2, letterSpacing: '-0.5px' }}>Digital Library</Typography>
                  <Typography sx={{ color: textSecondary, lineHeight: 1.6 }}>
                    Access and share thousands of peer-reviewed articles and clinical cases instantly.
                  </Typography>
                </Box>
              </FadeUp>
            </Box>

            {/* Card 5: Intelligent Tutor */}
            <Box sx={{ gridColumn: { xs: 'span 1', md: 'span 4' }, display: 'flex', flexDirection: 'column' }}>
              <FadeUp delay={0.3}>
                 <Box sx={{ 
                  height: '100%', minHeight: 300, borderRadius: '32px', p: 5,
                  bgcolor: cardBg, border: `1px solid ${borderLight}`, ...cardShadowSx,
                  transition: 'transform 0.4s ease',
                  '&:hover': { transform: 'translateY(-4px)' }
                }}>
                  <MonitorHeart sx={{ fontSize: 40, color: '#EF4444', mb: 3 }} />
                  <Typography variant="h5" sx={{ fontWeight: 800, mb: 2, letterSpacing: '-0.5px' }}>Intelligent Tutor</Typography>
                  <Typography sx={{ color: textSecondary, lineHeight: 1.6 }}>
                    24/7 medically trained AI support to break down the most complex pathophysiologies.
                  </Typography>
                </Box>
              </FadeUp>
            </Box>
          </Box>
        </Container>
      </Box>

      {/* Masonry Testimonials (Ambitio Style) */}
      <Box id="testimonials" sx={{ py: { xs: 15, md: 24 }, px: 3, bgcolor: bgMain, borderTop: `1px solid ${borderLight}` }}>
        <Container maxWidth="lg">
          <FadeUp>
            <Typography variant="h2" sx={{ fontWeight: 800, fontSize: { xs: '2.5rem', md: '3.5rem' }, mb: 8, textAlign: 'center', letterSpacing: '-1.5px', lineHeight: 1.1 }}>
              Loved by future <span className="editorial-italic" style={{ color: '#0D9488' }}>medical leaders</span>.
            </Typography>
          </FadeUp>

          <Grid container spacing={4}>
            {[
              { name: "Dr. Sarah Chen", role: "Resident, Johns Hopkins", text: "The AI Patient Simulator completely changed how I prepared for my clinical rotations. It's shockingly realistic and the instant feedback is invaluable." },
              { name: "Michael Chang", role: "M3 Student, Harvard Med", text: "Finally, a platform that doesn't feel like it was built in 2005. The 3D Anatomy tools and Drug Interaction Lab are visually stunning and highly educational." },
              { name: "Dr. Emily Rostova", role: "Attending Physician", text: "I recommend MeduVerse to all my students. The way it breaks down complex pathophysiologies using the Intelligent Tutor is nothing short of brilliant." }
            ].map((testimonial, idx) => (
              <Grid item xs={12} md={4} key={idx}>
                <FadeUp delay={idx * 0.1}>
                  <Box sx={{ 
                    p: 4, borderRadius: '24px', bgcolor: cardBg, border: `1px solid ${borderLight}`, ...cardShadowSx,
                    height: '100%', display: 'flex', flexDirection: 'column'
                  }}>
                    <Stack direction="row" spacing={2} mb={3} alignItems="center">
                      <Avatar sx={{ bgcolor: '#0D9488', fontWeight: 700 }}>{testimonial.name.charAt(0)}</Avatar>
                      <Box>
                        <Typography sx={{ fontWeight: 700, fontSize: '0.95rem' }}>{testimonial.name}</Typography>
                        <Typography sx={{ fontSize: '0.8rem', color: textSecondary }}>{testimonial.role}</Typography>
                      </Box>
                    </Stack>
                    <Typography sx={{ color: textSecondary, fontSize: '1.05rem', lineHeight: 1.6, fontStyle: 'italic' }}>
                      "{testimonial.text}"
                    </Typography>
                  </Box>
                </FadeUp>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Massive CTA Section */}
      <Box sx={{ 
        py: { xs: 15, md: 24 }, px: 3, textAlign: 'center', position: 'relative', overflow: 'hidden',
        background: isDark ? '#0A0A0A' : '#FAFAFA',
        borderTop: `1px solid ${borderLight}`
      }}>
        <Box sx={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '100vw', height: '100vw', background: isDark ? 'radial-gradient(circle, rgba(13, 148, 136, 0.15) 0%, transparent 60%)' : 'radial-gradient(circle, rgba(13, 148, 136, 0.1) 0%, transparent 60%)', zIndex: 0, filter: 'blur(80px)' }} />
        
        <Container maxWidth="md" sx={{ position: 'relative', zIndex: 1 }}>
          <FadeUp>
            <Typography variant="h2" sx={{ fontWeight: 800, fontSize: { xs: '3rem', md: '5rem' }, mb: 4, letterSpacing: '-2px', lineHeight: 1.1 }}>
              Ready to transform <br/>your <span className="editorial-italic" style={{ color: '#0D9488' }}>medical career</span>?
            </Typography>
            <Typography sx={{ color: textSecondary, fontSize: '1.25rem', mb: 6, maxWidth: 600, mx: 'auto' }}>
              Join MeduVerse today and get access to the world's most advanced clinical simulation platform.
            </Typography>
            <Button onClick={() => navigate('/register')} sx={{ ...primaryButtonSx, fontSize: '1.2rem', px: 6, py: 2 }}>
              Create Free Account
            </Button>
          </FadeUp>
        </Container>
      </Box>

      {/* Minimal Footer */}
      <Box sx={{ py: 6, bgcolor: bgMain, borderTop: `1px solid ${borderLight}` }}>
        <Container maxWidth="lg">
          <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems="center" spacing={2}>
            <Stack direction="row" alignItems="center" spacing={1.5}>
              <Box sx={{ width: 28, height: 28, borderRadius: '8px', background: 'linear-gradient(135deg, #0F766E, #0D9488)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <MonitorHeart sx={{ color: '#FFF', fontSize: 16 }} />
              </Box>
              <Typography sx={{ fontWeight: 700, fontSize: '1.1rem' }}>MeduVerse</Typography>
            </Stack>
            <Typography sx={{ color: textSecondary, fontSize: '0.9rem' }}>
              © {new Date().getFullYear()} MeduVerse. All rights reserved.
            </Typography>
          </Stack>
        </Container>
      </Box>

    </Box>
  );
};

export default LandingPage;
