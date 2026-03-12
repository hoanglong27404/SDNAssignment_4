import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  fetchAllQuestions, createQuestion, updateQuestion, deleteQuestion,
} from '../store/quizSlice';

const EMPTY_Q = { text: '', options: ['', '', '', ''], correctAnswerIndex: 0 };

function Toast({ msg, type, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, [msg]);
  return (
    <div className={`toast show position-fixed bottom-0 end-0 m-3 text-bg-${type}`} style={{ zIndex: 9999, minWidth: 220 }}>
      <div className="d-flex align-items-center p-3 gap-2">
        <span className="flex-grow-1">{msg}</span>
        <button className="btn-close btn-close-white" onClick={onClose} />
      </div>
    </div>
  );
}

function QuestionForm({ onSave, onCancel, initial }) {
  const [form, setForm] = useState(initial ? {
    text: initial.text,
    options: [...initial.options],
    correctAnswerIndex: initial.correctAnswerIndex,
  } : { ...EMPTY_Q, options: ['', '', '', ''] });

  const setOption = (i, val) => {
    const opts = [...form.options];
    opts[i] = val;
    setForm({ ...form, options: opts });
  };

  return (
    <div className="card border-0 bg-light mb-3">
      <div className="card-body p-3">
        <div className="mb-2">
          <input
            className="form-control form-control-sm"
            placeholder="Question text *"
            value={form.text}
            onChange={(e) => setForm({ ...form, text: e.target.value })}
            autoFocus
          />
        </div>
        <div className="row g-2 mb-2">
          {form.options.map((opt, i) => (
            <div key={i} className="col-6">
              <div className="input-group input-group-sm">
                <span
                  className={`input-group-text ${form.correctAnswerIndex === i ? 'bg-success text-white' : ''}`}
                  style={{ cursor: 'pointer' }}
                  title="Set as correct answer"
                  onClick={() => setForm({ ...form, correctAnswerIndex: i })}
                >
                  {String.fromCharCode(65 + i)}
                  {form.correctAnswerIndex === i && ' ✓'}
                </span>
                <input
                  className="form-control"
                  placeholder={`Option ${String.fromCharCode(65 + i)}`}
                  value={opt}
                  onChange={(e) => setOption(i, e.target.value)}
                  required
                />
              </div>
            </div>
          ))}
        </div>
        <p className="text-muted small mb-2">
          Click the letter badge to mark the correct answer
          {form.correctAnswerIndex !== null && (
            <span className="text-success ms-2">
              ✓ Correct: Option {String.fromCharCode(65 + form.correctAnswerIndex)}
            </span>
          )}
        </p>
        <div className="d-flex gap-2">
          <button
            className="btn btn-success btn-sm"
            onClick={() => {
              if (!form.text.trim() || form.options.some(o => !o.trim())) return;
              onSave(form);
            }}
          >
            Save Question
          </button>
          <button className="btn btn-outline-secondary btn-sm" onClick={onCancel}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

export default function AdminQuestionsPage() {
  const dispatch = useDispatch();
  const { questions, loading } = useSelector((s) => s.quiz);
  const [toast, setToast] = useState(null);
  const [creating, setCreating] = useState(false);
  const [editingQ, setEditingQ] = useState(null);
  const [confirmDel, setConfirmDel] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => { dispatch(fetchAllQuestions()); }, []);

  const notify = (msg, type = 'success') => setToast({ msg, type });

  const handleCreate = async (form) => {
    const res = await dispatch(createQuestion(form));
    if (createQuestion.fulfilled.match(res)) { setCreating(false); notify('Question created!'); }
    else notify(res.payload, 'danger');
  };

  const handleUpdate = async (form) => {
    const res = await dispatch(updateQuestion({ id: editingQ, body: form }));
    if (updateQuestion.fulfilled.match(res)) { setEditingQ(null); notify('Question updated!'); }
    else notify(res.payload, 'danger');
  };

  const handleDelete = async (questionId) => {
    const res = await dispatch(deleteQuestion({ questionId }));
    if (deleteQuestion.fulfilled.match(res)) { setConfirmDel(null); notify('Question deleted!'); }
    else notify(res.payload, 'danger');
  };

  const filtered = questions.filter(q =>
    q.text?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="container py-4">
      <div className="d-flex align-items-center justify-content-between mb-4">
        <div>
          <h2 className="fw-bold mb-0">Question Management</h2>
          <p className="text-muted mb-0">{questions.length} question{questions.length !== 1 ? 's' : ''} total</p>
        </div>
        <div className="d-flex gap-2">
          <Link className="btn btn-outline-secondary" to="/admin">
            <i className="bi bi-arrow-left me-1" />Back to Quizzes
          </Link>
          <button
            className="btn btn-primary"
            onClick={() => { setCreating(true); setEditingQ(null); }}
            disabled={creating}
          >
            <i className="bi bi-plus-lg me-2" />New Question
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="mb-3">
        <input
          className="form-control"
          placeholder="Search questions..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* New question form */}
      {creating && (
        <div className="card border-primary border-2 mb-4 shadow-sm">
          <div className="card-body p-3">
            <h6 className="fw-bold mb-3">Create New Question</h6>
            <QuestionForm
              onSave={handleCreate}
              onCancel={() => setCreating(false)}
            />
          </div>
        </div>
      )}

      {/* Question list */}
      {loading ? (
        <div className="text-center py-5">
          <span className="spinner-border text-primary" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center text-muted py-5">
          <i className="bi bi-question-circle" style={{ fontSize: 48 }} />
          <p className="mt-2">{search ? 'No questions match your search.' : 'No questions yet. Create your first question!'}</p>
        </div>
      ) : (
        <div className="d-flex flex-column gap-2">
          {filtered.map((q, idx) => (
            <div key={q._id}>
              {editingQ === q._id ? (
                <div className="card border-primary border-2 shadow-sm">
                  <div className="card-body p-3">
                    <h6 className="fw-bold mb-3">Edit Question</h6>
                    <QuestionForm
                      initial={q}
                      onSave={handleUpdate}
                      onCancel={() => setEditingQ(null)}
                    />
                  </div>
                </div>
              ) : (
                <div className="card border-0 shadow-sm">
                  <div className="card-body py-2 px-3">
                    <div className="d-flex align-items-start">
                      <span className="text-muted me-2 fw-semibold small">{idx + 1}.</span>
                      <div className="flex-grow-1">
                        <p className="mb-1 fw-semibold">{q.text}</p>
                        <div className="d-flex flex-wrap gap-1 mb-1">
                          {q.options?.map((opt, i) => (
                            <span
                              key={i}
                              className={`badge ${i === q.correctAnswerIndex ? 'bg-success' : 'bg-secondary-subtle text-dark'}`}
                            >
                              {String.fromCharCode(65 + i)}. {opt}
                              {i === q.correctAnswerIndex && ' ✓'}
                            </span>
                          ))}
                        </div>
                        {q.author && (
                          <span className="text-muted small">
                            <i className="bi bi-person me-1" />{q.author.username}
                          </span>
                        )}
                      </div>
                      <div className="d-flex gap-1 ms-2">
                        <button
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => { setEditingQ(q._id); setCreating(false); }}
                        >
                          <i className="bi bi-pencil" style={{ fontSize: 12 }} />
                        </button>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => setConfirmDel(q._id)}
                        >
                          <i className="bi bi-trash" style={{ fontSize: 12 }} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Delete confirmation modal */}
      {confirmDel && (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,.5)' }}>
          <div className="modal-dialog modal-dialog-centered modal-sm">
            <div className="modal-content border-0 shadow">
              <div className="modal-body text-center p-4">
                <i className="bi bi-exclamation-triangle-fill text-danger" style={{ fontSize: 40 }} />
                <h5 className="mt-2">Delete question?</h5>
                <p className="text-muted small">This action cannot be undone.</p>
                <div className="d-flex gap-2 justify-content-center">
                  <button className="btn btn-danger" onClick={() => handleDelete(confirmDel)}>Delete</button>
                  <button className="btn btn-outline-secondary" onClick={() => setConfirmDel(null)}>Cancel</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
