import { useState, useEffect } from 'react';
import { Box, Card, CardContent, Typography, Grid, Chip, Tabs, Tab, List, ListItemButton, ListItemText, Divider, Avatar, useTheme, Button, CircularProgress, Accordion, AccordionSummary, AccordionDetails, FormControlLabel, Checkbox } from '@mui/material';
import { ArrowBack, ViewInAr, TouchApp, ThreeDRotation, ExpandMore } from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { learningModes } from '../data/anatomyData';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import HumanBodySilhouette from '../components/anatomy/HumanBodySilhouette';
import OrganModel3D from '../components/anatomy/OrganModel3D';
import AnatomyModelViewer from '../components/anatomy3d/AnatomyModelViewer';

const AnatomyExplorer = () => {
  const [systemsData, setSystemsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSystem, setSelectedSystem] = useState(null);
  const [selectedOrgan, setSelectedOrgan] = useState(null);
  const [mode, setMode] = useState('exploration');
  const [detailTab, setDetailTab] = useState(0);
  const [viewMode, setViewMode] = useState('body'); // 'body' = silhouette, 'cards' = card grid

  // Quiz Mode States
  const [quizStep, setQuizStep] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [isLoadingQuiz, setIsLoadingQuiz] = useState(false);
  const [quizDifficulty, setQuizDifficulty] = useState('medium');

  const { currentUser } = useAuth();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const fetchQuizQuestions = async (systemName, difficultyLevel = quizDifficulty) => {
    setIsLoadingQuiz(true);
    setQuizQuestions([]);
    setQuizStep(0);
    setQuizScore(0);
    setShowAnswer(false);
    try {
      const data = await api.post('/tutor/generate_quiz', { system_name: systemName, difficulty: difficultyLevel });
      if (data.questions) {
        setQuizQuestions(data.questions);
      }
    } catch (error) {
      console.error('Failed to generate quiz:', error);
    } finally {
      setIsLoadingQuiz(false);
    }
  };

  useEffect(() => {
    const fetchSystems = async () => {
      try {
        const data = await api.get('/anatomy/systems');
        setSystemsData(data);
      } catch (err) {
        console.error("Failed to fetch anatomy data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchSystems();
  }, []);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  /* ────────────────── SYSTEM DETAIL VIEW ────────────────── */
  if (selectedSystem) {
    const system = systemsData.find((s) => s.id === selectedSystem);
    
    if (!system) {
      return (
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
          <Typography variant="h5" color="error" sx={{ mb: 2 }}>System Data Not Found</Typography>
          <Button variant="contained" onClick={() => setSelectedSystem(null)}>Back to Overview</Button>
        </Box>
      );
    }

    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <Box sx={{ mb: 3 }}>
          <Button
            startIcon={<ArrowBack />}
            onClick={() => { setSelectedSystem(null); setSelectedOrgan(null); setQuizQuestions([]); }}
            sx={{
              color: isDark ? '#94A3B8' : '#64748B',
              fontWeight: 600,
              textTransform: 'none',
              '&:hover': { background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }
            }}
          >
            Back to Systems
          </Button>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 4 }}>
          <Typography variant="h3" sx={{ fontWeight: 800, fontFamily: 'Playfair Display, serif', fontStyle: 'italic', color: isDark ? '#FFF' : '#0F172A' }}>
            {system.icon} {system.name}
          </Typography>
        </Box>
        {/* Mode selector */}
        <Box sx={{ display: 'flex', gap: 1.5, mb: 4, flexWrap: 'wrap' }}>
          {learningModes.map((m) => (
            <Chip key={m.id} label={`${m.icon} ${m.name}`} onClick={() => {
              setMode(m.id);
              if (m.id === 'quiz') {
                setQuizQuestions([]);
                setQuizStep(0);
                setQuizScore(0);
                setShowAnswer(false);
              }
            }}
              variant={mode === m.id ? 'filled' : 'outlined'}
              color={mode === m.id ? 'primary' : 'default'}
              sx={{ fontWeight: 700, py: 2.5, px: 1, borderRadius: '12px', fontSize: '0.9rem' }}
            />
          ))}
        </Box>
        <Grid container spacing={3}>
          {/* Interactive 3D Model Viewer */}
          <Grid size={{ xs: 12, md: 5 }}>
            <Card sx={{
              borderRadius: '16px', height: 560, display: 'flex', flexDirection: 'column',
              background: isDark
                ? 'linear-gradient(135deg, #0D2137 0%, #1A1A2E 50%, #16213E 100%)'
                : `linear-gradient(135deg, ${system.color}40, #ffffff, ${system.color}20)`,
              position: 'relative', overflow: 'hidden',
              border: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'}`,
              boxShadow: isDark
                ? '0 20px 60px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.05)'
                : '0 20px 60px rgba(0,0,0,0.08), inset 0 1px 0 rgba(255,255,255,0.8)',
            }}>
              {/* 3D Model Header */}
              <Box sx={{
                px: 2, py: 1.5,
                display: 'flex', alignItems: 'center', gap: 1,
                bgcolor: isDark ? 'rgba(0,0,0,0.3)' : 'rgba(255,255,255,0.7)',
                backdropFilter: 'blur(10px)',
                borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'}`,
              }}>
                <ViewInAr sx={{ fontSize: 18, color: system.accentColor }} />
                <Typography variant="caption" sx={{ fontWeight: 700, fontSize: '0.75rem', color: isDark ? '#E2E8F0' : '#334155', letterSpacing: '0.5px' }}>
                  INTERACTIVE 3D MODEL
                </Typography>
                <Box sx={{ flexGrow: 1 }} />
                <Box sx={{
                  width: 8, height: 8, borderRadius: '50%',
                  bgcolor: '#4ade80',
                  boxShadow: '0 0 6px rgba(74,222,128,0.6)',
                  animation: 'pulse 2s infinite',
                }} />
              </Box>

              {/* 3D Sketchfab Viewer */}
              <Box sx={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
                <OrganModel3D
                  systemId={selectedSystem}
                  isDark={isDark}
                />
              </Box>

              {/* Controls hint */}
              <Box sx={{
                px: 2, py: 1.5, textAlign: 'center',
                bgcolor: isDark ? 'rgba(0,0,0,0.4)' : 'rgba(255,255,255,0.8)',
                backdropFilter: 'blur(10px)',
                borderTop: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'}`,
                display: 'flex', justifyContent: 'center', gap: 3,
              }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <ThreeDRotation sx={{ fontSize: 14, color: isDark ? '#64748B' : '#94A3B8' }} />
                  <Typography variant="caption" sx={{ fontSize: '0.7rem', fontWeight: 600, color: isDark ? '#94A3B8' : '#64748B' }}>
                    Drag to rotate
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Typography variant="caption" sx={{ fontSize: '0.7rem', fontWeight: 600, color: isDark ? '#94A3B8' : '#64748B' }}>
                    🔍 Scroll to zoom
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <TouchApp sx={{ fontSize: 14, color: isDark ? '#64748B' : '#94A3B8' }} />
                  <Typography variant="caption" sx={{ fontSize: '0.7rem', fontWeight: 600, color: isDark ? '#94A3B8' : '#64748B' }}>
                    Click to select
                  </Typography>
                </Box>
              </Box>
            </Card>
          </Grid>

          {/* Dynamic Right Panel */}
          <Grid size={{ xs: 12, md: 7 }}>
            <Card sx={{
              borderRadius: '16px', minHeight: 560, height: '100%',
              border: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'}`,
              boxShadow: isDark ? '0 10px 40px rgba(0,0,0,0.3)' : '0 10px 40px rgba(0,0,0,0.05)',
            }}>
              <CardContent sx={{ p: 3 }}>

                {/* EXPLORATION MODE */}
                {mode === 'exploration' && (
                  <>
                    <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Organs & Structures</Typography>
                    <List disablePadding>
                      {system.organs.map((organ, idx) => (
                        <Box key={organ.name}>
                          <ListItemButton onClick={() => { setSelectedOrgan(selectedOrgan === idx ? null : idx); setDetailTab(0); }} sx={{ borderRadius: '10px', mb: 0.5, backgroundColor: selectedOrgan === idx ? (isDark ? 'rgba(66,165,245,0.1)' : 'rgba(21,101,192,0.06)') : 'transparent' }}>
                            <Avatar sx={{ mr: 2, background: system.accentColor, width: 36, height: 36, fontSize: '0.8rem' }}>{organ.name.charAt(0)}</Avatar>
                            <ListItemText primary={organ.name} secondary={organ.function} primaryTypographyProps={{ fontWeight: 600, fontSize: '0.9rem' }} secondaryTypographyProps={{ fontSize: '0.8rem' }} />
                          </ListItemButton>
                          <AnimatePresence>
                            {selectedOrgan === idx && (
                              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                                <Box sx={{ ml: 7, mb: 2, p: 2, borderRadius: '12px', backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : '#F8FAFC', border: `1px solid ${theme.palette.divider}` }}>
                                  <Tabs value={detailTab} onChange={(_, v) => setDetailTab(v)} variant="scrollable" scrollButtons="auto" sx={{ mb: 2, '& .MuiTab-root': { textTransform: 'none', fontWeight: 600, fontSize: '0.8rem', minHeight: 36 } }}>
                                    <Tab label="Anatomy" /><Tab label="Blood Supply" /><Tab label="Innervation" /><Tab label="Histology" /><Tab label="Diseases" /><Tab label="Cases" />
                                  </Tabs>
                                  {detailTab === 0 && <Typography variant="body2">{organ.function}. <strong>Clinical:</strong> {organ.clinicalImportance}</Typography>}
                                  {detailTab === 1 && <Typography variant="body2">{organ.bloodSupply}</Typography>}
                                  {detailTab === 2 && <Typography variant="body2">{organ.innervation}</Typography>}
                                  {detailTab === 3 && <Typography variant="body2">{organ.histology}</Typography>}
                                  {detailTab === 4 && <Box>{organ.diseases.map((d) => <Chip key={d} label={d} size="small" sx={{ mr: 0.5, mb: 0.5 }} />)}</Box>}
                                  {detailTab === 5 && <Box>{organ.cases.map((c) => <Typography key={c} variant="body2">📋 {c}</Typography>)}</Box>}
                                </Box>
                              </motion.div>
                            )}
                          </AnimatePresence>
                          {idx < system.organs.length - 1 && <Divider />}
                        </Box>
                      ))}
                    </List>
                  </>
                )}

                {/* QUIZ MODE */}
                {mode === 'quiz' && (
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>{system.name} Quiz</Typography>
                    
                    {quizQuestions.length === 0 && !isLoadingQuiz && (
                      <Box sx={{ p: 4, bgcolor: isDark ? 'rgba(255,255,255,0.05)' : '#F8FAFC', borderRadius: '12px', textAlign: 'center' }}>
                        <Typography variant="h6" sx={{ mb: 2 }}>Generate AI Quiz</Typography>
                        <Typography variant="body2" sx={{ mb: 3, color: 'text.secondary' }}>Test your knowledge with an AI-generated quiz tailored to your level.</Typography>
                        
                        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', mb: 4, flexWrap: 'wrap' }}>
                          {['easy', 'medium', 'hard', 'expert'].map((level) => (
                            <Chip 
                              key={level} 
                              label={level.charAt(0).toUpperCase() + level.slice(1)} 
                              onClick={() => setQuizDifficulty(level)}
                              variant={quizDifficulty === level ? 'filled' : 'outlined'}
                              color={
                                level === 'easy' ? 'success' : 
                                level === 'medium' ? 'info' : 
                                level === 'hard' ? 'warning' : 'error'
                              }
                              sx={{ px: 2, py: 2.5, fontSize: '0.9rem', fontWeight: quizDifficulty === level ? 800 : 500 }}
                            />
                          ))}
                        </Box>
                        
                        <Button 
                          variant="contained" 
                          size="large"
                          onClick={() => fetchQuizQuestions(system.name, quizDifficulty)}
                          sx={{ px: 4, py: 1.5, borderRadius: '8px', fontWeight: 700 }}
                        >
                          Generate {quizDifficulty.charAt(0).toUpperCase() + quizDifficulty.slice(1)} Quiz
                        </Button>
                      </Box>
                    )}

                    {isLoadingQuiz ? (
                      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', p: 6, bgcolor: isDark ? 'rgba(255,255,255,0.02)' : '#F8FAFC', borderRadius: '12px' }}>
                        <CircularProgress sx={{ mb: 3 }} />
                        <Typography variant="body1" sx={{ fontWeight: 600 }}>Generating AI Quiz...</Typography>
                        <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1 }}>Crafting {quizDifficulty} questions for the {system.name}</Typography>
                      </Box>
                    ) : quizQuestions.length > 0 && quizStep < quizQuestions.length ? (
                      <Box sx={{ p: 4, bgcolor: isDark ? 'rgba(255,255,255,0.03)' : '#fff', border: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'}`, borderRadius: '16px', boxShadow: isDark ? 'none' : '0 10px 30px rgba(0,0,0,0.05)' }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                          <Typography variant="subtitle2" sx={{ color: system.accentColor, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1 }}>
                            Question {quizStep + 1} of {quizQuestions.length}
                          </Typography>
                          <Chip size="small" label={quizQuestions[quizStep].difficulty?.toUpperCase() || quizDifficulty.toUpperCase()} color={quizDifficulty === 'easy' ? 'success' : quizDifficulty === 'medium' ? 'info' : quizDifficulty === 'hard' ? 'warning' : 'error'} variant="outlined" sx={{ fontWeight: 700 }} />
                        </Box>
                        
                        <Typography variant="h5" sx={{ mb: 4, fontWeight: 600, lineHeight: 1.4 }}>{quizQuestions[quizStep].question}</Typography>
                        
                        <Grid container spacing={2}>
                          {quizQuestions[quizStep].options.map((opt) => {
                            const isCorrect = opt === quizQuestions[quizStep].answer;
                            return (
                              <Grid size={{ xs: 12 }} key={opt}>
                                <Button
                                  variant="outlined"
                                  fullWidth
                                  disabled={showAnswer}
                                  onClick={() => {
                                    setShowAnswer(true);
                                    if (isCorrect) setQuizScore(s => s + 1);
                                  }}
                                  sx={{
                                    justifyContent: 'flex-start', textTransform: 'none', py: 2, px: 3, textAlign: 'left',
                                    borderRadius: '12px', fontSize: '1rem',
                                    borderWidth: '2px',
                                    borderColor: showAnswer ? (isCorrect ? '#4CAF50' : 'rgba(244,67,54,0.3)') : (isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'),
                                    bgcolor: showAnswer ? (isCorrect ? 'rgba(76,175,80,0.1)' : 'transparent') : 'transparent',
                                    color: showAnswer ? (isCorrect ? '#4CAF50' : (isDark ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)')) : 'inherit',
                                    '&:hover': {
                                      borderWidth: '2px',
                                      borderColor: showAnswer ? undefined : system.accentColor,
                                      bgcolor: showAnswer ? undefined : `${system.accentColor}10`
                                    }
                                  }}
                                >
                                  {opt}
                                </Button>
                              </Grid>
                            );
                          })}
                        </Grid>
                        {showAnswer && (
                          <Box sx={{ mt: 4, p: 3, bgcolor: isDark ? 'rgba(76,175,80,0.1)' : '#E8F5E9', borderLeft: '4px solid #4CAF50', borderRadius: '0 12px 12px 0' }}>
                            <Typography variant="subtitle2" sx={{ color: '#4CAF50', fontWeight: 800, mb: 1, textTransform: 'uppercase', letterSpacing: 1 }}>EXPLANATION</Typography>
                            <Typography variant="body1" sx={{ lineHeight: 1.6, color: isDark ? '#E2E8F0' : '#1E293B' }}>{quizQuestions[quizStep].rationale}</Typography>
                            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
                              <Button variant="contained" size="large" sx={{ fontWeight: 700, px: 4, borderRadius: '8px' }} onClick={() => {
                                setQuizStep(s => s + 1);
                                setShowAnswer(false);
                              }}>
                                {quizStep === quizQuestions.length - 1 ? 'See Results' : 'Next Question'}
                              </Button>
                            </Box>
                          </Box>
                        )}
                      </Box>
                    ) : quizQuestions.length > 0 ? (
                      <Box sx={{ p: 6, textAlign: 'center', bgcolor: isDark ? 'rgba(255,255,255,0.03)' : '#fff', border: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'}`, borderRadius: '16px', boxShadow: isDark ? 'none' : '0 10px 30px rgba(0,0,0,0.05)' }}>
                        <Typography variant="h3" sx={{ mb: 2 }}>🎉</Typography>
                        <Typography variant="h4" sx={{ mb: 2, fontWeight: 800 }}>Quiz Complete!</Typography>
                        <Typography variant="h6" sx={{ color: 'text.secondary', mb: 4 }}>
                          You scored <span style={{ color: system.accentColor, fontWeight: 800, fontSize: '1.5rem' }}>{quizScore}</span> out of {quizQuestions.length}
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
                          <Button variant="outlined" size="large" sx={{ borderRadius: '8px', fontWeight: 700 }} onClick={() => { setQuizStep(0); setQuizScore(0); setShowAnswer(false); }}>Retry Same Quiz</Button>
                          <Button variant="contained" size="large" sx={{ borderRadius: '8px', fontWeight: 700 }} onClick={() => { setQuizQuestions([]); }}>Try Another Difficulty</Button>
                        </Box>
                      </Box>
                    ) : null}
                  </Box>
                )}

                {/* LABEL MODE */}
                {mode === 'label' && (
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Structure Identification Checklist</Typography>
                    <Box sx={{ p: 3, bgcolor: isDark ? 'rgba(255,255,255,0.05)' : '#F8FAFC', borderRadius: '12px' }}>
                      <Typography variant="body1" sx={{ mb: 3 }}>
                        Use the 3D model on the left to locate the following anatomical structures. Click to expand for anatomical hints.
                      </Typography>
                      <Grid container spacing={2}>
                        {system.organs.map((o, idx) => (
                          <Grid size={{ xs: 12 }} key={o.name}>
                            <Accordion sx={{ 
                              bgcolor: isDark ? 'rgba(255,255,255,0.02)' : '#fff',
                              border: `1px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}`,
                              boxShadow: 'none',
                              '&:before': { display: 'none' },
                              borderRadius: '8px !important'
                            }}>
                              <AccordionSummary expandIcon={<ExpandMore />} sx={{ px: 3, py: 1 }}>
                                <FormControlLabel
                                  onClick={(e) => e.stopPropagation()}
                                  onFocus={(e) => e.stopPropagation()}
                                  control={<Checkbox color="primary" />}
                                  label={
                                    <Typography sx={{ fontWeight: 700, fontSize: '1.1rem', color: isDark ? '#E2E8F0' : '#1E293B' }}>
                                      {idx + 1}. {o.name}
                                    </Typography>
                                  }
                                />
                              </AccordionSummary>
                              <AccordionDetails sx={{ px: 3, pb: 3, pt: 0 }}>
                                <Divider sx={{ mb: 2, borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' }} />
                                <Grid container spacing={2}>
                                  <Grid size={{ xs: 12, sm: 6 }}>
                                    <Typography variant="subtitle2" sx={{ color: system.accentColor, fontWeight: 800, textTransform: 'uppercase', fontSize: '0.75rem', mb: 0.5 }}>Function</Typography>
                                    <Typography variant="body2">{o.function}</Typography>
                                  </Grid>
                                  <Grid size={{ xs: 12, sm: 6 }}>
                                    <Typography variant="subtitle2" sx={{ color: system.accentColor, fontWeight: 800, textTransform: 'uppercase', fontSize: '0.75rem', mb: 0.5 }}>Blood Supply</Typography>
                                    <Typography variant="body2">{o.bloodSupply}</Typography>
                                  </Grid>
                                  <Grid size={{ xs: 12, sm: 6 }}>
                                    <Typography variant="subtitle2" sx={{ color: system.accentColor, fontWeight: 800, textTransform: 'uppercase', fontSize: '0.75rem', mb: 0.5 }}>Innervation</Typography>
                                    <Typography variant="body2">{o.innervation}</Typography>
                                  </Grid>
                                  <Grid size={{ xs: 12, sm: 6 }}>
                                    <Typography variant="subtitle2" sx={{ color: system.accentColor, fontWeight: 800, textTransform: 'uppercase', fontSize: '0.75rem', mb: 0.5 }}>Histology</Typography>
                                    <Typography variant="body2">{o.histology}</Typography>
                                  </Grid>
                                </Grid>
                              </AccordionDetails>
                            </Accordion>
                          </Grid>
                        ))}
                      </Grid>
                    </Box>
                  </Box>
                )}

              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </motion.div>
    );
  }

  /* ────────────────── SYSTEM OVERVIEW (HOME) ────────────────── */
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      {/* Hero Section */}
      <Box sx={{ mb: 5 }}>
        <Typography variant="h3" sx={{
          fontWeight: 800, mb: 1,
          fontFamily: 'Playfair Display, serif', fontStyle: 'italic',
          letterSpacing: '-0.5px',
          color: isDark ? '#FFF' : '#0F172A',
          background: isDark
            ? 'linear-gradient(135deg, #fff, #94A3B8)'
            : 'linear-gradient(135deg, #0F172A, #334155)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}>
          🫀 3D Human Anatomy Explorer
        </Typography>
        <Typography variant="body1" sx={{ color: isDark ? '#94A3B8' : '#64748B', fontSize: '1.1rem' }}>
          Explore human body systems with interactive 3D models and clinical correlations
        </Typography>
      </Box>

      {/* View Mode Toggle */}
      <Box sx={{ display: 'flex', gap: 1, mb: 4 }}>
        <Chip
          label="🧍 Body View"
          onClick={() => setViewMode('body')}
          variant={viewMode === 'body' ? 'filled' : 'outlined'}
          color={viewMode === 'body' ? 'primary' : 'default'}
          sx={{ fontWeight: 700, py: 2.5, px: 1, borderRadius: '12px', fontSize: '0.9rem' }}
        />
        <Chip
          label="📋 Card View"
          onClick={() => setViewMode('cards')}
          variant={viewMode === 'cards' ? 'filled' : 'outlined'}
          color={viewMode === 'cards' ? 'primary' : 'default'}
          sx={{ fontWeight: 700, py: 2.5, px: 1, borderRadius: '12px', fontSize: '0.9rem' }}
        />
        <Chip
          label="📚 3D Library"
          onClick={() => setViewMode('library')}
          variant={viewMode === 'library' ? 'filled' : 'outlined'}
          color={viewMode === 'library' ? 'primary' : 'default'}
          sx={{ fontWeight: 700, py: 2.5, px: 1, borderRadius: '12px', fontSize: '0.9rem' }}
        />
      </Box>

      {viewMode === 'library' ? (
        <AnatomyModelViewer />
      ) : viewMode === 'body' ? (
        /* ── INTERACTIVE BODY VIEW ── */
        <Grid container spacing={4}>
          {/* Human Body Silhouette */}
          <Grid size={{ xs: 12, md: 5 }}>
            <Card sx={{
              borderRadius: '24px', height: 600,
              display: 'flex', flexDirection: 'column',
              background: isDark
                ? 'linear-gradient(180deg, #0D1B2A 0%, #1B2838 50%, #0D1B2A 100%)'
                : 'linear-gradient(180deg, #F8FAFC 0%, #EFF6FF 50%, #F8FAFC 100%)',
              border: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'}`,
              boxShadow: isDark
                ? '0 20px 60px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.05)'
                : '0 20px 60px rgba(0,0,0,0.06), inset 0 1px 0 rgba(255,255,255,0.8)',
              overflow: 'hidden',
              position: 'relative',
            }}>
              {/* Background decoration */}
              <Box sx={{
                position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                background: isDark
                  ? 'radial-gradient(circle at 50% 30%, rgba(79,195,247,0.05) 0%, transparent 60%)'
                  : 'radial-gradient(circle at 50% 30%, rgba(21,101,192,0.05) 0%, transparent 60%)',
                pointerEvents: 'none',
              }} />

              {/* Header */}
              <Box sx={{
                px: 2.5, py: 1.5,
                bgcolor: isDark ? 'rgba(0,0,0,0.3)' : 'rgba(255,255,255,0.7)',
                backdropFilter: 'blur(10px)',
                borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'}`,
                display: 'flex', alignItems: 'center', gap: 1,
              }}>
                <Box sx={{
                  width: 32, height: 32, borderRadius: '8px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: 'linear-gradient(135deg, #1565C0, #42A5F5)',
                  fontSize: '0.9rem',
                }}>🧍</Box>
                <Box>
                  <Typography variant="caption" sx={{ fontWeight: 800, fontSize: '0.75rem', color: isDark ? '#E2E8F0' : '#334155', letterSpacing: '0.5px', display: 'block', lineHeight: 1.2 }}>
                    INTERACTIVE BODY MAP
                  </Typography>
                  <Typography variant="caption" sx={{ fontSize: '0.65rem', color: isDark ? '#64748B' : '#94A3B8' }}>
                    Hover & click to explore systems
                  </Typography>
                </Box>
              </Box>

              {/* Body Silhouette */}
              <Box sx={{ flex: 1, position: 'relative' }}>
                <HumanBodySilhouette
                  onSystemSelect={(id) => setSelectedSystem(id)}
                  selectedSystem={null}
                  isDark={isDark}
                />
              </Box>
            </Card>
          </Grid>

          {/* System Cards Grid */}
          <Grid size={{ xs: 12, md: 7 }}>
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 2 }}>
              {systemsData.map((system, idx) => (
                <motion.div key={system.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.05 }}>
                  <Card onClick={() => setSelectedSystem(system.id)} sx={{
                    cursor: 'pointer', borderRadius: '16px',
                    bgcolor: isDark ? '#111827' : '#FFFFFF',
                    border: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'}`,
                    boxShadow: isDark ? '0 4px 20px rgba(0,0,0,0.3)' : '0 4px 20px rgba(0,0,0,0.04)',
                    transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: isDark
                        ? `0 12px 40px rgba(0,0,0,0.5), 0 0 0 1px ${system.accentColor}30`
                        : `0 12px 40px rgba(0,0,0,0.1), 0 0 0 1px ${system.accentColor}30`,
                    }
                  }}>
                    <CardContent sx={{ p: 2.5 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
                        <Avatar sx={{ width: 42, height: 42, borderRadius: '12px', background: `linear-gradient(135deg, ${system.accentColor}, ${system.accentColor}88)`, fontSize: '1.3rem' }}>{system.icon}</Avatar>
                        <Box>
                          <Typography variant="subtitle1" sx={{ fontWeight: 800, fontSize: '0.95rem', color: isDark ? '#FFF' : '#0F172A', lineHeight: 1.2 }}>{system.name}</Typography>
                          <Typography variant="caption" sx={{ color: isDark ? '#94A3B8' : '#64748B', fontWeight: 600, fontSize: '0.7rem' }}>{system.organCount}+ structures</Typography>
                        </Box>
                      </Box>
                      <Typography variant="body2" sx={{ color: isDark ? '#94A3B8' : '#64748B', fontSize: '0.8rem', lineHeight: 1.5 }}>{system.description}</Typography>
                      <Box sx={{ mt: 1.5, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <ViewInAr sx={{ fontSize: 14, color: system.accentColor }} />
                        <Typography variant="caption" sx={{ color: system.accentColor, fontWeight: 700, fontSize: '0.7rem' }}>
                          3D Model Available
                        </Typography>
                      </Box>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </Box>
          </Grid>
        </Grid>
      ) : (
        /* ── CARD GRID VIEW ── */
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 3 }}>
          {systemsData.map((system, idx) => (
            <motion.div key={system.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.05 }} style={{ height: '100%' }}>
              <Card onClick={() => setSelectedSystem(system.id)} sx={{
                height: '100%',
                display: 'flex', flexDirection: 'column',
                cursor: 'pointer', borderRadius: '24px',
                bgcolor: isDark ? '#111827' : '#FFFFFF',
                border: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'}`,
                boxShadow: isDark ? '0 10px 40px rgba(0,0,0,0.5)' : '0 10px 40px rgba(0,0,0,0.03)',
                transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-6px)' }
              }}>
                {/* 3D Preview Header */}
                <Box sx={{
                  height: 160,
                  background: isDark
                    ? `linear-gradient(135deg, ${system.accentColor}15, #0D1B2A, ${system.accentColor}10)`
                    : `linear-gradient(135deg, ${system.color}, #fff, ${system.color}80)`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  borderRadius: '24px 24px 0 0',
                  position: 'relative',
                  overflow: 'hidden',
                }}>
                  <Box sx={{
                    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                    background: `radial-gradient(circle at 50% 50%, ${system.accentColor}20 0%, transparent 70%)`,
                  }} />
                  <Typography sx={{ fontSize: '4rem', filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.2))' }}>
                    {system.icon}
                  </Typography>
                  <Box sx={{
                    position: 'absolute', bottom: 8, right: 12,
                    display: 'flex', alignItems: 'center', gap: 0.5,
                    px: 1, py: 0.3, borderRadius: '6px',
                    bgcolor: isDark ? 'rgba(0,0,0,0.4)' : 'rgba(255,255,255,0.8)',
                    backdropFilter: 'blur(8px)',
                  }}>
                    <ViewInAr sx={{ fontSize: 12, color: system.accentColor }} />
                    <Typography variant="caption" sx={{ fontSize: '0.65rem', fontWeight: 700, color: system.accentColor }}>
                      3D
                    </Typography>
                  </Box>
                </Box>
                <CardContent sx={{ p: 3, flexGrow: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                    <Avatar sx={{ width: 56, height: 56, borderRadius: '16px', background: `linear-gradient(135deg, ${system.accentColor}, ${system.accentColor}88)`, fontSize: '1.8rem' }}>{system.icon}</Avatar>
                    <Box>
                      <Typography variant="h6" sx={{ fontWeight: 800, fontSize: '1.1rem', color: isDark ? '#FFF' : '#0F172A' }}>{system.name}</Typography>
                      <Typography variant="caption" sx={{ color: isDark ? '#94A3B8' : '#64748B', fontWeight: 600 }}>{system.organCount}+ structures</Typography>
                    </Box>
                  </Box>
                  <Typography variant="body2" sx={{ color: isDark ? '#94A3B8' : '#64748B', fontSize: '0.85rem', lineHeight: 1.6 }}>{system.description}</Typography>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </Box>
      )}
    </motion.div>
  );
};

export default AnatomyExplorer;
