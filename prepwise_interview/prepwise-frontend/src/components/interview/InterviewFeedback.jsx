import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Card from '../common/Card';
import Button from '../common/Button';
import Loader from '../common/Loader';
import { interviewService } from '../../services/interviewService';

export default function InterviewFeedback() {
  const { interviewId } = useParams();
  const navigate = useNavigate();
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResults = async () => {
      try {
        setLoading(true);
        const data = await interviewService.getInterviewResults(interviewId);
        setResults(data);
      } catch (error) {
        console.error('Error fetching interview results:', error);
        const errorMessage = error.response?.data?.detail || error.message || 'Failed to load results';
        
        if (error.response?.status === 404) {
          alert('Interview results not found. The interview may not have been completed yet, or the interview ID is invalid.');
        } else {
          alert('Failed to load results: ' + errorMessage);
        }
      } finally {
        setLoading(false);
      }
    };

    if (interviewId) {
      fetchResults();
    }
  }, [interviewId]);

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
          <h2 className="text-xl font-semibold text-slate-800 mb-4">
            No results found
          </h2>
          <Button onClick={() => navigate('/dashboard')}>
            Go to Dashboard
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-semibold text-slate-800 mb-8">
          Interview Results
        </h1>

        {/* Overall Score */}
        <Card className="mb-6 border border-slate-200">
          <div className="text-center">
            <h2 className="text-lg font-medium text-slate-600 mb-3">
              Overall Score
            </h2>
            <div className="text-6xl font-bold text-indigo-600 mb-3">
              {results.overall_score || 0}%
            </div>
            <p className="text-sm text-slate-600 max-w-2xl mx-auto">
              {results.feedback?.overall || 'No overall feedback available'}
            </p>
          </div>
        </Card>

        {/* Score Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <Card className="border border-slate-200 text-center">
            <h3 className="text-sm font-medium text-slate-600 mb-2">
              Content Quality
            </h3>
            <div className="text-3xl font-semibold text-emerald-600">
              {results.scores?.content || 0}%
            </div>
          </Card>

          <Card className="border border-slate-200 text-center">
            <h3 className="text-sm font-medium text-slate-600 mb-2">
              Communication
            </h3>
            <div className="text-3xl font-semibold text-indigo-600">
              {results.scores?.communication || 0}%
            </div>
          </Card>

          <Card className="border border-slate-200 text-center">
            <h3 className="text-sm font-medium text-slate-600 mb-2">
              Confidence
            </h3>
            <div className="text-3xl font-semibold text-violet-600">
              {results.scores?.confidence || 0}%
            </div>
          </Card>
        </div>

        {/* Strengths */}
        {results.strengths && results.strengths.length > 0 && (
          <Card className="mb-6 border border-slate-200">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">
              Strengths
            </h2>
            <ul className="space-y-2">
              {results.strengths.map((strength, index) => (
                <li key={index} className="flex items-start text-slate-700">
                  <span className="text-emerald-500 mr-2 mt-0.5">✓</span>
                  <span>{strength}</span>
                </li>
              ))}
            </ul>
          </Card>
        )}

        {/* Weaknesses */}
        {results.weaknesses && results.weaknesses.length > 0 && (
          <Card className="mb-6 border border-slate-200">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">
              Areas for Improvement
            </h2>
            <ul className="space-y-2">
              {results.weaknesses.map((weakness, index) => (
                <li key={index} className="flex items-start text-slate-700">
                  <span className="text-amber-500 mr-2 mt-0.5">•</span>
                  <span>{weakness}</span>
                </li>
              ))}
            </ul>
          </Card>
        )}

        {/* Detailed Feedback */}
        {results.detailed_feedback && (
          <Card className="mb-6 border border-slate-200">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">
              Detailed Feedback
            </h2>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
              {results.detailed_feedback}
            </p>
          </Card>
        )}

        {/* Emotion Analysis */}
        {results.emotion_analysis && (
          <Card className="mb-6 border border-slate-200">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">
              Emotion Analysis
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Object.entries(results.emotion_analysis).map(([emotion, value]) => (
                <div key={emotion} className="text-center">
                  <div className="text-2xl font-semibold text-slate-800">
                    {value}%
                  </div>
                  <div className="text-xs text-slate-500 capitalize mt-1">
                    {emotion}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Video Analysis */}
        {results.video_analysis && (
          <Card className="mb-6 border border-slate-200">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">
              Video Analysis
            </h2>
            <div className="space-y-2 text-sm text-slate-700">
              <div>Eye Contact: {results.video_analysis.eye_contact || 0}%</div>
              <div>Attention: {results.video_analysis.attention || 0}%</div>
              <div>Facial Expressions: {results.video_analysis.facial_expressions || 'N/A'}</div>
            </div>
          </Card>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row justify-center gap-4 mt-10">
          <Button onClick={() => navigate('/dashboard')}>
            Back to Dashboard
          </Button>
          <Button
            variant="primary"
            onClick={() => navigate('/interview/setup')}
          >
            Take Another Interview
          </Button>
        </div>
      </div>
    </div>
  );
}
