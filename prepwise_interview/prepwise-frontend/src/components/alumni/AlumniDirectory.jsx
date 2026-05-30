import { useState, useEffect } from 'react';
import Card from '../common/Card';
import Button from '../common/Button';
import Loader from '../common/Loader';
import { alumniService } from '../../services/alumniService';
import { Link } from 'react-router-dom';

export default function AlumniDirectory() {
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
      const data = await alumniService.getAlumniDirectory(page, 20);
      if (page === 1) {
        setAlumni(data.alumni || []);
      } else {
        setAlumni(prev => [...prev, ...(data.alumni || [])]);
      }
      setHasMore(data.has_more || false);
    } catch (error) {
      console.error('Error fetching alumni:', error);
      const errorMessage = error.response?.data?.detail || error.message || 'Network Error';
      alert('Failed to load alumni: ' + errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (loading && page === 1) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-8">Alumni Directory</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {alumni.map((alum) => (
          <Card key={alum.id}>
            <div className="flex items-start space-x-4">
              {alum.photo_url && (
                <img
                  src={alum.photo_url}
                  alt={alum.name}
                  className="w-16 h-16 rounded-full object-cover"
                />
              )}
              <div className="flex-1">
                <h3 className="font-semibold text-lg">{alum.name}</h3>
                <p className="text-gray-600 text-sm">{alum.current_role}</p>
                <p className="text-gray-500 text-xs mt-1">{alum.company}</p>
                {alum.verified && (
                  <span className="inline-block mt-2 px-2 py-1 bg-green-100 text-green-800 text-xs rounded">
                    ✓ Verified
                  </span>
                )}
                <div className="mt-4">
                  <Link to={`/alumni/${alum.id}`}>
                    <Button variant="primary" className="w-full">
                      View Profile
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {hasMore && (
        <div className="mt-8 flex justify-center">
          <Button onClick={() => setPage(prev => prev + 1)} disabled={loading}>
            {loading ? <Loader size="sm" /> : 'Load More'}
          </Button>
        </div>
      )}
    </div>
  );
}
