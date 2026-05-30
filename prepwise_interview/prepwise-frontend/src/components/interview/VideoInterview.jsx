import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Button from '../common/Button';
import Card from '../common/Card';
import Loader from '../common/Loader';
import { interviewService } from '../../services/interviewService';
import { VideoRecorder } from '../../utils/videoRecorder';

export default function VideoInterview() {
  const location = useLocation();
  const {
    interviewId,
    interviewType,
    currentQuestion: initialQuestion,
    questionNumber: initialQuestionNumber,
  } = location.state || {};

  const navigate = useNavigate();
  const webcamRef = useRef(null);

  const [currentQuestion, setCurrentQuestion] = useState(initialQuestion || '');
  const [videoRecorder, setVideoRecorder] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [questionNumber, setQuestionNumber] = useState(initialQuestionNumber || 1);
  const [interviewEnded, setInterviewEnded] = useState(false);
  const [transcribedText, setTranscribedText] = useState('');

  useEffect(() => {
    if (!interviewId) {
      navigate('/dashboard');
      return;
    }

    if (initialQuestion) {
      setCurrentQuestion(initialQuestion);
      setQuestionNumber(initialQuestionNumber || 1);
    }

    const initVideo = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });

        if (webcamRef.current) {
          webcamRef.current.srcObject = stream;
          setVideoRecorder(new VideoRecorder(webcamRef));
        }
      } catch (error) {
        console.error('Error initializing video:', error);
        alert('Failed to access camera/microphone');
      }
    };

    initVideo();

    return () => {
      if (webcamRef.current?.srcObject) {
        const tracks = webcamRef.current.srcObject.getTracks();
        tracks.forEach(track => track.stop());
      }
    };
  }, [interviewId, navigate, initialQuestion, initialQuestionNumber]);

  const handleStartRecording = async () => {
    try {
      if (!videoRecorder) {
        alert('Video recorder not initialized');
        return;
      }

      await videoRecorder.startRecording();
      setIsRecording(true);
      setTranscribedText('');
    } catch (error) {
      alert('Failed to start recording: ' + error.message);
    }
  };

  const handleStopRecording = async () => {
    try {
      if (!videoRecorder) {
        alert('Video recorder not initialized');
        return;
      }

      const videoBlob = await videoRecorder.stopRecording();
      setIsRecording(false);
      setSubmitting(true);

      const result = await interviewService.submitAnswer(
        interviewId,
        '',
        null,
        videoBlob
      );

      if (result.is_finished) {
        setInterviewEnded(true);

        await interviewService.endInterview(interviewId);

        setTimeout(() => {
          navigate(`/interview/${interviewId}/results`);
        }, 2000);
      } else {
        setCurrentQuestion(result.current_question || '');
        setTranscribedText(result.transcribed_text || '');
        setQuestionNumber(result.question_number || questionNumber + 1);
      }
    } catch (error) {
      console.error('Error submitting video answer:', error);
      const errorMessage =
        error.response?.data?.detail ||
        error.message ||
        'Failed to process recording';
      alert('Failed to process recording: ' + errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEndInterview = async () => {
    if (window.confirm('Are you sure you want to end the interview?')) {
      try {
        await interviewService.endInterview(interviewId);
        navigate(`/interview/${interviewId}/results`);
      } catch (error) {
        alert('Failed to end interview: ' + error.message);
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader size="lg" />
      </div>
    );
  }

  if (interviewEnded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
        <Card className="max-w-md w-full text-center py-8">
          <h2 className="text-2xl font-semibold text-slate-800 mb-3">
            Interview Complete
          </h2>
          <p className="text-sm text-slate-600">
            Redirecting you to the results…
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-slate-800">
              Video Interview
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              {interviewType}
            </p>
          </div>
          <Button
            variant="danger"
            onClick={handleEndInterview}
            className="self-start sm:self-auto"
          >
            End Interview
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="border border-slate-200">
            <div className="relative bg-black rounded-lg aspect-video overflow-hidden">
              <video
                ref={webcamRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
              {isRecording && (
                <div className="absolute top-4 right-4 flex items-center gap-2 bg-red-600/90 text-white px-3 py-1.5 rounded-full">
                  <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                  <span className="text-xs font-semibold">REC</span>
                </div>
              )}
            </div>
          </Card>

          <div className="space-y-6">
            <Card className="border border-slate-200">
              <span className="text-xs text-slate-500">
                Question {questionNumber}
              </span>
              <h2 className="mt-2 text-lg font-medium text-slate-800">
                {currentQuestion || 'Loading question...'}
              </h2>
            </Card>

            <Card className="border border-slate-200">
              <div className="space-y-5">
                {transcribedText && (
                  <div className="bg-slate-50 border p-4 rounded-md">
                    <p className="text-xs text-slate-500 mb-1">
                      Transcribed Response
                    </p>
                    <p className="text-sm text-slate-700">
                      {transcribedText}
                    </p>
                  </div>
                )}

                <div className="flex justify-center gap-4">
                  {!isRecording ? (
                    <Button
                      onClick={handleStartRecording}
                      disabled={submitting}
                      variant="primary"
                      className="px-8 py-3"
                    >
                      🎥 Start Recording
                    </Button>
                  ) : (
                    <Button
                      onClick={handleStopRecording}
                      disabled={submitting}
                      variant="danger"
                      className="px-8 py-3"
                    >
                      ⏹ Stop Recording
                    </Button>
                  )}
                </div>

                {submitting && (
                  <div className="flex items-center justify-center text-sm text-slate-600">
                    <Loader size="md" />
                    <span className="ml-2">Processing your response…</span>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
