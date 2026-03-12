import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchQuizzes } from '../store/quizSlice';

export default function QuizzesPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { quizzes, loading, error } = useSelector((s) => s.quiz);
  const { user } = useSelector((s) => s.auth);

  useEffect(() => { dispatch(fetchQuizzes()); }, []);

  if (loading) return (
    <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
      <div className="spinner-border text-primary" />
    </div>
  );

  if (error) return (
    <div className="container py-5">
      <div className="alert alert-danger">{error}</div>
    </div>
  );

  return (
    <div className="container py-4">
      <div className="d-flex align-items-center justify-content-between mb-4">
        <div>
          <h2 className="fw-bold mb-0">Available Quizzes</h2>
          <p className="text-muted mb-0">
            {quizzes.length} quiz{quizzes.length !== 1 ? 'zes' : ''} available
          </p>
        </div>
        {user?.admin && (
          <button className="btn btn-primary" onClick={() => navigate('/admin')}>
            <i className="bi bi-gear-fill me-2" />Manage Quizzes
          </button>
        )}
      </div>

      {quizzes.length === 0 ? (
        <div className="text-center py-5 text-muted">
          <i className="bi bi-inbox" style={{ fontSize: 48 }} />
          <p className="mt-2">No quizzes available yet.</p>
        </div>
      ) : (
        <div className="row g-3">
          {quizzes.map((quiz) => (
            <div key={quiz._id} className="col-md-6 col-lg-4">
              <div className="card h-100 border-0 shadow-sm hover-shadow">
                <div className="card-body d-flex flex-column">
                  <div className="d-flex align-items-start mb-2">
                    <div
                      className="rounded-3 d-flex align-items-center justify-content-center me-3 flex-shrink-0"
                      style={{ width: 48, height: 48, background: 'linear-gradient(135deg,#4f46e5,#7c3aed)', color: '#fff', fontSize: 22 }}
                    >
                      <i className="bi bi-question-circle-fill" />
                    </div>
                    <div>
                      <h5 className="card-title fw-bold mb-1">{quiz.title}</h5>
                      <span className="badge bg-primary-subtle text-primary">
                        {quiz.questions?.length ?? 0} question{quiz.questions?.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>
                  {quiz.description && (
                    <p className="text-muted small mb-3 flex-grow-1">{quiz.description}</p>
                  )}
                  <button
                    className="btn btn-primary mt-auto"
                    onClick={() => navigate(`/quiz/${quiz._id}`)}
                    disabled={!quiz.questions?.length}
                  >
                    {quiz.questions?.length ? (
                      <><i className="bi bi-play-fill me-1" />Take Quiz</>
                    ) : 'No questions yet'}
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
