import React, { useState, useEffect, useContext } from 'react';
import { enrollmentAPI, courseAPI } from '../services/api';
import { AuthContext } from '../context/AuthContext';

export default function StudentDashboard() {
  const { authUser } = useContext(AuthContext);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadEnrollments();
  }, []);

  const loadEnrollments = async () => {
    try {
      if (authUser?.id) {
        const response = await enrollmentAPI.getStudentEnrollments(authUser.id);
        setEnrollments(response.data.data || []);
      }
    } catch (err) {
      setError('Failed to load enrollments');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-5 mb-5">
      <div className="row">
        <div className="col-12">
          <h1 className="fw-bold mb-4">Welcome, {authUser?.name}!</h1>
        </div>
      </div>

      <div className="row">
        <div className="col-md-3 mb-4">
          <div className="card bg-primary text-white">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <p className="card-text small mb-0">Enrolled Courses</p>
                  <h2 className="card-title fw-bold">{enrollments.length}</h2>
                </div>
                <i className="bi bi-book fs-1"></i>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-3 mb-4">
          <div className="card bg-success text-white">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <p className="card-text small mb-0">Completed</p>
                  <h2 className="card-title fw-bold">
                    {enrollments.filter((e) => e.completed).length}
                  </h2>
                </div>
                <i className="bi bi-check-circle fs-1"></i>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-3 mb-4">
          <div className="card bg-warning text-white">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <p className="card-text small mb-0">In Progress</p>
                  <h2 className="card-title fw-bold">
                    {enrollments.filter((e) => !e.completed && e.completionPercentage > 0).length}
                  </h2>
                </div>
                <i className="bi bi-hourglass fs-1"></i>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-3 mb-4">
          <div className="card bg-info text-white">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <p className="card-text small mb-0">Not Started</p>
                  <h2 className="card-title fw-bold">
                    {enrollments.filter((e) => e.completionPercentage === 0).length}
                  </h2>
                </div>
                <i className="bi bi-play-circle fs-1"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row mt-5">
        <div className="col-12">
          <h3 className="fw-bold mb-4">My Courses</h3>
        </div>
      </div>

      {loading ? (
        <div className="text-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      ) : error ? (
        <div className="alert alert-danger">{error}</div>
      ) : enrollments.length === 0 ? (
        <div className="alert alert-info">
          You haven't enrolled in any courses yet.{' '}
          <a href="/courses" className="alert-link">
            Browse available courses
          </a>
        </div>
      ) : (
        <div className="row">
          {enrollments.map((enrollment) => (
            <div className="col-md-6 col-lg-4 mb-4" key={enrollment.id}>
              <div className="card h-100">
                <div className="card-body">
                  <h5 className="card-title">{enrollment.courseName}</h5>
                  <div className="mb-3">
                    <div className="progress" style={{ height: '20px' }}>
                      <div
                        className="progress-bar bg-success"
                        role="progressbar"
                        style={{ width: `${enrollment.completionPercentage || 0}%` }}
                      >
                        {enrollment.completionPercentage || 0}%
                      </div>
                    </div>
                  </div>
                  <p className="card-text small text-muted">
                    Enrolled: {new Date(enrollment.enrollmentDate).toLocaleDateString()}
                  </p>
                  <button className="btn btn-sm btn-primary w-100">
                    Continue Learning
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
