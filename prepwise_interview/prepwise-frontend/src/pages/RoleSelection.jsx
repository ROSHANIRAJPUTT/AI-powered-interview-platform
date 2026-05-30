import { useNavigate } from 'react-router-dom';
import Button from '../components/common/Button';
import Card from '../components/common/Card';

export default function RoleSelection() {
  const navigate = useNavigate();

  const handleRoleSelect = (selectedRole) => {
    // Navigate to signup with role in state
    navigate('/signup', { state: { role: selectedRole, locked: true } });
  };

  const handleLogin = () => {
    // Navigate to login (role selection can happen there)
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl w-full">
        <Card className="border border-slate-200 shadow-lg">
          <div className="p-8 sm:p-10">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-slate-800 mb-2">
                Continue as
              </h2>
              <p className="text-slate-600">
                Select your role to get started
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <button
                onClick={() => handleRoleSelect('student')}
                className="p-6 rounded-xl border-2 border-slate-200 hover:border-blue-500 hover:bg-blue-50 transition-all duration-200 text-left group"
              >
                <div className="text-4xl mb-3">🎓</div>
                <h3 className="text-lg font-semibold text-slate-800 mb-2 group-hover:text-blue-700">
                  Student
                </h3>
                <p className="text-sm text-slate-600">
                  Practice interviews and prepare for your career
                </p>
              </button>

              <button
                onClick={() => handleRoleSelect('alumni')}
                className="p-6 rounded-xl border-2 border-slate-200 hover:border-blue-500 hover:bg-blue-50 transition-all duration-200 text-left group"
              >
                <div className="text-4xl mb-3">👔</div>
                <h3 className="text-lg font-semibold text-slate-800 mb-2 group-hover:text-blue-700">
                  Alumni
                </h3>
                <p className="text-sm text-slate-600">
                  Mentor students and share your expertise
                </p>
              </button>

              <button
                onClick={() => handleRoleSelect('admin')}
                className="p-6 rounded-xl border-2 border-slate-200 hover:border-blue-500 hover:bg-blue-50 transition-all duration-200 text-left group"
              >
                <div className="text-4xl mb-3">⚙️</div>
                <h3 className="text-lg font-semibold text-slate-800 mb-2 group-hover:text-blue-700">
                  Admin
                </h3>
                <p className="text-sm text-slate-600">
                  Manage platform and verify users
                </p>
              </button>
            </div>

            <div className="text-center pt-4 border-t border-slate-200">
              <p className="text-sm text-slate-600 mb-3">
                Already have an account?
              </p>
              <Button
                variant="secondary"
                onClick={handleLogin}
                className="w-full"
              >
                Sign In Instead
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

