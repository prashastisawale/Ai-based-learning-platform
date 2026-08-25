import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  courseAPI,
  moduleAPI,
  lessonAPI,
  quizAPI,
  questionAPI,
  quizAttemptAPI,
  lessonProgressAPI,
  enrollmentAPI,
} from '../services/api';

const CoursePlayer = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  // Core Data States
  const [course, setCourse] = useState(null);
  const [modules, setModules] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [completedLessonIds, setCompletedLessonIds] = useState(new Set());
  const [isEnrolled, setIsEnrolled] = useState(false);

  // Playable Items Hierarchy & Active Item
  const [playableItems, setPlayableItems] = useState([]);
  const [activeItemIndex, setActiveItemIndex] = useState(0);

  // Loading & Error States
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Quiz Interaction States
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [quizState, setQuizState] = useState('IDLE'); // IDLE | ATTEMPTING | SUBMITTED
  const [currentAttempt, setCurrentAttempt] = useState(null);
  const [studentAnswers, setStudentAnswers] = useState({});
  const [quizResult, setQuizResult] = useState(null);
  const [quizLoading, setQuizLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    loadCoursePlayer();
  }, [courseId, user, isAuthenticated]);

  const loadCoursePlayer = async () => {
    if (!user || !user.id) return;
    setLoading(true);
    setError('');

    try {
      // 1. Verify Enrollment / Authorization
      let userIsEnrolled = false;
      if (user.role === 'INSTRUCTOR' || user.role === 'ADMIN') {
        userIsEnrolled = true;
      } else {
        const enrollmentsRes = await enrollmentAPI.getStudentEnrollments(user.id);
        const studentEnrollments = enrollmentsRes.data.data || [];
        userIsEnrolled = studentEnrollments.some(
          (e) => String(e.courseId) === String(courseId)
        );
      }

      setIsEnrolled(userIsEnrolled);
      if (!userIsEnrolled) {
        setLoading(false);
        return;
      }

      // 2. Fetch Course Details
      const courseRes = await courseAPI.getCourseById(courseId);
      const courseData = courseRes.data.data;
      setCourse(courseData);

      // 3. Fetch Modules & Lessons
      const modulesRes = await moduleAPI.getModulesByCourse(courseId);
      const modulesData = modulesRes.data.data || [];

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

      // 4. Fetch Quizzes
      let courseQuizzes = [];
      try {
        const quizzesRes = await quizAPI.getQuizzesByCourse(courseId);
        courseQuizzes = quizzesRes.data.data || [];
        setQuizzes(courseQuizzes);
      } catch (err) {
        setQuizzes([]);
      }

      // 5. Fetch Lesson Progress
      const progressSet = new Set();
      try {
        const progressRes = await lessonProgressAPI.getCourseProgress(courseId);
        const progressList = progressRes.data.data || [];
        progressList.forEach((p) => {
          if (p.completed) {
            progressSet.add(p.lessonId);
          }
        });
      } catch (err) {
        console.error('Failed to fetch lesson progress', err);
      }
      setCompletedLessonIds(progressSet);

      // 6. Build Flattened Playable Items List
      const items = [];
      modulesWithLessons.forEach((mod) => {
        if (mod.lessons && mod.lessons.length > 0) {
          mod.lessons.forEach((lesson) => {
            items.push({
              type: 'lesson',
              id: `lesson-${lesson.id}`,
              lessonId: lesson.id,
              title: lesson.title,
              moduleTitle: mod.title,
              moduleId: mod.id,
              data: lesson,
            });
          });
        }

        // Check if module has associated quizzes
        const modQuizzes = courseQuizzes.filter(
          (q) => String(q.moduleId) === String(mod.id)
        );
        modQuizzes.forEach((quiz) => {
          items.push({
            type: 'quiz',
            id: `quiz-${quiz.id}`,
            quizId: quiz.id,
            title: quiz.title,
            moduleTitle: mod.title,
            moduleId: mod.id,
            data: quiz,
          });
        });
      });

      // Add course-level quizzes without a module if any
      const courseOnlyQuizzes = courseQuizzes.filter((q) => !q.moduleId);
      courseOnlyQuizzes.forEach((quiz) => {
        items.push({
          type: 'quiz',
          id: `quiz-${quiz.id}`,
          quizId: quiz.id,
          title: quiz.title,
          moduleTitle: 'Final Assessment',
          moduleId: null,
          data: quiz,
        });
      });

      setPlayableItems(items);
      if (items.length > 0) {
        setActiveItemIndex(0);
      }
    } catch (err) {
      console.error('Course player error:', err);
      setError(err.response?.data?.message || 'Failed to load course player.');
    } finally {
      setLoading(false);
    }
  };

  // Reset quiz state when active item changes
  useEffect(() => {
    const activeItem = playableItems[activeItemIndex];
    if (activeItem && activeItem.type === 'quiz') {
      loadQuizQuestions(activeItem.quizId);
    } else {
      setQuizState('IDLE');
      setQuizQuestions([]);
      setStudentAnswers({});
      setQuizResult(null);
    }
  }, [activeItemIndex, playableItems]);

  const loadQuizQuestions = async (qId) => {
    setQuizLoading(true);
    setQuizState('IDLE');
    setStudentAnswers({});
    setQuizResult(null);
    try {
      const questionsRes = await questionAPI.getQuestionsByQuiz(qId);
      setQuizQuestions(questionsRes.data.data || []);
    } catch (err) {
      console.error('Failed to load quiz questions', err);
      setQuizQuestions([]);
    } finally {
      setQuizLoading(false);
    }
  };

  const handleStartQuiz = async (qId) => {
    setQuizLoading(true);
    try {
      const attemptRes = await quizAttemptAPI.startQuizAttempt(qId);
      setCurrentAttempt(attemptRes.data.data);
      setQuizState('ATTEMPTING');
    } catch (err) {
      console.error('Failed to start quiz attempt', err);
      // If endpoint fails, allow attempting locally
      setQuizState('ATTEMPTING');
    } finally {
      setQuizLoading(false);
    }
  };

  const handleAnswerSelect = (questionId, optionKey) => {
    setStudentAnswers((prev) => ({
      ...prev,
      [questionId]: optionKey,
    }));
  };

  const handleSubmitQuiz = async () => {
    if (!currentAttempt && !playableItems[activeItemIndex]?.quizId) return;
    setQuizLoading(true);

    const attemptId = currentAttempt?.id;
    const qId = playableItems[activeItemIndex]?.quizId;

    try {
      let resultData;
      if (attemptId) {
        const res = await quizAttemptAPI.submitQuizAttempt(attemptId, {
          answers: studentAnswers,
        });
        resultData = res.data.data;
      } else {
        // Fallback: start & submit
        const startRes = await quizAttemptAPI.startQuizAttempt(qId);
        const newAttemptId = startRes.data.data.id;
        const res = await quizAttemptAPI.submitQuizAttempt(newAttemptId, {
          answers: studentAnswers,
        });
        resultData = res.data.data;
      }

      setQuizResult(resultData);
      setQuizState('SUBMITTED');
    } catch (err) {
      console.error('Failed to submit quiz:', err);
      alert(err.response?.data?.message || 'Failed to submit quiz.');
    } finally {
      setQuizLoading(false);
    }
  };

  const handleMarkLessonComplete = async (lessonId) => {
    setActionLoading(true);
    try {
      await lessonProgressAPI.updateProgress(lessonId, {
        completed: true,
        watchedPercentage: 100.0,
      });

      setCompletedLessonIds((prev) => {
        const next = new Set(prev);
        next.add(lessonId);
        return next;
      });

      // Auto-advance to next item if available
      if (activeItemIndex < playableItems.length - 1) {
        setActiveItemIndex((prev) => prev + 1);
      }
    } catch (err) {
      console.error('Failed to mark lesson complete', err);
      alert(err.response?.data?.message || 'Failed to update progress.');
    } finally {
      setActionLoading(false);
    }
  };

  const formatEmbedVideoUrl = (url) => {
    if (!url) return null;
    if (url.includes('youtube.com/watch?v=')) {
      return url.replace('watch?v=', 'embed/');
    }
    if (url.includes('youtu.be/')) {
      return url.replace('youtu.be/', 'youtube.com/embed/');
    }
    return url;
  };

  // Total Progress Calculations
  const totalLessons = modules.reduce(
    (acc, m) => acc + (m.lessons ? m.lessons.length : 0),
    0
  );
  const completedCount = completedLessonIds.size;
  const progressPercentage =
    totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  if (loading) {
    return (
      <div className="bg-dark min-vh-100 d-flex align-items-center justify-content-center text-white">
        <div className="text-center">
          <div
            className="spinner-border text-primary mb-3"
            role="status"
            style={{ width: '3rem', height: '3rem' }}
          ></div>
          <p className="text-muted">Opening Course Player...</p>
        </div>
      </div>
    );
  }

  // Handle Unenrolled State
  if (!isEnrolled) {
    return (
      <div className="container py-5">
        <div className="card border-0 shadow-lg p-5 text-center rounded-4 my-5 bg-white">
          <div className="d-inline-flex p-4 rounded-circle bg-warning bg-opacity-10 text-warning mb-3 mx-auto">
            <i className="bi bi-lock-fill display-3"></i>
          </div>
          <h3 className="fw-bold text-dark">Enrollment Required</h3>
          <p className="text-muted max-w-md mx-auto mb-4">
            You must be enrolled in this course to access the video lessons, curriculum modules, and interactive quizzes.
          </p>
          <div>
            <Link
              to={`/courses/${courseId}`}
              className="btn btn-primary btn-lg rounded-pill px-4 fw-bold shadow-sm"
            >
              <i className="bi bi-arrow-left me-2"></i> Go to Course Enrollment Page
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger text-center p-4 rounded-4 shadow-sm">
          <i className="bi bi-exclamation-triangle-fill display-4 d-block mb-3"></i>
          <h4>{error || 'Course Content Unavailable'}</h4>
          <Link to="/my-courses" className="btn btn-primary rounded-pill px-4 mt-3">
            Back to My Courses
          </Link>
        </div>
      </div>
    );
  }

  const activeItem = playableItems[activeItemIndex];

  return (
    <div className="min-vh-100 bg-light d-flex flex-column">
      {/* Top Player Header */}
      <header className="bg-dark text-white px-3 py-2 border-bottom border-secondary d-flex align-items-center justify-content-between">
        <div className="d-flex align-items-center gap-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="btn btn-sm btn-outline-light d-lg-none"
            title="Toggle Curriculum Sidebar"
          >
            <i className="bi bi-list fs-5"></i>
          </button>
          <Link to="/my-courses" className="btn btn-sm btn-outline-secondary text-white">
            <i className="bi bi-arrow-left me-1"></i> My Courses
          </Link>
          <span className="fw-bold text-truncate max-w-md d-none d-sm-inline">
            {course.title}
          </span>
        </div>

        <div className="d-flex align-items-center gap-3">
          <div className="d-none d-md-flex align-items-center gap-2 small">
            <span className="text-muted">Progress:</span>
            <div className="progress" style={{ width: '120px', height: '8px' }}>
              <div
                className="progress-bar bg-success progress-bar-striped"
                style={{ width: `${progressPercentage}%` }}
              ></div>
            </div>
            <span className="fw-bold text-success font-monospace">{progressPercentage}%</span>
          </div>

          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="btn btn-sm btn-outline-primary d-none d-lg-block"
          >
            <i className={`bi ${sidebarOpen ? 'bi-sidebar-reverse' : 'bi-sidebar'} me-1`}></i>
            {sidebarOpen ? 'Hide Sidebar' : 'Show Sidebar'}
          </button>
        </div>
      </header>

      {/* Main Layout Grid */}
      <div className="flex-grow-1 d-flex overflow-hidden">
        {/* Left Curriculum Sidebar */}
        <aside
          className={`bg-white border-end shadow-sm d-flex flex-column transition-all ${
            sidebarOpen ? 'd-block' : 'd-none'
          }`}
          style={{ width: '320px', minWidth: '280px' }}
        >
          {/* Sidebar Header & Overall Progress */}
          <div className="p-3 border-bottom bg-light">
            <h6 className="fw-bold mb-2 text-dark d-flex justify-content-between align-items-center">
              <span>Course Content</span>
              <span className="badge bg-primary rounded-pill font-monospace">
                {completedCount}/{totalLessons} Lessons
              </span>
            </h6>
            <div className="progress" style={{ height: '6px' }}>
              <div
                className="progress-bar bg-success"
                style={{ width: `${progressPercentage}%` }}
              ></div>
            </div>
          </div>

          {/* Sidebar Modules & Lessons List */}
          <div className="flex-grow-1 overflow-auto p-2">
            {modules.length === 0 ? (
              <p className="text-muted small text-center my-4">No modules found in this course.</p>
            ) : (
              modules.map((module, mIdx) => {
                const modLessons = module.lessons || [];
                const modQuizzes = quizzes.filter(
                  (q) => String(q.moduleId) === String(module.id)
                );

                return (
                  <div key={module.id || mIdx} className="mb-3">
                    <div className="px-2 py-1 small fw-bold text-uppercase text-secondary border-bottom mb-2">
                      Module {module.orderNumber || mIdx + 1}: {module.title}
                    </div>

                    <div className="list-group list-group-flush">
                      {modLessons.map((lesson) => {
                        const isCompleted = completedLessonIds.has(lesson.id);
                        const itemKey = `lesson-${lesson.id}`;
                        const isSelected =
                          activeItem && activeItem.id === itemKey;

                        const itemIdxInPlayable = playableItems.findIndex(
                          (pi) => pi.id === itemKey
                        );

                        return (
                          <button
                            key={lesson.id}
                            onClick={() => {
                              if (itemIdxInPlayable !== -1) {
                                setActiveItemIndex(itemIdxInPlayable);
                              }
                            }}
                            className={`list-group-item list-group-item-action border-0 rounded-3 py-2 px-3 mb-1 d-flex align-items-center justify-content-between text-start ${
                              isSelected
                                ? 'bg-primary text-white active fw-semibold shadow-sm'
                                : 'bg-white text-dark hover-bg-light'
                            }`}
                          >
                            <div className="d-flex align-items-center gap-2 overflow-hidden me-2">
                              {isCompleted ? (
                                <i
                                  className={`bi bi-check-circle-fill ${
                                    isSelected ? 'text-white' : 'text-success'
                                  }`}
                                ></i>
                              ) : (
                                <i
                                  className={`bi bi-play-circle ${
                                    isSelected ? 'text-white' : 'text-secondary'
                                  }`}
                                ></i>
                              )}
                              <span className="small text-truncate">{lesson.title}</span>
                            </div>

                            {lesson.duration && (
                              <span
                                className={`badge font-monospace extra-small ${
                                  isSelected
                                    ? 'bg-white text-primary'
                                    : 'bg-light text-muted'
                                }`}
                              >
                                {lesson.duration}m
                              </span>
                            )}
                          </button>
                        );
                      })}

                      {modQuizzes.map((quiz) => {
                        const itemKey = `quiz-${quiz.id}`;
                        const isSelected =
                          activeItem && activeItem.id === itemKey;
                        const itemIdxInPlayable = playableItems.findIndex(
                          (pi) => pi.id === itemKey
                        );

                        return (
                          <button
                            key={quiz.id}
                            onClick={() => {
                              if (itemIdxInPlayable !== -1) {
                                setActiveItemIndex(itemIdxInPlayable);
                              }
                            }}
                            className={`list-group-item list-group-item-action border-0 rounded-3 py-2 px-3 mb-1 d-flex align-items-center justify-content-between text-start ${
                              isSelected
                                ? 'bg-warning text-dark active fw-semibold shadow-sm'
                                : 'bg-warning bg-opacity-10 text-dark'
                            }`}
                          >
                            <div className="d-flex align-items-center gap-2 overflow-hidden me-2">
                              <i className="bi bi-patch-question-fill text-warning"></i>
                              <span className="small text-truncate fw-semibold">
                                Quiz: {quiz.title}
                              </span>
                            </div>
                            <span className="badge bg-white text-dark border">Quiz</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </aside>

        {/* Right Main Player Screen */}
        <main className="flex-grow-1 overflow-auto p-4 d-flex flex-column">
          {playableItems.length === 0 ? (
            <div className="card border-0 shadow-sm p-5 text-center my-auto rounded-4 bg-white">
              <i className="bi bi-journal-x display-3 text-muted mb-3"></i>
              <h4 className="fw-bold">No Content Items Available</h4>
              <p className="text-muted">
                This course does not have any active lessons or quizzes published yet.
              </p>
            </div>
          ) : !activeItem ? (
            <div className="text-center my-auto">Select a lesson from the sidebar.</div>
          ) : activeItem.type === 'lesson' ? (
            /* LESSON PLAYER VIEW */
            <div className="d-flex flex-column h-100">
              {/* Active Lesson Header Banner */}
              <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
                <div>
                  <span className="badge bg-primary bg-opacity-10 text-primary mb-1">
                    {activeItem.moduleTitle}
                  </span>
                  <h3 className="fw-bold mb-0 text-dark">{activeItem.title}</h3>
                </div>

                <div className="d-flex align-items-center gap-2">
                  {completedLessonIds.has(activeItem.lessonId) ? (
                    <span className="badge bg-success px-3 py-2 rounded-pill">
                      <i className="bi bi-check-circle-fill me-1"></i> Completed
                    </span>
                  ) : (
                    <button
                      onClick={() => handleMarkLessonComplete(activeItem.lessonId)}
                      disabled={actionLoading}
                      className="btn btn-outline-success rounded-pill px-3 fw-bold"
                    >
                      {actionLoading ? (
                        <span className="spinner-border spinner-border-sm me-1"></span>
                      ) : (
                        <i className="bi bi-check2-circle me-1"></i>
                      )}
                      Mark as Complete
                    </button>
                  )}
                </div>
              </div>

              {/* Video Player Box if videoUrl present */}
              {activeItem.data.videoUrl ? (
                <div className="ratio ratio-16x9 bg-black rounded-4 overflow-hidden shadow-lg mb-4">
                  <iframe
                    src={formatEmbedVideoUrl(activeItem.data.videoUrl)}
                    title={activeItem.title}
                    allowFullScreen
                    className="border-0"
                  ></iframe>
                </div>
              ) : null}

              {/* Lesson Text / PDF Details Card */}
              <div className="card border-0 shadow-sm rounded-4 p-4 mb-4 flex-grow-1 bg-white">
                <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
                  <i className="bi bi-file-text-fill text-primary"></i> Lesson Material
                </h5>

                {activeItem.data.description && (
                  <p className="lead text-muted small mb-3">{activeItem.data.description}</p>
                )}

                {activeItem.data.content ? (
                  <div className="p-3 bg-light rounded-3 text-dark mb-3 lh-base">
                    {activeItem.data.content}
                  </div>
                ) : !activeItem.data.videoUrl && !activeItem.data.pdfUrl ? (
                  <div className="alert alert-info small mb-3">
                    <i className="bi bi-info-circle me-2"></i> No additional text content provided for this lesson.
                  </div>
                ) : null}

                {/* PDF Resource Download Link */}
                {activeItem.data.pdfUrl && (
                  <div className="p-3 border rounded-3 bg-light d-flex align-items-center justify-content-between mt-2">
                    <div className="d-flex align-items-center gap-2">
                      <i className="bi bi-file-earmark-pdf-fill text-danger fs-4"></i>
                      <div>
                        <h6 className="mb-0 fw-semibold">Attached PDF Reading Resource</h6>
                        <span className="small text-muted">Downloadable lesson guide</span>
                      </div>
                    </div>
                    <a
                      href={activeItem.data.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-sm btn-outline-danger font-semibold rounded-pill px-3"
                    >
                      <i className="bi bi-download me-1"></i> Open PDF
                    </a>
                  </div>
                )}
              </div>

              {/* Navigation Controls Bar */}
              <div className="card border-0 shadow-sm p-3 rounded-4 bg-white d-flex flex-row align-items-center justify-content-between">
                <button
                  onClick={() => setActiveItemIndex((prev) => Math.max(0, prev - 1))}
                  disabled={activeItemIndex === 0}
                  className="btn btn-outline-secondary rounded-pill px-4 fw-bold"
                >
                  <i className="bi bi-chevron-left me-1"></i> Previous Lesson
                </button>

                <span className="small text-muted d-none d-sm-inline">
                  Item {activeItemIndex + 1} of {playableItems.length}
                </span>

                <button
                  onClick={() =>
                    setActiveItemIndex((prev) =>
                      Math.min(playableItems.length - 1, prev + 1)
                    )
                  }
                  disabled={activeItemIndex === playableItems.length - 1}
                  className="btn btn-primary rounded-pill px-4 fw-bold shadow-sm"
                >
                  Next Lesson <i className="bi bi-chevron-right ms-1"></i>
                </button>
              </div>
            </div>
          ) : (
            /* QUIZ PLAYER VIEW */
            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white flex-grow-1 d-flex flex-column">
              <div className="border-bottom pb-3 mb-4 d-flex align-items-center justify-content-between">
                <div>
                  <span className="badge bg-warning text-dark mb-1">
                    <i className="bi bi-patch-question-fill me-1"></i> Quiz Assessment
                  </span>
                  <h3 className="fw-bold mb-0">{activeItem.title}</h3>
                </div>
                {activeItem.data.timeLimit && (
                  <span className="badge bg-secondary px-3 py-2 rounded-pill font-monospace">
                    <i className="bi bi-clock me-1"></i> {activeItem.data.timeLimit} Mins Limit
                  </span>
                )}
              </div>

              {quizLoading ? (
                <div className="text-center py-5 my-auto">
                  <div className="spinner-border text-warning mb-2" role="status"></div>
                  <p className="text-muted">Loading quiz assessment...</p>
                </div>
              ) : quizState === 'IDLE' ? (
                /* Quiz Start Screen */
                <div className="text-center py-5 my-auto max-w-lg mx-auto">
                  <div className="d-inline-flex p-4 rounded-circle bg-warning bg-opacity-10 text-warning mb-3">
                    <i className="bi bi-journal-check display-3"></i>
                  </div>
                  <h4 className="fw-bold">Ready to test your knowledge?</h4>
                  <p className="text-muted mb-4">
                    {activeItem.data.description ||
                      'This quiz will assess your understanding of the concepts covered in this module.'}
                  </p>
                  <div className="p-3 bg-light rounded-3 text-start small mb-4">
                    <div className="d-flex justify-content-between mb-2">
                      <span className="text-muted">Total Questions:</span>
                      <span className="fw-bold">{quizQuestions.length}</span>
                    </div>
                    <div className="d-flex justify-content-between">
                      <span className="text-muted">Difficulty Level:</span>
                      <span className="fw-bold text-capitalize">
                        {activeItem.data.difficulty || 'Standard'}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleStartQuiz(activeItem.quizId)}
                    disabled={quizQuestions.length === 0}
                    className="btn btn-warning btn-lg fw-bold rounded-pill px-5 shadow-sm text-dark"
                  >
                    {quizQuestions.length === 0 ? 'No Questions Available' : 'Start Quiz Attempt'}
                  </button>
                </div>
              ) : quizState === 'ATTEMPTING' ? (
                /* Quiz Attempt Screen */
                <div className="flex-grow-1 d-flex flex-column">
                  <div className="alert alert-info small py-2 mb-4 d-flex align-items-center justify-content-between">
                    <span>Select the correct option for each question and submit when ready.</span>
                    <span className="fw-bold font-monospace">
                      {Object.keys(studentAnswers).length}/{quizQuestions.length} Answered
                    </span>
                  </div>

                  <div className="flex-grow-1 overflow-auto pe-2">
                    {quizQuestions.map((q, qIdx) => (
                      <div key={q.id || qIdx} className="card border mb-4 p-4 rounded-3 shadow-xs">
                        <h6 className="fw-bold mb-3 d-flex align-items-start gap-2">
                          <span className="badge bg-primary rounded-circle">Q{qIdx + 1}</span>
                          <span>{q.questionText}</span>
                        </h6>

                        <div className="d-flex flex-column gap-2 ms-4">
                          {['A', 'B', 'C', 'D'].map((optKey) => {
                            const optionVal = q[`option${optKey}`];
                            if (!optionVal) return null;
                            const isSelected = studentAnswers[q.id] === optKey;

                            return (
                              <label
                                key={optKey}
                                className={`p-3 rounded-3 border d-flex align-items-center gap-3 cursor-pointer transition-all ${
                                  isSelected
                                    ? 'border-primary bg-primary bg-opacity-10 fw-semibold text-primary'
                                    : 'bg-white hover-bg-light'
                                }`}
                              >
                                <input
                                  type="radio"
                                  name={`question-${q.id}`}
                                  value={optKey}
                                  checked={isSelected}
                                  onChange={() => handleAnswerSelect(q.id, optKey)}
                                  className="form-check-input mt-0"
                                />
                                <span className="fw-bold me-1">{optKey}.</span>
                                <span>{optionVal}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="border-top pt-3 mt-3 d-flex align-items-center justify-content-between">
                    <button
                      onClick={() => setQuizState('IDLE')}
                      className="btn btn-outline-secondary rounded-pill px-4"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSubmitQuiz}
                      disabled={quizLoading}
                      className="btn btn-success rounded-pill px-5 fw-bold shadow-sm"
                    >
                      {quizLoading ? (
                        <span className="spinner-border spinner-border-sm me-2"></span>
                      ) : (
                        <i className="bi bi-send-fill me-2"></i>
                      )}
                      Submit Quiz Answers
                    </button>
                  </div>
                </div>
              ) : (
                /* Quiz Submitted Results View */
                <div className="text-center py-4 my-auto max-w-lg mx-auto">
                  <div
                    className={`d-inline-flex p-4 rounded-circle mb-3 ${
                      (quizResult?.percentage || 0) >= 50
                        ? 'bg-success bg-opacity-10 text-success'
                        : 'bg-danger bg-opacity-10 text-danger'
                    }`}
                  >
                    <i
                      className={`bi display-3 ${
                        (quizResult?.percentage || 0) >= 50
                          ? 'bi-trophy-fill'
                          : 'bi-exclamation-octagon-fill'
                      }`}
                    ></i>
                  </div>

                  <h3 className="fw-bold">
                    {(quizResult?.percentage || 0) >= 50
                      ? 'Quiz Passed!'
                      : 'Quiz Completed'}
                  </h3>

                  <p className="text-muted mb-4">Here is your performance summary for this assessment.</p>

                  <div className="card p-4 border-0 bg-light rounded-4 mb-4">
                    <div className="row text-center g-3">
                      <div className="col-4 border-end">
                        <div className="small text-muted">Score</div>
                        <div className="fw-bold fs-4 text-primary">
                          {quizResult?.score || 0}
                        </div>
                      </div>
                      <div className="col-4 border-end">
                        <div className="small text-muted">Total Marks</div>
                        <div className="fw-bold fs-4 text-dark">
                          {quizResult?.totalMarks || quizQuestions.length}
                        </div>
                      </div>
                      <div className="col-4">
                        <div className="small text-muted">Percentage</div>
                        <div
                          className={`fw-bold fs-4 ${
                            (quizResult?.percentage || 0) >= 50
                              ? 'text-success'
                              : 'text-danger'
                          }`}
                        >
                          {Math.round(quizResult?.percentage || 0)}%
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="d-flex justify-content-center gap-3">
                    <button
                      onClick={() => handleStartQuiz(activeItem.quizId)}
                      className="btn btn-outline-warning text-dark rounded-pill px-4 fw-bold"
                    >
                      <i className="bi bi-arrow-counterclockwise me-1"></i> Retake Quiz
                    </button>

                    <button
                      onClick={() =>
                        setActiveItemIndex((prev) =>
                          Math.min(playableItems.length - 1, prev + 1)
                        )
                      }
                      className="btn btn-primary rounded-pill px-4 fw-bold shadow-sm"
                    >
                      Next Lesson <i className="bi bi-chevron-right ms-1"></i>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default CoursePlayer;
