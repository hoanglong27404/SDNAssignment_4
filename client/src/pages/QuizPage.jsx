import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchQuiz, clearCurrent } from '../store/quizSlice';

export default function QuizPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentQuiz, loading } = useSelector((s) => s.quiz);

  const [answers, setAnswers] = useState({});       // questionId -> selectedIndex
  const [submitted, setSubmitted] = useState(false);
  const [current, setCurrent] = useState(0);         // current question index

  useEffect(() => {
    dispatch(fetchQuiz(id));
    return () => dispatch(clearCurrent());
  }, [id]);

  if (loading || !currentQuiz) return (
    <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
      <div className="spinner-border text-primary" />
    </div>
  );

  const questions = currentQuiz.questions || [];
  const total = questions.length;

  const score = submitted
    ? questions.reduce((acc, q) => acc + (answers[q._id] === q.correctAnswerIndex ? 1 : 0), 0)
    : 0;

  const allAnswered = questions.every((q) => answers[q._id] !== undefined);
  const answered = Object.keys(answers).length;
  const progress = total ? Math.round((answered / total) * 100) : 0;

  const handleSelect = (qId, idx) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [qId]: idx }));
    if (current < total - 1) setTimeout(() => setCurrent((c) => c + 1), 400);
  };

  const handleSubmit = () => setSubmitted(true);

  if (submitted) {
    const pct = Math.round((score / total) * 100);
    const isGood = pct >= 70;
    return (
      <div className="container py-4" style={{ maxWidth: 640 }}>
        <div className="card border-0 shadow text-center p-4">
          <div className={`display-1 mb-2 ${isGood ? 'text-success' : 'text-warning'}`}>
            {isGood ? '🎉' : '📚'}
          </div>
          <h2 className="fw-bold">{isGood ? 'Great job!' : 'Keep practicing!'}</h2>
          <p className="text-muted mb-3">{currentQuiz.title}</p>
          <div className="display-4 fw-bold text-primary mb-1">{score}/{total}</div>
          <p className="text-muted">{pct}% correct</p>
          <div className="progress mb-4" style={{ height: 12 }}>
            <div
              className={`progress-bar ${isGood ? 'bg-success' : 'bg-warning'}`}
              style={{ width: `${pct}%` }}
            />
          </div>

          <div className="text-start mb-4">
            {questions.map((q, i) => {
              const chosen = answers[q._id];
              const correct = q.correctAnswerIndex;
              const ok = chosen === correct;
              return (
                <div key={q._id} className={`card mb-2 border-0 ${ok ? 'bg-success-subtle' : 'bg-danger-subtle'}`}>
                  <div className="card-body py-2 px-3">
                    <p className="mb-1 fw-semibold small">
                      {i + 1}. {q.text}
                      <span className={`ms-2 badge ${ok ? 'bg-success' : 'bg-danger'}`}>
                        {ok ? '✓ Correct' : '✗ Wrong'}
                      </span>
                    </p>
                    {!ok && (
                      <p className="mb-0 small text-success">
                        Correct answer: <strong>{q.options[correct]}</strong>
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="d-flex gap-2 justify-content-center">
            <button className="btn btn-outline-secondary" onClick={() => navigate('/')}>
              <i className="bi bi-house me-1" />Back to Quizzes
            </button>
            <button className="btn btn-primary" onClick={() => { setAnswers({}); setSubmitted(false); setCurrent(0); }}>
              <i className="bi bi-arrow-repeat me-1" />Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const q = questions[current];

  return (
    <div className="container py-4" style={{ maxWidth: 640 }}>
      {/* Header */}
      <div className="d-flex align-items-center mb-3 gap-2">
        <button className="btn btn-outline-secondary btn-sm" onClick={() => navigate('/')}>
          <i className="bi bi-arrow-left" />
        </button>
        <div className="flex-grow-1">
          <h5 className="mb-0 fw-bold">{currentQuiz.title}</h5>
          <small className="text-muted">Question {current + 1} of {total}</small>
        </div>
        <span className="badge bg-primary-subtle text-primary fs-6">{answered}/{total}</span>
      </div>

      {/* Progress */}
      <div className="progress mb-4" style={{ height: 8 }}>
        <div className="progress-bar bg-primary" style={{ width: `${progress}%`, transition: 'width .3s' }} />
      </div>

      {/* Question card */}
      <div className="card border-0 shadow-sm mb-3">
        <div className="card-body p-4">
          <p className="fs-5 fw-semibold mb-4">{q.text}</p>
          <div className="d-grid gap-2">
            {q.options.map((opt, idx) => {
              const selected = answers[q._id] === idx;
              return (
                <button
                  key={idx}
                  className={`btn text-start py-3 px-4 ${selected ? 'btn-primary' : 'btn-outline-secondary'}`}
                  onClick={() => handleSelect(q._id, idx)}
                >
                  <span className="me-3 fw-bold">{String.fromCharCode(65 + idx)}.</span>
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="d-flex justify-content-between align-items-center">
        <div className="d-flex gap-2">
          <button className="btn btn-outline-secondary btn-sm" disabled={current === 0} onClick={() => setCurrent((c) => c - 1)}>
            <i className="bi bi-chevron-left" /> Prev
          </button>
          <button className="btn btn-outline-secondary btn-sm" disabled={current === total - 1} onClick={() => setCurrent((c) => c + 1)}>
            Next <i className="bi bi-chevron-right" />
          </button>
        </div>
        {allAnswered && (
          <button className="btn btn-success px-4" onClick={handleSubmit}>
            <i className="bi bi-check2-circle me-1" />Submit Quiz
          </button>
        )}
      </div>

      {/* Question dots */}
      <div className="d-flex flex-wrap gap-1 mt-3">
        {questions.map((q2, i) => (
          <button
            key={q2._id}
            className={`btn btn-sm px-2 py-1 ${i === current ? 'btn-primary' : answers[q2._id] !== undefined ? 'btn-success' : 'btn-outline-secondary'}`}
            style={{ minWidth: 36 }}
            onClick={() => setCurrent(i)}
          >
            {i + 1}
          </button>
        ))}
      </div>
    </div>
  );
}
