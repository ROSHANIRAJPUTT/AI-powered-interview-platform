import { useState, useEffect } from 'react';
import { authService } from '../../services/authService';
import { alumniService } from '../../services/alumniService';
import Button from '../common/Button';
import Loader from '../common/Loader';

export default function AlumniProfileForm({ onProfileSubmit, profile = null, isEditMode = false }) {
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    role: '',
    department: '',
    batch: '',
    linkedinUrl: '',
    availability: true
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
      // Set name from user if available
      setFormData(prev => ({
        ...prev,
        name: currentUser.displayName || currentUser.email?.split('@')[0] || ''
      }));
    }

    // If editing existing profile, populate form
    if (profile && isEditMode) {
      setFormData({
        name: profile.name || '',
        company: profile.company || '',
        role: profile.role || '',
        department: profile.department || '',
        batch: profile.batch || '',
        linkedinUrl: profile.linkedin_url || '',
        availability: profile.availability !== false
      });
      setSubmitted(true); // Show as already submitted if editing
    }
  }, [profile, isEditMode]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await alumniService.submitAlumniProfile({
        ...formData,
        user_id: user?.uid
      });
      
      setSubmitted(true);
      if (onProfileSubmit) {
        onProfileSubmit();
      }
    } catch (error) {
      alert('Failed to submit profile: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {submitted && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-md p-4">
          <p className="text-sm font-medium text-emerald-800">
            ✓ Profile submitted for verification successfully!
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Name Field */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Name
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            readOnly={!!user?.displayName}
            className={`w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition ${
              user?.displayName ? 'bg-slate-50 cursor-not-allowed' : 'bg-white'
            }`}
            required
          />
        </div>

        {/* Company Field */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Company
          </label>
          <input
            type="text"
            name="company"
            value={formData.company}
            onChange={handleChange}
            className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition bg-white"
            required
          />
        </div>

        {/* Role Field */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Role
          </label>
          <input
            type="text"
            name="role"
            value={formData.role}
            onChange={handleChange}
            placeholder="e.g., Software Engineer, Product Manager"
            className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition bg-white"
            required
          />
        </div>

        {/* Department Field */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Department
          </label>
          <input
            type="text"
            name="department"
            value={formData.department}
            onChange={handleChange}
            placeholder="e.g., Engineering, Product, Marketing"
            className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition bg-white"
            required
          />
        </div>

        {/* Batch Field */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Batch
          </label>
          <input
            type="text"
            name="batch"
            value={formData.batch}
            onChange={handleChange}
            placeholder="e.g., 2020, 2019"
            className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition bg-white"
            required
          />
        </div>

        {/* LinkedIn URL Field (Optional) */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            LinkedIn URL <span className="text-slate-400 text-xs">(Optional)</span>
          </label>
          <input
            type="url"
            name="linkedinUrl"
            value={formData.linkedinUrl}
            onChange={handleChange}
            placeholder="https://linkedin.com/in/yourprofile"
            className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition bg-white"
          />
        </div>

        {/* Availability Toggle */}
        <div className="flex items-center space-x-3">
          <input
            type="checkbox"
            name="availability"
            id="availability"
            checked={formData.availability}
            onChange={handleChange}
            className="w-5 h-5 text-blue-600 border-slate-300 rounded focus:ring-2 focus:ring-blue-500"
          />
          <label htmlFor="availability" className="text-sm font-medium text-slate-700">
            Available for Mentorship
          </label>
        </div>

        {/* Submit Button */}
        <div className="pt-2">
          <Button
            type="submit"
            disabled={loading || submitted}
            className="w-full"
          >
            {loading ? (
              <>
                <Loader size="sm" /> Submitting...
              </>
            ) : submitted && !isEditMode ? (
              'Profile Submitted'
            ) : isEditMode ? (
              'Update Profile'
            ) : (
              'Submit Profile for Verification'
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}

