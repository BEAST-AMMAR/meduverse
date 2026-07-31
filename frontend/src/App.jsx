import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { AppProvider } from './context/AppContext';
import MainLayout from './components/layout/MainLayout';
import Login from './pages/Login';
import Register from './pages/Register';
import AnatomyExplorer from './pages/AnatomyExplorer';
import PatientSimulator from './pages/PatientSimulator';
import DrugInteractionLab from './pages/DrugInteractionLab';
import AITutor from './pages/AITutor';
import DigitalLibrary from './pages/DigitalLibrary';
import AssessmentCenter from './pages/AssessmentCenter';
import ProgressAnalytics from './pages/ProgressAnalytics';
import WeakAreaImprovement from './pages/WeakAreaImprovement';
import Achievements from './pages/Achievements';
import Notifications from './pages/Notifications';
import Profile from './pages/Profile';

// New Pages
import LandingPage from './pages/LandingPage';
import StudentDashboard from './pages/StudentDashboard';
import EducatorDashboard from './pages/EducatorDashboard';
import AdminDashboard from './pages/AdminDashboard';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <MainLayout>{children}</MainLayout> : <Navigate to="/login" replace />;
};

const PublicRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : children;
};

const RoleRedirect = () => {
  const { user, loading } = useAuth();
  
  if (loading) return null; // or a loading spinner
  
  // Default to student if no role is explicitly set
  const role = user?.role || 'Student';
  
  if (role.toLowerCase() === 'admin') return <AdminDashboard />;
  if (role.toLowerCase() === 'educator') return <EducatorDashboard />;
  
  return <StudentDashboard />;
};

const AppRoutes = () => (
  <Routes>
    {/* Landing page is always accessible */}
    <Route path="/" element={<LandingPage />} />
    <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
    <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />

    {/* Protected Core */}
    <Route path="/dashboard" element={<ProtectedRoute><RoleRedirect /></ProtectedRoute>} />
    
    {/* Feature Routes (accessible depending on role logic, but protected for now) */}
    <Route path="/anatomy" element={<ProtectedRoute><AnatomyExplorer /></ProtectedRoute>} />
    <Route path="/simulator" element={<ProtectedRoute><PatientSimulator /></ProtectedRoute>} />
    <Route path="/drugs" element={<ProtectedRoute><DrugInteractionLab /></ProtectedRoute>} />
    <Route path="/tutor" element={<ProtectedRoute><AITutor /></ProtectedRoute>} />
    <Route path="/library" element={<ProtectedRoute><DigitalLibrary /></ProtectedRoute>} />
    <Route path="/assessments" element={<ProtectedRoute><AssessmentCenter /></ProtectedRoute>} />
    <Route path="/progress" element={<ProtectedRoute><ProgressAnalytics /></ProtectedRoute>} />
    <Route path="/weak-areas" element={<ProtectedRoute><WeakAreaImprovement /></ProtectedRoute>} />
    <Route path="/achievements" element={<ProtectedRoute><Achievements /></ProtectedRoute>} />
    <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
    <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
    
    {/* Fallback */}
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <NotificationProvider>
            <AppProvider>
              <AppRoutes />
            </AppProvider>
          </NotificationProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
