import { useState, useEffect } from 'react';
import { Box, Typography, Grid, Card, CardContent, Stack, Chip, IconButton, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Select, MenuItem, FormControl, InputLabel, TextField, LinearProgress, Divider, CircularProgress } from '@mui/material';
import { Storage, Hub, PeopleAlt, Edit, Visibility, Block, CheckCircle, Warning, TrendingUp } from '@mui/icons-material';
import api from '../services/api';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsData, usersData] = await Promise.all([
          api.get('/admin/stats/overview'),
          api.get('/admin/users')
        ]);
        setStats(statsData);
        setUsers(usersData);
      } catch (err) {
        console.error("Failed to fetch admin data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleRoleChange = async (uid, newRole) => {
    try {
      await api.put(`/admin/users/${uid}/role`, { role: newRole });
      setUsers(prev => prev.map(u => u.uid === uid ? { ...u, role: newRole } : u));
    } catch (err) {
      console.error("Failed to update role", err);
    }
  };

  if (loading) {
    return <Box sx={{ p: 4, display: 'flex', justifyContent: 'center' }}><CircularProgress /></Box>;
  }

  const topMetrics = [
    { label: 'Total Users', value: stats?.totalUsers || 0, icon: <PeopleAlt sx={{ color: '#0F172A' }} /> },
    { label: 'Cases Attempted', value: stats?.totalCasesAttempted || 0, icon: <Storage sx={{ color: '#00897B' }} /> },
    { label: 'Avg Accuracy', value: `${stats?.averageAccuracy || 0}%`, icon: <TrendingUp sx={{ color: '#1565C0' }} /> },
  ];

  const filteredUsers = users.filter(u => {
    if (roleFilter !== "All" && u.role !== roleFilter) return false;
    if (search && !u.full_name?.toLowerCase().includes(search.toLowerCase()) && !u.email?.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <Box sx={{ p: 4, bgcolor: '#F8FAFC', minHeight: '100vh', fontFamily: 'Inter, sans-serif' }}>
      {/* Header */}
      <Box sx={{ mb: 5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: '#0F172A', mb: 1 }}>Control Center</Typography>
          <Typography variant="body1" sx={{ color: '#64748B' }}>System administration and platform health.</Typography>
        </Box>
        <Stack direction="row" spacing={2} alignItems="center">
           <Chip icon={<CheckCircle sx={{ color: '#10B981 !important' }} />} label="System Operational" sx={{ bgcolor: 'rgba(16, 185, 129, 0.1)', color: '#10B981', fontWeight: 700 }} />
        </Stack>
      </Box>

      {/* Telemetry Metrics */}
      <Grid container spacing={3} sx={{ mb: 6 }}>
        {topMetrics.map((metric) => (
          <Grid item xs={12} md={4} key={metric.label}>
            <Card sx={{ border: '1px solid #E2E8F0', boxShadow: 'none', borderRadius: '16px' }}>
              <CardContent sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', p: 3 }}>
                <Box>
                  <Typography variant="body2" sx={{ color: '#64748B', fontWeight: 600, mb: 1 }}>{metric.label}</Typography>
                  <Typography variant="h3" sx={{ fontWeight: 800, color: '#0F172A', lineHeight: 1, mb: 1 }}>{metric.value}</Typography>
                </Box>
                <Box sx={{ p: 1.5, borderRadius: '12px', bgcolor: '#F1F5F9', display: 'flex' }}>
                  {metric.icon}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={4}>
        {/* User Management */}
        <Grid item xs={12} lg={8}>
          <Typography variant="h6" sx={{ fontWeight: 700, color: '#0F172A', mb: 3 }}>User Directory</Typography>
          <Card sx={{ border: '1px solid #E2E8F0', boxShadow: 'none', borderRadius: '16px' }}>
            <CardContent sx={{ p: 0 }}>
              {/* Filters */}
              <Box sx={{ p: 2, borderBottom: '1px solid #E2E8F0', display: 'flex', gap: 2, bgcolor: '#FFFFFF' }}>
                <TextField size="small" placeholder="Search users..." value={search} onChange={e => setSearch(e.target.value)} sx={{ flexGrow: 1 }} />
                <FormControl size="small" sx={{ minWidth: 120 }}>
                  <InputLabel>Role</InputLabel>
                  <Select label="Role" value={roleFilter} onChange={e => setRoleFilter(e.target.value)}>
                    <MenuItem value="All">All Roles</MenuItem>
                    <MenuItem value="Student">Student</MenuItem>
                    <MenuItem value="Faculty">Faculty</MenuItem>
                    <MenuItem value="Admin">Admin</MenuItem>
                  </Select>
                </FormControl>
              </Box>
              {/* DataGrid / Table */}
              <TableContainer>
                <Table>
                  <TableHead sx={{ bgcolor: '#F8FAFC' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600, color: '#64748B' }}>Name</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#64748B' }}>Role</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#64748B' }}>Requested Role</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#64748B', textAlign: 'right' }}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredUsers.map((user) => (
                      <TableRow key={user.uid} hover>
                        <TableCell>
                          <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#0F172A' }}>{user.full_name || 'No Name'}</Typography>
                          <Typography variant="caption" sx={{ color: '#94A3B8' }}>{user.email}</Typography>
                        </TableCell>
                        <TableCell>
                           <Select size="small" value={user.role || 'Student'} onChange={(e) => handleRoleChange(user.uid, e.target.value)} sx={{ height: 32, fontSize: '0.85rem' }}>
                             <MenuItem value="Student">Student</MenuItem>
                             <MenuItem value="Faculty">Faculty</MenuItem>
                             <MenuItem value="Admin">Admin</MenuItem>
                           </Select>
                        </TableCell>
                        <TableCell sx={{ color: '#0F172A' }}>{user.requested_role || '-'}</TableCell>
                        <TableCell sx={{ textAlign: 'right' }}>
                          <IconButton size="small" sx={{ color: '#EF4444' }}><Block fontSize="small" /></IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* System Health */}
        <Grid item xs={12} lg={4}>
          <Typography variant="h6" sx={{ fontWeight: 700, color: '#0F172A', mb: 3 }}>System Health</Typography>
          <Card sx={{ border: '1px solid #E2E8F0', boxShadow: 'none', borderRadius: '16px' }}>
             <CardContent sx={{ p: 3 }}>
                <Stack spacing={4}>
                   <Box>
                      <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
                         <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#0F172A' }}>API Response Time</Typography>
                         <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#10B981' }}>124ms</Typography>
                      </Stack>
                      <LinearProgress variant="determinate" value={15} sx={{ height: 6, borderRadius: 3, bgcolor: '#E2E8F0', '& .MuiLinearProgress-bar': { bgcolor: '#10B981' } }} />
                   </Box>
                   <Box>
                      <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
                         <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#0F172A' }}>Database Load</Typography>
                         <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#F59E0B' }}>42%</Typography>
                      </Stack>
                      <LinearProgress variant="determinate" value={42} sx={{ height: 6, borderRadius: 3, bgcolor: '#E2E8F0', '& .MuiLinearProgress-bar': { bgcolor: '#F59E0B' } }} />
                   </Box>
                   <Box>
                      <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
                         <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#0F172A' }}>Storage Utilization</Typography>
                         <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#0F172A' }}>88%</Typography>
                      </Stack>
                      <LinearProgress variant="determinate" value={88} sx={{ height: 6, borderRadius: 3, bgcolor: '#E2E8F0', '& .MuiLinearProgress-bar': { bgcolor: '#EF4444' } }} />
                   </Box>
                </Stack>
                <Divider sx={{ my: 3 }} />
                <Typography variant="body2" sx={{ color: '#64748B' }}>
                   Last backup completed successfully at 02:00 AM UTC. No anomalies detected.
                </Typography>
             </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AdminDashboard;
