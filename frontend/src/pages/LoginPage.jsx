import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div className="container my-5">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-5">
          <div className="card shadow-sm border-0 rounded-4 p-4">
            <div className="card-body">
              <div className="text-center mb-4">
                <div className="d-inline-flex p-3 rounded-circle bg-primary bg-opacity-10 text-primary mb-3">
                  <i className="bi bi-person-lock fs-1"></i>
                </div>
                <h3 className="fw-bold">Welcome Back</h3>
                <p className="text-muted">Sign in to continue your AI learning journey</p>
              </div>

              {error && (
                <div className="alert alert-danger d-flex align-items-center gap-2 mb-4" role="alert">
                  <i className="bi bi-exclamation-triangle-fill"></i>
                  <div>{error}</div>
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label fw-semibold">Email Address</label>
                  <input
                    type="email"
                    className="form-control form-control-lg"
                    placeholder="student@ailearning.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label fw-semibold">Password</label>
                  <input
                    type="password"
                    className="form-control form-control-lg"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary btn-lg w-100 fw-bold shadow-sm"
                  disabled={loading}
                >
                  {loading ? (
                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                  ) : (
                    <i className="bi bi-box-arrow-in-right me-2"></i>
                  )}
                  Sign In
                </button>
              </form>

              <div className="mt-4 pt-3 border-top text-center">
                <p className="text-muted mb-2">Demo Accounts (Seeded Data):</p>
                <div className="d-flex justify-content-center gap-2 flex-wrap">
                  <button 
                    className="btn btn-sm btn-outline-secondary"
                    onClick={() => handleQuickDemo('student@ailearning.com', 'student123')}
                  >
                    Student
                  </button>
                  <button 
                    className="btn btn-sm btn-outline-info text-dark"
                    onClick={() => handleQuickDemo('instructor@ailearning.com', 'instructor123')}
                  >
                    Instructor
                  </button>
                  <button 
                    className="btn btn-sm btn-outline-warning text-dark"
                    onClick={() => handleQuickDemo('admin@ailearning.com', 'admin123')}
                  >
                    Admin
                  </button>
                </div>
              </div>

              <div className="mt-4 text-center">
                <span className="text-muted">Don't have an account? </span>
                <Link to="/register" className="fw-semibold text-primary text-decoration-none">
                  Create Account
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
