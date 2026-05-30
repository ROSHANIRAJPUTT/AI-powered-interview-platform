import { Routes, Route, useNavigate } from 'react-router-dom';
import AlumniDirectory from '../components/alumni/AlumniDirectory';
import AlumniProfile from '../components/alumni/AlumniProfile';
import MentorshipRequest from '../components/alumni/MentorshipRequest';
import Card from '../components/common/Card';
import Button from '../components/common/Button';

export default function AlumniPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Dashboard Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-semibold text-slate-800">
            Alumni Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Connect, mentor, and stay engaged with your alumni community
          </p>
        </div>

        {/* Dashboard Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
          <Card className="border border-slate-200">
            <h3 className="text-sm font-medium text-slate-600 mb-2">
              Alumni Directory
            </h3>
            <p className="text-sm text-slate-700 mb-4">
              Browse and connect with alumni across batches
            </p>
            <Button onClick={() => navigate('/alumni/directory')}>
              View Directory
            </Button>
          </Card>

          <Card className="border border-slate-200">
            <h3 className="text-sm font-medium text-slate-600 mb-2">
              Mentorship
            </h3>
            <p className="text-sm text-slate-700 mb-4">
              Guide students and manage mentorship requests
            </p>
            <Button onClick={() => navigate('/alumni/mentorship')}>
              Mentorship Panel
            </Button>
          </Card>

          <Card className="border border-slate-200">
            <h3 className="text-sm font-medium text-slate-600 mb-2">
              My Profile
            </h3>
            <p className="text-sm text-slate-700 mb-4">
              View and update your alumni profile
            </p>
            <Button onClick={() => navigate('/alumni/profile')}>
              Go to Profile
            </Button>
          </Card>
        </div>

        {/* Routed Content Section */}
        <Card className="border border-slate-200">
          <Routes>
            <Route path="/" element={<AlumniDirectory />} />
            <Route path="/:alumniId" element={<AlumniProfile />} />
            <Route path="/mentorship" element={<MentorshipRequest />} />
          </Routes>
        </Card>
      </div>
    </div>
  );
}
