import { createTheme, alpha } from '@mui/material/styles';

const getDesignTokens = (mode) => ({
  palette: {
    mode,
    ...(mode === 'light'
      ? {
          primary: { main: '#1565C0', light: '#42A5F5', dark: '#0D47A1', contrastText: '#fff' },
          secondary: { main: '#00897B', light: '#4DB6AC', dark: '#00695C', contrastText: '#fff' },
          background: { default: '#F0F4F8', paper: '#FFFFFF' },
          text: { primary: '#1A2027', secondary: '#546E7A' },
          divider: '#E3E8EF',
          success: { main: '#2E7D32' },
          warning: { main: '#ED6C02' },
          error: { main: '#D32F2F' },
          info: { main: '#0288D1' },
        }
      : {
          primary: { main: '#42A5F5', light: '#90CAF9', dark: '#1565C0', contrastText: '#fff' },
          secondary: { main: '#4DB6AC', light: '#80CBC4', dark: '#00897B', contrastText: '#fff' },
          background: { default: '#0A1929', paper: '#0F2744' },
          text: { primary: '#E3E8EF', secondary: '#94A6B8' },
          divider: '#1E3A5F',
          success: { main: '#66BB6A' },
          warning: { main: '#FFA726' },
          error: { main: '#EF5350' },
          info: { main: '#29B6F6' },
        }),
  },
  typography: {
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    h1: { fontWeight: 800, fontSize: '2.5rem', letterSpacing: '-0.02em', lineHeight: 1.2 },
    h2: { fontWeight: 700, fontSize: '2rem', letterSpacing: '-0.01em', lineHeight: 1.3 },
    h3: { fontWeight: 700, fontSize: '1.5rem', letterSpacing: '-0.01em', lineHeight: 1.3 },
    h4: { fontWeight: 600, fontSize: '1.25rem', lineHeight: 1.4 },
    h5: { fontWeight: 600, fontSize: '1.1rem', lineHeight: 1.4 },
    h6: { fontWeight: 600, fontSize: '1rem', lineHeight: 1.5 },
    subtitle1: { fontWeight: 500, fontSize: '0.95rem', lineHeight: 1.5 },
    subtitle2: { fontWeight: 500, fontSize: '0.85rem', lineHeight: 1.5 },
    body1: { fontSize: '0.95rem', lineHeight: 1.6 },
    body2: { fontSize: '0.85rem', lineHeight: 1.6 },
    button: { textTransform: 'none', fontWeight: 600, letterSpacing: '0.02em' },
  },
  shape: { borderRadius: 12 },
  shadows: [
    'none',
    '0px 1px 3px rgba(0,0,0,0.04), 0px 1px 2px rgba(0,0,0,0.06)',
    '0px 2px 6px rgba(0,0,0,0.06), 0px 1px 4px rgba(0,0,0,0.04)',
    '0px 4px 12px rgba(0,0,0,0.08), 0px 2px 6px rgba(0,0,0,0.04)',
    '0px 8px 24px rgba(0,0,0,0.10), 0px 4px 8px rgba(0,0,0,0.04)',
    '0px 12px 32px rgba(0,0,0,0.12), 0px 4px 12px rgba(0,0,0,0.06)',
    ...Array(19).fill('0px 16px 48px rgba(0,0,0,0.14), 0px 8px 16px rgba(0,0,0,0.06)'),
  ],
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        '*': { boxSizing: 'border-box' },
        'html, body': { margin: 0, padding: 0, height: '100%' },
        '#root': { height: '100%' },
        '::-webkit-scrollbar': { width: 8, height: 8 },
        '::-webkit-scrollbar-track': { background: 'transparent' },
        '::-webkit-scrollbar-thumb': {
          background: mode === 'light' ? '#C1C9D2' : '#2A4A6B',
          borderRadius: 4,
        },
        '::-webkit-scrollbar-thumb:hover': {
          background: mode === 'light' ? '#A0ADB8' : '#3A6090',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          padding: '10px 24px',
          fontSize: '0.9rem',
          boxShadow: 'none',
          '&:hover': { boxShadow: '0 4px 12px rgba(21,101,192,0.3)' },
        },
        contained: {
          background: mode === 'light'
            ? 'linear-gradient(135deg, #1565C0 0%, #0D47A1 100%)'
            : 'linear-gradient(135deg, #42A5F5 0%, #1565C0 100%)',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          border: `1px solid ${mode === 'light' ? '#E3E8EF' : '#1E3A5F'}`,
          backgroundImage: 'none',
          transition: 'transform 0.2s ease, box-shadow 0.2s ease',
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 10,
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 8, fontWeight: 500 },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: 'none' },
      },
    },
  },
});

export const createMedicalTheme = (mode) => createTheme(getDesignTokens(mode));
export { alpha };
