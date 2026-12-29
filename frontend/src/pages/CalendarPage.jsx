import { useEffect, useState } from 'react';
import { getSchedule, markBlock, getBusyDays, createBusyDay, deleteBusyDay } from '../api.js';
import { monthGrid, formatDay, fromISO, today } from '../dateUtils.js';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const REASONS = ['Class', 'Exam', 'Work', 'Personal', 'Other'];

/** Busy entries that apply to a date, including weekly repeats. */
function busyOn(busyDays, iso) {
  const weekday = fromISO(iso).getDay();
  return busyDays.filter(
    (b) => b.date === iso || (b.repeatWeekly && iso >= b.date && fromISO(b.date).getDay() === weekday)
  );
}

function rescheduleText(result) {
  if (!result.rescheduled) {
    return ' No schedule exists yet, so nothing was rebuilt.';
  }
  let text = ` The schedule was rebuilt automatically (planned blocks moved: ${result.blocksMoved}).`;
  if (!result.feasible) {
    text += ` ${result.unscheduled.length} task(s) no longer fit before their deadline. Check the Schedule page.`;
  }
  return text;
}

function busyLabel(b) {
  return `Busy: ${b.reason}${b.allDay ? ', all day' : `, ${b.from}-${b.to}`}`;
}

export default function CalendarPage() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth()); // 0-11
  const [selected, setSelected] = useState(today());
  const [blocks, setBlocks] = useState([]);
  const [busyDays, setBusyDays] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Busy form
  const [mode, setMode] = useState('all'); // 'all' or 'part'
  const [from, setFrom] = useState('09:00');
  const [to, setTo] = useState('17:00');
  const [reason, setReason] = useState('Class');
  const [note, setNote] = useState('');
  const [repeatWeekly, setRepeatWeekly] = useState(false);

  async function load() {
    try {
      const [schedule, busy] = await Promise.all([getSchedule(), getBusyDays()]);
      setBlocks(schedule.blocks);
      setBusyDays(busy);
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

  async function markBusy() {
    setMessage('');
    try {
      const result = await createBusyDay({
        date: selected,
        allDay: mode === 'all',
        from: mode === 'all' ? null : from,
        to: mode === 'all' ? null : to,
        reason,
        note,
        repeatWeekly,
      });
      setNote('');
      setMessage(`Marked as busy.${rescheduleText(result)}`);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function removeBusy(id) {
    setMessage('');
    try {
      const result = await deleteBusyDay(id);
      setMessage(`Busy mark removed.${rescheduleText(result)}`);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  const days = monthGrid(year, month);
  const monthLabel = new Date(year, month, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  const selectedBlocks = blocks.filter((b) => b.date === selected);
  const selectedBusy = busyOn(busyDays, selected);

  return (
    <section>
      <header>
        <h1>{monthLabel}</h1>
        <p>Select a day to see its study blocks or to mark it busy.</p>
        <button type="button" aria-label="Previous month" onClick={() => changeMonth(-1)}>Previous</button>
        <button type="button" onClick={() => { setYear(now.getFullYear()); setMonth(now.getMonth()); setSelected(today()); }}>Today</button>
        <button type="button" aria-label="Next month" onClick={() => changeMonth(1)}>Next</button>
      </header>

      {message && <p role="status">{message}</p>}
      {error && <p role="alert">{error}</p>}

      <ul aria-label="Status key">
        <li>Study block</li>
        <li>Done</li>
        <li>Missed</li>
        <li>Busy</li>
      </ul>

      <div className="calendar-layout">
        <div className="calendar-main">
          <div className="calendar-grid">
            {WEEKDAYS.map((d) => (
              <div key={d} className="weekday">{d}</div>
            ))}
            {days.map((iso) => {
              const inMonth = fromISO(iso).getMonth() === month;
              const dayBlocks = blocks.filter((b) => b.date === iso);
              const dayBusy = busyOn(busyDays, iso);
              const classes = ['cell'];
              if (!inMonth) classes.push('outside');
              if (dayBusy.length > 0) classes.push('busy');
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
                  {dayBusy.map((b) => (
                    <span key={b.id} className="busy-label">
                      {busyLabel(b)}
                      <br />
                    </span>
                  ))}
                  {dayBlocks.map((b) => (
                    <span key={b.id} className={`block-label ${b.status.toLowerCase()}`}>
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

          <h3>Study blocks</h3>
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

          <h3>Busy</h3>
          {selectedBusy.length === 0 ? (
            <p>Nothing marked on this day.</p>
          ) : (
            <ul>
              {selectedBusy.map((b) => (
                <li key={b.id}>
                  {busyLabel(b)}
                  {b.repeatWeekly ? ' (repeats weekly)' : ''}
                  {b.note ? `: ${b.note}` : ''}
                  <br />
                  <button type="button" onClick={() => removeBusy(b.id)}>
                    {b.repeatWeekly ? 'Remove (all weeks)' : 'Remove'}
                  </button>
                </li>
              ))}
            </ul>
          )}

          <fieldset>
            <legend>Mark this day as busy</legend>
            <div>
              <input id="busy-all" type="radio" name="busy-mode" checked={mode === 'all'} onChange={() => setMode('all')} />
              <label htmlFor="busy-all">Busy all day</label>
            </div>
            <div>
              <input id="busy-part" type="radio" name="busy-mode" checked={mode === 'part'} onChange={() => setMode('part')} />
              <label htmlFor="busy-part">Busy for part of the day</label>
            </div>
            <div>
              <label htmlFor="busy-from">From</label>
              <input id="busy-from" type="time" value={from} disabled={mode === 'all'} onChange={(e) => setFrom(e.target.value)} />
            </div>
            <div>
              <label htmlFor="busy-to">To</label>
              <input id="busy-to" type="time" value={to} disabled={mode === 'all'} onChange={(e) => setTo(e.target.value)} />
            </div>
            <div>
              <label htmlFor="busy-reason">Reason</label>
              <select id="busy-reason" value={reason} onChange={(e) => setReason(e.target.value)}>
                {REASONS.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="busy-note">Note (optional)</label>
              <input id="busy-note" type="text" value={note} onChange={(e) => setNote(e.target.value)} />
            </div>
            <div>
              <input id="busy-repeat" type="checkbox" checked={repeatWeekly} onChange={(e) => setRepeatWeekly(e.target.checked)} />
              <label htmlFor="busy-repeat">Repeat every week</label>
            </div>
            <button type="button" onClick={markBusy}>Mark as busy</button>
          </fieldset>
          <p>The schedule is rebuilt automatically when you mark or remove a busy day.</p>
        </aside>
      </div>
    </section>
  );
}
