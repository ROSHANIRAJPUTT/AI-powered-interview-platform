import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import { interviewService } from '../services/interviewService';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import ResumeUpload from '../components/resume/ResumeUpload';
import Loader from '../components/common/Loader';

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [resumeData, setResumeData] = useState(null);
  const [interviewHistory, setInterviewHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = authService.onAuthChange((currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        fetchInterviewHistory(currentUser.uid);
      } else {
        navigate('/login');
      }
      setLoading(false);
    });

    return unsubscribe;
  }, [navigate]);

  const fetchInterviewHistory = async (userId) => {
    try {
      const history = await interviewService.getInterviewHistory(userId);
      setInterviewHistory(history.slice(0, 5)); // Show last 5
    } catch (error) {
      console.error('Failed to fetch interview history:', error);
    }
  };

  const handleLogout = async () => {
    try {
      await authService.logout();
      navigate('/login');
    } catch (error) {
      alert('Failed to logout: ' + error.message);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20">
      <nav className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-blue-600">PrepWise</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm font-medium text-slate-700 hidden sm:block">{user?.email}</span>
              <Button variant="secondary" onClick={handleLogout} className="text-sm">
                Logout
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="mb-10">
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-800 mb-2">Welcome back!</h2>
          <p className="text-slate-600 text-lg">Ready to ace your next interview?</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white border-0 shadow-lg">
              <h3 className="text-xl sm:text-2xl font-bold mb-2">Start New Interview</h3>
              <p className="text-blue-50 mb-6 text-sm sm:text-base">Practice with AI-powered mock interviews</p>
              <Button
                variant="primary"
                onClick={() => navigate('/interview/setup')}
                className="w-full py-3.5 text-base sm:text-lg bg-white text-blue-600 hover:bg-blue-50 shadow-md"
              >
                Start Interview
              </Button>
            </Card>

            {interviewHistory.length > 0 && (
              <Card>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-slate-800">Recent Interviews</h3>
                  <span className="text-sm text-slate-500 font-medium">{interviewHistory.length} of 5</span>
                </div>
                <div className="space-y-3">
                  {interviewHistory.map((interview) => (
                    <div
                      key={interview.id}
                      className="border border-slate-200 rounded-xl p-4 hover:border-blue-300 hover:bg-blue-50/50 cursor-pointer transition-all duration-200"
                      onClick={() => navigate(`/interview/${interview.id}/results`)}
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="font-semibold text-slate-800">{interview.type}</p>
                          <p className="text-sm text-slate-500 mt-1">
                            {new Date(interview.created_at).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-blue-600">
                            {interview.score || 'N/A'}
                          </p>
                          <p className="text-xs text-slate-500 font-medium">Score</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <Button
                  variant="secondary"
                  onClick={() => navigate('/interview/history')}
                  className="w-full mt-6"
                >
                  View All History
                </Button>
              </Card>
            )}
          </div>

          <div className="space-y-6">
            <ResumeUpload onUploadComplete={setResumeData} />
            
            <Card>
              <h3 className="text-xl font-bold text-slate-800 mb-4">Connect</h3>
              <p className="text-sm text-slate-600 mb-4">
                Get mentorship and guidance from verified alumni
              </p>
              <Button
                variant="primary"
                onClick={() => navigate('/students/connect-alumni')}
                className="w-full"
              >
                Connect with Alumni
              </Button>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}