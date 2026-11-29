import { useState } from 'react';
import { studyBlocks, busyDays as initialBusyDays } from '../sampleData.js';
import { monthGrid, formatDay, fromISO } from '../dateUtils.js';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const REASONS = ['Class', 'Exam', 'Work', 'Personal', 'Other'];

export default function CalendarPage() {
  const [year, setYear] = useState(2026);
  const [month, setMonth] = useState(11); // 0-11, so 11 is December
  const [selected, setSelected] = useState('2026-12-11');
  const [busyDays, setBusyDays] = useState(initialBusyDays);

  // Busy-day form
  const [mode, setMode] = useState('all'); // 'all' or 'part'
  const [from, setFrom] = useState('09:00');
  const [to, setTo] = useState('17:00');
  const [reason, setReason] = useState('Class');
  const [note, setNote] = useState('');
  const [repeatWeekly, setRepeatWeekly] = useState(false);

  const days = monthGrid(year, month);
  const monthLabel = new Date(year, month, 1).toLocaleDateString('en-GB', {
    month: 'long',
    year: 'numeric',
  });
  const busyOnSelected = busyDays.find((b) => b.date === selected);

  function changeMonth(delta) {
    const d = new Date(year, month + delta, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
  }

  function markBusy() {
    // TODO: send to the backend (POST /api/availability/busy)
    const entry = {
      id: Date.now(),
      date: selected,
      allDay: mode === 'all',
      from: mode === 'all' ? '' : from,
      to: mode === 'all' ? '' : to,
      reason,
      note,
      repeatWeekly,
    };
    setBusyDays([...busyDays.filter((b) => b.date !== selected), entry]);
  }

  function removeBusy() {
    // TODO: send to the backend (DELETE /api/availability/busy/{id})
    setBusyDays(busyDays.filter((b) => b.date !== selected));
  }

  return (
    <section>
      <header>
        <h1>{monthLabel}</h1>
        <p>Select a day to mark it busy.</p>
        <button type="button" aria-label="Previous month" onClick={() => changeMonth(-1)}>Previous</button>
        <button type="button" aria-label="Next month" onClick={() => changeMonth(1)}>Next</button>
      </header>

      <ul aria-label="Status key">
        <li>Planned</li>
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
              const blocks = studyBlocks.filter((b) => b.date === iso);
              const busy = busyDays.find((b) => b.date === iso);
              const classes = ['cell'];
              if (!inMonth) classes.push('outside');
              if (busy) classes.push('busy');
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
                  {busy && (
                    <>
                      <span className="busy-label">
                        Busy: {busy.reason}
                        {busy.allDay ? ', all day' : `, ${busy.from}-${busy.to}`}
                      </span>
                      <br />
                    </>
                  )}
                  {blocks.map((b) => (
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

        <aside className="busy-panel">
          <h2>{formatDay(selected)}</h2>
          <p>
            {busyOnSelected
              ? `Busy: ${busyOnSelected.reason}${busyOnSelected.allDay ? ', all day' : `, ${busyOnSelected.from}-${busyOnSelected.to}`}`
              : 'Nothing marked on this day.'}
          </p>

          <fieldset>
            <legend>Busy period</legend>
            <div>
              <input id="busy-all" type="radio" name="busy-mode" checked={mode === 'all'} onChange={() => setMode('all')} />
              <label htmlFor="busy-all">Busy all day</label>
            </div>
            <div>
              <input id="busy-part" type="radio" name="busy-mode" checked={mode === 'part'} onChange={() => setMode('part')} />
              <label htmlFor="busy-part">Busy for part of the day</label>
            </div>
          </fieldset>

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
          <button type="button" onClick={removeBusy}>Unmark Busy</button>
          <p>Study blocks on a busy day are moved to other days when you reschedule.</p>
        </aside>
      </div>
    </section>
  );
}
