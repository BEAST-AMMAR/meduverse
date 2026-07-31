import { useState, useEffect, useCallback } from 'react';
import { Box, Card, CardContent, Typography, Grid, Button, Chip, LinearProgress, RadioGroup, FormControlLabel, Radio, useTheme, CircularProgress, Alert } from '@mui/material';
import { Timer, CheckCircle, Cancel } from '@mui/icons-material';
import { motion } from 'framer-motion';
import api from '../services/api';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';

const AssessmentCenter = () => {
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isFallback, setIsFallback] = useState(false);
  
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const { refreshProgress } = useApp();
  const { refreshProfile } = useAuth();

  const subjects = ['Cardiovascular', 'Respiratory', 'Neurology', 'Gastrointestinal'];

  useEffect(() => {
    if (selectedSubject && !showResults && timeLeft > 0 && !loading) {
      const timer = setInterval(() => setTimeLeft((t) => { if (t <= 1) { setShowResults(true); return 0; } return t - 1; }), 1000);
      return () => clearInterval(timer);
    }
  }, [selectedSubject, showResults, timeLeft, loading]);

  const startQuiz = async (subject) => {
    setLoading(true);
    try {
      const res = await api.post('/tutor/generate_quiz', { system_name: subject, difficulty: 'medium' });
      setQuestions(res.questions);
      setIsFallback(res.is_fallback || false);
      setSelectedSubject(subject);
      setCurrentQ(0);
      setAnswers({});
      setShowResults(false);
      setTimeLeft(res.questions.length * 60);
    } catch (err) {
      console.error("Failed to generate quiz", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (qId, answer) => setAnswers({ ...answers, [qId]: answer });

  const submit = async () => {
    setShowResults(true);
    // Record activity on backend
    const finalScore = questions.reduce((acc, q) => acc + (answers[q.question] === q.answer ? 1 : 0), 0);
    try {
      await api.post('/progress/record-activity', {
        activity_type: 'quiz',
        subject: selectedSubject,
        score: finalScore,
        total: questions.length
      });
      // Refresh progress and profile to update XP/level/scores everywhere
      await refreshProgress();
      await refreshProfile();
    } catch (err) {
      console.error('Failed to record quiz activity', err);
    }
  };

  const score = questions.reduce((acc, q) => {
    // Depending on data structure. Gemini returns `answer` as exact text string.
    const userAns = answers[q.question];
    return acc + (userAns === q.answer ? 1 : 0);
  }, 0);

  const formatTime = (s) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;

  if (!selectedSubject) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <Box sx={{ mb: 3 }}>
          <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5 }}>📝 Assessment Center</Typography>
          <Typography variant="body1" color="text.secondary">Test your knowledge with adaptive quizzes and exams</Typography>
        </Box>
        {loading ? (
          <Box sx={{ p: 4, display: 'flex', justifyContent: 'center' }}><CircularProgress /></Box>
        ) : (
          <Grid container spacing={2.5}>
            {subjects.map((s, i) => (
              <Grid item xs={12} sm={6} md={3} key={s}>
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
                  <Card onClick={() => startQuiz(s)} sx={{ cursor: 'pointer', borderRadius: '16px', textAlign: 'center', transition: 'all 0.3s', '&:hover': { transform: 'translateY(-6px)', boxShadow: theme.shadows[4] } }}>
                    <CardContent sx={{ p: 3 }}>
                      <Typography sx={{ fontSize: '2.5rem', mb: 1 }}>{['🫀', '🫁', '🧠', '🔬'][i]}</Typography>
                      <Typography variant="h6" sx={{ fontWeight: 700, textTransform: 'capitalize' }}>{s}</Typography>
                    </CardContent>
                  </Card>
                </motion.div>
              </Grid>
            ))}
          </Grid>
        )}
      </motion.div>
    );
  }

  if (showResults) {
    const pct = Math.round((score / questions.length) * 100);
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <Card sx={{ borderRadius: '16px', maxWidth: 700, mx: 'auto' }}>
          <CardContent sx={{ p: 4, textAlign: 'center' }}>
            <Typography sx={{ fontSize: '4rem', mb: 1 }}>{pct >= 80 ? '🏆' : pct >= 60 ? '👍' : '📚'}</Typography>
            <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>Assessment Complete!</Typography>
            <Typography variant="h2" sx={{ fontWeight: 800, color: pct >= 80 ? '#2E7D32' : pct >= 60 ? '#ED6C02' : '#D32F2F', mb: 2 }}>{pct}%</Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>{score}/{questions.length} correct · {selectedSubject}</Typography>
            <Grid container spacing={2} sx={{ mb: 3 }}>
              {questions.map((q, idx) => {
                const userAns = answers[q.question];
                const isCorrect = userAns === q.answer;
                return (
                  <Grid item xs={12} key={idx}>
                    <Card variant="outlined" sx={{ borderRadius: '12px', textAlign: 'left', borderColor: isCorrect ? '#2E7D32' : '#D32F2F' }}>
                      <CardContent sx={{ p: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>{isCorrect ? <CheckCircle sx={{ color: '#2E7D32', mt: 0.3 }} /> : <Cancel sx={{ color: '#D32F2F', mt: 0.3 }} />}
                          <Box><Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>{q.question}</Typography>
                          <Typography variant="caption" sx={{ display: 'block', mb: 0.5 }}>Your Answer: {userAns || 'None'}</Typography>
                          {!isCorrect && <Typography variant="caption" color="success.main" sx={{ display: 'block', mb: 0.5 }}>Correct Answer: {q.answer}</Typography>}
                          <Typography variant="caption" color="text.secondary">{q.rationale}</Typography></Box>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                );
              })}
            </Grid>
            <Button variant="contained" onClick={() => { setSelectedSubject(null); setQuestions([]); }} sx={{ borderRadius: '10px' }}>Back to Assessments</Button>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  const q = questions[currentQ];
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <Card sx={{ borderRadius: '16px', maxWidth: 750, mx: 'auto' }}>
        <CardContent sx={{ p: 3 }}>
          {/* Header */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Chip label={`Question ${currentQ + 1} / ${questions.length}`} sx={{ fontWeight: 700 }} />
            <Chip icon={<Timer />} label={formatTime(timeLeft)} color={timeLeft < 60 ? 'error' : 'default'} sx={{ fontWeight: 700 }} />
          </Box>
          <LinearProgress variant="determinate" value={((currentQ + 1) / questions.length) * 100} sx={{ height: 6, borderRadius: 3, mb: 3 }} />

          {isFallback && (
            <Alert severity="warning" sx={{ mb: 3 }}>
              AI generation is currently offline. Using the offline fallback question bank.
            </Alert>
          )}

          {/* Question */}
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>{q.question}</Typography>

          <RadioGroup value={answers[q.question] || ''} onChange={(e) => handleAnswer(q.question, e.target.value)}>
            {q.options.map((opt, i) => (
              <FormControlLabel key={i} value={opt} control={<Radio />} label={opt} sx={{
                mb: 1, borderRadius: '10px', mx: 0, px: 2, py: 0.5,
                backgroundColor: answers[q.question] === opt ? (isDark ? 'rgba(66,165,245,0.1)' : 'rgba(21,101,192,0.06)') : 'transparent',
                border: `1px solid ${answers[q.question] === opt ? theme.palette.primary.main : theme.palette.divider}`,
                transition: 'all 0.2s',
              }} />
            ))}
          </RadioGroup>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
            <Button variant="outlined" disabled={currentQ === 0} onClick={() => setCurrentQ(currentQ - 1)} sx={{ borderRadius: '10px' }}>Previous</Button>
            {currentQ < questions.length - 1 ? <Button variant="contained" onClick={() => setCurrentQ(currentQ + 1)} sx={{ borderRadius: '10px' }}>Next</Button> : <Button variant="contained" color="success" onClick={submit} sx={{ borderRadius: '10px' }}>Submit</Button>}
          </Box>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default AssessmentCenter;
