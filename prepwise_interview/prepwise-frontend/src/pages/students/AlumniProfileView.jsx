import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';
import Modal from '../../components/common/Modal';
import { alumniService } from '../../services/alumniService';
import { authService } from '../../services/authService';

export default function AlumniProfileView() {
  const { alumniId } = useParams();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showSessionModal, setShowSessionModal] = useState(false);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [isStudent, setIsStudent] = useState(false);

  useEffect(() => {
    checkUserRole();
    fetchProfile();
  }, [alumniId]);

  const checkUserRole = async () => {
    try {
      const role = await authService.getUserRole();
      setIsStudent(role === 'student');
    } catch (error) {
      console.error('Error checking user role:', error);
    }
  };

  const fetchProfile = async () => {
    try {
      const data = await alumniService.getAlumniProfile(alumniId);
      // Only show verified alumni to students
      if (data && (data.verified === true || data.verificationStatus === 'verified')) {
        setProfile(data);
      } else {
        alert('This alumni profile is not available or not verified.');
        navigate('/students/connect-alumni');
      }
    } catch (error) {
      alert('Failed to load profile: ' + error.message);
      navigate('/students/connect-alumni');
    } finally {
      setLoading(false);
    }
  };

  const handleSessionRequest = async () => {
    if (!message.trim()) {
      alert('Please enter a message');
      return;
    }

    setSubmitting(true);
    try {
      await alumniService.requestMentorship(alumniId, message);
      alert('1-to-1 session request sent successfully! The alumni will be notified.');
      setShowSessionModal(false);
      setMessage('');
    } catch (error) {
      alert('Failed to send request: ' + error.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader size="lg" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Card>
          <h2 className="text-2xl font-bold mb-4">Profile not found</h2>
          <Button onClick={() => navigate('/students/connect-alumni')}>
            Back to Alumni Directory
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <Button 
          onClick={() => navigate('/students/connect-alumni')} 
          variant="secondary" 
          className="mb-6"
        >
          ← Back to Alumni Directory
        </Button>

        <Card className="mb-6">
          <div className="flex items-start space-x-6">
            {profile.photo_url && (
              <img
                src={profile.photo_url}
                alt={profile.name}
                className="w-32 h-32 rounded-full object-cover"
              />
            )}
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-2">
                <h1 className="text-3xl font-bold text-slate-800">{profile.name}</h1>
                <span className="px-3 py-1 bg-green-100 text-green-800 text-sm rounded font-medium">
                  ✓ Verified
                </span>
              </div>
              <p className="text-xl text-slate-600">{profile.current_role || profile.role}</p>
              <p className="text-slate-500">{profile.company}</p>
              {profile.batch && (
                <p className="text-sm text-slate-500 mt-1">Batch: {profile.batch}</p>
              )}
              {profile.department && (
                <p className="text-sm text-slate-500">Department: {profile.department}</p>
              )}
            </div>
          </div>
        </Card>

        {profile.bio && (
          <Card className="mb-6">
            <h2 className="text-xl font-semibold mb-4 text-slate-800">About</h2>
            <p className="text-slate-700 whitespace-pre-wrap">{profile.bio}</p>
          </Card>
        )}

        {(profile.skills || profile.expertise) && (
          <Card className="mb-6">
            <h2 className="text-xl font-semibold mb-4 text-slate-800">Skills & Expertise</h2>
            <p className="text-slate-700">{profile.skills || profile.expertise}</p>
          </Card>
        )}

        {profile.experience && profile.experience.length > 0 && (
          <Card className="mb-6">
            <h2 className="text-xl font-semibold mb-4 text-slate-800">Experience</h2>
            <div className="space-y-4">
              {profile.experience.map((exp, index) => (
                <div key={index} className="border-l-4 border-blue-500 pl-4">
                  <h3 className="font-semibold text-slate-800">{exp.role}</h3>
                  <p className="text-slate-600">{exp.company}</p>
                  <p className="text-sm text-slate-500">{exp.duration}</p>
                </div>
              ))}
            </div>
          </Card>
        )}

        {profile.education && profile.education.length > 0 && (
          <Card className="mb-6">
            <h2 className="text-xl font-semibold mb-4 text-slate-800">Education</h2>
            <div className="space-y-4">
              {profile.education.map((edu, index) => (
                <div key={index}>
                  <h3 className="font-semibold text-slate-800">{edu.degree}</h3>
                  <p className="text-slate-600">{edu.institution}</p>
                  <p className="text-sm text-slate-500">{edu.year}</p>
                </div>
              ))}
            </div>
          </Card>
        )}

        {profile.linkedin_url && (
          <Card className="mb-6">
            <h2 className="text-xl font-semibold mb-4 text-slate-800">LinkedIn</h2>
            <a
              href={profile.linkedin_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline"
            >
              {profile.linkedin_url}
            </a>
          </Card>
        )}

        <div className="flex justify-center mb-8">
          <Button
            variant="primary"
            onClick={() => setShowSessionModal(true)}
            className="px-8 py-3 text-lg"
          >
            Request 1-to-1 Session
          </Button>
        </div>

        <Modal
          isOpen={showSessionModal}
          onClose={() => setShowSessionModal(false)}
          title="Request 1-to-1 Session"
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Message <span className="text-red-500">*</span>
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={6}
                className="w-full px-4 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Tell them why you'd like a 1-to-1 session and what you hope to learn..."
              />
              <p className="text-xs text-slate-500 mt-1">
                Your request will be sent to {profile.name} for review.
              </p>
            </div>
            <div className="flex justify-end space-x-2">
              <Button
                variant="secondary"
                onClick={() => setShowSessionModal(false)}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={handleSessionRequest}
                disabled={submitting || !message.trim()}
              >
                {submitting ? <Loader size="sm" /> : 'Send Request'}
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </div>
  );
}

