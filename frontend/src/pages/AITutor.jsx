import { useState, useRef, useEffect } from 'react';
import api from '../services/api';
import { Box, Card, TextField, IconButton, Typography, Chip, useTheme, Avatar } from '@mui/material';
import { Send, Mic, SmartToy } from '@mui/icons-material';
import { motion } from 'framer-motion';
import { quickActions } from '../data/tutorResponses';

const AITutor = () => {
  const [messages, setMessages] = useState([{ from: 'ai', text: "Hello! I'm your AI Medical Tutor. I can explain concepts, generate mnemonics, create flashcards, and quiz you on any medical topic. What would you like to learn today?", type: 'greeting' }]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatRef = useRef(null);
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  useEffect(() => { chatRef.current?.scrollTo(0, chatRef.current.scrollHeight); }, [messages, isTyping]);

  const sendMessage = async (text) => {
    const msg = text || input;
    if (!msg.trim()) return;
    setMessages((prev) => [...prev, { from: 'user', text: msg }]);
    setInput('');
    setIsTyping(true);
    
    try {
      const data = await api.post('/tutor/ask', { message: msg });
      if (data.is_fallback) {
        setMessages((prev) => [...prev, { from: 'system', text: '⚠️ AI Service Unavailable. Using offline fallback responses.', type: 'warning' }]);
      }
      setMessages((prev) => [...prev, { from: 'ai', text: data.response, type: data.type }]);
    } catch (error) {
      console.error("Failed to fetch from tutor API", error);
      setMessages((prev) => [...prev, { from: 'system', text: '⚠️ Network error or service unavailable. Please try again later.', type: 'error' }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <Box sx={{ mb: 2 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5 }}>🤖 AI Medical Tutor</Typography>
        <Typography variant="body1" color="text.secondary">Your personal AI-powered medical learning assistant</Typography>
      </Box>

      {/* Quick actions */}
      <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
        {quickActions.map((a) => (
          <Chip key={a.label} label={`${a.icon} ${a.label}`} onClick={() => setInput(a.prompt)} variant="outlined" sx={{ borderRadius: '10px', fontWeight: 600, py: 2.2, cursor: 'pointer', '&:hover': { backgroundColor: isDark ? 'rgba(66,165,245,0.1)' : 'rgba(21,101,192,0.06)' } }} />
        ))}
      </Box>

      <Card sx={{ borderRadius: '16px', height: 'calc(100vh - 280px)', display: 'flex', flexDirection: 'column', minHeight: 500 }}>
        {/* Messages */}
        <Box ref={chatRef} sx={{ flex: 1, overflow: 'auto', p: 2.5 }}>
          {messages.map((m, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
              <Box sx={{ display: 'flex', gap: 1.5, mb: 2.5, justifyContent: m.from === 'user' ? 'flex-end' : 'flex-start' }}>
                {m.from === 'ai' && <Avatar sx={{ width: 34, height: 34, background: 'linear-gradient(135deg, #1565C0, #00897B)', mt: 0.5 }}><SmartToy sx={{ fontSize: 18 }} /></Avatar>}
                <Box sx={{
                  maxWidth: '75%', p: 2, borderRadius: m.from === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                  backgroundColor: m.from === 'user' ? theme.palette.primary.main : (isDark ? 'rgba(255,255,255,0.06)' : '#F0F4F8'),
                  color: m.from === 'user' ? '#fff' : theme.palette.text.primary,
                  border: m.from === 'user' ? 'none' : `1px solid ${theme.palette.divider}`,
                }}>
                  <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.7, fontSize: '0.88rem' }}>{m.text}</Typography>
                </Box>
                {m.from === 'user' && <Avatar sx={{ width: 34, height: 34, background: 'linear-gradient(135deg, #9C27B0, #BA68C8)', mt: 0.5, fontSize: '0.85rem', fontWeight: 700 }}>You</Avatar>}
              </Box>
            </motion.div>
          ))}
          {isTyping && (
            <Box sx={{ display: 'flex', gap: 1.5, mb: 2 }}>
              <Avatar sx={{ width: 34, height: 34, background: 'linear-gradient(135deg, #1565C0, #00897B)' }}><SmartToy sx={{ fontSize: 18 }} /></Avatar>
              <Box sx={{ p: 2, borderRadius: '16px 16px 16px 4px', backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : '#F0F4F8', border: `1px solid ${theme.palette.divider}` }}>
                <Box sx={{ display: 'flex', gap: 0.5 }}>
                  {[0, 1, 2].map((d) => <Box key={d} sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: theme.palette.primary.main, opacity: 0.5, animation: `bounce 1.4s ease-in-out ${d * 0.2}s infinite`, '@keyframes bounce': { '0%, 80%, 100%': { transform: 'scale(0)' }, '40%': { transform: 'scale(1)' } } }} />)}
                </Box>
              </Box>
            </Box>
          )}
        </Box>

        {/* Input */}
        <Box sx={{ p: 2, borderTop: `1px solid ${theme.palette.divider}`, display: 'flex', gap: 1, alignItems: 'center' }}>
          <IconButton sx={{ backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : '#F0F4F8', '&:hover': { backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : '#E3E8EF' } }}><Mic sx={{ fontSize: 20 }} /></IconButton>
          <TextField fullWidth size="small" placeholder="Ask me anything about medicine..." value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && sendMessage()} sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }} />
          <IconButton onClick={() => sendMessage()} sx={{ background: 'linear-gradient(135deg, #1565C0, #00897B)', color: '#fff', '&:hover': { background: 'linear-gradient(135deg, #0D47A1, #00695C)' } }}><Send sx={{ fontSize: 20 }} /></IconButton>
        </Box>
      </Card>
    </motion.div>
  );
};

export default AITutor;
