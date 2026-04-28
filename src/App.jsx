import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuth } from './lib/useAuth';

// Pages
import Landing from './pages/Landing';
import SeedAccounts from './pages/SeedAccounts';
import TestPage from './pages/TestPage';
import Dashboard from './pages/Dashboard';
import YouthManagement from './pages/YouthManagement';
import Officials from './pages/Officials';
import Reports from './pages/Reports';
import Profile from './pages/Profile';
import Messages from './pages/Messages';

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { user, userData, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/" />;
  }

  // If allowedRoles is empty, allow all authenticated users
  if (allowedRoles.length === 0) {
    return children;
  }

  // If userData doesn't exist or no role, treat as 'youth' role (default for registered users)
  const userRole = userData?.role || 'youth';

  // Check if user's role is in the allowed roles
  if (allowedRoles.includes(userRole)) {
    return children;
  }

  // User doesn't have permission, redirect to dashboard
  return <Navigate to="/dashboard" />;
};

function App() {
  return (
    <Router>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#fff',
            color: '#333',
          },
          success: {
            iconTheme: {
              primary: '#059669',
              secondary: '#fff',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Landing />} />
        <Route path="/seed" element={<SeedAccounts />} />
        <Route path="/test" element={<TestPage />} />

        {/* Protected Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRoles={['admin', 'staff', 'officer', 'youth']}>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/youth"
          element={
            <ProtectedRoute allowedRoles={['admin', 'staff', 'officer']}>
              <YouthManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/officials"
          element={
            <ProtectedRoute allowedRoles={['admin', 'staff']}>
              <Officials />
            </ProtectedRoute>
          }
        />
        <Route
          path="/reports"
          element={
            <ProtectedRoute allowedRoles={['admin', 'staff', 'officer']}>
              <Reports />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute allowedRoles={['admin', 'staff', 'officer', 'youth']}>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/messages"
          element={
            <ProtectedRoute allowedRoles={['admin', 'staff', 'youth']}>
              <Messages />
            </ProtectedRoute>
          }
        />

        {/* Catch all - redirect to landing */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;
