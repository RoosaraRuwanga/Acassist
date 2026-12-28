import { useEffect, useState } from 'react';
import { getSchedule, markBlock } from '../api.js';
import { monthGrid, formatDay, fromISO, today } from '../dateUtils.js';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function CalendarPage() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth()); // 0-11
  const [selected, setSelected] = useState(today());
  const [blocks, setBlocks] = useState([]);
  const [error, setError] = useState('');

  async function load() {
    try {
      const schedule = await getSchedule();
      setBlocks(schedule.blocks);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function changeMonth(delta) {
    const d = new Date(year, month + delta, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
  }

  async function handleMark(id, status) {
    try {
      await markBlock(id, status);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  const days = monthGrid(year, month);
  const monthLabel = new Date(year, month, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  const selectedBlocks = blocks.filter((b) => b.date === selected);

  return (
    <section>
      <header>
        <h1>{monthLabel}</h1>
        <p>Select a day to see its study blocks.</p>
        <button type="button" aria-label="Previous month" onClick={() => changeMonth(-1)}>Previous</button>
        <button type="button" onClick={() => { setYear(now.getFullYear()); setMonth(now.getMonth()); setSelected(today()); }}>Today</button>
        <button type="button" aria-label="Next month" onClick={() => changeMonth(1)}>Next</button>
      </header>

      {error && <p role="alert">{error}</p>}

      <div className="calendar-layout">
        <div className="calendar-main">
          <div className="calendar-grid">
            {WEEKDAYS.map((d) => (
              <div key={d} className="weekday">{d}</div>
            ))}
            {days.map((iso) => {
              const inMonth = fromISO(iso).getMonth() === month;
              const dayBlocks = blocks.filter((b) => b.date === iso);
              const classes = ['cell'];
              if (!inMonth) classes.push('outside');
              if (iso === selected) classes.push('selected');
              return (
                <button
                  key={iso}
                  type="button"
                  className={classes.join(' ')}
                  aria-pressed={iso === selected}
                  onClick={() => setSelected(iso)}
                >
                  <span className="date-number">{fromISO(iso).getDate()}</span>
                  <br />
                  {dayBlocks.map((b) => (
                    <span key={b.id} className="block-label">
                      {b.title} ({b.status})
                      <br />
                    </span>
                  ))}
                </button>
              );
            })}
          </div>
        </div>

        <aside className="day-panel">
          <h2>{formatDay(selected)}</h2>
          {selectedBlocks.length === 0 ? (
            <p>No study blocks on this day.</p>
          ) : (
            <ul>
              {selectedBlocks.map((b) => (
                <li key={b.id}>
                  <strong>{b.start}-{b.end}</strong>
                  <br />
                  {b.title}
                  <br />
                  {b.status}
                  {b.status === 'Planned' && (
                    <div>
                      <button type="button" onClick={() => handleMark(b.id, 'Done')}>Mark done</button>
                      <button type="button" onClick={() => handleMark(b.id, 'Missed')}>Mark missed</button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </section>
  );
}
