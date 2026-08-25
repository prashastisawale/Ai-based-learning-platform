import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { courseAPI, moduleAPI, lessonAPI, enrollmentAPI, quizAPI } from '../services/api';

const CourseDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [course, setCourse] = useState(null);
  const [modules, setModules] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [error, setError] = useState('');
  const [enrollError, setEnrollError] = useState('');
  const [enrollSuccess, setEnrollSuccess] = useState('');

  useEffect(() => {
    fetchCourseData();
  }, [id, user]);

  const fetchCourseData = async () => {
    setLoading(true);
    setError('');
    try {
      // 1. Fetch Course details
      const courseRes = await courseAPI.getCourseById(id);
      const courseData = courseRes.data.data;
      setCourse(courseData);

      // 2. Fetch Modules
      const modulesRes = await moduleAPI.getModulesByCourse(id);
      const modulesData = modulesRes.data.data || [];

      // 3. Fetch Lessons for each Module
      const modulesWithLessons = await Promise.all(
        modulesData.map(async (mod) => {
          try {
            const lessonsRes = await lessonAPI.getLessonsByModule(mod.id);
            return { ...mod, lessons: lessonsRes.data.data || [] };
          } catch (err) {
            return { ...mod, lessons: [] };
          }
        })
      );
      setModules(modulesWithLessons);

      // 4. Fetch Quizzes for the course
      try {
        const quizzesRes = await quizAPI.getQuizzesByCourse(id);
        setQuizzes(quizzesRes.data.data || []);
      } catch (err) {
        setQuizzes([]);
      }

      // 5. Check if Student is Enrolled
      if (user && user.role === 'STUDENT') {
        try {
          const enrollmentsRes = await enrollmentAPI.getStudentEnrollments(user.id);
          const studentEnrollments = enrollmentsRes.data.data || [];
          const enrolled = studentEnrollments.some(
            (e) => String(e.courseId) === String(id)
          );
          setIsEnrolled(enrolled);
        } catch (err) {
          console.error('Failed to check enrollment status', err);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load course details.');
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    setEnrolling(true);
    setEnrollError('');
    setEnrollSuccess('');

    try {
      await enrollmentAPI.enrollInCourse(id);
      setIsEnrolled(true);
      setEnrollSuccess('Successfully enrolled in the course!');
    } catch (err) {
      setEnrollError(err.response?.data?.message || 'Enrollment failed. Please try again.');
    } finally {
      setEnrolling(false);
    }
  };

  const getDifficultyBadge = (level) => {
    switch (level?.toLowerCase()) {
      case 'beginner': return 'bg-success bg-opacity-10 text-success border-success';
      case 'intermediate': return 'bg-warning bg-opacity-10 text-warning border-warning';
      case 'advanced': return 'bg-danger bg-opacity-10 text-danger border-danger';
      default: return 'bg-primary bg-opacity-10 text-primary border-primary';
    }
  };

  if (loading) {
    return (
      <div className="bg-light min-vh-100 d-flex align-items-center justify-content-center py-5">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}>
            <span className="visually-hidden">Loading course details...</span>
          </div>
          <p className="text-muted mt-3">Fetching course content...</p>
        </div>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger text-center shadow-sm p-4 rounded-4">
          <i className="bi bi-exclamation-triangle-fill display-4 d-block mb-3"></i>
          <h4 className="fw-bold">{error || 'Course Not Found'}</h4>
          <p className="text-muted mb-4">The requested course may have been removed or is currently unavailable.</p>
          <Link to="/courses" className="btn btn-primary rounded-pill px-4">
            <i className="bi bi-arrow-left me-2"></i> Back to Course Catalog
          </Link>
        </div>
      </div>
    );
  }

  const totalLessons = modules.reduce((acc, m) => acc + (m.lessons ? m.lessons.length : 0), 0);

  return (
    <div className="bg-light min-vh-100 py-4">
      {/* Course Hero Banner */}
      <div className="bg-dark text-white py-5 mb-4 shadow-sm">
        <div className="container">
          <div className="row align-items-center g-4">
            <div className="col-lg-8">
              <nav aria-label="breadcrumb">
                <ol className="breadcrumb mb-3">
                  <li className="breadcrumb-item">
                    <Link to="/courses" className="text-decoration-none text-muted">Courses</Link>
                  </li>
                  <li className="breadcrumb-item text-primary active" aria-current="page">
                    {course.categoryName || 'General'}
                  </li>
                </ol>
              </nav>

              <h1 className="fw-bold display-5 mb-3">{course.title}</h1>
              <p className="lead text-muted mb-4 line-clamp-3">{course.description}</p>

              <div className="d-flex flex-wrap align-items-center gap-3 text-muted small">
                <div className="d-flex align-items-center gap-2 bg-secondary bg-opacity-20 px-3 py-2 rounded-3 text-white">
                  <i className="bi bi-person-circle fs-5 text-primary"></i>
                  <span>Instructor: <strong>{course.instructorName || 'Dr. Sarah Jenkins'}</strong></span>
                </div>

                <span className={`badge border px-3 py-2 rounded-pill fw-semibold ${getDifficultyBadge(course.difficultyLevel)}`}>
                  {course.difficultyLevel || 'Beginner'}
                </span>

                <div className="d-flex align-items-center gap-1 text-white">
                  <i className="bi bi-clock text-primary me-1"></i>
                  <span>{course.duration || 120} mins</span>
                </div>

                <div className="d-flex align-items-center gap-1 text-white">
                  <i className="bi bi-book text-primary me-1"></i>
                  <span>{totalLessons} Lessons ({modules.length} Modules)</span>
                </div>
              </div>
            </div>

            {/* Course Action Card */}
            <div className="col-lg-4">
              <div className="card border-0 shadow-lg rounded-4 overflow-hidden">
                <img
                  src={course.thumbnail || 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=600&q=80'}
                  alt={course.title}
                  className="card-img-top object-fit-cover"
                  style={{ height: '220px' }}
                />
                <div className="card-body p-4 text-center">
                  {enrollError && (
                    <div className="alert alert-danger small mb-3">{enrollError}</div>
                  )}
                  {enrollSuccess && (
                    <div className="alert alert-success small mb-3">{enrollSuccess}</div>
                  )}

                  {isEnrolled ? (
                    <div className="d-grid gap-2">
                      <div className="alert alert-info py-2 small mb-2">
                        <i className="bi bi-check-circle-fill me-1"></i> You are enrolled in this course
                      </div>
                      <button
                        onClick={() => navigate(`/player/${course.id}`)}
                        className="btn btn-success btn-lg fw-bold shadow-sm rounded-3"
                      >
                        <i className="bi bi-play-fill me-2 fs-5"></i> Start / Continue Learning
                      </button>
                    </div>
                  ) : (
                    <div className="d-grid gap-2">
                      <button
                        onClick={handleEnroll}
                        disabled={enrolling}
                        className="btn btn-primary btn-lg fw-bold shadow-sm rounded-3"
                      >
                        {enrolling ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                            Enrolling...
                          </>
                        ) : (
                          <>
                            <i className="bi bi-journal-plus me-2"></i> Enroll Now (Free)
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="container my-4">
        <div className="row g-4">
          {/* Left Column: Course Curriculum */}
          <div className="col-lg-8">
            <div className="card border-0 shadow-sm rounded-4 p-4 mb-4">
              <h4 className="fw-bold mb-4 d-flex align-items-center gap-2">
                <i className="bi bi-list-nested text-primary"></i> Course Curriculum
              </h4>

              {modules.length === 0 ? (
                <div className="text-center py-4 bg-light rounded-3">
                  <i className="bi bi-journal-text text-muted display-6 d-block mb-2"></i>
                  <p className="text-muted mb-0">No modules have been added to this course yet.</p>
                </div>
              ) : (
                <div className="accordion" id="curriculumAccordion">
                  {modules.map((module, index) => (
                    <div className="accordion-item border-0 mb-3 rounded-3 shadow-sm overflow-hidden" key={module.id || index}>
                      <h2 className="accordion-header" id={`heading-${module.id}`}>
                        <button
                          className={`accordion-button fw-bold bg-white text-dark ${index !== 0 ? 'collapsed' : ''}`}
                          type="button"
                          data-bs-toggle="collapse"
                          data-bs-target={`#collapse-${module.id}`}
                          aria-expanded={index === 0 ? 'true' : 'false'}
                          aria-controls={`collapse-${module.id}`}
                        >
                          <div className="d-flex align-items-center gap-3 w-100 pe-3">
                            <span className="badge bg-primary bg-opacity-10 text-primary px-3 py-2 rounded-pill">
                              Module {module.orderNumber || index + 1}
                            </span>
                            <span className="flex-grow-1 text-start">{module.title}</span>
                            <span className="badge bg-secondary rounded-pill font-monospace">
                              {module.lessons ? module.lessons.length : 0} Lessons
                            </span>
                          </div>
                        </button>
                      </h2>

                      <div
                        id={`collapse-${module.id}`}
                        className={`accordion-collapse collapse ${index === 0 ? 'show' : ''}`}
                        aria-labelledby={`heading-${module.id}`}
                        data-bs-parent="#curriculumAccordion"
                      >
                        <div className="accordion-body bg-light border-top p-4">
                          {module.description && (
                            <p className="text-muted small mb-3">{module.description}</p>
                          )}

                          {!module.lessons || module.lessons.length === 0 ? (
                            <p className="text-muted small fst-italic mb-0">No lessons in this module yet.</p>
                          ) : (
                            <div className="list-group list-group-flush rounded-3 border">
                              {module.lessons.map((lesson, lIdx) => (
                                <div
                                  key={lesson.id || lIdx}
                                  className="list-group-item d-flex align-items-center justify-content-between py-3 px-3 bg-white"
                                >
                                  <div className="d-flex align-items-center gap-3">
                                    <div className="p-2 rounded-circle bg-primary bg-opacity-10 text-primary">
                                      <i className="bi bi-play-circle-fill fs-5"></i>
                                    </div>
                                    <div>
                                      <h6 className="mb-0 fw-semibold text-dark">{lesson.title}</h6>
                                      {lesson.description && (
                                        <p className="small text-muted mb-0">{lesson.description}</p>
                                      )}
                                    </div>
                                  </div>

                                  <div className="d-flex align-items-center gap-2">
                                    {lesson.videoUrl && (
                                      <span className="badge bg-danger bg-opacity-10 text-danger border border-danger">
                                        <i className="bi bi-youtube me-1"></i> Video
                                      </span>
                                    )}
                                    {lesson.pdfUrl && (
                                      <span className="badge bg-info bg-opacity-10 text-info border border-info">
                                        <i className="bi bi-file-earmark-pdf me-1"></i> PDF
                                      </span>
                                    )}
                                    {lesson.duration && (
                                      <span className="small text-muted font-monospace ms-2">
                                        {lesson.duration} mins
                                      </span>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Course Quizzes Section */}
            {quizzes.length > 0 && (
              <div className="card border-0 shadow-sm rounded-4 p-4 mb-4">
                <h4 className="fw-bold mb-3 d-flex align-items-center gap-2">
                  <i className="bi bi-patch-question-fill text-warning"></i> Quizzes & Assessments
                </h4>
                <div className="row g-3">
                  {quizzes.map((quiz) => (
                    <div className="col-md-6" key={quiz.id}>
                      <div className="p-3 border rounded-3 bg-white d-flex align-items-center justify-content-between">
                        <div>
                          <h6 className="fw-bold mb-1">{quiz.title}</h6>
                          <p className="small text-muted mb-0">{quiz.description || 'Test your understanding'}</p>
                        </div>
                        <span className="badge bg-warning bg-opacity-10 text-dark border border-warning">
                          {quiz.timeLimit ? `${quiz.timeLimit} mins` : 'Quiz'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Instructor & Details Info */}
          <div className="col-lg-4">
            <div className="card border-0 shadow-sm rounded-4 p-4 mb-4">
              <h5 className="fw-bold mb-3">About the Instructor</h5>
              <div className="d-flex align-items-center gap-3 mb-3">
                <div className="p-3 rounded-circle bg-primary bg-opacity-10 text-primary">
                  <i className="bi bi-person-fill fs-2"></i>
                </div>
                <div>
                  <h6 className="fw-bold mb-0">{course.instructorName || 'Dr. Sarah Jenkins'}</h6>
                  <p className="small text-muted mb-0">Course Author & Educator</p>
                </div>
              </div>
              <p className="small text-muted">
                Expert educator dedicated to creating practical, hands-on learning experiences in modern software development and AI technologies.
              </p>
            </div>

            <div className="card border-0 shadow-sm rounded-4 p-4">
              <h5 className="fw-bold mb-3">Course Overview</h5>
              <ul className="list-unstyled mb-0">
                <li className="d-flex justify-content-between py-2 border-bottom">
                  <span className="text-muted">Category</span>
                  <span className="fw-semibold">{course.categoryName || 'General'}</span>
                </li>
                <li className="d-flex justify-content-between py-2 border-bottom">
                  <span className="text-muted">Difficulty</span>
                  <span className="fw-semibold">{course.difficultyLevel || 'Beginner'}</span>
                </li>
                <li className="d-flex justify-content-between py-2 border-bottom">
                  <span className="text-muted">Duration</span>
                  <span className="fw-semibold">{course.duration || 120} mins</span>
                </li>
                <li className="d-flex justify-content-between py-2 border-bottom">
                  <span className="text-muted">Modules</span>
                  <span className="fw-semibold">{modules.length}</span>
                </li>
                <li className="d-flex justify-content-between py-2">
                  <span className="text-muted">Total Lessons</span>
                  <span className="fw-semibold">{totalLessons}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseDetail;
