import axios from 'axios';

const API_URL = 'http://localhost:8085/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle 401 unauthorized errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && window.location.pathname !== '/login') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (name, email, password, role) =>
    api.post('/auth/register', { name, email, password, role }),
  login: (email, password) =>
    api.post('/auth/login', { email, password }),
  changePassword: (oldPassword, newPassword) =>
    api.post('/auth/change-password', { oldPassword, newPassword }),
};

// Course API
export const courseAPI = {
  getPublishedCourses: () => api.get('/courses/published'),
  getCourseById: (courseId) => api.get(`/courses/${courseId}`),
  getCoursesByCategory: (categoryId) => api.get(`/courses/category/${categoryId}`),
  searchCourses: (query) => api.get('/courses/search', { params: { query } }),
  createCourse: (data) => api.post('/courses', data),
  updateCourse: (courseId, data) => api.put(`/courses/${courseId}`, data),
  deleteCourse: (courseId) => api.delete(`/courses/${courseId}`),
  publishCourse: (courseId) => api.post(`/courses/${courseId}/publish`),
  unpublishCourse: (courseId) => api.post(`/courses/${courseId}/unpublish`),
  getCoursesByInstructor: (instructorId) => api.get(`/courses/instructor/${instructorId}`),
};

// Category API
export const categoryAPI = {
  getAll: () => api.get('/categories'),
  getById: (categoryId) => api.get(`/categories/${categoryId}`),
  create: (data) => api.post('/categories', data),
  update: (categoryId, data) => api.put(`/categories/${categoryId}`, data),
  delete: (categoryId) => api.delete(`/categories/${categoryId}`),
};

// Enrollment API
export const enrollmentAPI = {
  enrollInCourse: (courseId) => api.post(`/enrollments/courses/${courseId}`),
  getStudentEnrollments: (studentId) => api.get(`/enrollments/students/${studentId}`),
  getCourseEnrollments: (courseId) => api.get(`/enrollments/courses/${courseId}`),
};

// Module API
export const moduleAPI = {
  getModulesByCourse: (courseId) => api.get(`/modules/courses/${courseId}`),
  createModule: (courseId, data) => api.post(`/modules/courses/${courseId}`, data),
  updateModule: (moduleId, data) => api.put(`/modules/${moduleId}`, data),
  deleteModule: (moduleId) => api.delete(`/modules/${moduleId}`),
};

// Lesson API
export const lessonAPI = {
  getLessonsByModule: (moduleId) => api.get(`/lessons/modules/${moduleId}`),
  createLesson: (moduleId, data) => api.post(`/lessons/modules/${moduleId}`, data),
  updateLesson: (lessonId, data) => api.put(`/lessons/${lessonId}`, data),
  deleteLesson: (lessonId) => api.delete(`/lessons/${lessonId}`),
};

// Quiz API
export const quizAPI = {
  getQuizzesByCourse: (courseId) => api.get(`/quizzes/courses/${courseId}`),
  getQuizzesByModule: (moduleId) => api.get(`/quizzes/modules/${moduleId}`),
  createQuiz: (data) => api.post('/quizzes', data),
  updateQuiz: (quizId, data) => api.put(`/quizzes/${quizId}`, data),
  deleteQuiz: (quizId) => api.delete(`/quizzes/${quizId}`),
};

// Question API
export const questionAPI = {
  createQuestion: (data) => api.post('/questions', data),
  updateQuestion: (questionId, data) => api.put(`/questions/${questionId}`, data),
  deleteQuestion: (questionId) => api.delete(`/questions/${questionId}`),
  getQuestionById: (questionId) => api.get(`/questions/${questionId}`),
  getQuestionsByQuiz: (quizId) => api.get(`/questions/quizzes/${quizId}`),
};

// Quiz Attempt API
export const quizAttemptAPI = {
  startQuizAttempt: (quizId) => api.post(`/quiz-attempts/start/${quizId}`),
  submitQuizAttempt: (attemptId, data) => api.post(`/quiz-attempts/${attemptId}/submit`, data),
  getQuizAttemptById: (attemptId) => api.get(`/quiz-attempts/${attemptId}`),
  getStudentQuizAttempts: (quizId) => api.get(`/quiz-attempts/quizzes/${quizId}`),
};

// Lesson Progress API
export const lessonProgressAPI = {
  updateProgress: (lessonId, data) => api.post(`/progress/lessons/${lessonId}`, data),
  getCourseProgress: (courseId) => api.get(`/progress/courses/${courseId}`),
  getLessonProgress: (lessonId) => api.get(`/progress/lessons/${lessonId}`),
};

export default api;
