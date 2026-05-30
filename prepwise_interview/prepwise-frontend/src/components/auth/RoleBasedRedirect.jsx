import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { authService } from '../../services/authService';
import Loader from '../common/Loader';

export default function RoleBasedRedirect() {
  const [loading, setLoading] = useState(true);
  const [redirectPath, setRedirectPath] = useState('/dashboard');
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const getRedirectPath = async () => {
      try {
        // First check if user is actually authenticated
        const currentUser = authService.getCurrentUser();
        if (!currentUser) {
          // Not authenticated - redirect to home
          if (isMounted) {
            setRedirectPath('/');
            setAuthenticated(false);
            setLoading(false);
          }
          return;
        }

        setAuthenticated(true);
        
        // Get role only if user is authenticated
        const role = await authService.getUserRole();
        
        if (!isMounted) return;
        
        if (role === 'admin') {
          setRedirectPath('/admin');
        } else if (role === 'alumni') {
          setRedirectPath('/alumni');
        } else {
          setRedirectPath('/dashboard');
        }
      } catch (error) {
        console.error('Error getting user role:', error);
        if (isMounted) {
          setRedirectPath('/');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    getRedirectPath();

    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader size="lg" />
      </div>
    );
  }

  // If not authenticated, redirect to home instead of dashboard
  if (!authenticated) {
    return <Navigate to="/" replace />;
  }

  return <Navigate to={redirectPath} replace />;
}

