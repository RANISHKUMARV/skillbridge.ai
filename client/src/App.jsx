import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';

// Student Pages
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import ResumeUpload from './pages/ResumeUpload';
import SkillsManager from './pages/SkillsManager';
import AptitudeQuiz from './pages/AptitudeQuiz';
import CommunicationTest from './pages/CommunicationTest';
import Eligibility from './pages/Eligibility';
import RoadmapView from './pages/RoadmapView';
import ProgressHistory from './pages/ProgressHistory';

// Admin Pages
import AdminDashboard from './pages/AdminDashboard';
import AdminStudentDetail from './pages/AdminStudentDetail';
import AdminCompanies from './pages/AdminCompanies';
import AdminHeatmap from './pages/AdminHeatmap';

const App = () => {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen bg-[#0B1329] text-slate-100 flex flex-col">
          <Navbar />
          <div className="flex-grow">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Student Protected Routes */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <Profile />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/resume"
                element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <ResumeUpload />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/skills"
                element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <SkillsManager />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/aptitude"
                element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <AptitudeQuiz />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/communication"
                element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <CommunicationTest />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/eligibility"
                element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <Eligibility />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/roadmap"
                element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <RoadmapView />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/progress"
                element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <ProgressHistory />
                  </ProtectedRoute>
                }
              />

              {/* Admin Protected Routes */}
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/students/:id"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminStudentDetail />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/companies"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminCompanies />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/heatmap"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminHeatmap />
                  </ProtectedRoute>
                }
              />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </div>
      </AuthProvider>
    </Router>
  );
};

export default App;
