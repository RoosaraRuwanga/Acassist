import { useEffect, useState } from 'react';
import { getTasks, createTask, updateTask, deleteTask, importFromLms } from '../api.js';

const emptyForm = { title: '', course: '', deadline: '', weight: '', hours: '' };

export default function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [confirmId, setConfirmId] = useState(null);

  async function load() {
    try {
      setTasks(await getTasks());
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleImport() {
    setMessage('');
    setError('');
    try {
      const r = await importFromLms();
      setMessage(
        `Imported ${r.courses} modules. Tasks created: ${r.tasksCreated}, updated: ${r.tasksUpdated}, skipped (no due date): ${r.skipped}.`
      );
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAdd() {
    if (!form.title || !form.deadline) {
      setError('A task needs a title and a deadline.');
      return;
    }
    try {
      await createTask({
        title: form.title,
        course: form.course,
        deadline: form.deadline,
        weight: form.weight === '' ? null : Number(form.weight),
        hours: form.hours === '' ? null : Number(form.hours),
      });
      setForm(emptyForm);
      setError('');
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  // Saves a changed hours or weight value when the field loses focus.
  async function saveField(task, field, value) {
    if (value === '' || Number(value) === task[field]) return;
    try {
      await updateTask(task.id, { [field]: Number(value) });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    setMessage('');
    try {
      await deleteTask(id);
      setConfirmId(null);
      setMessage('Task deleted, together with its study blocks. Regenerate the schedule to update the plan.');
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  const courseNames = [...new Set(tasks.map((t) => t.course).filter(Boolean))];

  return (
    <section>
      <header>
        <h1>Tasks</h1>
        <p>Import your assignments from the LMS, or add tasks by hand. Set the hours each task needs. The AI guide is on the Schedule page.</p>
        <button type="button" onClick={handleImport}>Import from LMS</button>
      </header>

      {message && <p role="status">{message}</p>}
      {error && <p role="alert">{error}</p>}

      <div className="split">
        <section className="task-form">
          <h2>Add task</h2>
          <div>
            <label htmlFor="task-title">Title</label>
            <input id="task-title" name="title" type="text" value={form.title} onChange={handleChange} />
          </div>
          <div>
            <label htmlFor="task-course">Course</label>
            <input id="task-course" name="course" type="text" list="course-options" value={form.course} onChange={handleChange} />
            <datalist id="course-options">
              {courseNames.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>
          <div>
            <label htmlFor="task-deadline">Deadline</label>
            <input id="task-deadline" name="deadline" type="date" value={form.deadline} onChange={handleChange} />
          </div>
          <div>
            <label htmlFor="task-weight">Grade weight (%)</label>
            <input id="task-weight" name="weight" type="number" min="0" max="100" value={form.weight} onChange={handleChange} />
          </div>
          <div>
            <label htmlFor="task-hours">Estimated hours</label>
            <input id="task-hours" name="hours" type="number" min="0" step="0.5" value={form.hours} onChange={handleChange} />
          </div>
          <button type="button" onClick={handleAdd}>Add task</button>
        </section>

        <section className="task-list">
          <h2>All tasks</h2>
          {loading && <p>Loading...</p>}
          {!loading && tasks.length === 0 && <p>No tasks yet. Import from the LMS or add one.</p>}
          {tasks.length > 0 && (
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Course</th>
                  <th>Deadline</th>
                  <th>Weight (%)</th>
                  <th>Hours</th>
                  <th>Status</th>
                  <th>Source</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((t) => (
                  <tr key={t.id}>
                    <td>{t.title}</td>
                    <td>{t.course}</td>
                    <td>{t.deadline}</td>
                    <td>
                      <input
                        key={`w-${t.id}-${t.weight}`}
                        type="number"
                        min="0"
                        max="100"
                        aria-label={`Weight for ${t.title}`}
                        defaultValue={t.weight ?? ''}
                        onBlur={(e) => saveField(t, 'weight', e.target.value)}
                      />
                    </td>
                    <td>
                      <input
                        key={`h-${t.id}-${t.hours}`}
                        type="number"
                        min="0"
                        step="0.5"
                        aria-label={`Hours for ${t.title}`}
                        defaultValue={t.hours ?? ''}
                        onBlur={(e) => saveField(t, 'hours', e.target.value)}
                      />
                    </td>
                    <td>{t.status}</td>
                    <td>{t.source}</td>
                    <td>
                      {confirmId === t.id ? (
                        <>
                          <button type="button" onClick={() => handleDelete(t.id)}>Confirm delete</button>
                          <button type="button" onClick={() => setConfirmId(null)}>Cancel</button>
                        </>
                      ) : (
                        <button type="button" aria-label={`Delete ${t.title}`} onClick={() => setConfirmId(t.id)}>Delete</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>
    </section>
  );
}