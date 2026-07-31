import { Box, Card, CardContent, Typography, List, ListItem, ListItemIcon, ListItemText, Chip, IconButton, Button, Tabs, Tab, useTheme } from '@mui/material';
import { Flag, Warning, MenuBook, Quiz, EmojiEvents, MarkEmailRead } from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useNotifications } from '../context/NotificationContext';
import { useState } from 'react';

const iconMap = { target: <Flag color="primary" />, warning: <Warning color="warning" />, book: <MenuBook color="info" />, quiz: <Quiz color="secondary" />, trophy: <EmojiEvents sx={{ color: '#FFB300' }} /> };
const typeColors = { goal: 'primary', alert: 'warning', resource: 'info', reminder: 'secondary', achievement: 'success' };

const Notifications = () => {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [tab, setTab] = useState('all');
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const filtered = tab === 'all' ? notifications : notifications.filter((n) => n.type === tab);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5 }}>🔔 Notifications</Typography>
          <Typography variant="body1" color="text.secondary">{unreadCount} unread notifications</Typography>
        </Box>
        {unreadCount > 0 && (
          <Button startIcon={<MarkEmailRead />} onClick={markAllAsRead} variant="outlined" size="small" sx={{ borderRadius: '10px' }}>Mark All Read</Button>
        )}
      </Box>

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2, '& .MuiTab-root': { textTransform: 'none', fontWeight: 600, minHeight: 40 } }}>
        <Tab value="all" label={`All (${notifications.length})`} />
        <Tab value="goal" label="Goals" />
        <Tab value="alert" label="Alerts" />
        <Tab value="resource" label="Resources" />
        <Tab value="reminder" label="Reminders" />
      </Tabs>

      <Card sx={{ borderRadius: '16px' }}>
        <List disablePadding>
          {filtered.map((n, i) => (
            <motion.div key={n.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}>
              <ListItem
                onClick={() => markAsRead(n.id)}
                sx={{
                  cursor: 'pointer', px: 3, py: 2,
                  backgroundColor: !n.read ? (isDark ? 'rgba(66,165,245,0.06)' : 'rgba(21,101,192,0.03)') : 'transparent',
                  borderBottom: `1px solid ${theme.palette.divider}`,
                  '&:hover': { backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)' },
                  transition: 'all 0.2s',
                }}
              >
                <ListItemIcon sx={{ minWidth: 44 }}>{iconMap[n.icon]}</ListItemIcon>
                <ListItemText
                  primary={<Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: n.read ? 500 : 700 }}>{n.title}</Typography>
                    {!n.read && <Box sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: theme.palette.primary.main }} />}
                  </Box>}
                  secondary={<>
                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.83rem' }}>{n.message}</Typography>
                    <Typography variant="caption" color="text.secondary">{n.time}</Typography>
                  </>}
                />
                <Chip label={n.type} size="small" color={typeColors[n.type]} variant="outlined" sx={{ fontSize: '0.65rem', height: 22 }} />
              </ListItem>
            </motion.div>
          ))}
        </List>
      </Card>
    </motion.div>
  );
};

export default Notifications;
