import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { enrollmentAPI, courseAPI } from '../services/api';

const StudentDashboard = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    loadStudentDashboardData();
  }, [user, isAuthenticated]);

  const loadStudentDashboardData = async () => {
    if (!user || !user.id) return;
    setLoading(true);
    setError('');

    try {
      // Fetch student enrollments
      const res = await enrollmentAPI.getStudentEnrollments(user.id);
      const studentEnrollments = res.data.data || [];

      // Combine enrollment data with course details (thumbnail, instructor, category)
      const combinedData = await Promise.all(
        studentEnrollments.map(async (enrollment) => {
          try {
            const courseRes = await courseAPI.getCourseById(enrollment.courseId);
            return {
              ...enrollment,
              courseDetails: courseRes.data.data,
            };
          } catch (err) {
            return {
              ...enrollment,
              courseDetails: {
                title: enrollment.courseName || 'Course #' + enrollment.courseId,
                description: 'Enrolled course content',
                thumbnail:
                  'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=600&q=80',
              },
            };
          }
        })
      );

      setEnrollments(combinedData);
    } catch (err) {
      console.error('Failed to load student dashboard:', err);
      setError(err.response?.data?.message || 'Failed to load your learning dashboard.');
    } finally {
      setLoading(false);
    }
  };

  // Stats Calculations
  const totalEnrolled = enrollments.length;
  const completedCount = enrollments.filter((e) => e.completed || (e.completionPercentage || 0) >= 100).length;
  const inProgressCount = enrollments.filter(
    (e) => !e.completed && (e.completionPercentage || 0) > 0 && (e.completionPercentage || 0) < 100
  ).length;
  const notStartedCount = enrollments.filter(
    (e) => !e.completed && (e.completionPercentage || 0) === 0
  ).length;

  const averageProgress =
    totalEnrolled > 0
      ? Math.round(
          enrollments.reduce((acc, e) => acc + (e.completionPercentage || 0), 0) / totalEnrolled
        )
      : 0;

  const getProgressColor = (pct) => {
    if (pct >= 100) return 'bg-success';
    if (pct >= 50) return 'bg-info';
    if (pct > 0) return 'bg-primary';
    return 'bg-secondary';
  };

  if (loading) {
    return (
      <div className="bg-light min-vh-100 d-flex align-items-center justify-content-center py-5">
        <div className="text-center">
          <div
            className="spinner-border text-primary"
            role="status"
            style={{ width: '3rem', height: '3rem' }}
          >
            <span className="visually-hidden">Loading Dashboard...</span>
          </div>
          <p className="text-muted mt-3">Loading your personalized learning dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-light min-vh-100 py-4">
      {/* Welcome Banner */}
      <div className="bg-dark text-white py-5 mb-4 shadow-sm">
        <div className="container">
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
            <div>
              <span className="badge bg-primary px-3 py-2 rounded-pill fw-bold mb-2">
                Student Learning Workspace
              </span>
              <h1 className="fw-bold display-6 mb-1">
                Welcome back, {user?.name || 'Student'}!
              </h1>
              <p className="text-muted mb-0">
                Track your active courses, continue where you left off, and master new skills.
              </p>
            </div>

            <div className="d-flex gap-2">
              <Link to="/my-courses" className="btn btn-outline-light rounded-pill px-4 fw-semibold">
                <i className="bi bi-play-btn me-2"></i> My Enrolled Courses
              </Link>
              <Link to="/courses" className="btn btn-primary rounded-pill px-4 fw-bold shadow-sm">
                <i className="bi bi-search me-2"></i> Browse Courses
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        {/* Alerts */}
        {error && (
          <div className="alert alert-danger d-flex align-items-center gap-2 mb-4" role="alert">
            <i className="bi bi-exclamation-triangle-fill"></i>
            <div>{error}</div>
          </div>
        )}

        {/* Dashboard Overview Counter Cards */}
        <div className="row g-3 mb-4">
          <div className="col-6 col-md-3">
            <div className="card border-0 shadow-sm rounded-4 p-3 bg-white d-flex flex-row align-items-center gap-3">
              <div className="p-3 rounded-circle bg-primary bg-opacity-10 text-primary">
                <i className="bi bi-book-half fs-2"></i>
              </div>
              <div>
                <div className="small text-muted fw-semibold">Enrolled</div>
                <h3 className="fw-bold mb-0 text-dark">{totalEnrolled}</h3>
              </div>
            </div>
          </div>

          <div className="col-6 col-md-3">
            <div className="card border-0 shadow-sm rounded-4 p-3 bg-white d-flex flex-row align-items-center gap-3">
              <div className="p-3 rounded-circle bg-warning bg-opacity-10 text-warning">
                <i className="bi bi-hourglass-split fs-2"></i>
              </div>
              <div>
                <div className="small text-muted fw-semibold">In Progress</div>
                <h3 className="fw-bold mb-0 text-warning">{inProgressCount}</h3>
              </div>
            </div>
          </div>

          <div className="col-6 col-md-3">
            <div className="card border-0 shadow-sm rounded-4 p-3 bg-white d-flex flex-row align-items-center gap-3">
              <div className="p-3 rounded-circle bg-success bg-opacity-10 text-success">
                <i className="bi bi-check-circle-fill fs-2"></i>
              </div>
              <div>
                <div className="small text-muted fw-semibold">Completed</div>
                <h3 className="fw-bold mb-0 text-success">{completedCount}</h3>
              </div>
            </div>
          </div>

          <div className="col-6 col-md-3">
            <div className="card border-0 shadow-sm rounded-4 p-3 bg-white d-flex flex-row align-items-center gap-3">
              <div className="p-3 rounded-circle bg-info bg-opacity-10 text-info">
                <i className="bi bi-graph-up-arrow fs-2"></i>
              </div>
              <div>
                <div className="small text-muted fw-semibold">Avg. Progress</div>
                <h3 className="fw-bold mb-0 text-info">{averageProgress}%</h3>
              </div>
            </div>
          </div>
        </div>

        {/* Learning Resume / Active Courses Section */}
        {enrollments.length === 0 ? (
          /* Empty State */
          <div className="card border-0 shadow-sm rounded-4 p-5 text-center my-4 bg-white">
            <div className="d-inline-flex p-4 rounded-circle bg-primary bg-opacity-10 text-primary mb-3 mx-auto">
              <i className="bi bi-journal-plus display-3"></i>
            </div>
            <h3 className="fw-bold text-dark">You Haven't Enrolled in Any Courses Yet</h3>
            <p className="text-muted max-w-md mx-auto mb-4">
              Get started by exploring our published course catalog and enrolling in AI & Full-Stack Development paths.
            </p>
            <div>
              <Link to="/courses" className="btn btn-primary btn-lg rounded-pill px-5 fw-bold shadow-sm">
                <i className="bi bi-search me-2"></i> Explore Available Courses
              </Link>
            </div>
          </div>
        ) : (
          <div>
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h4 className="fw-bold mb-0 text-dark">
                Recent Active Courses
              </h4>
              <Link to="/my-courses" className="btn btn-outline-primary btn-sm rounded-pill px-3 fw-semibold">
                View All My Courses <i className="bi bi-arrow-right ms-1"></i>
              </Link>
            </div>

            <div className="row g-4 mb-5">
              {enrollments.slice(0, 6).map((enrollment) => {
                const course = enrollment.courseDetails || {};
                const pct = Math.round(enrollment.completionPercentage || 0);
                const isCompleted = enrollment.completed || pct >= 100;

                return (
                  <div key={enrollment.id} className="col-md-6 col-lg-4">
                    <div className="card h-100 border-0 shadow-sm rounded-4 overflow-hidden card-hover bg-white">
                      <div className="position-relative">
                        <img
                          src={
                            course.thumbnail ||
                            'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=600&q=80'
                          }
                          alt={course.title || enrollment.courseName}
                          className="card-img-top object-fit-cover"
                          style={{ height: '170px' }}
                        />
                        <span
                          className={`badge border position-absolute top-0 end-0 m-3 rounded-pill px-3 py-2 fw-semibold ${
                            isCompleted
                              ? 'bg-success text-white'
                              : pct > 0
                              ? 'bg-primary text-white'
                              : 'bg-secondary text-white'
                          }`}
                        >
                          {isCompleted ? 'Completed' : pct > 0 ? 'In Progress' : 'Not Started'}
                        </span>
                      </div>

                      <div className="card-body p-4 d-flex flex-column">
                        <div className="small text-primary fw-bold text-uppercase mb-1">
                          {course.categoryName || 'General'}
                        </div>

                        <h5 className="card-title fw-bold text-dark mb-2 line-clamp-2">
                          {course.title || enrollment.courseName}
                        </h5>

                        <p className="card-text text-muted small mb-3 flex-grow-1 line-clamp-2">
                          {course.description || 'Interactive modules, video lessons, and quiz assessments.'}
                        </p>

                        {/* Progress Bar */}
                        <div className="mb-3">
                          <div className="d-flex justify-content-between align-items-center small mb-1">
                            <span className="fw-semibold text-dark">Completion</span>
                            <span className="fw-bold text-primary font-monospace">{pct}%</span>
                          </div>
                          <div className="progress" style={{ height: '7px' }}>
                            <div
                              className={`progress-bar ${getProgressColor(pct)}`}
                              role="progressbar"
                              style={{ width: `${pct}%` }}
                              aria-valuenow={pct}
                              aria-valuemin="0"
                              aria-valuemax="100"
                            ></div>
                          </div>
                        </div>

                        <div className="small text-muted d-flex align-items-center justify-content-between mb-3">
                          <span>
                            <i className="bi bi-person-circle me-1"></i> {course.instructorName || 'Instructor'}
                          </span>
                          <span>
                            <i className="bi bi-clock me-1"></i> {course.duration || 120} mins
                          </span>
                        </div>
                      </div>

                      <div className="card-footer bg-white border-top-0 p-4 pt-0">
                        <button
                          onClick={() => navigate(`/player/${enrollment.courseId}`)}
                          className={`btn w-100 fw-bold rounded-3 ${
                            isCompleted
                              ? 'btn-outline-success'
                              : pct > 0
                              ? 'btn-primary shadow-sm'
                              : 'btn-success shadow-sm'
                          }`}
                        >
                          {isCompleted ? (
                            <>
                              <i className="bi bi-patch-check-fill me-1"></i> Review Course
                            </>
                          ) : pct > 0 ? (
                            <>
                              <i className="bi bi-play-circle-fill me-1"></i> Continue Learning
                            </>
                          ) : (
                            <>
                              <i className="bi bi-play-fill me-1 fs-5"></i> Start Learning
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentDashboard;
