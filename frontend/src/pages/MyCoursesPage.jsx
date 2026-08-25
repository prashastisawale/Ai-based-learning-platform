import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { enrollmentAPI, courseAPI } from '../services/api';

const MyCoursesPage = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchEnrolledCourses();
  }, [user, isAuthenticated]);

  const fetchEnrolledCourses = async () => {
    if (!user || !user.id) return;
    setLoading(true);
    setError('');

    try {
      // Fetch student enrollments
      const res = await enrollmentAPI.getStudentEnrollments(user.id);
      const enrollments = res.data.data || [];

      // Combine enrollment data with course details
      const combinedData = await Promise.all(
        enrollments.map(async (enrollment) => {
          try {
            const courseRes = await courseAPI.getCourseById(enrollment.courseId);
            return {
              ...enrollment,
              courseDetails: courseRes.data.data,
            };
          } catch (err) {
            // Fallback if individual course detail fetch fails
            return {
              ...enrollment,
              courseDetails: {
                title: enrollment.courseName || 'Course #' + enrollment.courseId,
                description: 'Enrolled course content',
                thumbnail: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=600&q=80',
              },
            };
          }
        })
      );

      setEnrolledCourses(combinedData);
    } catch (err) {
      console.error('Error fetching enrolled courses:', err);
      setError(err.response?.data?.message || 'Failed to load your enrolled courses.');
    } finally {
      setLoading(false);
    }
  };

  const getProgressColor = (pct) => {
    if (pct >= 100) return 'bg-success';
    if (pct >= 50) return 'bg-info';
    if (pct > 0) return 'bg-primary';
    return 'bg-secondary';
  };

  const getActionButton = (enrollment) => {
    const pct = enrollment.completionPercentage || 0;
    const isCompleted = enrollment.completed || pct >= 100;
    const courseId = enrollment.courseId;

    if (isCompleted) {
      return (
        <button
          onClick={() => navigate(`/player/${courseId}`)}
          className="btn btn-outline-success w-100 fw-bold rounded-3"
        >
          <i className="bi bi-patch-check-fill me-1"></i> Completed — Review Course
        </button>
      );
    }

    if (pct > 0) {
      return (
        <button
          onClick={() => navigate(`/player/${courseId}`)}
          className="btn btn-primary w-100 fw-bold rounded-3 shadow-sm"
        >
          <i className="bi bi-play-circle-fill me-1"></i> Continue Learning
        </button>
      );
    }

    return (
      <button
        onClick={() => navigate(`/player/${courseId}`)}
        className="btn btn-success w-100 fw-bold rounded-3 shadow-sm"
      >
        <i className="bi bi-play-fill me-1 fs-5"></i> Start Learning
      </button>
    );
  };

  if (loading) {
    return (
      <div className="bg-light min-vh-100 d-flex align-items-center justify-content-center py-5">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}>
            <span className="visually-hidden">Loading your courses...</span>
          </div>
          <p className="text-muted mt-3">Fetching your enrolled learning paths...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-light min-vh-100 py-4">
      {/* Header Banner */}
      <div className="bg-dark text-white py-5 mb-4 shadow-sm">
        <div className="container">
          <div className="d-flex align-items-center gap-3 mb-2">
            <div className="p-3 rounded-circle bg-primary bg-opacity-20 text-primary">
              <i className="bi bi-journal-bookmark-fill fs-2"></i>
            </div>
            <div>
              <h1 className="fw-bold display-6 mb-1">My Enrolled Courses</h1>
              <p className="text-muted mb-0">Track your learning progress and resume your active courses</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        {error && (
          <div className="alert alert-danger d-flex align-items-center gap-2 mb-4" role="alert">
            <i className="bi bi-exclamation-triangle-fill"></i>
            <div>{error}</div>
          </div>
        )}

        {!error && enrolledCourses.length === 0 ? (
          /* Empty State */
          <div className="card border-0 shadow-sm rounded-4 p-5 text-center my-4 bg-white">
            <div className="d-inline-flex p-4 rounded-circle bg-primary bg-opacity-10 text-primary mb-3 mx-auto">
              <i className="bi bi-book-half display-3"></i>
            </div>
            <h3 className="fw-bold text-dark">You aren't enrolled in any courses yet</h3>
            <p className="text-muted max-w-md mx-auto mb-4">
              Explore our extensive catalog of AI-powered and full-stack software development courses to begin your journey.
            </p>
            <div>
              <Link to="/courses" className="btn btn-primary btn-lg rounded-pill px-5 fw-bold shadow-sm">
                <i className="bi bi-search me-2"></i> Browse Course Catalog
              </Link>
            </div>
          </div>
        ) : (
          /* Enrolled Courses Grid */
          <div>
            <div className="d-flex align-items-center justify-content-between mb-4">
              <h4 className="fw-bold mb-0 text-dark">
                Enrolled Courses ({enrolledCourses.length})
              </h4>
              <Link to="/courses" className="btn btn-outline-primary btn-sm rounded-pill px-3 fw-semibold">
                <i className="bi bi-plus-circle me-1"></i> Enroll in More Courses
              </Link>
            </div>

            <div className="row g-4 mb-5">
              {enrolledCourses.map((enrollment) => {
                const course = enrollment.courseDetails || {};
                const pct = Math.round(enrollment.completionPercentage || 0);
                const isCompleted = enrollment.completed || pct >= 100;

                return (
                  <div key={enrollment.id} className="col-md-6 col-lg-4">
                    <div className="card h-100 border-0 shadow-sm rounded-4 overflow-hidden card-hover">
                      <div className="position-relative">
                        <img
                          src={
                            course.thumbnail ||
                            'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=600&q=80'
                          }
                          alt={course.title || enrollment.courseName}
                          className="card-img-top object-fit-cover"
                          style={{ height: '180px' }}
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

                        <p className="card-text text-muted small mb-4 flex-grow-1 line-clamp-2">
                          {course.description || 'Course modules, lessons, and interactive assessments.'}
                        </p>

                        {/* Progress Bar Component */}
                        <div className="mb-3">
                          <div className="d-flex justify-content-between align-items-center small mb-1">
                            <span className="fw-semibold text-dark">Course Progress</span>
                            <span className="fw-bold text-primary font-monospace">{pct}%</span>
                          </div>
                          <div className="progress" style={{ height: '8px' }}>
                            <div
                              className={`progress-bar progress-bar-striped progress-bar-animated ${getProgressColor(
                                pct
                              )}`}
                              role="progressbar"
                              style={{ width: `${pct}%` }}
                              aria-valuenow={pct}
                              aria-valuemin="0"
                              aria-valuemax="100"
                            ></div>
                          </div>
                        </div>

                        <div className="pt-2 d-flex align-items-center justify-content-between small text-muted">
                          <div className="d-flex align-items-center gap-1">
                            <i className="bi bi-person-circle me-1"></i>
                            <span>{course.instructorName || 'Instructor'}</span>
                          </div>
                          <div>
                            <i className="bi bi-calendar-event me-1"></i>
                            <span>
                              {enrollment.enrollmentDate
                                ? new Date(enrollment.enrollmentDate).toLocaleDateString()
                                : 'Enrolled'}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="card-footer bg-white border-top-0 p-4 pt-0">
                        {getActionButton(enrollment)}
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

export default MyCoursesPage;
