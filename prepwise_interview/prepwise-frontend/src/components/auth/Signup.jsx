import { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { authService } from '../../services/authService';
import Button from '../common/Button';
import Loader from '../common/Loader';

export default function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('');
  const [roleLocked, setRoleLocked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Student fields
  const [collegeName, setCollegeName] = useState('');
  const [courseBranch, setCourseBranch] = useState('');
  const [yearOfStudy, setYearOfStudy] = useState('');
  
  // Alumni fields
  const [graduationYear, setGraduationYear] = useState('');
  const [currentCompany, setCurrentCompany] = useState('');
  const [jobRole, setJobRole] = useState('');
  
  // Admin fields
  const [adminSecretCode, setAdminSecretCode] = useState('');
  
  const navigate = useNavigate();
  const location = useLocation();

  // Check if role is passed from route state (from role selection)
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

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    // Validate role-specific fields
    if (role === 'student') {
      if (!collegeName || !courseBranch || !yearOfStudy) {
        setError('Please fill all student fields');
        setLoading(false);
        return;
      }
    } else if (role === 'alumni') {
      if (!collegeName || !graduationYear || !currentCompany || !jobRole) {
        setError('Please fill all alumni fields');
        setLoading(false);
        return;
      }
    } else if (role === 'admin') {
      if (!adminSecretCode) {
        setError('Admin secret code is required');
        setLoading(false);
        return;
      }
      // You can add secret code validation here
      if (adminSecretCode !== 'ADMIN_SECRET_2024') {
        setError('Invalid admin secret code');
        setLoading(false);
        return;
      }
    }

    try {
      const userData = {
        name,
        role,
        ...(role === 'student' && {
          collegeName,
          courseBranch,
          yearOfStudy
        }),
        ...(role === 'alumni' && {
          collegeName,
          graduationYear,
          currentCompany,
          jobRole
        }),
        ...(role === 'admin' && {
          adminSecretCode
        })
      };

      await authService.signUp(email, password, userData);
      
      // Redirect based on role
      if (role === 'admin') {
        navigate('/admin');
      } else if (role === 'alumni') {
        navigate('/alumni');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.message || 'Failed to create account');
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
      await authService.signInWithGoogle({ role });
      
      // Redirect based on role
      if (role === 'admin') {
        navigate('/admin');
      } else if (role === 'alumni') {
        navigate('/alumni');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.message || 'Failed to sign up with Google');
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
              Create your account
            </h2>
            <p className="text-sm text-slate-500">Join PrepWise and start your learning journey</p>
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
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  className="appearance-none block w-full px-4 py-3 border border-slate-300 rounded-lg placeholder-slate-400 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 sm:text-sm"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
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
                  placeholder="Create a strong password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Confirm Password
                </label>
                <input
                  type="password"
                  required
                  className="appearance-none block w-full px-4 py-3 border border-slate-300 rounded-lg placeholder-slate-400 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 sm:text-sm"
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            </div>

            {/* Role-specific fields */}
            {role && (
              <div className="space-y-4 transition-all duration-300 animate-fadeIn">
                {role === 'student' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        College Name
                      </label>
                      <input
                        type="text"
                        required
                        className="appearance-none block w-full px-4 py-3 border border-slate-300 rounded-lg placeholder-slate-400 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 sm:text-sm"
                        placeholder="Your college or university"
                        value={collegeName}
                        onChange={(e) => setCollegeName(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Course / Branch
                      </label>
                      <input
                        type="text"
                        required
                        className="appearance-none block w-full px-4 py-3 border border-slate-300 rounded-lg placeholder-slate-400 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 sm:text-sm"
                        placeholder="e.g., Computer Science"
                        value={courseBranch}
                        onChange={(e) => setCourseBranch(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Year of Study
                      </label>
                      <input
                        type="text"
                        required
                        className="appearance-none block w-full px-4 py-3 border border-slate-300 rounded-lg placeholder-slate-400 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 sm:text-sm"
                        placeholder="e.g., 1st Year, 2nd Year"
                        value={yearOfStudy}
                        onChange={(e) => setYearOfStudy(e.target.value)}
                      />
                    </div>
                  </>
                )}

                {role === 'alumni' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        College Name
                      </label>
                      <input
                        type="text"
                        required
                        className="appearance-none block w-full px-4 py-3 border border-slate-300 rounded-lg placeholder-slate-400 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 sm:text-sm"
                        placeholder="Your alma mater"
                        value={collegeName}
                        onChange={(e) => setCollegeName(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Graduation Year
                      </label>
                      <input
                        type="text"
                        required
                        className="appearance-none block w-full px-4 py-3 border border-slate-300 rounded-lg placeholder-slate-400 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 sm:text-sm"
                        placeholder="e.g., 2020"
                        value={graduationYear}
                        onChange={(e) => setGraduationYear(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Current Company
                      </label>
                      <input
                        type="text"
                        required
                        className="appearance-none block w-full px-4 py-3 border border-slate-300 rounded-lg placeholder-slate-400 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 sm:text-sm"
                        placeholder="Where you work now"
                        value={currentCompany}
                        onChange={(e) => setCurrentCompany(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Job Role
                      </label>
                      <input
                        type="text"
                        required
                        className="appearance-none block w-full px-4 py-3 border border-slate-300 rounded-lg placeholder-slate-400 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 sm:text-sm"
                        placeholder="Your current position"
                        value={jobRole}
                        onChange={(e) => setJobRole(e.target.value)}
                      />
                    </div>
                  </>
                )}

                {role === 'admin' && (
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Admin Secret Code
                    </label>
                    <input
                      type="password"
                      required
                      className="appearance-none block w-full px-4 py-3 border border-slate-300 rounded-lg placeholder-slate-400 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 sm:text-sm"
                      placeholder="Enter admin access code"
                      value={adminSecretCode}
                      onChange={(e) => setAdminSecretCode(e.target.value)}
                    />
                  </div>
                )}
              </div>
            )}

            <div className="pt-2">
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? <Loader size="sm" /> : 'Sign up'}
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
              <Link to="/login" className="text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors duration-200">
                Already have an account? <span className="underline">Sign in</span>
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}