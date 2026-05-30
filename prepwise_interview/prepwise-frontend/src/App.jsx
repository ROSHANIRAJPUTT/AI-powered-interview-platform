import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { authService } from './services/authService';
import ProtectedRoute from './components/auth/ProtectedRoute';
import RoleProtectedRoute from './components/auth/RoleProtectedRoute';
import RoleBasedRedirect from './components/auth/RoleBasedRedirect';
import Login from './components/auth/Login';
import Signup from './components/auth/Signup';
import Home from './pages/Home';
import RoleSelection from './pages/RoleSelection';
import Dashboard from './pages/Dashboard';
import InterviewPage from './pages/InterviewPage';
import InterviewFeedback from './components/interview/InterviewFeedback';
import AlumniPage from './pages/AlumniPage';
import AlumniDashboard from './pages/alumni/AlumniDashboard';
import AdminDashboard from './components/admin/AdminDashboard';
import VerifyAlumni from './components/admin/VerifyAlumni';
import AlumniManagement from './components/admin/AlumniManagement';
import StudentManagement from './components/admin/StudentManagement';
import MentorshipOversight from './components/admin/MentorshipOversight';
import InterviewAnalytics from './components/admin/InterviewAnalytics';
import ConnectAlumni from './pages/students/ConnectAlumni';
import AlumniProfileView from './pages/students/AlumniProfileView';
import GroupDiscussion from './components/interview/GroupDiscussion';
import GDResults from './components/interview/GDResults';
import Loader from './components/common/Loader';

function App() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    try {
      const unsubscribe = authService.onAuthChange((currentUser) => {
        setUser(currentUser);
        setLoading(false);
      });
      return unsubscribe;
    } catch (error) {
      setLoading(false);
    }
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader size="lg" />
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/role-selection" element={!user ? <RoleSelection /> : <RoleBasedRedirect />} />
        <Route path="/login" element={!user ? <Login /> : <RoleBasedRedirect />} />
        <Route path="/signup" element={!user ? <Signup /> : <RoleBasedRedirect />} />
        
        <Route
          path="/dashboard"
          element={
            <RoleProtectedRoute allowedRoles={['student']}>
              <Dashboard />
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/interview/setup"
          element={
            <RoleProtectedRoute allowedRoles={['student']}>
              <InterviewPage />
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/interview/:interviewId"
          element={
            <RoleProtectedRoute allowedRoles={['student']}>
              <InterviewPage />
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/interview/:interviewId/results"
          element={
            <RoleProtectedRoute allowedRoles={['student']}>
              <InterviewFeedback />
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/gd/:gdId"
          element={
            <RoleProtectedRoute allowedRoles={['student']}>
              <GroupDiscussion />
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/gd/:gdId/results"
          element={
            <RoleProtectedRoute allowedRoles={['student']}>
              <GDResults />
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/alumni"
          element={
            <RoleProtectedRoute allowedRoles={['alumni']}>
              <AlumniDashboard />
            </RoleProtectedRoute>
          }
        />
        <Route
          path="/alumni/directory/*"
          element={
            <RoleProtectedRoute allowedRoles={['alumni']}>
              <AlumniPage />
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/students/connect-alumni"
          element={
            <RoleProtectedRoute allowedRoles={['student']}>
              <ConnectAlumni />
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/students/alumni/:alumniId"
          element={
            <RoleProtectedRoute allowedRoles={['student']}>
              <AlumniProfileView />
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <RoleProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/admin/verify-alumni"
          element={
            <RoleProtectedRoute allowedRoles={['admin']}>
              <VerifyAlumni />
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/admin/alumni-management"
          element={
            <RoleProtectedRoute allowedRoles={['admin']}>
              <AlumniManagement />
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/admin/student-management"
          element={
            <RoleProtectedRoute allowedRoles={['admin']}>
              <StudentManagement />
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/admin/mentorship-oversight"
          element={
            <RoleProtectedRoute allowedRoles={['admin']}>
              <MentorshipOversight />
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/admin/interview-analytics"
          element={
            <RoleProtectedRoute allowedRoles={['admin']}>
              <InterviewAnalytics />
            </RoleProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;
