import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { loginUser, clearError } from '../store/authSlice';

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { loading, error, token } = useSelector((s) => s.auth);
  const [form, setForm] = useState({ username: '', password: '' });

  const from = location.state?.from?.pathname || '/';

  useEffect(() => {
    if (token) navigate(from, { replace: true });
    return () => dispatch(clearError());
  }, [token]);

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(loginUser(form));
  };

  return (
    <div className="min-vh-100 d-flex align-items-center bg-light">
      <div className="container" style={{ maxWidth: 420 }}>
        <div className="card shadow border-0">
          <div className="card-body p-4">
            <div className="text-center mb-4">
              <i className="bi bi-patch-question-fill text-primary" style={{ fontSize: 48 }} />
              <h4 className="fw-bold mt-2">Welcome back</h4>
              <p className="text-muted small">Login to access your quizzes</p>
            </div>
            {error && (
              <div className="alert alert-danger py-2 small">{error}</div>
            )}
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label fw-semibold">Username</label>
                <input
                  className="form-control"
                  placeholder="Enter username"
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  required
                  autoFocus
                />
              </div>
              <div className="mb-4">
                <label className="form-label fw-semibold">Password</label>
                <input
                  type="password"
                  className="form-control"
                  placeholder="Enter password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                />
              </div>
              <button className="btn btn-primary w-100" type="submit" disabled={loading}>
                {loading ? (
                  <><span className="spinner-border spinner-border-sm me-2" />Logging in...</>
                ) : 'Login'}
              </button>
            </form>
            <p className="text-center mt-3 mb-0 small text-muted">
              No account? <Link to="/signup" className="fw-semibold">Sign Up</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
