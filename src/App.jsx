import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Layouts & Pages
import Login from './pages/Login';
import DashboardLayout from './components/DashboardLayout';
import Overview from './pages/Overview';
import Catalog from './pages/Catalog';
import Circulation from './pages/Circulation';
import Members from './pages/Members';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Route */}
          <Route path="/login" element={<Login />} />

          {/* Protected Routes inside Dashboard Layout */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            {/* Default nested route */}
            <Route index element={<Overview />} />

            {/* Any role can view catalog */}
            <Route path="books" element={<Catalog />} />

            {/* Restricted to Admin and Librarian */}
            <Route
              path="transactions"
              element={
                <ProtectedRoute allowedRoles={['Admin', 'Librarian']}>
                  <Circulation />
                </ProtectedRoute>
              }
            />
            <Route
              path="members"
              element={
                <ProtectedRoute allowedRoles={['Admin', 'Librarian']}>
                  <Members />
                </ProtectedRoute>
              }
            />
          </Route>

          {/* Fallback routing */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<div>Page Not Found</div>} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
