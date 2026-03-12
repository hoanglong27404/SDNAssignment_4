import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { logout } from '../store/authSlice';

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary shadow-sm">
      <div className="container">
        <Link className="navbar-brand fw-bold" to="/">
          <i className="bi bi-patch-question-fill me-2" />
          QuizApp
        </Link>
        <div className="d-flex align-items-center gap-3">
          {user ? (
            <>
              <span className="text-white opacity-75 small">
                <i className="bi bi-person-fill me-1" />
                {user.username}
                {user.admin && (
                  <span className="badge bg-warning text-dark ms-2">Admin</span>
                )}
              </span>
              {user.admin && (
                <Link className="btn btn-outline-light btn-sm" to="/admin">
                  <i className="bi bi-gear-fill me-1" />
                  Manage
                </Link>
              )}
              <button className="btn btn-light btn-sm" onClick={handleLogout}>
                <i className="bi bi-box-arrow-right me-1" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link className="btn btn-outline-light btn-sm" to="/login">Login</Link>
              <Link className="btn btn-light btn-sm" to="/signup">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
