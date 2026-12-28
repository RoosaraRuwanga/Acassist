import { useEffect, useState } from 'react';
import { getModuleAnalysis, importFromLms } from '../api.js';
import { formatDay } from '../dateUtils.js';

export default function ModulesPage() {
  const [modules, setModules] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      setModules(await getModuleAnalysis());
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

  async function handleImport() {
    setMessage('');
    try {
      const r = await importFromLms();
      setMessage(`Imported ${r.courses} modules. Tasks created: ${r.tasksCreated}, updated: ${r.tasksUpdated}.`);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section>
      <header>
        <h1>Modules</h1>
        <p>Workload per module, based on your open tasks.</p>
        <button type="button" onClick={handleImport}>Import from LMS</button>
      </header>

      {message && <p role="status">{message}</p>}
      {error && <p role="alert">{error}</p>}
      {loading && <p>Loading...</p>}
      {!loading && modules.length === 0 && <p>No modules yet. Import from the LMS first.</p>}

      {modules.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Module</th>
              <th>Open tasks</th>
              <th>Next deadline</th>
              <th>Estimated hours</th>
              <th>Weeks with 2 or more deadlines (week starting)</th>
            </tr>
          </thead>
          <tbody>
            {modules.map((m) => (
              <tr key={m.courseId}>
                <td>{m.name}</td>
                <td>{m.upcomingTasks}</td>
                <td>{m.nextDeadline ? formatDay(m.nextDeadline) : 'None'}</td>
                <td>{m.totalEstimatedHours}</td>
                <td>{m.heavyWeeks.length ? m.heavyWeeks.map(formatDay).join(', ') : 'None'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
