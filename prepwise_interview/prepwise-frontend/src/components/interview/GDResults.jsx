import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import Card from '../common/Card';
import Button from '../common/Button';
import Loader from '../common/Loader';
import { gdService } from '../../services/gdService';

export default function GDResults() {
  const { gdId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [results, setResults] = useState(location.state?.results || null);
  const [loading, setLoading] = useState(!results);

  useEffect(() => {
    if (!results && gdId) {
      fetchResults();
    }
  }, [gdId, results]);

  const fetchResults = async () => {
    try {
      setLoading(true);
      // Try to get from endGD response first, otherwise fetch
      const data = await gdService.endGD(gdId);
      setResults(data);
    } catch (error) {
      console.error('Error fetching GD results:', error);
      alert('Failed to load results: ' + (error.response?.data?.detail || error.message));
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader size="lg" />
      </div>
    );
  }

  if (!results) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
        <Card className="max-w-md w-full text-center py-8">
          <h2 className="text-2xl font-bold mb-4">Results Not Available</h2>
          <p className="text-slate-600 mb-6">GD results could not be loaded.</p>
          <Button onClick={() => navigate('/dashboard')}>Go to Dashboard</Button>
        </Card>
      </div>
    );
  }

  const overallScore = results.overall_score || 0;
  const scores = results.scores || {};
  const behaviorSummary = results.behavior_summary || {};

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 py-10 px-4">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-slate-800 mb-2">Group Discussion Report</h1>
          <p className="text-slate-600">Topic: {results.topic}</p>
        </div>

        {/* Overall Score */}
        <Card className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white border-0">
          <div className="text-center py-6">
            <p className="text-lg mb-2">Overall Performance Score</p>
            <p className="text-6xl font-bold">{overallScore.toFixed(1)}</p>
            <p className="text-blue-100 mt-2">out of 10.0</p>
          </div>
        </Card>

        {/* Detailed Scores */}
        <Card>
          <h2 className="text-2xl font-bold mb-4 text-slate-800">Detailed Scores</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(scores).map(([key, value]) => (
              <div key={key} className="border border-slate-200 rounded-lg p-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-semibold text-slate-700 capitalize">
                    {key.replace('_', ' ')}
                  </span>
                  <span className="text-xl font-bold text-blue-600">{value}/10</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div
                    className="bg-blue-500 h-2 rounded-full"
                    style={{ width: `${(value / 10) * 100}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Behavior Summary */}
        <Card>
          <h2 className="text-2xl font-bold mb-4 text-slate-800">Participation Metrics</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-slate-50 rounded-lg">
              <p className="text-3xl font-bold text-blue-600">
                {behaviorSummary.student_speaks_count || 0}
              </p>
              <p className="text-sm text-slate-600 mt-1">Total Speaks</p>
            </div>
            <div className="text-center p-4 bg-slate-50 rounded-lg">
              <p className="text-3xl font-bold text-green-600">
                {behaviorSummary.student_initiated ? 'Yes' : 'No'}
              </p>
              <p className="text-sm text-slate-600 mt-1">Initiated Discussion</p>
            </div>
            <div className="text-center p-4 bg-slate-50 rounded-lg">
              <p className="text-3xl font-bold text-orange-600">
                {behaviorSummary.student_interruptions || 0}
              </p>
              <p className="text-sm text-slate-600 mt-1">Interruptions Made</p>
            </div>
            <div className="text-center p-4 bg-slate-50 rounded-lg">
              <p className="text-3xl font-bold text-purple-600">
                {behaviorSummary.student_summarized ? 'Yes' : 'No'}
              </p>
              <p className="text-sm text-slate-600 mt-1">Summarized</p>
            </div>
            <div className="text-center p-4 bg-slate-50 rounded-lg">
              <p className="text-3xl font-bold text-indigo-600">
                {behaviorSummary.student_concluded ? 'Yes' : 'No'}
              </p>
              <p className="text-sm text-slate-600 mt-1">Concluded</p>
            </div>
          </div>
        </Card>

        {/* Strengths & Weaknesses */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="bg-green-50 border-green-200">
            <h2 className="text-xl font-bold mb-4 text-green-800">Strengths</h2>
            <ul className="space-y-2">
              {(results.strengths || []).map((strength, idx) => (
                <li key={idx} className="flex items-start">
                  <span className="text-green-600 mr-2">✓</span>
                  <span className="text-slate-700">{strength}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="bg-red-50 border-red-200">
            <h2 className="text-xl font-bold mb-4 text-red-800">Areas for Improvement</h2>
            <ul className="space-y-2">
              {(results.weaknesses || []).map((weakness, idx) => (
                <li key={idx} className="flex items-start">
                  <span className="text-red-600 mr-2">•</span>
                  <span className="text-slate-700">{weakness}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        {/* Role Suitability */}
        <Card className="bg-blue-50 border-blue-200">
          <h2 className="text-xl font-bold mb-3 text-blue-800">Role Suitability</h2>
          <p className="text-2xl font-semibold text-blue-700 mb-2">
            {results.role_suitability || 'Team Player'}
          </p>
          <p className="text-sm text-slate-600">
            Based on your discussion behavior and participation style
          </p>
        </Card>

        {/* Improvement Suggestions */}
        <Card>
          <h2 className="text-2xl font-bold mb-4 text-slate-800">Actionable Improvement Suggestions</h2>
          <ul className="space-y-3">
            {(results.improvement_suggestions || []).map((suggestion, idx) => (
              <li key={idx} className="flex items-start border-l-4 border-blue-500 pl-4 py-2">
                <span className="text-blue-600 font-bold mr-3">{idx + 1}.</span>
                <span className="text-slate-700">{suggestion}</span>
              </li>
            ))}
          </ul>
        </Card>

        {/* Detailed Feedback */}
        {results.detailed_feedback && (
          <Card>
            <h2 className="text-2xl font-bold mb-4 text-slate-800">Detailed Feedback</h2>
            <p className="text-slate-700 whitespace-pre-wrap leading-relaxed">
              {results.detailed_feedback}
            </p>
          </Card>
        )}

        {/* Action Buttons */}
        <div className="flex justify-center gap-4 pt-6">
          <Button variant="secondary" onClick={() => navigate('/dashboard')}>
            Back to Dashboard
          </Button>
          <Button variant="primary" onClick={() => navigate('/interview/setup')}>
            Practice Again
          </Button>
        </div>
      </div>
    </div>
  );
}

