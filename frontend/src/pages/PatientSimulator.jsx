import { useState, useEffect } from 'react';
import { Box, Card, CardContent, Typography, Grid, Button, TextField, Chip, Avatar, LinearProgress, useTheme, Divider, CircularProgress, Select, MenuItem, FormControl, InputLabel } from '@mui/material';
import { Send, LocalHospital } from '@mui/icons-material';
import { motion } from 'framer-motion';
import api from '../services/api';

const PatientSimulator = () => {
  const [templates, setTemplates] = useState([]);
  const [activeAttempt, setActiveAttempt] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [orderedTests, setOrderedTests] = useState([]);
  const [testInput, setTestInput] = useState('');
  const [showDiagnosis, setShowDiagnosis] = useState(false);
  const [diagnosis, setDiagnosis] = useState('');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [templatesData, activeData] = await Promise.all([
          api.get('/simulator/templates'),
          api.get('/simulator/attempts/active').catch(() => null)
        ]);
        setTemplates(templatesData);
        if (activeData) {
          setActiveAttempt(activeData);
          setMessages(activeData.messages || []);
          setOrderedTests(activeData.ordered_tests || []);
        }
      } catch (err) {
        console.error("Failed to fetch simulator data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const startCase = async (templateId) => {
    setGenerating(true);
    try {
      const res = await api.post(`/simulator/cases/start`, { templateId });
      setActiveAttempt({
        id: res.attemptId,
        public_presentation: res.public_presentation,
        mode: res.public_presentation ? 'template_guided' : 'static_fallback'
      });
      setMessages([{ 
        from: 'system', 
        text: `You are now seeing a patient. Chief complaint: ${res.public_presentation?.chief_complaint || 'Unknown'}` 
      }]);
      setOrderedTests([]); 
      setShowDiagnosis(false); 
      setDiagnosis(''); 
      setReport(null);
    } catch (err) {
      console.error("Failed to start case", err);
    } finally {
      setGenerating(false);
    }
  };

  const sendMessage = async () => {
    if (!input.trim() || !activeAttempt) return;
    const msg = input;
    setMessages((prev) => [...prev, { from: 'doctor', text: msg }]);
    setInput('');
    try {
      const res = await api.post(`/simulator/attempts/${activeAttempt.id}/message`, { message: msg });
      setMessages((prev) => [...prev, { from: 'patient', text: res.response }]);
    } catch (err) {
      console.error("Failed to send message", err);
    }
  };

  const orderTest = async () => {
    if (!testInput.trim() || !activeAttempt) return;
    const test = testInput.trim();
    if (orderedTests.includes(test)) {
        setTestInput('');
        return;
    }
    
    setOrderedTests((prev) => [...prev, test]);
    setTestInput('');
    try {
      const res = await api.post(`/simulator/attempts/${activeAttempt.id}/test`, { test_name: test });
      setMessages((prev) => [...prev, { from: 'system', text: `📋 ${res.test}: ${res.result}` }]);
    } catch (err) {
      console.error("Failed to order test", err);
    }
  };

  const submitDiagnosis = async () => {
    if (!activeAttempt || !diagnosis) return;
    try {
      const res = await api.post(`/simulator/attempts/${activeAttempt.id}/diagnose`, { diagnosis });
      setReport({ 
        accuracy: res.scores.accuracy, 
        history: res.scores.history || 0, 
        investigation: res.scores.investigation || 0, 
        total: res.scores.total, 
        correct: res.is_correct, 
        correctDiagnosis: res.correct_diagnosis,
        feedback: res.feedback
      });
    } catch (err) {
      console.error("Failed to submit diagnosis", err);
    }
  };

  const exitCase = () => {
    setActiveAttempt(null);
    setReport(null);
  };

  if (loading) {
    return <Box sx={{ p: 4, display: 'flex', justifyContent: 'center' }}><CircularProgress /></Box>;
  }

  if (generating) {
    return (
      <Box sx={{ p: 8, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '50vh' }}>
        <CircularProgress size={60} sx={{ mb: 4 }} />
        <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>Generating your patient...</Typography>
        <Typography variant="body1" color="text.secondary">Our AI is instantiating a unique clinical case for you.</Typography>
      </Box>
    );
  }

  if (!activeAttempt) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <Box sx={{ mb: 3 }}>
          <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5 }}>🏥 Agentic Patient Simulator</Typography>
          <Typography variant="body1" color="text.secondary">Practice clinical reasoning with dynamic AI-powered patient role-plays</Typography>
        </Box>
        <Grid container spacing={2.5}>
          <Grid item xs={12}>
            <Card sx={{ borderRadius: '16px', background: isDark ? 'linear-gradient(135deg, #0D47A1, #006064)' : 'linear-gradient(135deg, #1565C0, #00897B)', color: '#fff', mb: 2 }}>
                <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box>
                        <Typography variant="h5" sx={{ fontWeight: 800, mb: 0.5 }}>Surprise Me!</Typography>
                        <Typography variant="body2" sx={{ opacity: 0.85 }}>Get a random patient case generated on the fly.</Typography>
                    </Box>
                    <Button variant="contained" color="secondary" onClick={() => startCase(null)} sx={{ borderRadius: '10px', fontWeight: 700 }}>Start Random Case</Button>
                </CardContent>
            </Card>
          </Grid>
          {templates.map((t, i) => (
            <Grid item xs={12} sm={6} md={4} key={t.id}>
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
                <Card onClick={() => startCase(t.id)} sx={{ cursor: 'pointer', borderRadius: '16px', transition: 'all 0.3s', '&:hover': { transform: 'translateY(-4px)', boxShadow: theme.shadows[4] } }}>
                  <CardContent sx={{ p: 2.5 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                      <Avatar sx={{ width: 48, height: 48, backgroundColor: theme.palette.primary.main, color: '#fff', fontWeight: 700 }}>
                        <LocalHospital />
                      </Avatar>
                      <Box>
                        <Typography variant="h6" sx={{ fontWeight: 700, fontSize: '1rem' }}>{t.disease_category}</Typography>
                        <Typography variant="caption" color="text.secondary">{t.specialty}</Typography>
                      </Box>
                    </Box>
                    <Chip label={`Difficulty: ${t.difficulty}`} size="small" color={t.difficulty === 'hard' ? 'error' : t.difficulty === 'medium' ? 'warning' : 'success'} sx={{ fontSize: '0.7rem' }} />
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>
          ))}
        </Grid>
      </motion.div>
    );
  }

  const pres = activeAttempt.public_presentation || {};
  const demo = pres.demographics || {};
  const vitals = pres.initial_vitals || {};

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
        <Button onClick={exitCase} size="small">← End Case</Button>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>Consultation: {demo.age}y {demo.sex || demo.gender}</Typography>
        {activeAttempt.mode === 'static_fallback' && (
            <Chip label="Offline Bank Mode" size="small" color="warning" sx={{ ml: 2 }} />
        )}
      </Box>
      <Grid container spacing={2}>
        <Grid item xs={12} md={3}>
          <Card sx={{ borderRadius: '16px', mb: 2 }}>
            <CardContent>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>Patient Info</Typography>
              <Typography variant="body2">Age: {demo.age}</Typography>
              <Typography variant="body2">Gender: {demo.sex || demo.gender}</Typography>
              <Typography variant="body2" sx={{ mt: 1 }}><strong>Chief Complaint:</strong> {pres.chief_complaint}</Typography>
              <Divider sx={{ my: 1.5 }} />
              <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>Initial Vitals</Typography>
              {Object.entries(vitals).map(([k, v]) => <Typography key={k} variant="body2">{k.toUpperCase()}: {v}</Typography>)}
            </CardContent>
          </Card>
          
          <Card sx={{ borderRadius: '16px' }}>
            <CardContent>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>Order Test</Typography>
              <Box sx={{ display: 'flex', gap: 1 }}>
                  <TextField size="small" placeholder="e.g. ECG, CBC" value={testInput} onChange={(e) => setTestInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && orderTest()} fullWidth />
                  <Button variant="contained" size="small" onClick={orderTest}>Order</Button>
              </Box>
              <Box sx={{ mt: 2, display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                {orderedTests.map((t) => <Chip key={t} label={t} size="small" color="primary" variant="filled" sx={{ fontSize: '0.7rem' }} />)}
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={report ? 5 : 9}>
          <Card sx={{ borderRadius: '16px', height: 520, display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
              {messages.map((m, i) => (
                <Box key={i} sx={{ display: 'flex', justifyContent: m.from === 'doctor' || m.sender === 'user' ? 'flex-end' : 'flex-start', mb: 1.5 }}>
                  <Box sx={{
                    maxWidth: '80%', p: 1.5, borderRadius: '14px', fontSize: '0.85rem', lineHeight: 1.5,
                    backgroundColor: m.from === 'doctor' || m.sender === 'user' ? theme.palette.primary.main : (m.from === 'system' || m.sender === 'system') ? (isDark ? 'rgba(255,255,255,0.05)' : '#F0F4F8') : (isDark ? 'rgba(255,255,255,0.08)' : '#fff'),
                    color: m.from === 'doctor' || m.sender === 'user' ? '#fff' : theme.palette.text.primary,
                    border: (m.from !== 'doctor' && m.sender !== 'user') ? `1px solid ${theme.palette.divider}` : 'none',
                  }}>
                    {(m.from !== 'doctor' && m.sender !== 'user') && <Typography variant="caption" sx={{ fontWeight: 700, display: 'block', mb: 0.3 }}>{(m.from === 'system' || m.sender === 'system') ? '📋 System' : `🤒 Patient`}</Typography>}
                    {m.text}
                  </Box>
                </Box>
              ))}
            </Box>
            {!showDiagnosis ? (
              <Box sx={{ p: 2, borderTop: `1px solid ${theme.palette.divider}`, display: 'flex', gap: 1 }}>
                <TextField fullWidth size="small" placeholder="Ask the patient a question..." value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && sendMessage()} sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }} />
                <Button variant="contained" onClick={sendMessage} sx={{ borderRadius: '10px', minWidth: 44 }}><Send fontSize="small" /></Button>
                <Button variant="outlined" onClick={() => setShowDiagnosis(true)} sx={{ borderRadius: '10px', whiteSpace: 'nowrap' }}>Enter Diagnosis</Button>
              </Box>
            ) : (
              <Box sx={{ p: 2, borderTop: `1px solid ${theme.palette.divider}`, display: 'flex', gap: 1 }}>
                <TextField fullWidth size="small" placeholder="Enter your diagnosis..." value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }} />
                <Button variant="contained" onClick={submitDiagnosis} color="success" sx={{ borderRadius: '10px' }}>Submit</Button>
              </Box>
            )}
          </Card>
        </Grid>
        {report && (
          <Grid item xs={12} md={4}>
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
              <Card sx={{ borderRadius: '16px' }}>
                <CardContent>
                  <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>📊 Clinical Performance Report</Typography>
                  <Chip label={report.correct ? '✅ Correct Diagnosis' : '❌ Incorrect Diagnosis'} color={report.correct ? 'success' : 'error'} sx={{ mb: 2, fontWeight: 700 }} />
                  <Typography variant="body2" sx={{ mb: 2 }}><strong>Correct Answer:</strong> {report.correctDiagnosis}</Typography>
                  
                  {report.feedback && (
                    <Box sx={{ mt: 2 }}>
                        {report.feedback.explanation && (
                            <Typography variant="body2" sx={{ mb: 2, p: 1.5, backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#F0F4F8', borderRadius: '8px' }}>
                                <strong>AI Feedback:</strong> {report.feedback.explanation}
                            </Typography>
                        )}
                        <Divider sx={{ my: 2 }} />
                        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>Teaching Points</Typography>
                        {report.feedback.teaching_points?.map((tp, idx) => (
                            <Typography key={idx} variant="body2" sx={{ mb: 1 }}>• {tp}</Typography>
                        ))}
                    </Box>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </Grid>
        )}
      </Grid>
    </motion.div>
  );
};

export default PatientSimulator;
