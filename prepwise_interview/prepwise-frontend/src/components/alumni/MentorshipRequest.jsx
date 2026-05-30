import { useState, useEffect } from 'react';
import Card from '../common/Card';
import Button from '../common/Button';
import Loader from '../common/Loader';
import { alumniService } from '../../services/alumniService';
import { authService } from '../../services/authService';

export default function MentorshipRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const user = authService.getCurrentUser();
      if (user) {
        const data = await alumniService.getMentorshipRequests(user.uid);
        setRequests(data.requests || []);
      }
    } catch (error) {
      alert('Failed to load requests: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-8">Mentorship Requests</h1>

      {requests.length === 0 ? (
        <Card>
          <p className="text-center text-gray-600">No mentorship requests yet.</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {requests.map((request) => (
            <Card key={request.id}>
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="font-semibold text-lg">{request.alumni_name}</h3>
                  <p className="text-gray-600 mt-2">{request.message}</p>
                  <p className="text-sm text-gray-500 mt-2">
                    Status: <span className={request.status === 'accepted' ? 'text-green-600' : request.status === 'rejected' ? 'text-red-600' : 'text-yellow-600'}>
                      {request.status}
                    </span>
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    {new Date(request.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
