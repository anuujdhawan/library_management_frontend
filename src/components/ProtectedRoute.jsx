import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const normalizeRole = (role) => String(role || '').trim().toLowerCase();

const ProtectedRoute = ({ children, allowedRoles }) => {
    const { user, loading } = useContext(AuthContext);

    if (loading) {
        return <div>Loading...</div>; // simple loading state
    }

    if (!user) {
        // Not logged in
        return <Navigate to="/login" />;
    }

    const normalizedAllowedRoles = allowedRoles?.map(normalizeRole);

    if (normalizedAllowedRoles && !normalizedAllowedRoles.includes(normalizeRole(user.role))) {
        return <Navigate to="/dashboard" replace />;
    }

    return children;
};

export default ProtectedRoute;
