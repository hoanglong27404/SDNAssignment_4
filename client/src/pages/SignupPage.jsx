import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { signupUser, clearError } from '../store/authSlice';

export default function SignupPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((s) => s.auth);
  const [form, setForm] = useState({ username: '', password: '', confirm: '' });
  const [localError, setLocalError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => () => dispatch(clearError()), []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    if (form.password !== form.confirm) {
      setLocalError('Passwords do not match');
      return;
    }
    const res = await dispatch(signupUser({ username: form.username, password: form.password }));
    if (signupUser.fulfilled.match(res)) {
      setSuccess(true);
      setTimeout(() => navigate('/login'), 1500);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center bg-light">
      <div className="container" style={{ maxWidth: 420 }}>
        <div className="card shadow border-0">
          <div className="card-body p-4">
            <div className="text-center mb-4">
              <i className="bi bi-person-plus-fill text-primary" style={{ fontSize: 48 }} />
              <h4 className="fw-bold mt-2">Create Account</h4>
              <p className="text-muted small">Join QuizApp today</p>
            </div>
            {(error || localError) && (
              <div className="alert alert-danger py-2 small">{error || localError}</div>
            )}
            {success && (
              <div className="alert alert-success py-2 small">
                <i className="bi bi-check-circle me-2" />
                Account created! Redirecting to login...
              </div>
            )}
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label fw-semibold">Username</label>
                <input
                  className="form-control"
                  placeholder="Choose a username"
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  required
                  autoFocus
                />
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold">Password</label>
                <input
                  type="password"
                  className="form-control"
                  placeholder="Choose a password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                />
              </div>
              <div className="mb-4">
                <label className="form-label fw-semibold">Confirm Password</label>
                <input
                  type="password"
                  className="form-control"
                  placeholder="Repeat password"
                  value={form.confirm}
                  onChange={(e) => setForm({ ...form, confirm: e.target.value })}
                  required
                />
              </div>
              <button className="btn btn-primary w-100" type="submit" disabled={loading || success}>
                {loading ? (
                  <><span className="spinner-border spinner-border-sm me-2" />Creating...</>
                ) : 'Sign Up'}
              </button>
            </form>
            <p className="text-center mt-3 mb-0 small text-muted">
              Have an account? <Link to="/login" className="fw-semibold">Login</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
