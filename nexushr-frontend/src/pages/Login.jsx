import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      const redirectPath = user.role === 'EMPLOYEE' ? '/employee/dashboard' : '/admin/dashboard';
      navigate(redirectPath);
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const loggedUser = await login(email, password);
      const redirectPath = loggedUser.role === 'EMPLOYEE' ? '/employee/dashboard' : '/admin/dashboard';
      navigate(redirectPath);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-fluid d-flex justify-content-center align-items-center bg-light" style={{ minHeight: '100vh' }}>
      <div className="row justify-content-center w-100">
        <div className="col-12 col-md-8 col-lg-5 col-xl-4">
          <div className="card border-0 shadow-lg p-4 rounded-4">
            <div className="card-body">
              <div className="text-center mb-4">
                <div className="d-inline-flex align-items-center justify-content-center bg-light text-primary rounded-circle mb-3" style={{ width: '64px', height: '64px', border: '1px solid #e0e7ff' }}>
                  <i className="bi bi-activity fs-2"></i>
                </div>
                <h3 className="fw-bold text-dark m-0">NexusHR Login</h3>
                <p className="text-muted mt-2">Enter credentials to access your dashboard</p>
              </div>

              {error && (
                <div className="alert alert-danger alert-dismissible fade show" role="alert">
                  <i className="bi bi-exclamation-triangle-fill me-2"></i>
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label text-secondary fw-semibold">Email Address</label>
                  <input
                    type="email"
                    className="form-control form-control-custom"
                    placeholder="name@nexushr.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="mb-4">
                  <label className="form-label text-secondary fw-semibold">Password</label>
                  <input
                    type="password"
                    className="form-control form-control-custom"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary-custom w-100 py-2 fs-6 fw-semibold d-flex justify-content-center align-items-center mb-3"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                      Signing In...
                    </>
                  ) : (
                    'Sign In'
                  )}
                </button>
              </form>

              <div className="text-center mt-3">
                <span className="text-muted">New Employee? </span>
                <Link to="/register" className="text-primary fw-semibold text-decoration-none">
                  Register Profile
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
