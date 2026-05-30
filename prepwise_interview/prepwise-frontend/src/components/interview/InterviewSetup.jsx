import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../common/Button';
import Card from '../common/Card';
import { interviewService } from '../../services/interviewService';
import Loader from '../common/Loader';

export default function InterviewSetup({ resumeData }) {
  const [interviewType, setInterviewType] = useState('');
  const [mode, setMode] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const interviewTypes = [
    { id: 'hr', name: 'HR Interview', description: 'Behavioral and situational questions' },
    { id: 'technical', name: 'Technical Interview', description: 'Technical skills and problem-solving' },
    { id: 'gd', name: 'Group Discussion', description: 'Communication and group dynamics' }
  ];

  const modes = [
    { id: 'text', name: 'Text', description: 'Type your answers' },
    { id: 'voice', name: 'Voice', description: 'Speak your answers' },
    { id: 'video', name: 'Video', description: 'Face-to-face interview simulation' }
  ];

  const handleStart = async () => {
    if (!interviewType || !mode) {
      alert('Please select both interview type and mode');
      return;
    }

    setLoading(true);
    try {
      console.log('START INTERVIEW PAYLOAD →', interviewType, mode);

      // ✅ COMMON SERVICE FOR ALL (HR / TECH / GD)
      const result = await interviewService.startInterview(
        interviewType,
        mode,
        resumeData
      );

      navigate(`/interview/${result.interview_id}`, {
        state: {
          interviewType,
          mode,
          interviewId: result.interview_id,
          currentQuestion: result.current_question,
          questionNumber: result.question_number || 1
        }
      });
    } catch (error) {
      console.error('Start interview error:', error);
      alert(
        'Failed to start interview: ' +
          (error.response?.data?.detail || error.message)
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-800 mb-3">
            Setup Your Interview
          </h1>
          <p className="text-slate-600 text-base sm:text-lg">
            Choose your interview type and preferred mode to begin
          </p>
        </div>

        <div className="space-y-10">
          {/* Interview Type */}
          <div>
            <h2 className="text-xl font-bold text-slate-800 mb-4">
              Select Interview Type
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {interviewTypes.map((type) => (
                <Card
                  key={type.id}
                  onClick={() => setInterviewType(type.id)}
                  className={`cursor-pointer transition-all ${
                    interviewType === type.id
                      ? 'ring-2 ring-blue-500 bg-blue-50'
                      : 'hover:shadow-lg'
                  }`}
                >
                  <h3 className="text-lg font-semibold">{type.name}</h3>
                  <p className="text-sm text-slate-600">{type.description}</p>
                </Card>
              ))}
            </div>
          </div>

          {/* Mode */}
          <div>
            <h2 className="text-xl font-bold text-slate-800 mb-4">
              Select Mode
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {modes.map((m) => (
                <Card
                  key={m.id}
                  onClick={() => setMode(m.id)}
                  className={`cursor-pointer transition-all ${
                    mode === m.id
                      ? 'ring-2 ring-blue-500 bg-blue-50'
                      : 'hover:shadow-lg'
                  }`}
                >
                  <h3 className="text-lg font-semibold">{m.name}</h3>
                  <p className="text-sm text-slate-600">{m.description}</p>
                </Card>
              ))}
            </div>
          </div>

          {/* Start Button */}
          <div className="flex justify-center">
            <Button
              onClick={handleStart}
              disabled={loading || !interviewType || !mode}
              className="px-10 py-4 text-lg"
            >
              {loading ? <Loader size="sm" /> : 'Start Interview'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
