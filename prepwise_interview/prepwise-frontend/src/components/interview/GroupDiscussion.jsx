import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Button from '../common/Button';
import Card from '../common/Card';
import Loader from '../common/Loader';
import { gdService } from '../../services/gdService';

export default function GroupDiscussion() {
  const location = useLocation();
  const navigate = useNavigate();
  const messagesEndRef = useRef(null);
  
  const { gdId, topic, aiParticipants, mode } = location.state || {};
  
  const [topicState, setTopicState] = useState(topic || '');
  const [participants] = useState(aiParticipants || []);
  const [messages, setMessages] = useState([]);
  const [studentMessage, setStudentMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [gdEnded, setGdEnded] = useState(false);
  const [behaviorTracking, setBehaviorTracking] = useState({
    student_speaks_count: 0,
    student_initiated: false,
    student_interruptions: 0,
    student_interrupted_count: 0,
    student_summarized: false,
    student_concluded: false
  });

  useEffect(() => {
    if (!gdId) {
      navigate('/interview/setup');
      return;
    }
    
    // Initialize with topic display
    if (topicState) {
      setMessages([{
        type: 'system',
        message: `Topic: ${topicState}`,
        timestamp: new Date()
      }]);
    }
  }, [gdId, navigate, topicState]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const getParticipantName = (participantId) => {
    const participant = participants.find(p => p.id === participantId);
    return participant ? participant.name : participantId;
  };

  const getParticipantColor = (participantId) => {
    const colors = {
      leader: 'bg-blue-100 text-blue-800 border-blue-300',
      aggressive: 'bg-red-100 text-red-800 border-red-300',
      logical: 'bg-green-100 text-green-800 border-green-300',
      silent: 'bg-purple-100 text-purple-800 border-purple-300',
      student: 'bg-indigo-100 text-indigo-800 border-indigo-300'
    };
    return colors[participantId] || 'bg-gray-100 text-gray-800 border-gray-300';
  };

  const handleStudentSpeak = async (interrupted = false) => {
    if (!studentMessage.trim()) {
      alert('Please enter your message');
      return;
    }

    setLoading(true);
    
    try {
      const result = await gdService.studentSpeak(gdId, studentMessage, interrupted);
      
      // Add student message
      setMessages(prev => [...prev, {
        type: 'student',
        speaker: 'student',
        speaker_name: 'You',
        message: studentMessage,
        timestamp: new Date(),
        action: interrupted ? 'interrupts' : 'speaks'
      }]);

      // Add AI responses
      if (result.ai_responses && result.ai_responses.length > 0) {
        result.ai_responses.forEach(aiMsg => {
          setMessages(prev => [...prev, {
            type: 'ai',
            speaker: aiMsg.speaker,
            speaker_name: aiMsg.speaker_name,
            message: aiMsg.message,
            timestamp: new Date(aiMsg.timestamp),
            action: aiMsg.action,
            personality: aiMsg.personality
          }]);
        });
      }

      // Update behavior tracking
      if (result.behavior_tracking) {
        setBehaviorTracking(result.behavior_tracking);
      }

      setStudentMessage('');
    } catch (error) {
      console.error('Error submitting message:', error);
      alert('Failed to submit message: ' + (error.response?.data?.detail || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleEndGD = async () => {
    if (!window.confirm('Are you sure you want to end the Group Discussion?')) {
      return;
    }

    setLoading(true);
    try {
      const result = await gdService.endGD(gdId);
      setGdEnded(true);
      
      setTimeout(() => {
        navigate(`/gd/${gdId}/results`, { state: { results: result } });
      }, 1500);
    } catch (error) {
      console.error('Error ending GD:', error);
      alert('Failed to end GD: ' + (error.response?.data?.detail || error.message));
      setLoading(false);
    }
  };

  if (gdEnded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Card className="max-w-md w-full text-center py-8">
          <h2 className="text-2xl font-semibold mb-2">Group Discussion Complete</h2>
          <p className="text-sm text-slate-600">Generating your evaluation report...</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-slate-800">Group Discussion</h1>
              <p className="text-sm text-slate-600 mt-1">{mode ? `${mode.charAt(0).toUpperCase() + mode.slice(1)} Mode` : ''}</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-xs text-slate-500">Your Turns</p>
                <p className="text-sm font-semibold text-slate-700">{behaviorTracking.student_speaks_count}</p>
              </div>
              <Button variant="danger" onClick={handleEndGD} disabled={loading}>
                End GD
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Topic Card */}
        <Card className="mb-6 bg-gradient-to-r from-blue-500 to-indigo-600 text-white border-0">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold mb-1">Discussion Topic</h2>
              <p className="text-blue-50 text-lg">{topicState || 'Loading topic...'}</p>
            </div>
          </div>
        </Card>

        {/* Participants Info */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {participants.map((participant) => (
            <Card key={participant.id} className={`text-center p-3 ${getParticipantColor(participant.id)}`}>
              <p className="text-sm font-semibold">{participant.name}</p>
              <p className="text-xs opacity-75">{participant.personality}</p>
            </Card>
          ))}
        </div>

        {/* Messages Area */}
        <Card className="mb-6" style={{ minHeight: '400px', maxHeight: '500px', overflowY: 'auto' }}>
          <div className="space-y-4 p-4">
            {messages.length === 0 ? (
              <div className="text-center text-slate-500 py-12">
                <p className="text-lg mb-2">Welcome to the Group Discussion!</p>
                <p className="text-sm">Start the conversation by sharing your thoughts on the topic.</p>
              </div>
            ) : (
              messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${
                    msg.type === 'student' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div
                    className={`max-w-[75%] rounded-lg p-3 ${
                      msg.type === 'system'
                        ? 'bg-yellow-50 border border-yellow-200 text-yellow-900 w-full text-center'
                        : msg.type === 'student'
                        ? 'bg-indigo-500 text-white'
                        : `border-2 ${getParticipantColor(msg.speaker)}`
                    }`}
                  >
                    {msg.type !== 'system' && (
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-semibold">
                          {msg.speaker_name || getParticipantName(msg.speaker)}
                        </span>
                        {msg.action && msg.action !== 'speaks' && (
                          <span className="text-xs opacity-75">({msg.action})</span>
                        )}
                      </div>
                    )}
                    <p className="text-sm whitespace-pre-wrap">{msg.message}</p>
                    <p className="text-xs opacity-75 mt-1">
                      {new Date(msg.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))
            )}
            {loading && (
              <div className="flex justify-center">
                <Loader size="sm" />
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </Card>

        {/* Input Area */}
        <Card>
          <div className="space-y-4">
            <label className="block text-sm font-semibold text-slate-700">
              Your Response
            </label>
            <textarea
              value={studentMessage}
              onChange={(e) => setStudentMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && e.ctrlKey) {
                  handleStudentSpeak(false);
                }
              }}
              rows={4}
              className="w-full border border-slate-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Share your thoughts on the topic... (Ctrl+Enter to send)"
              disabled={loading}
            />
            <div className="flex justify-between items-center">
              <Button
                variant="secondary"
                onClick={() => handleStudentSpeak(true)}
                disabled={loading || !studentMessage.trim()}
                className="text-xs"
              >
                Interrupt
              </Button>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  onClick={() => setStudentMessage('')}
                  disabled={loading}
                >
                  Clear
                </Button>
                <Button
                  variant="primary"
                  onClick={() => handleStudentSpeak(false)}
                  disabled={loading || !studentMessage.trim()}
                >
                  {loading ? <Loader size="sm" /> : 'Send'}
                </Button>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

