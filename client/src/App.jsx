import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import DashboardLayout from './components/DashboardLayout';
import Login from './pages/Login';
import BeneficiaryDashboard from './pages/beneficiary/BeneficiaryDashboard';
import BeneficiaryUpload from './pages/beneficiary/BeneficiaryUpload';
import BeneficiarySubmissions from './pages/beneficiary/BeneficiarySubmissions';
import OfficerDashboard from './pages/officer/OfficerDashboard';
import OfficerSubmissions from './pages/officer/OfficerSubmissions';
import OfficerAnalytics from './pages/officer/OfficerAnalytics';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminLoans from './pages/admin/AdminLoans';
import AdminSubmissions from './pages/admin/AdminSubmissions';
import AdminStats from './pages/admin/AdminStats';

function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <div className="text-gov-blue font-semibold">Loading...</div>
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardLayout />}>
          <Route index element={<RoleDashboard />} />
          <Route path="upload" element={<ProtectedRoute roles={['beneficiary']}><BeneficiaryUpload /></ProtectedRoute>} />
          <Route path="submissions" element={<RoleSubmissions />} />
          <Route path="analytics" element={<ProtectedRoute roles={['officer']}><OfficerAnalytics /></ProtectedRoute>} />
          <Route path="users" element={<ProtectedRoute roles={['admin']}><AdminUsers /></ProtectedRoute>} />
          <Route path="loans" element={<ProtectedRoute roles={['admin']}><AdminLoans /></ProtectedRoute>} />
          <Route path="stats" element={<ProtectedRoute roles={['admin']}><AdminStats /></ProtectedRoute>} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function RoleDashboard() {
  const { user } = useAuth();
  if (user?.role === 'beneficiary') return <BeneficiaryDashboard />;
  if (user?.role === 'officer') return <OfficerDashboard />;
  if (user?.role === 'admin') return <AdminDashboard />;
  return null;
}

function RoleSubmissions() {
  const { user } = useAuth();
  if (user?.role === 'beneficiary') return <BeneficiarySubmissions />;
  if (user?.role === 'officer') return <OfficerSubmissions />;
  if (user?.role === 'admin') return <AdminSubmissions />;
  return null;
}

export default App;
