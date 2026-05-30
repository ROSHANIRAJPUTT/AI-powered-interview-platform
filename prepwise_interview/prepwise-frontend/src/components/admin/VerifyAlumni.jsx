import { useState, useEffect } from 'react';
import Card from '../common/Card';
import Button from '../common/Button';
import Loader from '../common/Loader';
import { alumniService } from '../../services/alumniService';

export default function VerifyAlumni() {
  const [pendingAlumni, setPendingAlumni] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPendingAlumni();
  }, []);

  const fetchPendingAlumni = async () => {
    try {
      setLoading(true);
      const data = await alumniService.getPendingAlumni();
      setPendingAlumni(data.pending_alumni || []);
    } catch (error) {
      console.error('Failed to fetch pending alumni:', error);
      alert('Failed to load pending alumni: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (alumniId, verified) => {
    const action = verified ? 'approve' : 'reject';
    if (window.confirm(`Are you sure you want to ${action} this alumni?`)) {
      try {
        await alumniService.verifyAlumni(alumniId, verified);
        await fetchPendingAlumni();
        alert(`Alumni ${action}d successfully!`);
      } catch (error) {
        alert('Failed to update verification: ' + error.message);
      }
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
          <h1 className="text-3xl font-bold text-slate-800">Pending Alumni Verification</h1>
          <p className="text-slate-600 mt-1">Review and verify alumni profile requests</p>
        </div>

        {pendingAlumni.length === 0 ? (
          <Card className="border border-slate-200">
            <div className="text-center py-8 text-slate-500">
              <p>No pending verifications.</p>
            </div>
          </Card>
        ) : (
          <Card className="border border-slate-200">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                      Email
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                      Batch
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                      Department
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                      Company
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                      Role
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                      Submitted Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {pendingAlumni.map((alum) => (
                    <tr key={alum.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">
                        {alum.name || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                        {alum.email || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                        {alum.batch || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                        {alum.department || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                        {alum.company || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                        {alum.role || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                        {alum.created_at 
                          ? new Date(alum.created_at.seconds * 1000 || alum.created_at).toLocaleDateString() 
                          : 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                        <Button
                          variant="success"
                          onClick={() => handleVerify(alum.id, true)}
                          className="text-xs"
                        >
                          ✅ Approve
                        </Button>
                        <Button
                          variant="danger"
                          onClick={() => handleVerify(alum.id, false)}
                          className="text-xs"
                        >
                          ❌ Reject
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
