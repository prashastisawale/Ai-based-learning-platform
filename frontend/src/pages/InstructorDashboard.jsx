import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { courseAPI, categoryAPI, moduleAPI, lessonAPI } from '../services/api';
import CategoryManagerModal from '../components/CategoryManagerModal';

const InstructorDashboard = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null); // courseId being acted on
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showCategoryModal, setShowCategoryModal] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (user && user.role !== 'INSTRUCTOR' && user.role !== 'ADMIN') {
      navigate('/dashboard');
      return;
    }
    fetchInstructorData();
  }, [user, isAuthenticated]);

  const fetchInstructorData = async () => {
    if (!user || !user.id) return;
    setLoading(true);
    setError('');

    try {
      const [coursesRes, categoriesRes] = await Promise.all([
        courseAPI.getCoursesByInstructor(user.id),
        categoryAPI.getAll(),
      ]);

      const instructorCourses = coursesRes.data.data || [];

      // Enrich courses with module and lesson counts
      const enrichedCourses = await Promise.all(
        instructorCourses.map(async (course) => {
          try {
            const modulesRes = await moduleAPI.getModulesByCourse(course.id);
            const mods = modulesRes.data.data || [];

            const lessonCounts = await Promise.all(
              mods.map(async (m) => {
                try {
                  const lRes = await lessonAPI.getLessonsByModule(m.id);
                  return (lRes.data.data || []).length;
                } catch (e) {
                  return 0;
                }
              })
            );

            const totalLessons = lessonCounts.reduce((a, b) => a + b, 0);

            return {
              ...course,
              moduleCount: mods.length,
              lessonCount: totalLessons,
            };
          } catch (err) {
            return {
              ...course,
              moduleCount: 0,
              lessonCount: 0,
            };
          }
        })
      );

      setCourses(enrichedCourses);
      setCategories(categoriesRes.data.data || []);
    } catch (err) {
      console.error('Failed to load instructor dashboard:', err);
      setError(err.response?.data?.message || 'Failed to load your courses.');
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async (courseId) => {
    setActionLoading(courseId);
    setError('');
    setSuccess('');

    try {
      const res = await courseAPI.publishCourse(courseId);
      const updatedCourse = res.data.data;
      setSuccess(`"${updatedCourse.title}" published successfully!`);
      fetchInstructorData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to publish course.');
      setActionLoading(null);
    }
  };

  const handleUnpublish = async (courseId) => {
    setActionLoading(courseId);
    setError('');
    setSuccess('');

    try {
      const res = await courseAPI.unpublishCourse(courseId);
      const updatedCourse = res.data.data;
      setSuccess(`"${updatedCourse.title}" unpublished successfully!`);
      fetchInstructorData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to unpublish course.');
      setActionLoading(null);
    }
  };

  const handleDelete = async (course) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete "${course.title}"?\n\nThis will permanently remove the course, its modules, lessons, and quizzes.`
    );
    if (!confirmDelete) return;

    setActionLoading(course.id);
    setError('');
    setSuccess('');

    try {
      await courseAPI.deleteCourse(course.id);
      setSuccess(`Course "${course.title}" deleted successfully.`);
      fetchInstructorData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete course.');
      setActionLoading(null);
    }
  };

  // Stats
  const totalCourses = courses.length;
  const publishedCourses = courses.filter((c) => c.published).length;
  const draftCourses = totalCourses - publishedCourses;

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
          <p className="text-muted mt-3">Fetching instructor portal data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-light min-vh-100 py-4">
      {/* Header Banner */}
      <div className="bg-dark text-white py-5 mb-4 shadow-sm">
        <div className="container">
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
            <div>
              <div className="d-flex align-items-center gap-2 mb-2">
                <span className="badge bg-info text-dark px-3 py-2 rounded-pill fw-bold">
                  {user?.role === 'ADMIN' ? 'Administrator' : 'Instructor Portal'}
                </span>
                <span className="text-muted">• {user?.email}</span>
              </div>
              <h1 className="fw-bold display-6 mb-1">Course Authoring & Management</h1>
              <p className="text-muted mb-0">
                Manage your authored courses, organize modules, build quizzes, and update publication states.
              </p>
            </div>

            <div className="d-flex flex-wrap gap-2">
              <button
                onClick={() => setShowCategoryModal(true)}
                className="btn btn-outline-light rounded-pill px-4 fw-semibold"
              >
                <i className="bi bi-tags-fill me-2"></i> Manage Categories
              </button>

              <button
                onClick={() => navigate('/create-course')}
                className="btn btn-primary rounded-pill px-4 fw-bold shadow-sm"
              >
                <i className="bi bi-plus-lg me-2"></i> Create Course
              </button>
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

        {success && (
          <div className="alert alert-success d-flex align-items-center gap-2 mb-4" role="alert">
            <i className="bi bi-check-circle-fill"></i>
            <div>{success}</div>
          </div>
        )}

        {/* Dashboard Overview Cards */}
        <div className="row g-3 mb-4">
          <div className="col-md-4">
            <div className="card border-0 shadow-sm rounded-4 p-3 bg-white d-flex flex-row align-items-center gap-3">
              <div className="p-3 rounded-circle bg-primary bg-opacity-10 text-primary">
                <i className="bi bi-journal-album fs-2"></i>
              </div>
              <div>
                <div className="small text-muted font-semibold">Total Authored Courses</div>
                <h3 className="fw-bold mb-0 text-dark">{totalCourses}</h3>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card border-0 shadow-sm rounded-4 p-3 bg-white d-flex flex-row align-items-center gap-3">
              <div className="p-3 rounded-circle bg-success bg-opacity-10 text-success">
                <i className="bi bi-eye-fill fs-2"></i>
              </div>
              <div>
                <div className="small text-muted font-semibold">Published Courses</div>
                <h3 className="fw-bold mb-0 text-success">{publishedCourses}</h3>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card border-0 shadow-sm rounded-4 p-3 bg-white d-flex flex-row align-items-center gap-3">
              <div className="p-3 rounded-circle bg-warning bg-opacity-10 text-warning">
                <i className="bi bi-pencil-square fs-2"></i>
              </div>
              <div>
                <div className="small text-muted font-semibold">Draft / Unpublished</div>
                <h3 className="fw-bold mb-0 text-warning">{draftCourses}</h3>
              </div>
            </div>
          </div>
        </div>

        {/* Course List Section */}
        {courses.length === 0 ? (
          /* Empty State */
          <div className="card border-0 shadow-sm rounded-4 p-5 text-center my-4 bg-white">
            <div className="d-inline-flex p-4 rounded-circle bg-primary bg-opacity-10 text-primary mb-3 mx-auto">
              <i className="bi bi-folder-plus display-3"></i>
            </div>
            <h3 className="fw-bold text-dark">No Authored Courses Yet</h3>
            <p className="text-muted max-w-md mx-auto mb-4">
              Start building your curriculum by creating a new course, adding learning modules, lessons, and interactive quizzes.
            </p>
            <div>
              <button
                onClick={() => navigate('/create-course')}
                className="btn btn-primary btn-lg rounded-pill px-5 fw-bold shadow-sm"
              >
                <i className="bi bi-plus-circle me-2"></i> Create Your First Course
              </button>
            </div>
          </div>
        ) : (
          <div className="card border-0 shadow-sm rounded-4 overflow-hidden mb-5 bg-white">
            <div className="card-header bg-white p-4 border-bottom d-flex align-items-center justify-content-between">
              <h5 className="fw-bold mb-0 text-dark">
                Your Authored Courses ({courses.length})
              </h5>
              <button
                onClick={() => navigate('/create-course')}
                className="btn btn-sm btn-primary rounded-pill px-3 fw-semibold"
              >
                <i className="bi bi-plus-lg me-1"></i> New Course
              </button>
            </div>

            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light text-muted small text-uppercase">
                  <tr>
                    <th className="px-4 py-3">Course</th>
                    <th className="py-3">Category</th>
                    <th className="py-3">Structure</th>
                    <th className="py-3">Status</th>
                    <th className="py-3 text-end px-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {courses.map((course) => {
                    const isProcessing = actionLoading === course.id;

                    return (
                      <tr key={course.id}>
                        <td className="px-4 py-3">
                          <div className="d-flex align-items-center gap-3">
                            <img
                              src={
                                course.thumbnail ||
                                'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=600&q=80'
                              }
                              alt={course.title}
                              className="rounded-3 object-fit-cover"
                              style={{ width: '60px', height: '45px' }}
                            />
                            <div>
                              <div className="fw-bold text-dark">{course.title}</div>
                              <div className="small text-muted text-truncate max-w-sm">
                                {course.description}
                              </div>
                              {course.createdAt && (
                                <div className="extra-small text-muted">
                                  Created: {new Date(course.createdAt).toLocaleDateString()}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>

                        <td>
                          <span className="badge bg-secondary bg-opacity-10 text-dark border">
                            {course.categoryName || 'General'}
                          </span>
                        </td>

                        <td>
                          <div className="d-flex flex-column gap-1">
                            <span className="badge bg-primary bg-opacity-10 text-primary border border-primary small">
                              <i className="bi bi-diagram-3 me-1"></i> {course.moduleCount || 0} Modules
                            </span>
                            <span className="badge bg-secondary bg-opacity-10 text-dark border small">
                              <i className="bi bi-play-circle me-1"></i> {course.lessonCount || 0} Lessons
                            </span>
                          </div>
                        </td>

                        <td>
                          {course.published ? (
                            <span className="badge bg-success bg-opacity-10 text-success border border-success px-3 py-2 rounded-pill">
                              <i className="bi bi-check-circle-fill me-1"></i> Published
                            </span>
                          ) : (
                            <span className="badge bg-warning bg-opacity-10 text-warning border border-warning px-3 py-2 rounded-pill">
                              <i className="bi bi-pencil-fill me-1"></i> Draft
                            </span>
                          )}
                        </td>

                        <td className="text-end px-4 py-3">
                          <div className="btn-group shadow-xs" role="group">
                            {/* Manage / Edit Action */}
                            <button
                              onClick={() => navigate(`/create-course?id=${course.id}`)}
                              className="btn btn-sm btn-outline-primary"
                              title="Edit / Manage Course Content"
                            >
                              <i className="bi bi-gear-fill me-1"></i> Manage Content
                            </button>

                            {/* Publish / Unpublish Toggle */}
                            {course.published ? (
                              <button
                                onClick={() => handleUnpublish(course.id)}
                                disabled={isProcessing}
                                className="btn btn-sm btn-outline-warning text-dark"
                                title="Unpublish Course"
                              >
                                {isProcessing ? (
                                  <span className="spinner-border spinner-border-sm me-1"></span>
                                ) : (
                                  <i className="bi bi-eye-slash me-1"></i>
                                )}
                                Unpublish
                              </button>
                            ) : (
                              <button
                                onClick={() => handlePublish(course.id)}
                                disabled={isProcessing}
                                className="btn btn-sm btn-outline-success"
                                title="Publish Course to Catalog"
                              >
                                {isProcessing ? (
                                  <span className="spinner-border spinner-border-sm me-1"></span>
                                ) : (
                                  <i className="bi bi-send-fill me-1"></i>
                                )}
                                Publish
                              </button>
                            )}

                            {/* Delete Action */}
                            <button
                              onClick={() => handleDelete(course)}
                              disabled={isProcessing}
                              className="btn btn-sm btn-outline-danger"
                              title="Delete Course"
                            >
                              <i className="bi bi-trash"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Category Manager Modal */}
      <CategoryManagerModal
        show={showCategoryModal}
        onClose={() => setShowCategoryModal(false)}
        onCategoryCreated={fetchInstructorData}
      />
    </div>
  );
};

export default InstructorDashboard;
