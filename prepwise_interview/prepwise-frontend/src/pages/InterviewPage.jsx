import { useLocation, useNavigate } from 'react-router-dom';
import InterviewSetup from '../components/interview/InterviewSetup';
import TextInterview from '../components/interview/TextInterview';
import VoiceInterview from '../components/interview/VoiceInterview';
import VideoInterview from '../components/interview/VideoInterview';
import GroupDiscussion from '../components/interview/GroupDiscussion';

export default function InterviewPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const path = location.pathname;

  // Check if we're in setup, active interview, or results
  if (path === '/interview/setup') {
    return <InterviewSetup />;
  }

  // Check for GD route
  if (path.includes('/gd/')) {
    return <GroupDiscussion />;
  }

  // For active interviews, we need to determine the mode
  if (path.includes('/interview/') && location.state) {
    const { mode, interviewType } = location.state;
    
    // Handle GD separately (shouldn't happen here, but safety check)
    if (interviewType === 'gd') {
      return <GroupDiscussion />;
    }
    
    if (mode === 'text') {
      return <TextInterview />;
    } else if (mode === 'voice') {
      return <VoiceInterview />;
    } else if (mode === 'video') {
      return <VideoInterview />;
    }
  }

  // Default to setup if no state
  return <InterviewSetup />;
}