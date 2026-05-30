import Card from '../common/Card';
import Loader from '../common/Loader';

export default function AlumniVerificationStatus({ profile }) {
  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="max-w-2xl mx-auto">
        <Card className="border border-slate-200">
          <div className="text-center space-y-6 py-8">
            <div className="flex justify-center">
              <div className="w-20 h-20 rounded-full bg-amber-100 flex items-center justify-center">
                <svg
                  className="w-10 h-10 text-amber-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
            </div>

            <div>
              <h2 className="text-2xl font-semibold text-slate-800 mb-2">
                Profile Under Verification
              </h2>
              <p className="text-slate-600">
                Your profile is currently under verification by the admin.
              </p>
            </div>

            <div className="bg-slate-50 rounded-lg p-6 text-left space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-700 mb-2">
                  Submitted Information:
                </h3>
                <div className="space-y-2 text-sm text-slate-600">
                  {profile?.name && (
                    <div>
                      <span className="font-medium">Name:</span> {profile.name}
                    </div>
                  )}
                  {profile?.company && (
                    <div>
                      <span className="font-medium">Company:</span> {profile.company}
                    </div>
                  )}
                  {profile?.role && (
                    <div>
                      <span className="font-medium">Role:</span> {profile.role}
                    </div>
                  )}
                  {profile?.batch && (
                    <div>
                      <span className="font-medium">Batch:</span> {profile.batch}
                    </div>
                  )}
                  {profile?.department && (
                    <div>
                      <span className="font-medium">Department:</span> {profile.department}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-800">
                <strong>What happens next?</strong>
                <br />
                Once your profile is verified by an admin, you'll receive full access to the alumni dashboard and all mentorship features.
              </p>
            </div>

            <div className="pt-4">
              <Loader size="md" />
              <p className="text-xs text-slate-500 mt-2">
                Waiting for admin approval...
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

