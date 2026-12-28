import { useEffect, useState } from 'react';
import { getAvailability, saveAvailability } from '../api.js';

export default function AvailabilityPage() {
  const [days, setDays] = useState([]);
  const [maxHours, setMaxHours] = useState(4);
  const [slotMinutes, setSlotMinutes] = useState(30);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAvailability()
      .then((a) => {
        setDays(a.days);
        setMaxHours(a.maxHoursPerDay);
        setSlotMinutes(a.slotMinutes);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  function updateDay(index, field, value) {
    setDays(days.map((d, i) => (i === index ? { ...d, [field]: value } : d)));
    setMessage('');
  }

  async function handleSave() {
    setError('');
    setMessage('');
    try {
      const saved = await saveAvailability({ days, maxHoursPerDay: maxHours, slotMinutes });
      setDays(saved.days);
      setMessage('Availability saved. Regenerate the schedule to use it.');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section>
      <header>
        <h1>Availability</h1>
        <p>Set the hours you can study. The scheduler only places blocks inside these windows.</p>
        <button type="button" onClick={handleSave}>Save availability</button>
      </header>

      {message && <p role="status">{message}</p>}
      {error && <p role="alert">{error}</p>}
      {loading && <p>Loading...</p>}

      <div className="split">
        <section>
          <h2>Weekly hours</h2>
          {days.map((d, i) => (
            <div key={d.day} className="availability-row">
              <strong>{d.day}</strong>
              <label htmlFor={`from-${d.day}`}>From</label>
              <input id={`from-${d.day}`} type="time" value={d.from ?? ''} onChange={(e) => updateDay(i, 'from', e.target.value)} />
              <label htmlFor={`to-${d.day}`}>To</label>
              <input id={`to-${d.day}`} type="time" value={d.to ?? ''} onChange={(e) => updateDay(i, 'to', e.target.value)} />
              <input id={`rest-${d.day}`} type="checkbox" checked={d.rest} onChange={(e) => updateDay(i, 'rest', e.target.checked)} />
              <label htmlFor={`rest-${d.day}`}>Rest day</label>
            </div>
          ))}
        </section>

        <section>
          <h2>Planner settings</h2>
          <p>Maximum study hours per day: {maxHours} (set on the server)</p>
          <p>Time slot length: {slotMinutes} minutes</p>
        </section>
      </div>
    </section>
  );
}
