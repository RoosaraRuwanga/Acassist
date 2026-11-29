import { studyBlocks, tasks, weekStart } from '../sampleData.js';
import { addDays, formatDay } from '../dateUtils.js';

export default function SchedulePage() {
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const upcoming = tasks
    .filter((t) => t.status === 'Scheduled')
    .sort((a, b) => a.deadline.localeCompare(b.deadline));

  return (
    <section>
      <header>
        <h1>This week</h1>
        <p>{formatDay(days[0])} to {formatDay(days[6])}.</p>
        {/* TODO: call the backend (POST /api/schedule/generate and /api/schedule/reschedule) */}
        <button type="button">Generate schedule</button>
        <button type="button">Reschedule</button>
      </header>

      <ul aria-label="Status key">
        <li>Planned</li>
        <li>Done</li>
        <li>Missed</li>
      </ul>

      <div className="week">
        {days.map((iso) => {
          const blocks = studyBlocks.filter((b) => b.date === iso);
          return (
            <section key={iso} className="day">
              <h2>{formatDay(iso)}</h2>
              {blocks.length === 0 ? (
                <p>No study blocks</p>
              ) : (
                <ul>
                  {blocks.map((b) => (
                    <li key={b.id} className="block">
                      <strong>{b.start}-{b.end}</strong>
                      <br />
                      {b.title}
                      <br />
                      {b.status}
                      {b.status === 'Planned' && (
                        <div>
                          {/* TODO: update block status through the backend */}
                          <button type="button">Mark done</button>
                          <button type="button">Mark missed</button>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>

      <div className="split">
        <section>
          <h2>Upcoming deadlines</h2>
          <ul>
            {upcoming.map((t) => (
              <li key={t.id}>{t.title}: {formatDay(t.deadline)}</li>
            ))}
          </ul>
        </section>
        <section>
          <h2>Schedule details</h2>
          <p>Completed blocks stay fixed. Only missed work is moved when you reschedule.</p>
          <button type="button">Explain current block placements</button>
        </section>
      </div>
    </section>
  );
}
