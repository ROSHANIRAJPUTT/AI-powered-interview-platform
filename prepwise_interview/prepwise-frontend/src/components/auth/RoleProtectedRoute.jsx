import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { authService } from '../../services/authService';
import Loader from '../common/Loader';

export default function RoleProtectedRoute({ children, allowedRoles = [] }) {
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState(null);

  useEffect(() => {
    let isMounted = true;
    let unsubscribe = null;

    const checkAuth = () => {
      unsubscribe = authService.onAuthChange(async (user) => {
        if (!isMounted) return;

        if (user) {
          setAuthenticated(true);
          try {
            // Get user role
            const role = await authService.getUserRole();
            if (isMounted) {
              setUserRole(role);
            }
          } catch (error) {
            console.error('Error getting user role:', error);
            if (isMounted) {
              setAuthenticated(false);
            }
          }
        } else {
          setAuthenticated(false);
          setUserRole(null);
        }
        if (isMounted) {
          setLoading(false);
        }
      });
    };

    checkAuth();

    return () => {
      isMounted = false;
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, []);

  // Show loader while checking authentication and role
  if (loading || (authenticated && userRole === null && allowedRoles.length > 0)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader size="lg" />
      </div>
    );
  }

  // If not authenticated, redirect to login
  if (!authenticated) {
    return <Navigate to="/login" replace />;
  }

  // Check role permissions - only if role has been determined and allowedRoles are specified
  if (userRole !== null && allowedRoles.length > 0) {
    if (!allowedRoles.includes(userRole)) {
      // Unauthorized access - redirect to user's own dashboard based on role
      if (userRole === 'alumni') {
        return <Navigate to="/alumni" replace />;
      } else if (userRole === 'admin') {
        return <Navigate to="/admin" replace />;
      } else if (userRole === 'student') {
        return <Navigate to="/dashboard" replace />;
      }
      // Unknown role - redirect to login
      return <Navigate to="/login" replace />;
    }
  }

  // Access granted - show the protected content
  return children;
}

