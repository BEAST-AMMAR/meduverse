import { useState, useMemo } from 'react';
import { Box, Card, CardContent, Typography, Grid, TextField, Chip, IconButton, Rating, InputAdornment, useTheme, Dialog, DialogTitle, DialogContent, DialogActions, Button, Divider, List, ListItem, ListItemIcon, ListItemText, Snackbar, Alert } from '@mui/material';
import { Search, Bookmark, BookmarkBorder, Download, Visibility, Close, MenuBook, Timer, AutoStories, LocalHospital, School, ArrowForward } from '@mui/icons-material';
import { motion } from 'framer-motion';
import { libraryResources, categories, resourceTypes } from '../data/libraryData';
import useDebounce from '../hooks/useDebounce';

const typeIcons = { Book: '📖', 'Research Paper': '📄', 'Clinical Guidelines': '📋', Notes: '📝', Video: '🎥' };
const typeColors = { Book: '#1565C0', 'Research Paper': '#9C27B0', 'Clinical Guidelines': '#2E7D32', Notes: '#ED6C02', Video: '#E91E63' };

const DigitalLibrary = () => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [type, setType] = useState('All');
  const [bookmarks, setBookmarks] = useState(new Set([1, 4, 9]));
  const [selectedResource, setSelectedResource] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });
  const debouncedSearch = useDebounce(search, 300);
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const filtered = useMemo(() => {
    let results = libraryResources;
    if (debouncedSearch) results = results.filter((r) => r.title.toLowerCase().includes(debouncedSearch.toLowerCase()) || r.author.toLowerCase().includes(debouncedSearch.toLowerCase()));
    if (category !== 'All') results = results.filter((r) => r.category === category);
    if (type !== 'All') results = results.filter((r) => r.type === type);
    return results;
  }, [debouncedSearch, category, type]);

  const toggleBookmark = (id, e) => {
    e?.stopPropagation();
    setBookmarks((prev) => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  };

  const handleDownload = (resource, e) => {
    e?.stopPropagation();
    setSnackbar({ open: true, message: `📥 "${resource.title}" download started! (${resource.pages ? resource.pages + ' pages' : 'Video'})` });
  };

  const handleView = (resource, e) => {
    e?.stopPropagation();
    setSelectedResource(resource);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5 }}>📚 Digital Medical Library</Typography>
        <Typography variant="body1" color="text.secondary">Access medical books, research papers, guidelines, and more</Typography>
      </Box>

      {/* Search */}
      <Card sx={{ borderRadius: '16px', mb: 3 }}>
        <CardContent sx={{ p: 2.5 }}>
          <TextField fullWidth placeholder="Search books, papers, guidelines..." value={search} onChange={(e) => setSearch(e.target.value)} InputProps={{ startAdornment: <InputAdornment position="start"><Search /></InputAdornment> }} sx={{ mb: 2 }} />
          <Box sx={{ mb: 1.5 }}>
            <Typography variant="caption" sx={{ fontWeight: 700, mb: 0.5, display: 'block' }}>Category</Typography>
            <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
              {categories.map((c) => <Chip key={c} label={c} size="small" onClick={() => setCategory(c)} variant={category === c ? 'filled' : 'outlined'} color={category === c ? 'primary' : 'default'} sx={{ cursor: 'pointer' }} />)}
            </Box>
          </Box>
          <Box>
            <Typography variant="caption" sx={{ fontWeight: 700, mb: 0.5, display: 'block' }}>Type</Typography>
            <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
              {resourceTypes.map((t) => <Chip key={t} label={t} size="small" onClick={() => setType(t)} variant={type === t ? 'filled' : 'outlined'} color={type === t ? 'secondary' : 'default'} sx={{ cursor: 'pointer' }} />)}
            </Box>
          </Box>
        </CardContent>
      </Card>

      <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2 }}>{filtered.length} resources found</Typography>

      <Grid container spacing={2}>
        {filtered.map((r, i) => (
          <Grid size={{ xs: 12, sm: 6, lg: 4 }} key={r.id}>
            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
              <Card onClick={() => handleView(r)} sx={{ borderRadius: '14px', height: '100%', cursor: 'pointer', transition: 'all 0.25s', '&:hover': { transform: 'translateY(-4px)', boxShadow: theme.shadows[3] } }}>
                <CardContent sx={{ p: 2.5 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
                    <Chip label={`${typeIcons[r.type]} ${r.type}`} size="small" sx={{ backgroundColor: `${typeColors[r.type]}15`, color: typeColors[r.type], fontWeight: 600, fontSize: '0.7rem' }} />
                    <IconButton size="small" onClick={(e) => toggleBookmark(r.id, e)}>{bookmarks.has(r.id) ? <Bookmark color="primary" fontSize="small" /> : <BookmarkBorder fontSize="small" />}</IconButton>
                  </Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 0.5, lineHeight: 1.3 }}>{r.title}</Typography>
                  <Typography variant="caption" color="text.secondary">{r.author} · {r.year}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 1.5, fontSize: '0.8rem', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{r.description}</Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <Rating value={r.rating} precision={0.1} readOnly size="small" />
                      <Typography variant="caption" sx={{ fontWeight: 600 }}>{r.rating}</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                      <IconButton size="small" onClick={(e) => handleView(r, e)}><Visibility fontSize="small" /></IconButton>
                      <IconButton size="small" onClick={(e) => handleDownload(r, e)}><Download fontSize="small" /></IconButton>
                    </Box>
                  </Box>
                  <Box sx={{ display: 'flex', gap: 0.5, mt: 1, alignItems: 'center' }}>
                    <Chip label={r.category} size="small" sx={{ fontSize: '0.7rem' }} />
                    {r.readingTime && <Typography variant="caption" color="text.secondary" sx={{ ml: 'auto' }}>⏱ {r.readingTime}</Typography>}
                  </Box>
                </CardContent>
              </Card>
            </motion.div>
          </Grid>
        ))}
      </Grid>

      {/* ─── Resource Content Viewer Dialog ─── */}
      <Dialog
        open={!!selectedResource}
        onClose={() => setSelectedResource(null)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: '16px',
            maxHeight: '85vh',
          }
        }}
      >
        {selectedResource && (
          <>
            <DialogTitle sx={{ pb: 1 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box sx={{ flex: 1 }}>
                  <Chip label={`${typeIcons[selectedResource.type]} ${selectedResource.type}`} size="small" sx={{ mb: 1, backgroundColor: `${typeColors[selectedResource.type]}15`, color: typeColors[selectedResource.type], fontWeight: 600 }} />
                  <Typography variant="h5" sx={{ fontWeight: 800, lineHeight: 1.3 }}>{selectedResource.title}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{selectedResource.author} · {selectedResource.year} · {selectedResource.category}</Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <Rating value={selectedResource.rating} precision={0.1} readOnly size="small" />
                      <Typography variant="caption" sx={{ fontWeight: 600 }}>{selectedResource.rating}</Typography>
                    </Box>
                    {selectedResource.pages && <Typography variant="caption" color="text.secondary">📄 {selectedResource.pages} pages</Typography>}
                    {selectedResource.readingTime && <Typography variant="caption" color="text.secondary">⏱ {selectedResource.readingTime}</Typography>}
                  </Box>
                </Box>
                <IconButton onClick={() => setSelectedResource(null)}><Close /></IconButton>
              </Box>
            </DialogTitle>
            <DialogContent dividers sx={{ p: 3 }}>
              {/* Overview */}
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <AutoStories fontSize="small" color="primary" /> Overview
                </Typography>
                <Typography variant="body2" sx={{ lineHeight: 1.8, color: 'text.secondary' }}>
                  {selectedResource.content?.overview}
                </Typography>
              </Box>

              <Divider sx={{ my: 2 }} />

              {/* Table of Contents */}
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <MenuBook fontSize="small" color="primary" /> Table of Contents
                </Typography>
                <List dense disablePadding>
                  {selectedResource.content?.tableOfContents?.map((item, idx) => (
                    <ListItem key={idx} sx={{ px: 0, py: 0.5 }}>
                      <ListItemIcon sx={{ minWidth: 32 }}>
                        <ArrowForward sx={{ fontSize: 14, color: 'primary.main' }} />
                      </ListItemIcon>
                      <ListItemText primary={item} primaryTypographyProps={{ fontSize: '0.88rem' }} />
                    </ListItem>
                  ))}
                </List>
              </Box>

              <Divider sx={{ my: 2 }} />

              {/* Key Concepts */}
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <School fontSize="small" color="primary" /> Key Concepts
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {selectedResource.content?.keyConcepts?.map((concept, idx) => (
                    <Chip key={idx} label={concept} variant="outlined" size="small" sx={{
                      borderRadius: '8px', fontWeight: 500, fontSize: '0.78rem', py: 2,
                      borderColor: isDark ? 'rgba(66,165,245,0.3)' : 'rgba(21,101,192,0.2)',
                      backgroundColor: isDark ? 'rgba(66,165,245,0.06)' : 'rgba(21,101,192,0.04)',
                    }} />
                  ))}
                </Box>
              </Box>

              <Divider sx={{ my: 2 }} />

              {/* Clinical Pearls */}
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <LocalHospital fontSize="small" sx={{ color: '#E91E63' }} /> Clinical Pearls
                </Typography>
                {selectedResource.content?.clinicalPearls?.map((pearl, idx) => (
                  <Card key={idx} variant="outlined" sx={{
                    mb: 1.5, borderRadius: '10px',
                    borderLeft: `3px solid #E91E63`,
                    backgroundColor: isDark ? 'rgba(233,30,99,0.04)' : 'rgba(233,30,99,0.03)',
                  }}>
                    <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                      <Typography variant="body2" sx={{ lineHeight: 1.7, fontSize: '0.85rem' }}>
                        💎 {pearl}
                      </Typography>
                    </CardContent>
                  </Card>
                ))}
              </Box>
            </DialogContent>
            <DialogActions sx={{ p: 2, gap: 1 }}>
              <Button
                startIcon={bookmarks.has(selectedResource.id) ? <Bookmark /> : <BookmarkBorder />}
                onClick={() => toggleBookmark(selectedResource.id)}
                variant="outlined"
                sx={{ borderRadius: '10px' }}
              >
                {bookmarks.has(selectedResource.id) ? 'Bookmarked' : 'Bookmark'}
              </Button>
              <Button
                startIcon={<Download />}
                variant="contained"
                onClick={() => handleDownload(selectedResource)}
                sx={{ borderRadius: '10px' }}
              >
                Download
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* Download Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity="success" sx={{ borderRadius: '10px', fontWeight: 600 }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </motion.div>
  );
};

export default DigitalLibrary;
