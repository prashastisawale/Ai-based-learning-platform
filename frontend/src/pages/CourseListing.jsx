import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { courseAPI, categoryAPI } from '../services/api';

const CourseListing = () => {
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const [coursesRes, categoriesRes] = await Promise.all([
        courseAPI.getPublishedCourses(),
        categoryAPI.getAll()
      ]);
      setCourses(coursesRes.data.data || []);
      setCategories(categoriesRes.data.data || []);
    } catch (err) {
      setError('Failed to load courses. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryFilter = async (categoryId) => {
    setSelectedCategory(categoryId);
    setLoading(true);
    try {
      if (categoryId === null) {
        const res = await courseAPI.getPublishedCourses();
        setCourses(res.data.data || []);
      } else {
        const res = await courseAPI.getCoursesByCategory(categoryId);
        setCourses(res.data.data || []);
      }
    } catch (err) {
      setError('Failed to filter courses.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      handleCategoryFilter(selectedCategory);
      return;
    }
    setLoading(true);
    try {
      const res = await courseAPI.searchCourses(searchQuery);
      setCourses(res.data.data || []);
    } catch (err) {
      setError('Search failed.');
    } finally {
      setLoading(false);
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

  return (
    <div className="bg-light min-vh-100 py-4">
      {/* Hero Header */}
      <div className="bg-dark text-white py-5 mb-4 shadow-sm">
        <div className="container text-center">
          <span className="badge bg-primary text-uppercase px-3 py-2 rounded-pill mb-3">AI-Powered Learning</span>
          <h1 className="fw-extrabold display-5 mb-3">Explore Top Courses & Skill Paths</h1>
          <p className="lead text-muted mx-auto max-w-2xl">
            Advance your career with industry-tailored courses built by world-class instructors.
          </p>

          {/* Search Bar */}
          <div className="row justify-content-center mt-4">
            <div className="col-md-8 col-lg-6">
              <form onSubmit={handleSearch} className="input-group input-group-lg shadow">
                <input
                  type="text"
                  className="form-control border-0 px-4"
                  placeholder="Search courses, skills, topics..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button type="submit" className="btn btn-primary px-4 fw-bold">
                  <i className="bi bi-search me-1"></i> Search
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        {/* Category Pills */}
        <div className="d-flex align-items-center gap-2 overflow-auto pb-3 mb-4">
          <button
            className={`btn btn-sm rounded-pill px-4 fw-semibold ${selectedCategory === null ? 'btn-primary' : 'btn-outline-secondary bg-white'}`}
            onClick={() => handleCategoryFilter(null)}
          >
            All Courses
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              className={`btn btn-sm rounded-pill px-4 fw-semibold ${selectedCategory === cat.id ? 'btn-primary' : 'btn-outline-secondary bg-white'}`}
              onClick={() => handleCategoryFilter(cat.id)}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Loading Spinner */}
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="text-muted mt-2">Loading course catalog...</p>
          </div>
        ) : error ? (
          <div className="alert alert-danger text-center my-4">{error}</div>
        ) : courses.length === 0 ? (
          <div className="text-center py-5 bg-white rounded-4 shadow-sm border my-4">
            <i className="bi bi-journal-x display-1 text-muted"></i>
            <h4 className="fw-bold mt-3">No Courses Found</h4>
            <p className="text-muted">Try clearing your search query or selecting a different category.</p>
            <button className="btn btn-primary rounded-pill px-4" onClick={() => handleCategoryFilter(null)}>
              Reset Filters
            </button>
          </div>
        ) : (
          /* Course Grid */
          <div className="row g-4 mb-5">
            {courses.map((course) => (
              <div key={course.id} className="col-md-6 col-lg-4">
                <div className="card h-100 border-0 shadow-sm rounded-4 overflow-hidden card-hover">
                  <div className="position-relative">
                    <img
                      src={course.thumbnail || 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=600&q=80'}
                      alt={course.title}
                      className="card-img-top object-fit-cover"
                      style={{ height: '190px' }}
                    />
                    <span className={`badge border position-absolute top-0 end-0 m-3 rounded-pill px-3 py-2 fw-semibold ${getDifficultyBadge(course.difficultyLevel)}`}>
                      {course.difficultyLevel || 'Beginner'}
                    </span>
                  </div>

                  <div className="card-body p-4 d-flex flex-column">
                    <div className="small text-primary fw-bold text-uppercase mb-1">
                      {course.categoryName || 'General'}
                    </div>

                    <h5 className="card-title fw-bold text-dark mb-2 line-clamp-2">
                      {course.title}
                    </h5>

                    <p className="card-text text-muted small mb-4 flex-grow-1 line-clamp-3">
                      {course.description}
                    </p>

                    <div className="pt-3 border-top d-flex align-items-center justify-content-between">
                      <div className="d-flex align-items-center gap-2">
                        <i className="bi bi-person-circle text-secondary fs-5"></i>
                        <span className="small fw-semibold text-dark">{course.instructorName || 'Instructor'}</span>
                      </div>

                      <div className="small text-muted d-flex align-items-center gap-1">
                        <i className="bi bi-clock me-1"></i> {course.duration || 120} mins
                      </div>
                    </div>
                  </div>

                  <div className="card-footer bg-white border-top-0 p-4 pt-0">
                    <Link to={`/courses/${course.id}`} className="btn btn-outline-primary w-100 rounded-3 fw-bold">
                      View Course Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CourseListing;
