import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  fetchQuizzes, createQuiz, updateQuiz, deleteQuiz,
  addQuestionToQuiz, updateQuestion, deleteQuestion,
  addExistingQuestionsToQuiz, fetchAllQuestions,
} from '../store/quizSlice';

const EMPTY_QUIZ = { title: '', description: '' };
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

function QuizForm({ initial, onSave, onCancel, loading }) {
  const [form, setForm] = useState(initial || EMPTY_QUIZ);
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(form); }}>
      <div className="mb-2">
        <input
          className="form-control"
          placeholder="Quiz title *"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          required
          autoFocus
        />
      </div>
      <div className="mb-2">
        <input
          className="form-control"
          placeholder="Description (optional)"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
      </div>
      <div className="d-flex gap-2">
        <button className="btn btn-primary btn-sm" type="submit" disabled={loading}>
          {loading ? <span className="spinner-border spinner-border-sm" /> : 'Save'}
        </button>
        <button className="btn btn-outline-secondary btn-sm" type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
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
            required
            autoFocus
          />
        </div>
        <div className="row g-2 mb-2">
          {form.options.map((opt, i) => (
            <div key={i} className="col-6">
              <div className="input-group input-group-sm">
                <span
                  className={`input-group-text cursor-pointer ${form.correctAnswerIndex === i ? 'bg-success text-white' : ''}`}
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

export default function AdminPage() {
  const dispatch = useDispatch();
  const { quizzes, questions: allQuestions, loading } = useSelector((s) => s.quiz);
  const [toast, setToast] = useState(null);
  const [expandedQuiz, setExpandedQuiz] = useState(null);
  const [editingQuiz, setEditingQuiz] = useState(null);   // null | 'new' | quizId
  const [addingQ, setAddingQ] = useState(null);           // quizId
  const [editingQ, setEditingQ] = useState(null);         // questionId
  const [confirmDel, setConfirmDel] = useState(null);     // { type:'quiz'|'question', id, quizId? }
  const [pickerQuizId, setPickerQuizId] = useState(null); // quizId for question picker modal
  const [pickerSelected, setPickerSelected] = useState([]); // selected question IDs
  const [pickerSearch, setPickerSearch] = useState('');

  useEffect(() => { dispatch(fetchQuizzes()); }, []);

  const notify = (msg, type = 'success') => setToast({ msg, type });

  // ---- Quiz CRUD ----
  const handleCreateQuiz = async (form) => {
    const res = await dispatch(createQuiz(form));
    if (createQuiz.fulfilled.match(res)) { setEditingQuiz(null); notify('Quiz created!'); }
    else notify(res.payload, 'danger');
  };

  const handleUpdateQuiz = async (form) => {
    const res = await dispatch(updateQuiz({ id: editingQuiz, body: form }));
    if (updateQuiz.fulfilled.match(res)) { setEditingQuiz(null); notify('Quiz updated!'); }
    else notify(res.payload, 'danger');
  };

  const handleDeleteQuiz = async (id) => {
    const res = await dispatch(deleteQuiz(id));
    if (deleteQuiz.fulfilled.match(res)) { setConfirmDel(null); if (expandedQuiz === id) setExpandedQuiz(null); notify('Quiz deleted!'); }
    else notify(res.payload, 'danger');
  };

  // ---- Question CRUD ----
  const handleAddQuestion = async (quizId, form) => {
    const res = await dispatch(addQuestionToQuiz({ quizId, body: form }));
    if (addQuestionToQuiz.fulfilled.match(res)) { setAddingQ(null); notify('Question added!'); }
    else notify(res.payload, 'danger');
  };

  const handleUpdateQuestion = async (form) => {
    const res = await dispatch(updateQuestion({ id: editingQ, body: form }));
    if (updateQuestion.fulfilled.match(res)) { setEditingQ(null); notify('Question updated!'); }
    else notify(res.payload, 'danger');
  };

  const handleDeleteQuestion = async (questionId, quizId) => {
    const res = await dispatch(deleteQuestion({ questionId, quizId }));
    if (deleteQuestion.fulfilled.match(res)) { setConfirmDel(null); notify('Question deleted!'); }
    else notify(res.payload, 'danger');
  };

  const handleAddSelectedQuestions = async () => {
    if (pickerSelected.length === 0) return;
    const res = await dispatch(addExistingQuestionsToQuiz({ quizId: pickerQuizId, questionIds: pickerSelected }));
    if (addExistingQuestionsToQuiz.fulfilled.match(res)) {
      setPickerQuizId(null);
      setPickerSelected([]);
      notify('Questions added!');
    } else {
      notify(res.payload, 'danger');
    }
  };

  return (
    <div className="container py-4">
      <div className="d-flex align-items-center justify-content-between mb-4">
        <div>
          <h2 className="fw-bold mb-0">Admin Panel</h2>
          <p className="text-muted mb-0">Manage quizzes and questions</p>
        </div>
        <div className="d-flex gap-2">
          <Link className="btn btn-outline-secondary" to="/admin/questions">
            <i className="bi bi-list-ul me-2" />Manage Questions
          </Link>
          <button
            className="btn btn-primary"
            onClick={() => setEditingQuiz('new')}
            disabled={editingQuiz === 'new'}
          >
            <i className="bi bi-plus-lg me-2" />New Quiz
          </button>
        </div>
      </div>

      {/* New quiz form */}
      {editingQuiz === 'new' && (
        <div className="card border-primary border-2 mb-4 shadow-sm">
          <div className="card-body p-3">
            <h6 className="fw-bold mb-3">Create New Quiz</h6>
            <QuizForm
              onSave={handleCreateQuiz}
              onCancel={() => setEditingQuiz(null)}
              loading={loading}
            />
          </div>
        </div>
      )}

      {/* Quiz list */}
      {quizzes.length === 0 && !loading ? (
        <div className="text-center text-muted py-5">
          <i className="bi bi-inbox" style={{ fontSize: 48 }} />
          <p className="mt-2">No quizzes yet. Create your first quiz!</p>
        </div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {quizzes.map((quiz) => {
            const isExpanded = expandedQuiz === quiz._id;
            const isEditing = editingQuiz === quiz._id;
            return (
              <div key={quiz._id} className="card border-0 shadow-sm">
                <div className="card-body p-3">
                  {isEditing ? (
                    <>
                      <h6 className="fw-bold mb-3">Edit Quiz</h6>
                      <QuizForm
                        initial={{ title: quiz.title, description: quiz.description || '' }}
                        onSave={handleUpdateQuiz}
                        onCancel={() => setEditingQuiz(null)}
                        loading={loading}
                      />
                    </>
                  ) : (
                    <>
                      <div className="d-flex align-items-center">
                        <div className="flex-grow-1">
                          <h5 className="fw-bold mb-0">{quiz.title}</h5>
                          {quiz.description && <p className="text-muted small mb-0">{quiz.description}</p>}
                          <span className="badge bg-secondary mt-1">
                            {quiz.questions?.length ?? 0} question{quiz.questions?.length !== 1 ? 's' : ''}
                          </span>
                        </div>
                        <div className="d-flex gap-2">
                          <button
                            className={`btn btn-sm ${isExpanded ? 'btn-secondary' : 'btn-outline-secondary'}`}
                            onClick={() => setExpandedQuiz(isExpanded ? null : quiz._id)}
                          >
                            <i className={`bi bi-chevron-${isExpanded ? 'up' : 'down'}`} />
                          </button>
                          <button className="btn btn-outline-primary btn-sm" onClick={() => setEditingQuiz(quiz._id)}>
                            <i className="bi bi-pencil" />
                          </button>
                          <button className="btn btn-outline-danger btn-sm" onClick={() => setConfirmDel({ type: 'quiz', id: quiz._id })}>
                            <i className="bi bi-trash" />
                          </button>
                        </div>
                      </div>

                      {/* Questions panel */}
                      {isExpanded && (
                        <div className="mt-3 border-top pt-3">
                          <div className="d-flex align-items-center justify-content-between mb-2">
                            <h6 className="fw-semibold mb-0">Questions</h6>
                            <div className="d-flex gap-2">
                              <button
                                className="btn btn-sm btn-outline-primary"
                                onClick={() => {
                                  dispatch(fetchAllQuestions());
                                  setPickerQuizId(quiz._id);
                                  setPickerSelected([]);
                                  setPickerSearch('');
                                }}
                              >
                                <i className="bi bi-collection me-1" />Add Existing
                              </button>
                              <button
                                className="btn btn-sm btn-outline-success"
                                onClick={() => { setAddingQ(quiz._id); setEditingQ(null); }}
                                disabled={addingQ === quiz._id}
                              >
                                <i className="bi bi-plus-lg me-1" />Add Question
                              </button>
                            </div>
                          </div>

                          {addingQ === quiz._id && (
                            <QuestionForm
                              onSave={(form) => handleAddQuestion(quiz._id, form)}
                              onCancel={() => setAddingQ(null)}
                            />
                          )}

                          {quiz.questions?.length === 0 && addingQ !== quiz._id && (
                            <p className="text-muted small">No questions yet.</p>
                          )}

                          {quiz.questions?.map((q, idx) => (
                            <div key={q._id}>
                              {editingQ === q._id ? (
                                <QuestionForm
                                  initial={q}
                                  onSave={handleUpdateQuestion}
                                  onCancel={() => setEditingQ(null)}
                                />
                              ) : (
                                <div className="card border-0 bg-light mb-2">
                                  <div className="card-body py-2 px-3">
                                    <div className="d-flex align-items-start">
                                      <span className="text-muted me-2 fw-semibold small">{idx + 1}.</span>
                                      <div className="flex-grow-1">
                                        <p className="mb-1 small fw-semibold">{q.text}</p>
                                        <div className="d-flex flex-wrap gap-1">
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
                                      </div>
                                      <div className="d-flex gap-1 ms-2">
                                        <button className="btn btn-sm btn-outline-primary" onClick={() => { setEditingQ(q._id); setAddingQ(null); }}>
                                          <i className="bi bi-pencil" style={{ fontSize: 12 }} />
                                        </button>
                                        <button className="btn btn-sm btn-outline-danger" onClick={() => setConfirmDel({ type: 'question', id: q._id, quizId: quiz._id })}>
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
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Delete confirmation modal */}
      {confirmDel && (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,.5)' }}>
          <div className="modal-dialog modal-dialog-centered modal-sm">
            <div className="modal-content border-0 shadow">
              <div className="modal-body text-center p-4">
                <i className="bi bi-exclamation-triangle-fill text-danger" style={{ fontSize: 40 }} />
                <h5 className="mt-2">Delete {confirmDel.type}?</h5>
                <p className="text-muted small">This action cannot be undone.</p>
                <div className="d-flex gap-2 justify-content-center">
                  <button className="btn btn-danger" onClick={() => {
                    if (confirmDel.type === 'quiz') handleDeleteQuiz(confirmDel.id);
                    else handleDeleteQuestion(confirmDel.id, confirmDel.quizId);
                  }}>Delete</button>
                  <button className="btn btn-outline-secondary" onClick={() => setConfirmDel(null)}>Cancel</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Question picker modal */}
      {pickerQuizId && (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,.5)' }} tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
            <div className="modal-content border-0 shadow">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">
                  <i className="bi bi-collection me-2" />Add Existing Questions
                </h5>
                <button type="button" className="btn-close" onClick={() => setPickerQuizId(null)}></button>
              </div>
              <div className="modal-body p-0">
                <div className="p-3 border-bottom bg-light sticky-top">
                  <div className="input-group">
                    <span className="input-group-text bg-white"><i className="bi bi-search" /></span>
                    <input
                      type="text"
                      className="form-control border-start-0 ps-0"
                      placeholder="Search questions by text..."
                      value={pickerSearch}
                      onChange={(e) => setPickerSearch(e.target.value)}
                      autoFocus
                    />
                  </div>
                </div>
                <div className="p-3">
                  {loading && allQuestions.length === 0 ? (
                    <div className="text-center py-5">
                      <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                      </div>
                    </div>
                  ) : (
                    <div className="list-group list-group-flush rounded border">
                      {(() => {
                        const currentQuiz = quizzes.find(q => q._id === pickerQuizId);
                        const existingIds = new Set(currentQuiz?.questions?.map(q => q._id) || []);
                        const availableQuestions = allQuestions.filter(q => 
                          !existingIds.has(q._id) && 
                          q.text.toLowerCase().includes(pickerSearch.toLowerCase())
                        );
                        
                        if (availableQuestions.length === 0) {
                          return (
                            <div className="text-center text-muted py-5">
                              <i className="bi bi-search" style={{ fontSize: 32 }} />
                              <p className="mt-2">No matching questions found.</p>
                            </div>
                          );
                        }
                        
                        return availableQuestions.map(q => {
                          const isSelected = pickerSelected.includes(q._id);
                          return (
                            <label 
                              key={q._id} 
                              className={`list-group-item list-group-item-action d-flex align-items-start gap-3 py-3 ${isSelected ? 'list-group-item-primary' : ''}`}
                              style={{ cursor: 'pointer' }}
                            >
                              <input
                                className="form-check-input flex-shrink-0 mt-1"
                                type="checkbox"
                                style={{ width: '1.2em', height: '1.2em' }}
                                checked={isSelected}
                                onChange={(e) => {
                                  if (e.target.checked) setPickerSelected([...pickerSelected, q._id]);
                                  else setPickerSelected(pickerSelected.filter(id => id !== q._id));
                                }}
                              />
                              <div className="flex-grow-1">
                                <div className="fw-semibold mb-1">{q.text}</div>
                                <div className="d-flex flex-wrap gap-2">
                                  {q.options.map((opt, i) => (
                                    <span key={i} className={`badge ${q.correctAnswerIndex === i ? 'bg-success' : 'bg-secondary-subtle text-dark'}`}>
                                      {String.fromCharCode(65 + i)}. {opt}
                                      {q.correctAnswerIndex === i && ' ✓'}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            </label>
                          );
                        });
                      })()}
                    </div>
                  )}
                </div>
              </div>
              <div className="modal-footer bg-light">
                <span className="me-auto fw-semibold">
                  {pickerSelected.length > 0 ? `${pickerSelected.length} question(s) selected` : 'Select questions to add'}
                </span>
                <button type="button" className="btn btn-outline-secondary" onClick={() => setPickerQuizId(null)}>Cancel</button>
                <button 
                  type="button" 
                  className="btn btn-primary" 
                  onClick={handleAddSelectedQuestions}
                  disabled={pickerSelected.length === 0 || loading}
                >
                  {loading ? <span className="spinner-border spinner-border-sm me-2" /> : <i className="bi bi-plus-lg me-2" />}
                  Add Selected
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
