import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Card from '../common/Card';
import Button from '../common/Button';
import Loader from '../common/Loader';
import Modal from '../common/Modal';
import { alumniService } from '../../services/alumniService';

export default function AlumniProfile() {
  const { alumniId } = useParams();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showMentorshipModal, setShowMentorshipModal] = useState(false);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, [alumniId]);

  const fetchProfile = async () => {
    try {
      const data = await alumniService.getAlumniProfile(alumniId);
      setProfile(data);
    } catch (error) {
      alert('Failed to load profile: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleMentorshipRequest = async () => {
    if (!message.trim()) {
      alert('Please enter a message');
      return;
    }

    setSubmitting(true);
    try {
      await alumniService.requestMentorship(alumniId, message);
      alert('Mentorship request sent successfully!');
      setShowMentorshipModal(false);
      setMessage('');
    } catch (error) {
      alert('Failed to send request: ' + error.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader size="lg" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card>
          <h2 className="text-2xl font-bold mb-4">Profile not found</h2>
          <Button onClick={() => navigate('/alumni/directory')}>Back to Directory</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <Button onClick={() => navigate('/alumni/directory')} variant="secondary" className="mb-6">
        ← Back to Directory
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
              <h1 className="text-3xl font-bold">{profile.name}</h1>
              {profile.verified && (
                <span className="px-3 py-1 bg-green-100 text-green-800 text-sm rounded">
                  ✓ Verified
                </span>
              )}
            </div>
            <p className="text-xl text-gray-600">{profile.current_role}</p>
            <p className="text-gray-500">{profile.company}</p>
            {profile.email && (
              <p className="text-gray-500 mt-2">{profile.email}</p>
            )}
          </div>
        </div>
      </Card>

      {profile.bio && (
        <Card className="mb-6">
          <h2 className="text-xl font-semibold mb-4">About</h2>
          <p className="text-gray-700 whitespace-pre-wrap">{profile.bio}</p>
        </Card>
      )}

      {profile.experience && profile.experience.length > 0 && (
        <Card className="mb-6">
          <h2 className="text-xl font-semibold mb-4">Experience</h2>
          <div className="space-y-4">
            {profile.experience.map((exp, index) => (
              <div key={index} className="border-l-4 border-blue-500 pl-4">
                <h3 className="font-semibold">{exp.role}</h3>
                <p className="text-gray-600">{exp.company}</p>
                <p className="text-sm text-gray-500">{exp.duration}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {profile.education && profile.education.length > 0 && (
        <Card className="mb-6">
          <h2 className="text-xl font-semibold mb-4">Education</h2>
          <div className="space-y-4">
            {profile.education.map((edu, index) => (
              <div key={index}>
                <h3 className="font-semibold">{edu.degree}</h3>
                <p className="text-gray-600">{edu.institution}</p>
                <p className="text-sm text-gray-500">{edu.year}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      <div className="flex justify-center">
        <Button
          variant="primary"
          onClick={() => setShowMentorshipModal(true)}
          className="px-8 py-3"
        >
          Request Mentorship
        </Button>
      </div>

      <Modal
        isOpen={showMentorshipModal}
        onClose={() => setShowMentorshipModal(false)}
        title="Request Mentorship"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Message
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={6}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Tell them why you'd like mentorship..."
            />
          </div>
          <div className="flex justify-end space-x-2">
            <Button
              variant="secondary"
              onClick={() => setShowMentorshipModal(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleMentorshipRequest}
              disabled={submitting || !message.trim()}
            >
              {submitting ? <Loader size="sm" /> : 'Send Request'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
