import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Button from '../common/Button';
import Card from '../common/Card';
import Loader from '../common/Loader';
import { interviewService } from '../../services/interviewService';

export default function TextInterview() {
  const location = useLocation();
  const { interviewId, interviewType, currentQuestion: initialQuestion, questionNumber: initialQuestionNumber } =
    location.state || {};
  const navigate = useNavigate();

  const [currentQuestion, setCurrentQuestion] = useState(initialQuestion || '');
  const [answer, setAnswer] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [questionNumber, setQuestionNumber] = useState(initialQuestionNumber || 1);
  const [interviewEnded, setInterviewEnded] = useState(false);

  useEffect(() => {
    if (!interviewId) {
      navigate('/dashboard');
      return;
    }

    if (initialQuestion) {
      setCurrentQuestion(initialQuestion);
      setQuestionNumber(initialQuestionNumber || 1);
    }
  }, [interviewId, navigate, initialQuestion, initialQuestionNumber]);

  const handleSubmitAnswer = async () => {
    if (!answer.trim()) {
      alert('Please enter an answer');
      return;
    }

    setSubmitting(true);

    try {
      const result = await interviewService.submitAnswer(
        interviewId,
        answer
      );

      if (result.is_finished) {
        setInterviewEnded(true);

        await interviewService.endInterview(interviewId);

        setTimeout(() => {
          navigate(`/interview/${interviewId}/results`);
        }, 1500);
      } else {
        setCurrentQuestion(result.current_question || '');
        setAnswer('');
        setQuestionNumber(result.question_number || questionNumber + 1);
      }
    } catch (error) {
      console.error('Error submitting answer:', error);
      const msg =
        error.response?.data?.detail ||
        error.message ||
        'Failed to submit answer';
      alert(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEndInterview = async () => {
    if (!window.confirm('Are you sure you want to end the interview?')) return;

    try {
      await interviewService.endInterview(interviewId);
      navigate(`/interview/${interviewId}/results`);
    } catch (error) {
      alert('Failed to end interview');
    }
  };

  if (interviewEnded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Card className="max-w-md w-full text-center py-8">
          <h2 className="text-2xl font-semibold mb-2">
            Interview Complete
          </h2>
          <p className="text-sm text-slate-600">
            Redirecting to results…
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-semibold">
              Text Interview
            </h1>
            <p className="text-sm text-slate-500">
              {interviewType}
            </p>
          </div>

          <Button variant="danger" onClick={handleEndInterview}>
            End Interview
          </Button>
        </div>

        <Card>
          <span className="text-xs bg-slate-100 px-3 py-1 rounded-full">
            Question {questionNumber}
          </span>

          <h2 className="mt-3 text-lg font-medium">
            {currentQuestion || 'Loading question...'}
          </h2>
        </Card>

        <Card>
          <label className="text-sm font-medium mb-2 block">
            Your Answer
          </label>

          <textarea
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            rows={7}
            className="w-full border rounded-md p-3"
            placeholder="Write your answer here..."
          />

          <div className="mt-4 flex justify-end">
            <Button
              onClick={handleSubmitAnswer}
              disabled={submitting}
            >
              {submitting ? <Loader size="sm" /> : 'Submit Answer'}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
