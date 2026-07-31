import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText,
  Box, Typography, Avatar, IconButton, Divider, useTheme, useMediaQuery, Tooltip,
} from '@mui/material';
import {
  Dashboard, Biotech, Psychology, LocalPharmacy, MenuBook, SmartToy,
  Assessment, Analytics, TrendingUp, EmojiEvents, Person, Notifications,
  ChevronLeft, ChevronRight, Favorite,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';

const DRAWER_WIDTH = 280;
const DRAWER_COLLAPSED = 78;

const navItems = [
  { text: 'Dashboard', icon: <Dashboard />, path: '/dashboard' },
  { text: 'Anatomy Explorer', icon: <Biotech />, path: '/anatomy' },
  { text: 'Patient Simulator', icon: <Psychology />, path: '/simulator' },
  { text: 'Drug Interaction Lab', icon: <LocalPharmacy />, path: '/drugs' },
  { text: 'Digital Library', icon: <MenuBook />, path: '/library' },
  { text: 'AI Tutor', icon: <SmartToy />, path: '/tutor' },
  { text: 'Assessments', icon: <Assessment />, path: '/assessments' },
  { text: 'Progress Analytics', icon: <Analytics />, path: '/progress' },
  { text: 'Weak Areas', icon: <TrendingUp />, path: '/weak-areas' },
  { text: 'Achievements', icon: <EmojiEvents />, path: '/achievements' },
  { text: 'Notifications', icon: <Notifications />, path: '/notifications' },
  { text: 'Profile', icon: <Person />, path: '/profile' },
];

const Sidebar = ({ mobileOpen, onMobileClose }) => {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { user } = useAuth();

  const drawerWidth = collapsed && !isMobile ? DRAWER_COLLAPSED : DRAWER_WIDTH;

  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Logo */}
      <Box sx={{
        p: 2, display: 'flex', alignItems: 'center', gap: 1.5, minHeight: 72,
        borderBottom: `1px solid ${theme.palette.divider}`,
      }}>
        <Box sx={{
          width: 42, height: 42, borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: 'linear-gradient(135deg, #1565C0 0%, #00897B 100%)',
          boxShadow: '0 4px 14px rgba(21,101,192,0.4)',
          flexShrink: 0,
        }}>
          <Favorite sx={{ color: '#fff', fontSize: 22 }} />
        </Box>
        <AnimatePresence>
          {(!collapsed || isMobile) && (
            <motion.div initial={{ opacity: 0, width: 0 }} animate={{ opacity: 1, width: 'auto' }} exit={{ opacity: 0, width: 0 }}>
              <Typography variant="h5" sx={{
                fontWeight: 800, whiteSpace: 'nowrap',
                background: 'linear-gradient(135deg, #1565C0, #00897B)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              }}>
                MeduVerse
              </Typography>
            </motion.div>
          )}
        </AnimatePresence>
        {!isMobile && (
          <IconButton onClick={() => setCollapsed(!collapsed)} size="small" sx={{ ml: 'auto', flexShrink: 0 }}>
            {collapsed ? <ChevronRight /> : <ChevronLeft />}
          </IconButton>
        )}
      </Box>

      {/* Navigation */}
      <Box sx={{ flex: 1, overflow: 'auto', py: 1, px: collapsed && !isMobile ? 0.5 : 1 }}>
        <List disablePadding>
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Tooltip key={item.text} title={collapsed && !isMobile ? item.text : ''} placement="right" arrow>
                <ListItem disablePadding sx={{ mb: 0.3 }}>
                  <ListItemButton
                    onClick={() => { navigate(item.path); if (isMobile) onMobileClose(); }}
                    sx={{
                      borderRadius: '10px', mx: 0.5, minHeight: 46,
                      justifyContent: collapsed && !isMobile ? 'center' : 'initial',
                      backgroundColor: isActive ? (theme.palette.mode === 'light' ? 'rgba(21,101,192,0.08)' : 'rgba(66,165,245,0.12)') : 'transparent',
                      color: isActive ? theme.palette.primary.main : theme.palette.text.secondary,
                      '&:hover': {
                        backgroundColor: isActive
                          ? (theme.palette.mode === 'light' ? 'rgba(21,101,192,0.12)' : 'rgba(66,165,245,0.16)')
                          : (theme.palette.mode === 'light' ? 'rgba(0,0,0,0.04)' : 'rgba(255,255,255,0.04)'),
                      },
                      transition: 'all 0.2s ease',
                    }}
                  >
                    <ListItemIcon sx={{
                      minWidth: collapsed && !isMobile ? 0 : 40,
                      color: isActive ? theme.palette.primary.main : theme.palette.text.secondary,
                      justifyContent: 'center',
                    }}>
                      {item.icon}
                    </ListItemIcon>
                    {(!collapsed || isMobile) && (
                      <ListItemText primary={item.text} primaryTypographyProps={{
                        fontSize: '0.875rem', fontWeight: isActive ? 600 : 500,
                      }} />
                    )}
                    {isActive && (
                      <Box sx={{
                        position: 'absolute', right: 0, top: '50%', transform: 'translateY(-50%)',
                        width: 3, height: 24, borderRadius: '3px 0 0 3px',
                        backgroundColor: theme.palette.primary.main,
                      }} />
                    )}
                  </ListItemButton>
                </ListItem>
              </Tooltip>
            );
          })}
        </List>
      </Box>

      {/* User info */}
      {user && (
        <Box sx={{ p: 2, borderTop: `1px solid ${theme.palette.divider}` }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, cursor: 'pointer' }} onClick={() => navigate('/profile')}>
            <Avatar sx={{
              width: 38, height: 38,
              background: 'linear-gradient(135deg, #1565C0 0%, #00897B 100%)',
              fontSize: '0.9rem', fontWeight: 700, flexShrink: 0,
            }}>
              {user.fullName?.charAt(0) || 'U'}
            </Avatar>
            {(!collapsed || isMobile) && (
              <Box sx={{ overflow: 'hidden' }}>
                <Typography variant="subtitle2" noWrap sx={{ fontWeight: 600 }}>{user.fullName}</Typography>
                <Typography variant="caption" color="text.secondary" noWrap>Level {user.level} · {user.xp} XP</Typography>
              </Box>
            )}
          </Box>
        </Box>
      )}
    </Box>
  );

  return (
    <>
      {/* Mobile drawer */}
      {isMobile && (
        <Drawer
          variant="temporary" open={mobileOpen} onClose={onMobileClose}
          ModalProps={{ keepMounted: true }}
          sx={{ '& .MuiDrawer-paper': { width: DRAWER_WIDTH, borderRight: 'none', boxShadow: theme.shadows[4] } }}
        >
          {drawerContent}
        </Drawer>
      )}
      {/* Desktop drawer */}
      {!isMobile && (
        <Drawer
          variant="permanent"
          sx={{
            width: drawerWidth, flexShrink: 0,
            '& .MuiDrawer-paper': {
              width: drawerWidth, borderRight: `1px solid ${theme.palette.divider}`,
              transition: 'width 0.3s ease', overflowX: 'hidden',
              backgroundColor: theme.palette.background.paper,
            },
          }}
        >
          {drawerContent}
        </Drawer>
      )}
    </>
  );
};

export { DRAWER_WIDTH, DRAWER_COLLAPSED };
export default Sidebar;
