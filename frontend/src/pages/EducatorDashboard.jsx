import React, { useState, useEffect } from 'react';
import { Box, Typography, Grid, Card, CardContent, Stack, Button, Chip, Divider, Avatar, IconButton, CircularProgress } from '@mui/material';
import { Groups, Assignment, PendingActions, WarningAmber, AddBox, Create, MonitorHeart, Science, Image } from '@mui/icons-material';
import api from '../services/api';

const EducatorDashboard = () => {
  const [students, setStudents] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [studentsData, assignmentsData] = await Promise.all([
          api.get('/educator/students'),
          api.get('/educator/assignments')
        ]);
        setStudents(studentsData);
        setAssignments(assignmentsData);
      } catch (err) {
        console.error("Failed to fetch educator data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return <Box sx={{ p: 4, display: 'flex', justifyContent: 'center' }}><CircularProgress /></Box>;
  }

  const topMetrics = [
    { label: 'My Students', value: students.length, icon: <Groups sx={{ color: '#0F172A' }} />, color: '#F1F5F9' },
    { label: 'Active Assignments', value: assignments.length, icon: <Assignment sx={{ color: '#1565C0' }} />, color: '#EFF6FF' },
    { label: 'Pending Reviews', value: '0', icon: <PendingActions sx={{ color: '#F59E0B' }} />, color: '#FEF3C7' },
  ];

  const alertData = students.length > 0 ? [
    { id: 1, cohort: 'My Cohort', issue: `${Math.min(students.length, 3)} students are struggling with recent cases.`, severity: 'high' }
  ] : [];

  return (
    <Box sx={{ p: 4, bgcolor: '#F8FAFC', minHeight: '100vh', fontFamily: 'Inter, sans-serif' }}>
      {/* Header */}
      <Box sx={{ mb: 5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: '#0F172A', mb: 1 }}>Educator Dashboard</Typography>
          <Typography variant="body1" sx={{ color: '#64748B' }}>Overview of your classes and clinical content.</Typography>
        </Box>
        <Button variant="contained" startIcon={<Create />} sx={{ bgcolor: '#0F172A', color: '#FFFFFF', fontWeight: 600, borderRadius: '8px', textTransform: 'none', '&:hover': { bgcolor: '#1E293B' } }}>
          Manage Cohorts
        </Button>
      </Box>

      {/* Top Metrics */}
      <Grid container spacing={3} sx={{ mb: 6 }}>
        {topMetrics.map((metric) => (
          <Grid item xs={12} md={4} key={metric.label}>
            <Card sx={{ border: '1px solid #E2E8F0', boxShadow: 'none', borderRadius: '16px' }}>
              <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 3, p: 3 }}>
                <Box sx={{ p: 2, borderRadius: '12px', bgcolor: metric.color, display: 'flex' }}>
                  {metric.icon}
                </Box>
                <Box>
                  <Typography variant="h3" sx={{ fontWeight: 800, color: '#0F172A', lineHeight: 1 }}>{metric.value}</Typography>
                  <Typography variant="body2" sx={{ color: '#64748B', fontWeight: 600, mt: 0.5 }}>{metric.label}</Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={4}>
        {/* At-Risk Analytics Matrix */}
        <Grid item xs={12} lg={7}>
          <Typography variant="h6" sx={{ fontWeight: 700, color: '#0F172A', mb: 3 }}>At-Risk Analytics Matrix</Typography>
          <Card sx={{ border: '1px solid #E2E8F0', boxShadow: 'none', borderRadius: '16px' }}>
            <CardContent sx={{ p: 0 }}>
              <Box sx={{ p: 2, bgcolor: '#FFFFFF', borderBottom: '1px solid #E2E8F0' }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#0F172A' }}>Diagnostic Trends & Alerts</Typography>
              </Box>
              {alertData.map((alert, index) => (
                <Box key={alert.id} sx={{ p: 3, borderBottom: index < alertData.length - 1 ? '1px solid #E2E8F0' : 'none', display: 'flex', gap: 2, alignItems: 'flex-start' }}>
                  <Box sx={{ p: 1, borderRadius: '8px', bgcolor: alert.severity === 'high' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(245, 158, 11, 0.1)' }}>
                    <WarningAmber sx={{ color: alert.severity === 'high' ? '#EF4444' : '#F59E0B' }} />
                  </Box>
                  <Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#0F172A', mb: 0.5 }}>{alert.cohort}</Typography>
                    <Typography variant="body2" sx={{ color: '#0F172A' }}>{alert.issue}</Typography>
                    <Button size="small" sx={{ mt: 1, textTransform: 'none', fontWeight: 600, color: '#1565C0', p: 0 }}>View Detailed Report</Button>
                  </Box>
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>

        {/* Case Authoring Quick-Start */}
        <Grid item xs={12} lg={5}>
          <Typography variant="h6" sx={{ fontWeight: 700, color: '#0F172A', mb: 3 }}>Case Authoring Quick-Start</Typography>
          <Card sx={{ border: '1px dashed #CBD5E1', boxShadow: 'none', borderRadius: '16px', bgcolor: '#FFFFFF', '&:hover': { borderColor: '#94A3B8' }, transition: 'all 0.2s', cursor: 'pointer' }}>
            <CardContent sx={{ p: 4, textAlign: 'center' }}>
              <Box sx={{ width: 64, height: 64, borderRadius: '32px', bgcolor: '#EFF6FF', display: 'flex', alignItems: 'center', justifyContent: 'center', mx: 'auto', mb: 3 }}>
                <AddBox sx={{ fontSize: 32, color: '#1565C0' }} />
              </Box>
              <Typography variant="h6" sx={{ fontWeight: 700, color: '#0F172A', mb: 1 }}>Create New Patient Case</Typography>
              <Typography variant="body2" sx={{ color: '#64748B', mb: 4, px: 2 }}>
                Draft a new clinical scenario using our intuitive EHR-style builder.
              </Typography>
              
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Box sx={{ p: 2, borderRadius: '8px', bgcolor: '#F8FAFC', textAlign: 'center' }}>
                    <Assignment sx={{ color: '#64748B', mb: 1 }} />
                    <Typography variant="caption" display="block" sx={{ fontWeight: 600, color: '#0F172A' }}>History</Typography>
                  </Box>
                </Grid>
                <Grid item xs={6}>
                  <Box sx={{ p: 2, borderRadius: '8px', bgcolor: '#F8FAFC', textAlign: 'center' }}>
                    <MonitorHeart sx={{ color: '#64748B', mb: 1 }} />
                    <Typography variant="caption" display="block" sx={{ fontWeight: 600, color: '#0F172A' }}>Vitals</Typography>
                  </Box>
                </Grid>
                <Grid item xs={6}>
                  <Box sx={{ p: 2, borderRadius: '8px', bgcolor: '#F8FAFC', textAlign: 'center' }}>
                    <Science sx={{ color: '#64748B', mb: 1 }} />
                    <Typography variant="caption" display="block" sx={{ fontWeight: 600, color: '#0F172A' }}>Labs</Typography>
                  </Box>
                </Grid>
                <Grid item xs={6}>
                  <Box sx={{ p: 2, borderRadius: '8px', bgcolor: '#F8FAFC', textAlign: 'center' }}>
                    <Image sx={{ color: '#64748B', mb: 1 }} />
                    <Typography variant="caption" display="block" sx={{ fontWeight: 600, color: '#0F172A' }}>Imaging</Typography>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default EducatorDashboard;
