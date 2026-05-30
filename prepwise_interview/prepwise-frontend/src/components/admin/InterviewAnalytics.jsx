import { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import Card from '../common/Card';
import Loader from '../common/Loader';

export default function InterviewAnalytics() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const data = await adminService.getInterviewAnalytics();
      setAnalytics(data);
    } catch (error) {
      console.error('Failed to fetch interview analytics:', error);
      alert('Failed to load interview analytics: ' + error.message);
    } finally {
      setLoading(false);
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
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-800">Interview Analytics</h1>
          <p className="text-slate-600 mt-1">Platform interview statistics and insights</p>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="border border-slate-200">
            <div className="text-center">
              <p className="text-sm font-medium text-slate-600">Total Interviews</p>
              <p className="text-3xl font-bold text-blue-600 mt-2">
                {analytics?.total_interviews || 0}
              </p>
            </div>
          </Card>

          <Card className="border border-slate-200">
            <div className="text-center">
              <p className="text-sm font-medium text-slate-600">Completed</p>
              <p className="text-3xl font-bold text-emerald-600 mt-2">
                {analytics?.completed || 0}
              </p>
            </div>
          </Card>

          <Card className="border border-slate-200">
            <div className="text-center">
              <p className="text-sm font-medium text-slate-600">In Progress</p>
              <p className="text-3xl font-bold text-amber-600 mt-2">
                {analytics?.in_progress || 0}
              </p>
            </div>
          </Card>

          <Card className="border border-slate-200">
            <div className="text-center">
              <p className="text-sm font-medium text-slate-600">Average Score</p>
              <p className="text-3xl font-bold text-purple-600 mt-2">
                {analytics?.average_score || 0}%
              </p>
            </div>
          </Card>
        </div>

        {/* Interview Types */}
        {analytics?.by_type && Object.keys(analytics.by_type).length > 0 && (
          <Card className="border border-slate-200">
            <h2 className="text-xl font-semibold text-slate-800 mb-4">Interviews by Type</h2>
            <div className="space-y-3">
              {Object.entries(analytics.by_type).map(([type, count]) => (
                <div key={type} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <span className="text-sm font-medium text-slate-700 capitalize">
                    {type.replace('_', ' ')}
                  </span>
                  <span className="text-lg font-bold text-slate-900">{count}</span>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}

