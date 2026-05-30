import { Link } from 'react-router-dom';
import Button from '../components/common/Button';
import Card from '../components/common/Card';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            PrepWise
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            AI-Powered Interview Preparation Platform
          </p>
          <div className="flex justify-center">
            <Link to="/role-selection">
              <Button variant="primary" className="px-8 py-3 text-lg">
                Get Started
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          <Card>
            <h3 className="text-xl font-semibold mb-2">AI-Powered Interviews</h3>
            <p className="text-gray-600">
              Practice with our advanced AI that provides personalized feedback
            </p>
          </Card>
          <Card>
            <h3 className="text-xl font-semibold mb-2">Multiple Modes</h3>
            <p className="text-gray-600">
              Text, Voice, and Video interview modes to suit your preference
            </p>
          </Card>
          <Card>
            <h3 className="text-xl font-semibold mb-2">Alumni Connect</h3>
            <p className="text-gray-600">
              Connect with verified alumni for mentorship and guidance
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
