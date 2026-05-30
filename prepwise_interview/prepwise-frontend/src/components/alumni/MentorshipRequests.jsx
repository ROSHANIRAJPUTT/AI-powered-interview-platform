import { useState, useEffect } from 'react';
import { authService } from '../../services/authService';
import { alumniService } from '../../services/alumniService';
import Card from '../common/Card';
import Button from '../common/Button';
import Loader from '../common/Loader';

export default function MentorshipRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(null);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const user = authService.getCurrentUser();
      if (user) {
        const data = await alumniService.getAlumniRequests(user.uid);
        setRequests(data.requests || []);
      }
    } catch (error) {
      console.error('Failed to load requests:', error);
      // Use dummy data if API fails
      setRequests([
        {
          id: '1',
          student_name: 'John Doe',
          message: 'I am interested in learning about software engineering career paths.',
          status: 'pending',
          created_at: new Date().toISOString()
        },
        {
          id: '2',
          student_name: 'Jane Smith',
          message: 'Would love to get guidance on transitioning to product management.',
          status: 'pending',
          created_at: new Date().toISOString()
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (requestId) => {
    try {
      setProcessing(requestId);
      await alumniService.acceptMentorshipRequest(requestId);
      // Refresh requests after accepting
      await fetchRequests();
    } catch (error) {
      alert('Failed to accept request: ' + error.message);
    } finally {
      setProcessing(null);
    }
  };

  const handleReject = async (requestId) => {
    try {
      setProcessing(requestId);
      await alumniService.rejectMentorshipRequest(requestId);
      // Refresh requests after rejecting
      await fetchRequests();
    } catch (error) {
      alert('Failed to reject request: ' + error.message);
    } finally {
      setProcessing(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader size="lg" />
      </div>
    );
  }

  const pendingRequests = requests.filter(r => r.status === 'pending');

  return (
    <div className="space-y-4">
      {pendingRequests.length === 0 ? (
        <div className="text-center py-8 text-slate-500">
          <p>No pending mentorship requests at the moment.</p>
        </div>
      ) : (
        pendingRequests.map((request) => (
          <Card key={request.id} className="border border-slate-200">
            <div className="space-y-3">
              <div>
                <h3 className="text-lg font-semibold text-slate-800">
                  {request.student_name || 'Student'}
                </h3>
                <p className="text-sm text-slate-600 mt-1">
                  {request.message}
                </p>
                <p className="text-xs text-slate-400 mt-2">
                  {new Date(request.created_at).toLocaleDateString()}
                </p>
              </div>

              <div className="flex gap-3 pt-2">
                <Button
                  variant="success"
                  onClick={() => handleAccept(request.id)}
                  disabled={processing === request.id}
                  className="flex-1"
                >
                  {processing === request.id ? (
                    <>
                      <Loader size="sm" /> Processing...
                    </>
                  ) : (
                    'Accept'
                  )}
                </Button>
                <Button
                  variant="danger"
                  onClick={() => handleReject(request.id)}
                  disabled={processing === request.id}
                  className="flex-1"
                >
                  {processing === request.id ? (
                    <>
                      <Loader size="sm" /> Processing...
                    </>
                  ) : (
                    'Reject'
                  )}
                </Button>
              </div>
            </div>
          </Card>
        ))
      )}
    </div>
  );
}

