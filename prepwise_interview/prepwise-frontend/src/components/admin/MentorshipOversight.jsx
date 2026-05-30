import { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import Card from '../common/Card';
import Loader from '../common/Loader';

export default function MentorshipOversight() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const data = await adminService.getAllMentorshipRequests();
      setRequests(data.requests || []);
    } catch (error) {
      console.error('Failed to fetch mentorship requests:', error);
      alert('Failed to load mentorship requests: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'accepted':
        return 'bg-emerald-100 text-emerald-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'pending':
        return 'bg-amber-100 text-amber-800';
      default:
        return 'bg-slate-100 text-slate-800';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader size="lg" />
      </div>
    );
  }

  const pendingRequests = requests.filter(r => r.status === 'pending');
  const acceptedRequests = requests.filter(r => r.status === 'accepted');
  const rejectedRequests = requests.filter(r => r.status === 'rejected');

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-800">Mentorship Oversight</h1>
          <p className="text-slate-600 mt-1">Monitor all mentorship requests and engagement</p>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="border border-slate-200">
            <div className="text-center">
              <p className="text-sm font-medium text-slate-600">Pending Requests</p>
              <p className="text-3xl font-bold text-amber-600 mt-2">{pendingRequests.length}</p>
            </div>
          </Card>
          <Card className="border border-slate-200">
            <div className="text-center">
              <p className="text-sm font-medium text-slate-600">Accepted</p>
              <p className="text-3xl font-bold text-emerald-600 mt-2">{acceptedRequests.length}</p>
            </div>
          </Card>
          <Card className="border border-slate-200">
            <div className="text-center">
              <p className="text-sm font-medium text-slate-600">Rejected</p>
              <p className="text-3xl font-bold text-red-600 mt-2">{rejectedRequests.length}</p>
            </div>
          </Card>
        </div>

        {/* All Requests Table */}
        <Card className="border border-slate-200">
          <h2 className="text-xl font-semibold text-slate-800 mb-4">All Mentorship Requests</h2>
          {requests.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              <p>No mentorship requests yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                      Student
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                      Alumni
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                      Message
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                      Date
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {requests.map((request) => (
                    <tr key={request.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">
                        {request.student_name || 'Student'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                        {request.alumni_name || 'Alumni'}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-500 max-w-xs truncate">
                        {request.message || 'No message'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(request.status)}`}>
                          {request.status || 'unknown'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                        {request.created_at ? new Date(request.created_at.seconds * 1000 || request.created_at).toLocaleDateString() : 'N/A'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

