import { useState } from 'react';
import { tasks as initialTasks, courses } from '../sampleData.js';

const emptyForm = { title: '', course: courses[0], deadline: '', weight: '', hours: '' };

export default function TasksPage() {
  const [tasks, setTasks] = useState(initialTasks);
  const [form, setForm] = useState(emptyForm);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleAdd() {
    if (!form.title || !form.deadline) return;
    // TODO: send to the backend (POST /api/tasks)
    setTasks([...tasks, { id: Date.now(), ...form, status: 'Scheduled' }]);
    setForm(emptyForm);
  }

  return (
    <section>
      <header>
        <h1>Tasks</h1>
        <p>Tasks will appear here automatically after review.</p>
        <p>You can add tasks manually if desired.</p>
      </header>

      <div className="split">
        <section className="task-form">
          <h2>Add task</h2>
          <div>
            <label htmlFor="task-title">Title</label>
            <input id="task-title" name="title" type="text" value={form.title} onChange={handleChange} />
          </div>
          <div>
            <label htmlFor="task-course">Course</label>
            <select id="task-course" name="course" value={form.course} onChange={handleChange}>
              {courses.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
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
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Course</th>
                <th>Deadline</th>
                <th>Weight</th>
                <th>Hours</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((t) => (
                <tr key={t.id}>
                  <td>{t.title}</td>
                  <td>{t.course}</td>
                  <td>{t.deadline}</td>
                  <td>{t.weight}%</td>
                  <td>{t.hours}</td>
                  <td>{t.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </section>
  );
}
