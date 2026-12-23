import { useState, useEffect } from 'react';
import { Box, Card, CardContent, Typography, Grid, TextField, Autocomplete, Chip, Tabs, Tab, useTheme, Table, TableBody, TableRow, TableCell, CircularProgress, Alert } from '@mui/material';
import { motion } from 'framer-motion';
import { drugDatabase } from '../data/drugData';
import { getRiskColor } from '../utils/helpers';
import api from '../services/api';

const DrugInteractionLab = () => {
  const [drugA, setDrugA] = useState(null);
  const [drugB, setDrugB] = useState(null);
  const [tab, setTab] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [interactionData, setInteractionData] = useState(null);
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  useEffect(() => {
    const fetchInteraction = async () => {
      if (drugA && drugB) {
        setLoading(true);
        setError(null);
        setInteractionData(null);
        try {
          const [interactionRes, foodA, foodB, pregA, pregB] = await Promise.all([
            api.get(`/drugs/interactions?drugA=${encodeURIComponent(drugA.name)}&drugB=${encodeURIComponent(drugB.name)}`),
            api.get(`/drugs/food-interactions?drug=${encodeURIComponent(drugA.name)}`),
            api.get(`/drugs/food-interactions?drug=${encodeURIComponent(drugB.name)}`),
            api.get(`/drugs/pregnancy-warnings?drug=${encodeURIComponent(drugA.name)}`),
            api.get(`/drugs/pregnancy-warnings?drug=${encodeURIComponent(drugB.name)}`)
          ]);
          setInteractionData({
            interaction: interactionRes,
            foodInteractions: [...foodA, ...foodB],
            pregnancyWarnings: [...pregA, ...pregB]
          });
        } catch (err) {
          console.error("Failed to fetch interaction", err);
          let message = err?.message || 'Interaction service temporarily unavailable. Consult an authoritative clinical reference.';
          try {
            const parsed = JSON.parse(message);
            if (parsed?.message) message = parsed.message;
          } catch {}
          setError(message);
        } finally {
          setLoading(false);
        }
      } else {
        setError(null);
        setInteractionData(null);
      }
    };
    fetchInteraction();
  }, [drugA, drugB]);

  const interaction = interactionData?.interaction;
  const foodInteractions = interactionData?.foodInteractions || [];
  const pregWarnings = interactionData?.pregnancyWarnings || [];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5 }}>💊 Drug Interaction Laboratory</Typography>
        <Typography variant="body1" color="text.secondary">Check drug interactions, food-drug interactions, and pregnancy warnings</Typography>
      </Box>

      <Card sx={{ borderRadius: '16px', mb: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Grid container spacing={3} alignItems="center">
            <Grid size={{ xs: 12, sm: 5 }}>
              <Autocomplete options={drugDatabase} getOptionLabel={(o) => o.name} value={drugA} onChange={(_, v) => setDrugA(v)} renderInput={(params) => <TextField {...params} label="Drug A" placeholder="Search medicine..." />} renderOption={(props, opt) => <li {...props}><Box><Typography variant="body2" sx={{ fontWeight: 600 }}>{opt.name}</Typography><Typography variant="caption" color="text.secondary">{opt.category}</Typography></Box></li>} />
            </Grid>
            <Grid size={{ xs: 12, sm: 2 }} sx={{ textAlign: 'center' }}>
              <Box sx={{ width: 48, height: 48, borderRadius: '50%', mx: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #1565C0, #00897B)', color: '#fff', fontWeight: 800, fontSize: '1.2rem' }}>⚡</Box>
            </Grid>
            <Grid size={{ xs: 12, sm: 5 }}>
              <Autocomplete options={drugDatabase} getOptionLabel={(o) => o.name} value={drugB} onChange={(_, v) => setDrugB(v)} renderInput={(params) => <TextField {...params} label="Drug B" placeholder="Search medicine..." />} renderOption={(props, opt) => <li {...props}><Box><Typography variant="body2" sx={{ fontWeight: 600 }}>{opt.name}</Typography><Typography variant="caption" color="text.secondary">{opt.category}</Typography></Box></li>} />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {drugA && drugB && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card sx={{ borderRadius: '16px' }}>
            <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ borderBottom: `1px solid ${theme.palette.divider}`, px: 2, pt: 1, '& .MuiTab-root': { textTransform: 'none', fontWeight: 600 } }}>
              <Tab label="Drug-Drug Interaction" />
              <Tab label="Food-Drug Interactions" />
              <Tab label="Pregnancy Warnings" />
            </Tabs>
            <CardContent sx={{ p: 3 }}>
              {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                  <CircularProgress />
                </Box>
              ) : error ? (
                <Alert severity="error" sx={{ borderRadius: '12px' }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                    Interaction Status: Unknown (Service Unavailable)
                  </Typography>
                  <Typography variant="body2">{error}</Typography>
                </Alert>
              ) : (
                <>
              {tab === 0 && (interaction ? (
                <Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                    <Chip label={interaction.severity} sx={{ fontWeight: 700, fontSize: '0.9rem', py: 2.5, px: 1, backgroundColor: `${getRiskColor(interaction.severity)}20`, color: getRiskColor(interaction.severity), border: `2px solid ${getRiskColor(interaction.severity)}` }} />
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>{drugA.name} + {drugB.name}</Typography>
                  </Box>
                  <Table><TableBody>
                    {[['Mechanism', interaction.mechanism], ['Clinical Effects', interaction.effects], ['Precautions', interaction.precautions], ['Contraindications', interaction.contraindications]].map(([label, value]) => (
                      <TableRow key={label}><TableCell sx={{ fontWeight: 700, border: 'none', width: 160, color: 'text.secondary', fontSize: '0.85rem' }}>{label}</TableCell><TableCell sx={{ border: 'none', fontSize: '0.9rem' }}>{value}</TableCell></TableRow>
                    ))}
                  </TableBody></Table>
                </Box>
              ) : <Box sx={{ textAlign: 'center', py: 4 }}><Typography variant="h6" sx={{ mb: 1 }}>✅ No Known Interaction</Typography><Typography variant="body2" color="text.secondary">No significant interaction found between {drugA.name} and {drugB.name}</Typography></Box>)}

              {tab === 1 && (foodInteractions.length > 0 ? foodInteractions.map((fi) => (
                <Card key={fi.drug + fi.food} variant="outlined" sx={{ mb: 2, borderRadius: '12px' }}>
                  <CardContent>
                    <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>{fi.drug} + {fi.food}</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}><strong>Effect:</strong> {fi.effect}</Typography>
                    <Typography variant="body2" color="text.secondary"><strong>Recommendation:</strong> {fi.recommendation}</Typography>
                  </CardContent>
                </Card>
              )) : <Box sx={{ textAlign: 'center', py: 4 }}><Typography color="text.secondary">No food-drug interactions found for selected drugs</Typography></Box>)}

              {tab === 2 && (pregWarnings.length > 0 ? pregWarnings.map((pw) => (
                <Card key={pw.drug} variant="outlined" sx={{ mb: 2, borderRadius: '12px' }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>{pw.drug}</Typography>
                      <Chip label={`Category ${pw.category}`} size="small" color={pw.category === 'X' || pw.category === 'D' ? 'error' : pw.category === 'C' ? 'warning' : 'success'} />
                    </Box>
                    <Typography variant="body2" color="text.secondary">⚠️ {pw.warning}</Typography>
                  </CardContent>
                </Card>
              )) : <Box sx={{ textAlign: 'center', py: 4 }}><Typography color="text.secondary">No pregnancy warnings for selected drugs</Typography></Box>)}
                </>
              )}
            </CardContent>
          </Card>
        </motion.div>
      )}
    </motion.div>
  );
};

export default DrugInteractionLab;
