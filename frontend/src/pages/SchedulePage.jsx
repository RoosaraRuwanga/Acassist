import { useEffect, useRef, useState } from 'react';
import { getSchedule, generateSchedule, rescheduleSchedule, markBlock, getTasks } from '../api.js';
import { addDays, formatDay, startOfWeek, today } from '../dateUtils.js';
import BlockPanel from '../components/BlockPanel.jsx';

// Block ids change when the schedule is rebuilt, so the selection is remembered by task, date and start time.
const blockKey = (b) => `${b.taskId}|${b.date}|${b.start}`;

export default function SchedulePage() {
  const [blocks, setBlocks] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [version, setVersion] = useState(0);
  const [weekStart, setWeekStart] = useState(startOfWeek(today()));
  const [selectedKey, setSelectedKey] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const panelRef = useRef(null);

  async function load() {
    try {
      const [schedule, taskList] = await Promise.all([getSchedule(), getTasks()]);
      setBlocks(schedule.blocks);
      setVersion(schedule.version);
      setTasks(taskList);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function run(action, label) {
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const result = await action();
      const latestTasks = await getTasks();
      setBlocks(result.blocks);
      setVersion(result.version);
      setTasks(latestTasks);

      let text = `${label}: schedule version ${result.version}.`;
      if (label === 'Rescheduled') {
        text += ` Planned blocks moved: ${result.blocksMoved}.`;
      }
      if (!result.feasible) {
        const names = result.unscheduled
          .map((id) => latestTasks.find((t) => t.id === id)?.title ?? `task ${id}`)
          .join(', ');
        text += ` Not enough time before the deadline for: ${names}.`;
      }
      setMessage(text);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleMark(id, status) {
    try {
      await markBlock(id, status);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  function select(block) {
    setSelectedKey(blockKey(block));
    setTimeout(() => panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 0);
  }

  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const selected = blocks.find((b) => blockKey(b) === selectedKey) ?? null;
  const upcoming = tasks
    .filter((t) => t.status !== 'Done' && t.deadline)
    .sort((a, b) => a.deadline.localeCompare(b.deadline))
    .slice(0, 5);

  return (
    <section>
      <header>
        <h1>Schedule</h1>
        <p>
          {formatDay(days[0])} to {formatDay(days[6])}. Schedule version {version || 'none yet'}.
        </p>
        <button type="button" onClick={() => run(generateSchedule, 'Generated')} disabled={busy}>Generate schedule</button>
        <button type="button" onClick={() => run(rescheduleSchedule, 'Rescheduled')} disabled={busy}>Reschedule</button>
        <button type="button" onClick={() => setWeekStart(addDays(weekStart, -7))}>Previous week</button>
        <button type="button" onClick={() => setWeekStart(startOfWeek(today()))}>This week</button>
        <button type="button" onClick={() => setWeekStart(addDays(weekStart, 7))}>Next week</button>
      </header>

      {message && <p role="status">{message}</p>}
      {error && <p role="alert">{error}</p>}

      <ul aria-label="Status key">
        <li>Planned</li>
        <li>Done</li>
        <li>Missed</li>
      </ul>
      <div ref={panelRef}>
        {selected ? (
          <BlockPanel block={selected} />
        ) : (
		  <p>Select a block (Details and guide) to see why it is scheduled there. You can also get some assistance with a task with the Guide.</p>
        )}
      </div>

      <div className="week">
        {days.map((iso) => {
          const dayBlocks = blocks.filter((b) => b.date === iso);
          return (
            <section key={iso} className="day">
              <h2>{formatDay(iso)}</h2>
              {dayBlocks.length === 0 ? (
                <p>No study blocks</p>
              ) : (
                <ul>
                  {dayBlocks.map((b) => {
                    const isSelected = blockKey(b) === selectedKey;
                    return (
                      <li key={b.id} className={`block ${b.status.toLowerCase()}${isSelected ? ' selected' : ''}`}>
                        <strong>{b.start}-{b.end}</strong>
                        <br />
                        {b.title}
                        <br />
                        {b.status}
                        <div>
                          <button type="button" aria-pressed={isSelected} onClick={() => select(b)}>
                            {isSelected ? 'Selected' : 'Details and guide'}
                          </button>
                          {b.status === 'Planned' && (
                            <>
                              <button type="button" onClick={() => handleMark(b.id, 'Done')}>Mark done</button>
                              <button type="button" onClick={() => handleMark(b.id, 'Missed')}>Mark missed</button>
                            </>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          );
        })}
      </div>

      <div className="split">
        <section>
          <h2>Upcoming deadlines</h2>
          {upcoming.length === 0 ? (
            <p>No open tasks.</p>
          ) : (
            <ul>
              {upcoming.map((t) => (
                <li key={t.id}>{t.title}: {formatDay(t.deadline)}</li>
              ))}
            </ul>
          )}
        </section>
        <section>
          <h2>How rescheduling works</h2>
          <p>Completed blocks stay fixed. After you mark a block missed, Reschedule rebuilds the planned blocks so the missed time is placed again before the deadline.</p>
        </section>
      </div>
    </section>
  );
}
