import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';
import { alumniService } from '../../services/alumniService';

export default function ConnectAlumni() {
  const navigate = useNavigate();
  const [alumni, setAlumni] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    fetchAlumni();
  }, [page]);

  const fetchAlumni = async () => {
    try {
      setLoading(true);
      // Fetch only verified alumni for students
      const data = await alumniService.getAlumniDirectory(page, 20, true);
      if (page === 1) {
        // Filter to ensure only verified alumni are shown
        const verifiedAlumni = (data.alumni || []).filter(alum => 
          alum.verified === true || alum.verificationStatus === 'verified'
        );
        setAlumni(verifiedAlumni);
      } else {
        const verifiedAlumni = (data.alumni || []).filter(alum => 
          alum.verified === true || alum.verificationStatus === 'verified'
        );
        setAlumni(prev => [...prev, ...verifiedAlumni]);
      }
      setHasMore(data.has_more || false);
    } catch (error) {
      console.error('Error fetching alumni:', error);
      console.error('Error details:', {
        message: error.message,
        response: error.response,
        request: error.request,
        config: error.config
      });
      const errorMessage = error.response?.data?.detail || error.message || 'Network Error';
      alert('Failed to load alumni: ' + errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (loading && page === 1) {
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
          <Button 
            onClick={() => navigate('/dashboard')} 
            variant="secondary" 
            className="mb-4"
          >
            ← Back to Dashboard
          </Button>
          <h1 className="text-3xl font-bold text-slate-800 mb-2">Connect with Alumni</h1>
          <p className="text-slate-600">
            Browse verified alumni and request 1-to-1 mentorship sessions
          </p>
        </div>

        {alumni.length === 0 && !loading ? (
          <Card>
            <div className="text-center py-12">
              <p className="text-lg text-slate-600">No verified alumni available at the moment.</p>
              <p className="text-sm text-slate-500 mt-2">Check back later for new alumni profiles.</p>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {alumni.map((alum) => (
              <Card key={alum.id || alum.user_id} className="hover:shadow-lg transition-shadow">
                <div className="flex flex-col">
                  {alum.photo_url && (
                    <img
                      src={alum.photo_url}
                      alt={alum.name}
                      className="w-20 h-20 rounded-full object-cover mx-auto mb-4"
                    />
                  )}
                  <div className="text-center mb-4">
                    <h3 className="font-semibold text-lg text-slate-800 mb-1">{alum.name || 'Alumni'}</h3>
                    <p className="text-sm text-slate-600 mb-1">{alum.current_role || alum.role || 'Role not specified'}</p>
                    <p className="text-xs text-slate-500 mb-2">{alum.company || 'Company not specified'}</p>
                    {alum.batch && (
                      <p className="text-xs text-slate-500 mb-2">Batch: {alum.batch}</p>
                    )}
                    {alum.department && (
                      <p className="text-xs text-slate-500 mb-2">Department: {alum.department}</p>
                    )}
                    <span className="inline-block mt-2 px-2 py-1 bg-green-100 text-green-800 text-xs rounded font-medium">
                      ✓ Verified
                    </span>
                  </div>
                  
                  {(alum.skills || alum.expertise) && (
                    <div className="mb-4">
                      <p className="text-xs font-medium text-slate-700 mb-1">Skills:</p>
                      <p className="text-xs text-slate-600 line-clamp-2">
                        {alum.skills || alum.expertise || 'Not specified'}
                      </p>
                    </div>
                  )}
                  
                  {alum.bio && (
                    <div className="mb-4">
                      <p className="text-xs font-medium text-slate-700 mb-1">Bio:</p>
                      <p className="text-xs text-slate-600 line-clamp-3">
                        {alum.bio}
                      </p>
                    </div>
                  )}
                  
                  <Button
                    variant="primary"
                    onClick={() => navigate(`/students/alumni/${alum.id || alum.user_id}`)}
                    className="w-full mt-auto"
                  >
                    View Profile
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}

        {hasMore && alumni.length > 0 && (
          <div className="mt-8 flex justify-center">
            <Button onClick={() => setPage(prev => prev + 1)} disabled={loading}>
              {loading ? <Loader size="sm" /> : 'Load More'}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

