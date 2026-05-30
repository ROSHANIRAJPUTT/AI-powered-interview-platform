import { useNavigate } from 'react-router-dom';
import Button from '../common/Button';
import Card from '../common/Card';

export default function Unauthorized() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <Card className="border border-red-200 max-w-md">
        <div className="text-center space-y-4 py-8">
          <div className="text-6xl">🚫</div>
          <h1 className="text-2xl font-bold text-slate-800">Unauthorized Access</h1>
          <p className="text-slate-600">
            You don't have permission to access this page.
          </p>
          <Button onClick={() => navigate(-1)} variant="primary" className="mt-4">
            Go Back
          </Button>
        </div>
      </Card>
    </div>
  );
}

