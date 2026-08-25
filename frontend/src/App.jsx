import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import RoleRoute from './components/RoleRoute';

// Page Imports
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CourseListing from './pages/CourseListing';
import CourseDetail from './pages/CourseDetail';
import StudentDashboard from './pages/StudentDashboard';
import InstructorDashboard from './pages/InstructorDashboard';
import CreateCoursePage from './pages/CreateCoursePage';
import MyCoursesPage from './pages/MyCoursesPage';
import CoursePlayer from './pages/CoursePlayer';

function AppContent() {
  const [backendStatus, setBackendStatus] = useState({ loading: true, data: null, error: null });
  const [aiStatus, setAiStatus] = useState({ loading: true, data: null, error: null });

  useEffect(() => {
    // Check Spring Boot Backend Connectivity
    axios.get('http://localhost:8085/api/health')
      .then(res => setBackendStatus({ loading: false, data: res.data, error: null }))
      .catch(err => setBackendStatus({ loading: false, data: null, error: err.message }));

    // Check Python AI Microservice Connectivity
    axios.get('http://localhost:8000/health')
      .then(res => setAiStatus({ loading: false, data: res.data, error: null }))
      .catch(err => setAiStatus({ loading: false, data: null, error: err.message }));
  }, []);

  return (
    <div className="min-vh-100 bg-light d-flex flex-column">
      <Navbar />

      <main className="flex-grow-1">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<CourseListing />} />
          <Route path="/courses" element={<CourseListing />} />
          <Route path="/courses/:id" element={<CourseDetail />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Authenticated Protected Routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<StudentDashboard />} />
            <Route path="/my-courses" element={<MyCoursesPage />} />
            <Route path="/player/:courseId" element={<CoursePlayer />} />
          </Route>

          {/* Instructor & Admin Protected Routes */}
          <Route element={<RoleRoute allowedRoles={['INSTRUCTOR', 'ADMIN']} />}>
            <Route path="/instructor" element={<InstructorDashboard />} />
            <Route path="/create-course" element={<CreateCoursePage />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {/* Footer with Microservices Baseline Verification Bar */}
      <footer className="bg-dark text-white py-3 mt-5 small">
        <div className="container d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div>
            © 2026 AI Learning Platform — Production Quality College Project Architecture
          </div>
          <div className="d-flex align-items-center gap-3">
            <span>
              Backend (Port 8085):{' '}
              {backendStatus.loading ? (
                <span className="badge bg-secondary">checking...</span>
              ) : backendStatus.data ? (
                <span className="badge bg-success">UP (v{backendStatus.data.version})</span>
              ) : (
                <span className="badge bg-danger">DOWN</span>
              )}
            </span>
            <span>
              AI Engine (Port 8000):{' '}
              {aiStatus.loading ? (
                <span className="badge bg-secondary">checking...</span>
              ) : aiStatus.data ? (
                <span className="badge bg-success">UP (v{aiStatus.data.version})</span>
              ) : (
                <span className="badge bg-danger">DOWN</span>
              )}
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
}

export default App;
