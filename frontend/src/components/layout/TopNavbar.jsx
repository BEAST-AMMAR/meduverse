import {
  AppBar, Toolbar, IconButton, Typography, InputBase, Badge, Avatar, Box, Menu, MenuItem,
  useTheme, Divider, ListItemIcon,
} from '@mui/material';
import {
  Menu as MenuIcon, Search, DarkMode, LightMode, Notifications,
  Person, Logout, Settings,
} from '@mui/icons-material';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useThemeMode } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';

const TopNavbar = ({ onMenuClick }) => {
  const theme = useTheme();
  const { mode, toggleTheme } = useThemeMode();
  const { user, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        backgroundColor: theme.palette.mode === 'light'
          ? 'rgba(255,255,255,0.8)' : 'rgba(15,39,68,0.8)',
        backdropFilter: 'blur(20px)',
        borderBottom: `1px solid ${theme.palette.divider}`,
        color: theme.palette.text.primary,
      }}
    >
      <Toolbar sx={{ gap: 1, minHeight: '68px !important' }}>
        <IconButton onClick={onMenuClick} sx={{ display: { md: 'none' } }}>
          <MenuIcon />
        </IconButton>

        {/* Search Bar */}
        <Box sx={{
          display: 'flex', alignItems: 'center', gap: 1,
          backgroundColor: theme.palette.mode === 'light' ? '#F0F4F8' : 'rgba(255,255,255,0.06)',
          borderRadius: '12px', px: 2, py: 0.8, flex: 1, maxWidth: 480,
          border: `1px solid transparent`,
          transition: 'all 0.2s ease',
          '&:focus-within': {
            borderColor: theme.palette.primary.main,
            backgroundColor: theme.palette.mode === 'light' ? '#fff' : 'rgba(255,255,255,0.08)',
            boxShadow: `0 0 0 3px ${theme.palette.mode === 'light' ? 'rgba(21,101,192,0.1)' : 'rgba(66,165,245,0.15)'}`,
          },
        }}>
          <Search sx={{ color: theme.palette.text.secondary, fontSize: 20 }} />
          <InputBase
            placeholder="Search topics, resources, cases..."
            sx={{ flex: 1, fontSize: '0.875rem', '& input': { p: 0 } }}
          />
          <Typography variant="caption" sx={{
            color: theme.palette.text.secondary, display: { xs: 'none', sm: 'block' },
            backgroundColor: theme.palette.mode === 'light' ? '#E3E8EF' : 'rgba(255,255,255,0.08)',
            px: 1, py: 0.2, borderRadius: '6px', fontSize: '0.7rem', fontWeight: 600,
          }}>
            ⌘K
          </Typography>
        </Box>

        <Box sx={{ flex: 1 }} />

        {/* Actions */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <IconButton onClick={toggleTheme} sx={{
            backgroundColor: theme.palette.mode === 'light' ? '#F0F4F8' : 'rgba(255,255,255,0.06)',
            '&:hover': { backgroundColor: theme.palette.mode === 'light' ? '#E3E8EF' : 'rgba(255,255,255,0.1)' },
          }}>
            {mode === 'light' ? <DarkMode sx={{ fontSize: 20 }} /> : <LightMode sx={{ fontSize: 20 }} />}
          </IconButton>

          <IconButton onClick={() => navigate('/notifications')} sx={{
            backgroundColor: theme.palette.mode === 'light' ? '#F0F4F8' : 'rgba(255,255,255,0.06)',
            '&:hover': { backgroundColor: theme.palette.mode === 'light' ? '#E3E8EF' : 'rgba(255,255,255,0.1)' },
          }}>
            <Badge badgeContent={unreadCount} color="error" sx={{ '& .MuiBadge-badge': { fontSize: '0.65rem', minWidth: 18, height: 18 } }}>
              <Notifications sx={{ fontSize: 20 }} />
            </Badge>
          </IconButton>

          <Box sx={{
            display: 'flex', alignItems: 'center', gap: 1, cursor: 'pointer',
            ml: 1, pl: 1.5, borderLeft: `1px solid ${theme.palette.divider}`,
          }} onClick={(e) => setAnchorEl(e.currentTarget)}>
            <Avatar sx={{
              width: 36, height: 36,
              background: 'linear-gradient(135deg, #1565C0 0%, #00897B 100%)',
              fontSize: '0.85rem', fontWeight: 700,
            }}>
              {user?.fullName?.charAt(0) || 'U'}
            </Avatar>
            <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
                {user?.fullName || 'User'}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1 }}>
                {user?.role || 'Student'}
              </Typography>
            </Box>
          </Box>
        </Box>

        {/* User Menu */}
        <Menu
          anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}
          PaperProps={{
            sx: { width: 220, mt: 1.5, borderRadius: '12px', border: `1px solid ${theme.palette.divider}` },
          }}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        >
          <MenuItem onClick={() => { setAnchorEl(null); navigate('/profile'); }}>
            <ListItemIcon><Person fontSize="small" /></ListItemIcon>
            Profile
          </MenuItem>
          <MenuItem onClick={() => setAnchorEl(null)}>
            <ListItemIcon><Settings fontSize="small" /></ListItemIcon>
            Settings
          </MenuItem>
          <Divider />
          <MenuItem onClick={() => { setAnchorEl(null); logout(); navigate('/login'); }}>
            <ListItemIcon><Logout fontSize="small" /></ListItemIcon>
            Logout
          </MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
};

export default TopNavbar;
