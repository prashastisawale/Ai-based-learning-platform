import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  courseAPI,
  categoryAPI,
  moduleAPI,
  lessonAPI,
  quizAPI,
  questionAPI,
} from '../services/api';

const CreateCoursePage = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Active Workflow Step (1: Course Info, 2: Modules, 3: Lessons, 4: Quizzes, 5: Review & Publish)
  const [activeStep, setActiveStep] = useState(1);

  // Query Param Course ID (for edit mode)
  const searchParams = new URLSearchParams(location.search);
  const queryCourseId = searchParams.get('id');

  // Core Entity States
  const [courseId, setCourseId] = useState(queryCourseId || null);
  const [categories, setCategories] = useState([]);
  const [modules, setModules] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [courseData, setCourseData] = useState({
    title: '',
    description: '',
    categoryId: '',
    difficultyLevel: 'Beginner',
    duration: 120,
    thumbnail: '',
    published: false,
  });

  // UI Feedback & Loading
  const [loading, setLoading] = useState(false);
  const [savingCourse, setSavingCourse] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Modals & Inline Form States
  // Module Form
  const [showModuleModal, setShowModuleModal] = useState(false);
  const [editingModuleId, setEditingModuleId] = useState(null);
  const [moduleForm, setModuleForm] = useState({ title: '', description: '', orderNumber: 1 });

  // Lesson Form
  const [showLessonModal, setShowLessonModal] = useState(false);
  const [selectedModuleForLesson, setSelectedModuleForLesson] = useState(null);
  const [editingLessonId, setEditingLessonId] = useState(null);
  const [lessonForm, setLessonForm] = useState({
    title: '',
    description: '',
    content: '',
    videoUrl: '',
    pdfUrl: '',
    duration: 15,
    orderNumber: 1,
  });

  // Quiz Form
  const [showQuizModal, setShowQuizModal] = useState(false);
  const [editingQuizId, setEditingQuizId] = useState(null);
  const [quizForm, setQuizForm] = useState({
    title: '',
    description: '',
    moduleId: '',
    difficulty: 'Beginner',
    timeLimit: 15,
  });

  // Question Form
  const [showQuestionModal, setShowQuestionModal] = useState(false);
  const [selectedQuizForQuestion, setSelectedQuizForQuestion] = useState(null);
  const [quizQuestionsMap, setQuizQuestionsMap] = useState({}); // quizId -> questions[]
  const [editingQuestionId, setEditingQuestionId] = useState(null);
  const [questionForm, setQuestionForm] = useState({
    questionText: '',
    optionA: '',
    optionB: '',
    optionC: '',
    optionD: '',
    correctAnswer: 'A',
    explanation: '',
    difficulty: 'Beginner',
  });

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (user && user.role !== 'INSTRUCTOR' && user.role !== 'ADMIN') {
      navigate('/dashboard');
      return;
    }
    fetchInitialCategories();

    if (queryCourseId) {
      loadCourseFullDetails(queryCourseId);
    }
  }, [queryCourseId, isAuthenticated, user]);

  const fetchInitialCategories = async () => {
    try {
      const res = await categoryAPI.getAll();
      const catList = res.data.data || [];
      setCategories(catList);
      if (catList.length > 0 && !courseData.categoryId) {
        setCourseData((prev) => ({ ...prev, categoryId: catList[0].id }));
      }
    } catch (err) {
      console.error('Failed to load categories', err);
    }
  };

  const loadCourseFullDetails = async (cId) => {
    setLoading(true);
    setError('');
    try {
      // Fetch Course
      const courseRes = await courseAPI.getCourseById(cId);
      const c = courseRes.data.data;
      setCourseData({
        title: c.title || '',
        description: c.description || '',
        categoryId: c.categoryId || '',
        difficultyLevel: c.difficultyLevel || 'Beginner',
        duration: c.duration || 120,
        thumbnail: c.thumbnail || '',
        published: c.published || false,
      });
      setCourseId(c.id);

      // Fetch Modules & Lessons
      const modulesRes = await moduleAPI.getModulesByCourse(cId);
      const mods = modulesRes.data.data || [];
      const modsWithLessons = await Promise.all(
        mods.map(async (m) => {
          try {
            const lRes = await lessonAPI.getLessonsByModule(m.id);
            return { ...m, lessons: lRes.data.data || [] };
          } catch (e) {
            return { ...m, lessons: [] };
          }
        })
      );
      setModules(modsWithLessons);

      // Fetch Quizzes
      const quizzesRes = await quizAPI.getQuizzesByCourse(cId);
      const qList = quizzesRes.data.data || [];
      setQuizzes(qList);

      // Fetch Questions for Quizzes
      const qMap = {};
      await Promise.all(
        qList.map(async (qz) => {
          try {
            const qstRes = await questionAPI.getQuestionsByQuiz(qz.id);
            qMap[qz.id] = qstRes.data.data || [];
          } catch (e) {
            qMap[qz.id] = [];
          }
        })
      );
      setQuizQuestionsMap(qMap);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load course details for editing.');
    } finally {
      setLoading(false);
    }
  };

  // Step 1: Save Course Metadata
  const handleSaveCourse = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSavingCourse(true);

    try {
      const payload = {
        title: courseData.title,
        description: courseData.description,
        categoryId: courseData.categoryId ? Number(courseData.categoryId) : null,
        difficultyLevel: courseData.difficultyLevel,
        duration: Number(courseData.duration),
        thumbnail: courseData.thumbnail,
      };

      if (courseId) {
        // Update existing course
        const res = await courseAPI.updateCourse(courseId, payload);
        setSuccess('Course information updated successfully!');
        setCourseData((prev) => ({ ...prev, ...res.data.data }));
      } else {
        // Create new course
        const res = await courseAPI.createCourse(payload);
        const created = res.data.data;
        setCourseId(created.id);
        setCourseData((prev) => ({ ...prev, ...created }));
        setSuccess('Course created successfully! You can now add modules and lessons.');
        navigate(`/create-course?id=${created.id}`, { replace: true });
      }

      // Advance to Step 2
      setActiveStep(2);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save course details.');
    } finally {
      setSavingCourse(false);
    }
  };

  // Step 2: Module Management
  const handleOpenModuleModal = (mod = null) => {
    if (mod) {
      setEditingModuleId(mod.id);
      setModuleForm({ title: mod.title, description: mod.description || '', orderNumber: mod.orderNumber || 1 });
    } else {
      setEditingModuleId(null);
      setModuleForm({ title: '', description: '', orderNumber: modules.length + 1 });
    }
    setShowModuleModal(true);
  };

  const handleSaveModule = async (e) => {
    e.preventDefault();
    if (!courseId) return;
    setError('');

    try {
      if (editingModuleId) {
        await moduleAPI.updateModule(editingModuleId, moduleForm);
      } else {
        await moduleAPI.createModule(courseId, moduleForm);
      }
      setShowModuleModal(false);
      loadCourseFullDetails(courseId);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save module.');
    }
  };

  const handleDeleteModule = async (mId) => {
    if (!window.confirm('Delete this module and all its contents?')) return;
    try {
      await moduleAPI.deleteModule(mId);
      loadCourseFullDetails(courseId);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete module.');
    }
  };

  // Step 3: Lesson Management
  const handleOpenLessonModal = (mod, lesson = null) => {
    setSelectedModuleForLesson(mod);
    if (lesson) {
      setEditingLessonId(lesson.id);
      setLessonForm({
        title: lesson.title,
        description: lesson.description || '',
        content: lesson.content || '',
        videoUrl: lesson.videoUrl || '',
        pdfUrl: lesson.pdfUrl || '',
        duration: lesson.duration || 15,
        orderNumber: lesson.orderNumber || 1,
      });
    } else {
      setEditingLessonId(null);
      const currentCount = mod.lessons ? mod.lessons.length : 0;
      setLessonForm({
        title: '',
        description: '',
        content: '',
        videoUrl: '',
        pdfUrl: '',
        duration: 15,
        orderNumber: currentCount + 1,
      });
    }
    setShowLessonModal(true);
  };

  const handleSaveLesson = async (e) => {
    e.preventDefault();
    if (!selectedModuleForLesson) return;
    setError('');

    try {
      if (editingLessonId) {
        await lessonAPI.updateLesson(editingLessonId, lessonForm);
      } else {
        await lessonAPI.createLesson(selectedModuleForLesson.id, lessonForm);
      }
      setShowLessonModal(false);
      loadCourseFullDetails(courseId);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save lesson.');
    }
  };

  const handleDeleteLesson = async (lId) => {
    if (!window.confirm('Delete this lesson?')) return;
    try {
      await lessonAPI.deleteLesson(lId);
      loadCourseFullDetails(courseId);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete lesson.');
    }
  };

  // Step 4: Quiz & Question Management
  const handleOpenQuizModal = (qz = null) => {
    if (qz) {
      setEditingQuizId(qz.id);
      setQuizForm({
        title: qz.title,
        description: qz.description || '',
        moduleId: qz.moduleId || '',
        difficulty: qz.difficulty || 'Beginner',
        timeLimit: qz.timeLimit || 15,
      });
    } else {
      setEditingQuizId(null);
      setQuizForm({
        title: '',
        description: '',
        moduleId: modules.length > 0 ? modules[0].id : '',
        difficulty: 'Beginner',
        timeLimit: 15,
      });
    }
    setShowQuizModal(true);
  };

  const handleSaveQuiz = async (e) => {
    e.preventDefault();
    if (!courseId) return;
    setError('');

    const payload = {
      courseId: Number(courseId),
      moduleId: quizForm.moduleId ? Number(quizForm.moduleId) : null,
      title: quizForm.title,
      description: quizForm.description,
      difficulty: quizForm.difficulty,
      timeLimit: Number(quizForm.timeLimit),
    };

    try {
      if (editingQuizId) {
        await quizAPI.updateQuiz(editingQuizId, payload);
      } else {
        await quizAPI.createQuiz(payload);
      }
      setShowQuizModal(false);
      loadCourseFullDetails(courseId);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save quiz.');
    }
  };

  const handleDeleteQuiz = async (qId) => {
    if (!window.confirm('Delete this quiz and its questions?')) return;
    try {
      await quizAPI.deleteQuiz(qId);
      loadCourseFullDetails(courseId);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete quiz.');
    }
  };

  // Questions
  const handleOpenQuestionModal = (qz, qst = null) => {
    setSelectedQuizForQuestion(qz);
    if (qst) {
      setEditingQuestionId(qst.id);
      setQuestionForm({
        questionText: qst.questionText,
        optionA: qst.optionA || '',
        optionB: qst.optionB || '',
        optionC: qst.optionC || '',
        optionD: qst.optionD || '',
        correctAnswer: qst.correctAnswer || 'A',
        explanation: qst.explanation || '',
        difficulty: qst.difficulty || 'Beginner',
      });
    } else {
      setEditingQuestionId(null);
      setQuestionForm({
        questionText: '',
        optionA: '',
        optionB: '',
        optionC: '',
        optionD: '',
        correctAnswer: 'A',
        explanation: '',
        difficulty: 'Beginner',
      });
    }
    setShowQuestionModal(true);
  };

  const handleSaveQuestion = async (e) => {
    e.preventDefault();
    if (!selectedQuizForQuestion) return;
    setError('');

    const payload = {
      quizId: selectedQuizForQuestion.id,
      ...questionForm,
    };

    try {
      if (editingQuestionId) {
        await questionAPI.updateQuestion(editingQuestionId, payload);
      } else {
        await questionAPI.createQuestion(payload);
      }
      setShowQuestionModal(false);
      loadCourseFullDetails(courseId);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save question.');
    }
  };

  const handleDeleteQuestion = async (qId) => {
    if (!window.confirm('Delete this question?')) return;
    try {
      await questionAPI.deleteQuestion(qId);
      loadCourseFullDetails(courseId);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete question.');
    }
  };

  // Publish / Unpublish Action in Review Step
  const handleTogglePublish = async () => {
    if (!courseId) return;
    setError('');
    setSuccess('');

    try {
      if (courseData.published) {
        await courseAPI.unpublishCourse(courseId);
        setCourseData((prev) => ({ ...prev, published: false }));
        setSuccess('Course unpublished back to Draft mode.');
      } else {
        await courseAPI.publishCourse(courseId);
        setCourseData((prev) => ({ ...prev, published: true }));
        setSuccess('Course published successfully! It is now live in the student catalog.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update publication state.');
    }
  };

  if (loading) {
    return (
      <div className="bg-light min-vh-100 d-flex align-items-center justify-content-center py-5">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}>
            <span className="visually-hidden">Loading Course Builder...</span>
          </div>
          <p className="text-muted mt-3">Loading course authoring workspace...</p>
        </div>
      </div>
    );
  }

  const totalLessons = modules.reduce((acc, m) => acc + (m.lessons ? m.lessons.length : 0), 0);

  return (
    <div className="bg-light min-vh-100 py-4">
      {/* Header Banner */}
      <div className="bg-dark text-white py-4 mb-4 shadow-sm">
        <div className="container">
          <div className="d-flex align-items-center justify-content-between flex-wrap gap-2">
            <div>
              <nav aria-label="breadcrumb">
                <ol className="breadcrumb mb-1 small">
                  <li className="breadcrumb-item">
                    <Link to="/instructor" className="text-muted text-decoration-none">
                      Instructor Portal
                    </Link>
                  </li>
                  <li className="breadcrumb-item text-primary active">
                    {courseId ? 'Edit Course' : 'Create Course'}
                  </li>
                </ol>
              </nav>
              <h2 className="fw-bold mb-0">
                {courseId ? `Editing: ${courseData.title || 'Untitled Course'}` : 'Create New Course'}
              </h2>
            </div>

            <div className="d-flex gap-2">
              <Link to="/instructor" className="btn btn-outline-light rounded-pill px-4">
                <i className="bi bi-arrow-left me-1"></i> Back to Portal
              </Link>
              {courseId && (
                <Link to={`/courses/${courseId}`} target="_blank" className="btn btn-outline-info text-white rounded-pill px-4">
                  <i className="bi bi-eye me-1"></i> Preview Course
                </Link>
              )}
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

        {/* Workflow Nav Pills */}
        <div className="card border-0 shadow-sm rounded-4 p-2 mb-4 bg-white">
          <ul className="nav nav-pills nav-justified gap-2">
            <li className="nav-item">
              <button
                className={`nav-link fw-bold rounded-3 ${activeStep === 1 ? 'active' : ''}`}
                onClick={() => setActiveStep(1)}
              >
                1. Course Info
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link fw-bold rounded-3 ${activeStep === 2 ? 'active' : ''}`}
                onClick={() => courseId && setActiveStep(2)}
                disabled={!courseId}
              >
                2. Modules ({modules.length})
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link fw-bold rounded-3 ${activeStep === 3 ? 'active' : ''}`}
                onClick={() => courseId && setActiveStep(3)}
                disabled={!courseId}
              >
                3. Lessons ({totalLessons})
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link fw-bold rounded-3 ${activeStep === 4 ? 'active' : ''}`}
                onClick={() => courseId && setActiveStep(4)}
                disabled={!courseId}
              >
                4. Quizzes ({quizzes.length})
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link fw-bold rounded-3 ${activeStep === 5 ? 'active' : ''}`}
                onClick={() => courseId && setActiveStep(5)}
                disabled={!courseId}
              >
                5. Review & Publish
              </button>
            </li>
          </ul>
        </div>

        {/* STEP 1: COURSE INFORMATION FORM */}
        {activeStep === 1 && (
          <div className="card border-0 shadow-sm rounded-4 p-4 mb-4 bg-white">
            <h4 className="fw-bold mb-4 d-flex align-items-center gap-2">
              <i className="bi bi-info-circle-fill text-primary"></i> Basic Course Information
            </h4>

            <form onSubmit={handleSaveCourse}>
              <div className="row g-3">
                <div className="col-12">
                  <label className="form-label fw-semibold">Course Title *</label>
                  <input
                    type="text"
                    className="form-control form-control-lg"
                    placeholder="e.g., Master Java 21 & Spring Boot Microservices"
                    value={courseData.title}
                    onChange={(e) => setCourseData({ ...courseData, title: e.target.value })}
                    required
                  />
                </div>

                <div className="col-12">
                  <label className="form-label fw-semibold">Description * (Minimum 10 characters)</label>
                  <textarea
                    className="form-control"
                    rows="4"
                    placeholder="Provide a detailed overview of what students will learn in this course..."
                    value={courseData.description}
                    onChange={(e) => setCourseData({ ...courseData, description: e.target.value })}
                    minLength={10}
                    required
                  ></textarea>
                </div>

                <div className="col-md-4">
                  <label className="form-label fw-semibold">Category *</label>
                  <select
                    className="form-select"
                    value={courseData.categoryId}
                    onChange={(e) => setCourseData({ ...courseData, categoryId: e.target.value })}
                    required
                  >
                    <option value="">Select Category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-md-4">
                  <label className="form-label fw-semibold">Difficulty Level</label>
                  <select
                    className="form-select"
                    value={courseData.difficultyLevel}
                    onChange={(e) => setCourseData({ ...courseData, difficultyLevel: e.target.value })}
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>

                <div className="col-md-4">
                  <label className="form-label fw-semibold">Duration (Minutes)</label>
                  <input
                    type="number"
                    className="form-control"
                    min="10"
                    max="10000"
                    value={courseData.duration}
                    onChange={(e) => setCourseData({ ...courseData, duration: e.target.value })}
                  />
                </div>

                <div className="col-12">
                  <label className="form-label fw-semibold">Thumbnail Image URL</label>
                  <input
                    type="url"
                    className="form-control"
                    placeholder="https://images.unsplash.com/photo-..."
                    value={courseData.thumbnail}
                    onChange={(e) => setCourseData({ ...courseData, thumbnail: e.target.value })}
                  />
                  <div className="form-text">Provide an image URL for the course card background.</div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-top d-flex justify-content-end gap-2">
                <button
                  type="submit"
                  disabled={savingCourse}
                  className="btn btn-primary btn-lg rounded-pill px-5 fw-bold shadow-sm"
                >
                  {savingCourse ? (
                    <span className="spinner-border spinner-border-sm me-2"></span>
                  ) : (
                    <i className="bi bi-arrow-right-circle me-2"></i>
                  )}
                  {courseId ? 'Save & Continue to Modules' : 'Create Course & Continue'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* STEP 2: MODULES MANAGEMENT */}
        {activeStep === 2 && (
          <div className="card border-0 shadow-sm rounded-4 p-4 mb-4 bg-white">
            <div className="d-flex align-items-center justify-content-between mb-4 flex-wrap gap-2">
              <div>
                <h4 className="fw-bold mb-1 d-flex align-items-center gap-2">
                  <i className="bi bi-diagram-3-fill text-primary"></i> Curriculum Modules
                </h4>
                <p className="text-muted small mb-0">Organize your course into logical learning modules</p>
              </div>
              <button
                onClick={() => handleOpenModuleModal()}
                className="btn btn-primary rounded-pill px-4 fw-semibold shadow-sm"
              >
                <i className="bi bi-plus-lg me-1"></i> Add New Module
              </button>
            </div>

            {modules.length === 0 ? (
              <div className="text-center py-5 bg-light rounded-3 border">
                <i className="bi bi-folder-plus display-4 text-muted mb-2 d-block"></i>
                <h5 className="fw-bold">No Modules Added Yet</h5>
                <p className="text-muted small mb-3">Add your first module to start structuring lessons.</p>
                <button onClick={() => handleOpenModuleModal()} className="btn btn-sm btn-primary rounded-pill px-4">
                  Add Module
                </button>
              </div>
            ) : (
              <div className="table-responsive border rounded-3">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th style={{ width: '80px' }}>Order</th>
                      <th>Module Title</th>
                      <th>Description</th>
                      <th>Lessons Count</th>
                      <th className="text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {modules.map((mod) => (
                      <tr key={mod.id}>
                        <td>
                          <span className="badge bg-secondary rounded-pill font-monospace">#{mod.orderNumber}</span>
                        </td>
                        <td className="fw-bold text-dark">{mod.title}</td>
                        <td className="text-muted small">{mod.description || 'No description'}</td>
                        <td>
                          <span className="badge bg-info text-dark">
                            {mod.lessons ? mod.lessons.length : 0} Lessons
                          </span>
                        </td>
                        <td className="text-end">
                          <button
                            onClick={() => handleOpenModuleModal(mod)}
                            className="btn btn-sm btn-outline-primary me-2"
                          >
                            <i className="bi bi-pencil me-1"></i> Edit
                          </button>
                          <button
                            onClick={() => handleDeleteModule(mod.id)}
                            className="btn btn-sm btn-outline-danger"
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="mt-4 pt-3 border-top d-flex justify-content-between">
              <button onClick={() => setActiveStep(1)} className="btn btn-outline-secondary rounded-pill px-4">
                Previous: Course Info
              </button>
              <button onClick={() => setActiveStep(3)} className="btn btn-primary rounded-pill px-4 fw-bold">
                Next: Lessons Management <i className="bi bi-arrow-right me-1"></i>
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: LESSONS MANAGEMENT */}
        {activeStep === 3 && (
          <div className="card border-0 shadow-sm rounded-4 p-4 mb-4 bg-white">
            <div className="d-flex align-items-center justify-content-between mb-4 flex-wrap gap-2">
              <div>
                <h4 className="fw-bold mb-1 d-flex align-items-center gap-2">
                  <i className="bi bi-play-circle-fill text-primary"></i> Module Lessons
                </h4>
                <p className="text-muted small mb-0">Add text, video, or PDF lessons under each module</p>
              </div>
            </div>

            {modules.length === 0 ? (
              <div className="alert alert-warning text-center">
                Please add at least one module in Step 2 before adding lessons.
              </div>
            ) : (
              <div className="d-flex flex-column gap-4">
                {modules.map((mod) => (
                  <div key={mod.id} className="border rounded-4 p-4 bg-light shadow-xs">
                    <div className="d-flex align-items-center justify-content-between mb-3 border-bottom pb-2">
                      <h5 className="fw-bold mb-0 text-primary">
                        Module {mod.orderNumber}: {mod.title}
                      </h5>
                      <button
                        onClick={() => handleOpenLessonModal(mod)}
                        className="btn btn-sm btn-primary rounded-pill px-3"
                      >
                        <i className="bi bi-plus-lg me-1"></i> Add Lesson to Module
                      </button>
                    </div>

                    {!mod.lessons || mod.lessons.length === 0 ? (
                      <p className="text-muted small fst-italic mb-0">No lessons in this module yet.</p>
                    ) : (
                      <div className="list-group list-group-flush rounded-3 border">
                        {mod.lessons.map((lesson) => (
                          <div
                            key={lesson.id}
                            className="list-group-item d-flex align-items-center justify-content-between py-3 px-3 bg-white"
                          >
                            <div>
                              <span className="badge bg-secondary font-monospace me-2">#{lesson.orderNumber}</span>
                              <strong className="text-dark me-2">{lesson.title}</strong>
                              {lesson.videoUrl && (
                                <span className="badge bg-danger bg-opacity-10 text-danger border border-danger me-1">
                                  Video
                                </span>
                              )}
                              {lesson.pdfUrl && (
                                <span className="badge bg-info bg-opacity-10 text-info border border-info me-1">
                                  PDF
                                </span>
                              )}
                              <span className="small text-muted ms-2">{lesson.duration || 15} mins</span>
                            </div>

                            <div>
                              <button
                                onClick={() => handleOpenLessonModal(mod, lesson)}
                                className="btn btn-sm btn-outline-primary me-2"
                              >
                                <i className="bi bi-pencil"></i>
                              </button>
                              <button
                                onClick={() => handleDeleteLesson(lesson.id)}
                                className="btn btn-sm btn-outline-danger"
                              >
                                <i className="bi bi-trash"></i>
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="mt-4 pt-3 border-top d-flex justify-content-between">
              <button onClick={() => setActiveStep(2)} className="btn btn-outline-secondary rounded-pill px-4">
                Previous: Modules
              </button>
              <button onClick={() => setActiveStep(4)} className="btn btn-primary rounded-pill px-4 fw-bold">
                Next: Quizzes Management <i className="bi bi-arrow-right me-1"></i>
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: QUIZZES & QUESTIONS MANAGEMENT */}
        {activeStep === 4 && (
          <div className="card border-0 shadow-sm rounded-4 p-4 mb-4 bg-white">
            <div className="d-flex align-items-center justify-content-between mb-4 flex-wrap gap-2">
              <div>
                <h4 className="fw-bold mb-1 d-flex align-items-center gap-2">
                  <i className="bi bi-patch-question-fill text-warning"></i> Module Quizzes & Questions
                </h4>
                <p className="text-muted small mb-0">Create assessments and add multiple-choice questions</p>
              </div>
              <button
                onClick={() => handleOpenQuizModal()}
                className="btn btn-warning text-dark rounded-pill px-4 fw-bold shadow-sm"
              >
                <i className="bi bi-plus-lg me-1"></i> Create Quiz
              </button>
            </div>

            {quizzes.length === 0 ? (
              <div className="text-center py-5 bg-light rounded-3 border">
                <i className="bi bi-patch-question display-4 text-warning mb-2 d-block"></i>
                <h5 className="fw-bold">No Quizzes Created Yet</h5>
                <p className="text-muted small mb-3">Optional: Create module assessments to test student learning.</p>
                <button onClick={() => handleOpenQuizModal()} className="btn btn-sm btn-warning text-dark rounded-pill px-4">
                  Create Quiz
                </button>
              </div>
            ) : (
              <div className="d-flex flex-column gap-4">
                {quizzes.map((qz) => {
                  const qstList = quizQuestionsMap[qz.id] || [];

                  return (
                    <div key={qz.id} className="border rounded-4 p-4 bg-white shadow-sm">
                      <div className="d-flex align-items-center justify-content-between border-bottom pb-3 mb-3">
                        <div>
                          <span className="badge bg-warning text-dark mb-1">
                            {qz.moduleName || 'Course Level Quiz'}
                          </span>
                          <h5 className="fw-bold mb-0 text-dark">{qz.title}</h5>
                          <p className="text-muted small mb-0">{qz.description}</p>
                        </div>
                        <div className="d-flex gap-2">
                          <button
                            onClick={() => handleOpenQuestionModal(qz)}
                            className="btn btn-sm btn-outline-success"
                          >
                            <i className="bi bi-plus-lg me-1"></i> Add Question
                          </button>
                          <button
                            onClick={() => handleOpenQuizModal(qz)}
                            className="btn btn-sm btn-outline-primary"
                          >
                            <i className="bi bi-pencil"></i>
                          </button>
                          <button
                            onClick={() => handleDeleteQuiz(qz.id)}
                            className="btn btn-sm btn-outline-danger"
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        </div>
                      </div>

                      {/* Questions under this Quiz */}
                      <h6 className="fw-bold text-secondary mb-2">
                        Questions ({qstList.length})
                      </h6>
                      {qstList.length === 0 ? (
                        <p className="text-muted small fst-italic">No questions added to this quiz yet.</p>
                      ) : (
                        <div className="d-flex flex-column gap-2">
                          {qstList.map((q, idx) => (
                            <div key={q.id} className="p-3 border rounded-3 bg-light d-flex align-items-center justify-content-between">
                              <div>
                                <span className="fw-bold text-primary me-2">Q{idx + 1}.</span>
                                <span className="fw-semibold text-dark">{q.questionText}</span>
                                <div className="small text-success mt-1">
                                  Correct Answer: <strong>Option {q.correctAnswer}</strong>
                                </div>
                              </div>
                              <div>
                                <button
                                  onClick={() => handleOpenQuestionModal(qz, q)}
                                  className="btn btn-sm btn-outline-primary me-1"
                                >
                                  <i className="bi bi-pencil"></i>
                                </button>
                                <button
                                  onClick={() => handleDeleteQuestion(q.id)}
                                  className="btn btn-sm btn-outline-danger"
                                >
                                  <i className="bi bi-trash"></i>
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <div className="mt-4 pt-3 border-top d-flex justify-content-between">
              <button onClick={() => setActiveStep(3)} className="btn btn-outline-secondary rounded-pill px-4">
                Previous: Lessons
              </button>
              <button onClick={() => setActiveStep(5)} className="btn btn-primary rounded-pill px-4 fw-bold">
                Next: Review & Publish <i className="bi bi-arrow-right me-1"></i>
              </button>
            </div>
          </div>
        )}

        {/* STEP 5: REVIEW & PUBLISH */}
        {activeStep === 5 && (
          <div className="card border-0 shadow-sm rounded-4 p-4 mb-4 bg-white">
            <h4 className="fw-bold mb-3 d-flex align-items-center gap-2">
              <i className="bi bi-check-circle-fill text-success"></i> Course Summary & Publish Status
            </h4>

            <div className="row g-4 mb-4">
              <div className="col-md-8">
                <div className="p-4 border rounded-4 bg-light">
                  <div className="d-flex align-items-center justify-content-between mb-2">
                    <span className="badge bg-primary px-3 py-2 rounded-pill">
                      {courseData.categoryName || 'Category'}
                    </span>
                    <span className="badge bg-secondary px-3 py-2 rounded-pill">
                      {courseData.difficultyLevel || 'Beginner'}
                    </span>
                  </div>
                  <h3 className="fw-bold text-dark mb-2">{courseData.title}</h3>
                  <p className="text-muted mb-4">{courseData.description}</p>

                  <div className="row text-center border-top pt-3 g-2">
                    <div className="col-4 border-end">
                      <div className="small text-muted">Modules</div>
                      <div className="fw-bold fs-4">{modules.length}</div>
                    </div>
                    <div className="col-4 border-end">
                      <div className="small text-muted">Lessons</div>
                      <div className="fw-bold fs-4">{totalLessons}</div>
                    </div>
                    <div className="col-4">
                      <div className="small text-muted">Quizzes</div>
                      <div className="fw-bold fs-4">{quizzes.length}</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-md-4">
                <div className="p-4 border rounded-4 bg-white shadow-sm text-center">
                  <h5 className="fw-bold mb-3">Publication Status</h5>
                  {courseData.published ? (
                    <div className="mb-4">
                      <span className="badge bg-success display-6 p-3 rounded-circle mb-2 d-inline-block">
                        <i className="bi bi-check-lg"></i>
                      </span>
                      <h5 className="fw-bold text-success">Currently Published</h5>
                      <p className="small text-muted">This course is visible to students in the public course catalog.</p>
                    </div>
                  ) : (
                    <div className="mb-4">
                      <span className="badge bg-warning display-6 p-3 rounded-circle mb-2 d-inline-block text-dark">
                        <i className="bi bi-pencil"></i>
                      </span>
                      <h5 className="fw-bold text-warning text-dark">Draft Mode</h5>
                      <p className="small text-muted">This course is hidden from the catalog until you publish it.</p>
                    </div>
                  )}

                  <button
                    onClick={handleTogglePublish}
                    className={`btn w-100 btn-lg rounded-pill fw-bold ${
                      courseData.published ? 'btn-outline-warning text-dark' : 'btn-success'
                    }`}
                  >
                    {courseData.published ? 'Unpublish Course' : 'Publish Course Now'}
                  </button>
                </div>
              </div>
            </div>

            <div className="border-top pt-3 d-flex justify-content-between">
              <button onClick={() => setActiveStep(4)} className="btn btn-outline-secondary rounded-pill px-4">
                Previous: Quizzes
              </button>
              <Link to="/instructor" className="btn btn-primary rounded-pill px-5 fw-bold shadow-sm">
                Done & Return to Portal
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* MODULE MODAL */}
      {showModuleModal && (
        <div className="modal fade show d-block bg-dark bg-opacity-50" tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 rounded-4 shadow-lg">
              <div className="modal-header border-bottom">
                <h5 className="modal-title fw-bold">
                  {editingModuleId ? 'Edit Module' : 'Add Module'}
                </h5>
                <button type="button" className="btn-close" onClick={() => setShowModuleModal(false)}></button>
              </div>
              <form onSubmit={handleSaveModule}>
                <div className="modal-body p-4">
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Module Title *</label>
                    <input
                      type="text"
                      className="form-control"
                      value={moduleForm.title}
                      onChange={(e) => setModuleForm({ ...moduleForm, title: e.target.value })}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Description</label>
                    <textarea
                      className="form-control"
                      rows="2"
                      value={moduleForm.description}
                      onChange={(e) => setModuleForm({ ...moduleForm, description: e.target.value })}
                    ></textarea>
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Order Number</label>
                    <input
                      type="number"
                      className="form-control"
                      value={moduleForm.orderNumber}
                      onChange={(e) => setModuleForm({ ...moduleForm, orderNumber: Number(e.target.value) })}
                    />
                  </div>
                </div>
                <div className="modal-footer border-top-0">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowModuleModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary fw-bold">
                    Save Module
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* LESSON MODAL */}
      {showLessonModal && (
        <div className="modal fade show d-block bg-dark bg-opacity-50" tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content border-0 rounded-4 shadow-lg">
              <div className="modal-header border-bottom">
                <h5 className="modal-title fw-bold">
                  {editingLessonId ? 'Edit Lesson' : 'Add Lesson'}
                </h5>
                <button type="button" className="btn-close" onClick={() => setShowLessonModal(false)}></button>
              </div>
              <form onSubmit={handleSaveLesson}>
                <div className="modal-body p-4">
                  <div className="row g-3">
                    <div className="col-12">
                      <label className="form-label fw-semibold">Lesson Title *</label>
                      <input
                        type="text"
                        className="form-control"
                        value={lessonForm.title}
                        onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })}
                        required
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label fw-semibold">Description</label>
                      <input
                        type="text"
                        className="form-control"
                        value={lessonForm.description}
                        onChange={(e) => setLessonForm({ ...lessonForm, description: e.target.value })}
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label fw-semibold">Text Content / Material</label>
                      <textarea
                        className="form-control"
                        rows="3"
                        value={lessonForm.content}
                        onChange={(e) => setLessonForm({ ...lessonForm, content: e.target.value })}
                      ></textarea>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Video URL (YouTube/Embed)</label>
                      <input
                        type="url"
                        className="form-control"
                        placeholder="https://www.youtube.com/embed/..."
                        value={lessonForm.videoUrl}
                        onChange={(e) => setLessonForm({ ...lessonForm, videoUrl: e.target.value })}
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">PDF Document URL</label>
                      <input
                        type="url"
                        className="form-control"
                        placeholder="https://..."
                        value={lessonForm.pdfUrl}
                        onChange={(e) => setLessonForm({ ...lessonForm, pdfUrl: e.target.value })}
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Duration (Minutes)</label>
                      <input
                        type="number"
                        className="form-control"
                        value={lessonForm.duration}
                        onChange={(e) => setLessonForm({ ...lessonForm, duration: Number(e.target.value) })}
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Order Number</label>
                      <input
                        type="number"
                        className="form-control"
                        value={lessonForm.orderNumber}
                        onChange={(e) => setLessonForm({ ...lessonForm, orderNumber: Number(e.target.value) })}
                      />
                    </div>
                  </div>
                </div>
                <div className="modal-footer border-top-0">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowLessonModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary fw-bold">
                    Save Lesson
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* QUIZ MODAL */}
      {showQuizModal && (
        <div className="modal fade show d-block bg-dark bg-opacity-50" tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 rounded-4 shadow-lg">
              <div className="modal-header border-bottom">
                <h5 className="modal-title fw-bold">
                  {editingQuizId ? 'Edit Quiz' : 'Create Quiz'}
                </h5>
                <button type="button" className="btn-close" onClick={() => setShowQuizModal(false)}></button>
              </div>
              <form onSubmit={handleSaveQuiz}>
                <div className="modal-body p-4">
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Quiz Title *</label>
                    <input
                      type="text"
                      className="form-control"
                      value={quizForm.title}
                      onChange={(e) => setQuizForm({ ...quizForm, title: e.target.value })}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Description</label>
                    <textarea
                      className="form-control"
                      rows="2"
                      value={quizForm.description}
                      onChange={(e) => setQuizForm({ ...quizForm, description: e.target.value })}
                    ></textarea>
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Associated Module</label>
                    <select
                      className="form-select"
                      value={quizForm.moduleId}
                      onChange={(e) => setQuizForm({ ...quizForm, moduleId: e.target.value })}
                    >
                      <option value="">Course Level (No specific module)</option>
                      {modules.map((m) => (
                        <option key={m.id} value={m.id}>
                          Module {m.orderNumber}: {m.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="row g-2">
                    <div className="col-6">
                      <label className="form-label fw-semibold">Difficulty</label>
                      <select
                        className="form-select"
                        value={quizForm.difficulty}
                        onChange={(e) => setQuizForm({ ...quizForm, difficulty: e.target.value })}
                      >
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                      </select>
                    </div>
                    <div className="col-6">
                      <label className="form-label fw-semibold">Time Limit (Mins)</label>
                      <input
                        type="number"
                        className="form-control"
                        value={quizForm.timeLimit}
                        onChange={(e) => setQuizForm({ ...quizForm, timeLimit: Number(e.target.value) })}
                      />
                    </div>
                  </div>
                </div>
                <div className="modal-footer border-top-0">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowQuizModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-warning text-dark fw-bold">
                    Save Quiz
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* QUESTION MODAL */}
      {showQuestionModal && (
        <div className="modal fade show d-block bg-dark bg-opacity-50" tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content border-0 rounded-4 shadow-lg">
              <div className="modal-header border-bottom">
                <h5 className="modal-title fw-bold">
                  {editingQuestionId ? 'Edit MCQ Question' : 'Add MCQ Question'}
                </h5>
                <button type="button" className="btn-close" onClick={() => setShowQuestionModal(false)}></button>
              </div>
              <form onSubmit={handleSaveQuestion}>
                <div className="modal-body p-4">
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Question Text *</label>
                    <textarea
                      className="form-control"
                      rows="2"
                      value={questionForm.questionText}
                      onChange={(e) => setQuestionForm({ ...questionForm, questionText: e.target.value })}
                      required
                    ></textarea>
                  </div>

                  <div className="row g-3 mb-3">
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Option A *</label>
                      <input
                        type="text"
                        className="form-control"
                        value={questionForm.optionA}
                        onChange={(e) => setQuestionForm({ ...questionForm, optionA: e.target.value })}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Option B *</label>
                      <input
                        type="text"
                        className="form-control"
                        value={questionForm.optionB}
                        onChange={(e) => setQuestionForm({ ...questionForm, optionB: e.target.value })}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Option C</label>
                      <input
                        type="text"
                        className="form-control"
                        value={questionForm.optionC}
                        onChange={(e) => setQuestionForm({ ...questionForm, optionC: e.target.value })}
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Option D</label>
                      <input
                        type="text"
                        className="form-control"
                        value={questionForm.optionD}
                        onChange={(e) => setQuestionForm({ ...questionForm, optionD: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Correct Answer Key *</label>
                      <select
                        className="form-select"
                        value={questionForm.correctAnswer}
                        onChange={(e) => setQuestionForm({ ...questionForm, correctAnswer: e.target.value })}
                      >
                        <option value="A">Option A</option>
                        <option value="B">Option B</option>
                        <option value="C">Option C</option>
                        <option value="D">Option D</option>
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Explanation / Rationale</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Explanation shown after quiz completion"
                        value={questionForm.explanation}
                        onChange={(e) => setQuestionForm({ ...questionForm, explanation: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
                <div className="modal-footer border-top-0">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowQuestionModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-success fw-bold">
                    Save Question
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CreateCoursePage;
