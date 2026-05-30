import { useState, useEffect } from 'react';
import { authService } from '../../services/authService';
import { alumniService } from '../../services/alumniService';
import AlumniProfileForm from '../../components/alumni/AlumniProfileForm';
import AlumniVerificationStatus from '../../components/alumni/AlumniVerificationStatus';
import MentorshipRequests from '../../components/alumni/MentorshipRequests';
import Card from '../../components/common/Card';
import Loader from '../../components/common/Loader';

export default function AlumniDashboard() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [verificationStatus, setVerificationStatus] = useState('checking'); // 'checking', 'none', 'pending', 'verified'

  useEffect(() => {
    let isMounted = true;

    const loadProfile = async () => {
      try {
        const currentUser = authService.getCurrentUser();
        if (!currentUser || !isMounted) {
          if (isMounted) setLoading(false);
          return;
        }
        
        setUser(currentUser);
        
        // Check if profile exists
        const profileData = await alumniService.getAlumniProfile(currentUser.uid);
        
        if (!isMounted) return;
        
        if (!profileData) {
          // No profile exists - show verification form
          setVerificationStatus('none');
        } else {
          setProfile(profileData);
          
          // Check verification status
          if (profileData.verified === true || profileData.verificationStatus === 'verified') {
            setVerificationStatus('verified');
          } else if (profileData.verificationStatus === 'pending' || profileData.verified === false) {
            setVerificationStatus('pending');
          } else {
            setVerificationStatus('none');
          }
        }
      } catch (error) {
        console.error('Error checking profile status:', error);
        if (isMounted) {
          setVerificationStatus('none');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  const checkProfileStatus = async () => {
    try {
      setLoading(true);
      const currentUser = authService.getCurrentUser();
      if (!currentUser) {
        setLoading(false);
        return;
      }
      
      setUser(currentUser);
      
      // Check if profile exists
      const profileData = await alumniService.getAlumniProfile(currentUser.uid);
      
      if (!profileData) {
        // No profile exists - show verification form
        setVerificationStatus('none');
      } else {
        setProfile(profileData);
        
        // Check verification status
        if (profileData.verified === true || profileData.verificationStatus === 'verified') {
          setVerificationStatus('verified');
        } else if (profileData.verificationStatus === 'pending' || profileData.verified === false) {
          setVerificationStatus('pending');
        } else {
          setVerificationStatus('none');
        }
      }
    } catch (error) {
      console.error('Error checking profile status:', error);
      setVerificationStatus('none');
    } finally {
      setLoading(false);
    }
  };

  const handleProfileSubmit = async () => {
    // After profile submission, refresh status
    await checkProfileStatus();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader size="lg" />
      </div>
    );
  }

  // No profile exists - show verification form
  if (verificationStatus === 'none') {
    return (
      <div className="min-h-screen bg-slate-50 py-10 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-semibold text-slate-800">
              Alumni Verification
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Please complete your profile to get verified
            </p>
          </div>
          <Card className="border border-slate-200">
            <h2 className="text-xl font-semibold text-slate-800 mb-4">
              Profile Information
            </h2>
            <AlumniProfileForm onProfileSubmit={handleProfileSubmit} />
          </Card>
        </div>
      </div>
    );
  }

  // Profile pending verification - show status page
  if (verificationStatus === 'pending') {
    return <AlumniVerificationStatus profile={profile} />;
  }

  // Profile verified - show full dashboard
  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-semibold text-slate-800">
                Alumni Dashboard
              </h1>
              <p className="text-sm text-slate-500 mt-1">
                Manage your profile and mentorship requests
              </p>
            </div>
            {profile?.verified && (
              <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-sm font-medium">
                ✓ Verified
              </span>
            )}
          </div>
        </div>

        {/* Section 1: Profile Management */}
        <div className="mb-8">
          <Card className="border border-slate-200">
            <h2 className="text-xl font-semibold text-slate-800 mb-4">
              Profile Management
            </h2>
            <AlumniProfileForm 
              profile={profile}
              onProfileSubmit={handleProfileSubmit}
              isEditMode={true}
            />
          </Card>
        </div>

        {/* Section 2: Mentorship Requests */}
        <div>
          <Card className="border border-slate-200">
            <h2 className="text-xl font-semibold text-slate-800 mb-4">
              Mentorship Requests
            </h2>
            <MentorshipRequests />
          </Card>
        </div>
      </div>
    </div>
  );
}

