import { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { authService } from '../../services/authService';
import Button from '../common/Button';
import Loader from '../common/Loader';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('');
  const [roleLocked, setRoleLocked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  // Check if role is passed from route state
  useEffect(() => {
    if (location.state?.role) {
      setRole(location.state.role);
      setRoleLocked(location.state.locked || false);
    }
  }, [location]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!role) {
      setError('Please select a role');
      setLoading(false);
      return;
    }

    try {
      const result = await authService.login(email, password, role);
      const userRole = result.role || role;
      
      // Redirect based on role
      if (userRole === 'admin') {
        navigate('/admin');
      } else if (userRole === 'alumni') {
        navigate('/alumni');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.message || 'Failed to login');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError('');

    if (!role) {
      setError('Please select a role before signing in with Google');
      setLoading(false);
      return;
    }

    try {
      const result = await authService.signInWithGoogle({ role });
      const userRole = result.role || role;
      
      // Redirect based on role
      if (userRole === 'admin') {
        navigate('/admin');
      } else if (userRole === 'alumni') {
        navigate('/alumni');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.message || 'Failed to login with Google');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-8 sm:p-10">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-slate-800 mb-2">
              Sign in to PrepWise
            </h2>
            <p className="text-sm text-slate-500">Welcome back! Please enter your details</p>
          </div>
          
          <form className="space-y-6" onSubmit={handleSubmit}>
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm animate-fadeIn">
                {error}
              </div>
            )}
            
            {/* Role Selection */}
            <div className="space-y-3">
              <label className="block text-sm font-semibold text-slate-700">
                {roleLocked ? 'Role' : 'Select Your Role'} {!roleLocked && <span className="text-red-500">*</span>}
                {roleLocked && (
                  <span className="ml-2 text-xs text-slate-500">(Cannot be changed)</span>
                )}
              </label>
              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                {['student', 'alumni', 'admin'].map((roleOption) => (
                  <button
                    key={roleOption}
                    type="button"
                    onClick={() => !roleLocked && setRole(roleOption)}
                    disabled={roleLocked}
                    className={`p-3 sm:p-4 rounded-xl border-2 transition-all duration-200 text-xs sm:text-sm font-semibold capitalize ${
                      role === roleOption
                        ? 'border-blue-500 bg-blue-50 text-blue-700 shadow-md scale-105'
                        : roleLocked
                        ? 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:bg-slate-50'
                    }`}
                  >
                    {roleOption}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  className="appearance-none block w-full px-4 py-3 border border-slate-300 rounded-lg placeholder-slate-400 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 sm:text-sm"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Password
                </label>
                <input
                  type="password"
                  required
                  className="appearance-none block w-full px-4 py-3 border border-slate-300 rounded-lg placeholder-slate-400 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 sm:text-sm"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <div className="pt-2">
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? <Loader size="sm" /> : 'Sign in'}
              </Button>
            </div>

            <div className="mt-6">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-3 bg-white text-slate-500 font-medium">Or continue with</span>
                </div>
              </div>

              <div className="mt-6">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleGoogleSignIn}
                  disabled={loading}
                  className="w-full"
                >
                  Google
                </Button>
              </div>
            </div>

            <div className="text-center pt-2">
              <Link to="/signup" className="text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors duration-200">
                Don't have an account? <span className="underline">Sign up</span>
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}