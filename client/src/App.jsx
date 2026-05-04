import { useEffect, useMemo, useState } from 'react';
import { Check, Pencil, Plus, RefreshCw, Save, Trash2, X } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const emptyForm = {
  title: '',
  description: ''
};

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [editingForm, setEditingForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const completedCount = useMemo(
    () => tasks.filter((task) => task.completed).length,
    [tasks]
  );

  async function loadTasks() {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${API_URL}/tasks`);
      if (!response.ok) {
        throw new Error('Could not load tasks.');
      }
      setTasks(await response.json());
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTasks();
  }, []);

  async function createTask(event) {
    event.preventDefault();
    if (!form.title.trim()) {
      setError('Add a title before saving.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const response = await fetch(`${API_URL}/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      if (!response.ok) {
        throw new Error('Could not create task.');
      }
      const task = await response.json();
      setTasks((current) => [task, ...current]);
      setForm(emptyForm);
    } catch (createError) {
      setError(createError.message);
    } finally {
      setSaving(false);
    }
  }

  function startEdit(task) {
    setEditingId(task.id);
    setEditingForm({
      title: task.title,
      description: task.description
    });
  }

  async function updateTask(task, changes) {
    setError('');
    const payload = {
      title: changes.title ?? task.title,
      description: changes.description ?? task.description,
      completed: changes.completed ?? task.completed
    };

    const response = await fetch(`${API_URL}/tasks/${task.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error('Could not update task.');
    }

    const updated = await response.json();
    setTasks((current) => current.map((item) => (item.id === updated.id ? updated : item)));
    return updated;
  }

  async function saveEdit(task) {
    if (!editingForm.title.trim()) {
      setError('A task title is required.');
      return;
    }

    setSaving(true);
    try {
      await updateTask(task, editingForm);
      setEditingId(null);
      setEditingForm(emptyForm);
    } catch (updateError) {
      setError(updateError.message);
    } finally {
      setSaving(false);
    }
  }

  async function toggleTask(task) {
    try {
      await updateTask(task, { completed: !task.completed });
    } catch (toggleError) {
      setError(toggleError.message);
    }
  }

  async function deleteTask(taskId) {
    setError('');
    try {
      const response = await fetch(`${API_URL}/tasks/${taskId}`, {
        method: 'DELETE'
      });
      if (!response.ok) {
        throw new Error('Could not delete task.');
      }
      setTasks((current) => current.filter((task) => task.id !== taskId));
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  return (
    <main className="app-shell">
      <section className="topbar">
        <div>
          <p className="eyebrow">Dockerized React CRUD</p>
          <h1>Task Board</h1>
        </div>
        <button className="icon-button" onClick={loadTasks} title="Refresh tasks" type="button">
          <RefreshCw size={18} />
        </button>
      </section>

      <section className="stats">
        <div>
          <span>{tasks.length}</span>
          <p>Total</p>
        </div>
        <div>
          <span>{completedCount}</span>
          <p>Done</p>
        </div>
        <div>
          <span>{tasks.length - completedCount}</span>
          <p>Active</p>
        </div>
      </section>

      <form className="task-form" onSubmit={createTask}>
        <input
          aria-label="Task title"
          placeholder="Task title"
          value={form.title}
          onChange={(event) => setForm({ ...form, title: event.target.value })}
        />
        <input
          aria-label="Task description"
          placeholder="Description"
          value={form.description}
          onChange={(event) => setForm({ ...form, description: event.target.value })}
        />
        <button type="submit" disabled={saving} title="Add task">
          <Plus size={18} />
          Add
        </button>
      </form>

      {error && <p className="error">{error}</p>}

      <section className="task-list" aria-live="polite">
        {loading ? (
          <p className="empty-state">Loading tasks...</p>
        ) : tasks.length === 0 ? (
          <p className="empty-state">No tasks yet.</p>
        ) : (
          tasks.map((task) => (
            <article className={task.completed ? 'task done' : 'task'} key={task.id}>
              {editingId === task.id ? (
                <div className="edit-grid">
                  <input
                    aria-label="Edit task title"
                    value={editingForm.title}
                    onChange={(event) =>
                      setEditingForm({ ...editingForm, title: event.target.value })
                    }
                  />
                  <input
                    aria-label="Edit task description"
                    value={editingForm.description}
                    onChange={(event) =>
                      setEditingForm({ ...editingForm, description: event.target.value })
                    }
                  />
                </div>
              ) : (
                <div className="task-copy">
                  <h2>{task.title}</h2>
                  <p>{task.description || 'No description'}</p>
                </div>
              )}

              <div className="actions">
                <button
                  className="icon-button"
                  onClick={() => toggleTask(task)}
                  title={task.completed ? 'Mark active' : 'Mark done'}
                  type="button"
                >
                  <Check size={18} />
                </button>
                {editingId === task.id ? (
                  <>
                    <button
                      className="icon-button"
                      onClick={() => saveEdit(task)}
                      title="Save task"
                      type="button"
                    >
                      <Save size={18} />
                    </button>
                    <button
                      className="icon-button"
                      onClick={() => setEditingId(null)}
                      title="Cancel edit"
                      type="button"
                    >
                      <X size={18} />
                    </button>
                  </>
                ) : (
                  <button
                    className="icon-button"
                    onClick={() => startEdit(task)}
                    title="Edit task"
                    type="button"
                  >
                    <Pencil size={18} />
                  </button>
                )}
                <button
                  className="icon-button danger"
                  onClick={() => deleteTask(task.id)}
                  title="Delete task"
                  type="button"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </article>
          ))
        )}
      </section>
    </main>
  );
}
