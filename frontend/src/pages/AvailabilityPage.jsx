import { availability } from '../sampleData.js';

export default function AvailabilityPage() {
  return (
    <section>
      <header>
        <h1>Availability</h1>
        <p>Set the hours you can study. The scheduler only places blocks inside these windows.</p>
      </header>

      <div className="split">
        <section>
          <h2>Weekly hours</h2>
          {availability.map((a) => (
            <div key={a.day} className="availability-row">
              <strong>{a.day}</strong>
              <label htmlFor={`from-${a.day}`}>From</label>
              <input id={`from-${a.day}`} type="time" defaultValue={a.from} />
              <label htmlFor={`to-${a.day}`}>To</label>
              <input id={`to-${a.day}`} type="time" defaultValue={a.to} />
              <input id={`rest-${a.day}`} type="checkbox" defaultChecked={a.rest} />
              <label htmlFor={`rest-${a.day}`}>Rest day</label>
            </div>
          ))}
        </section>

        <section>
          <h2>Preferences</h2>
          <div>
            <label htmlFor="pref-max">Max. Study Hours per day:</label>
            <input id="pref-max" type="number" min="1" max="12" defaultValue="4" />
          </div>
          <div>
            <label htmlFor="pref-start">Earliest start: </label>
            <input id="pref-start" type="time" defaultValue="08:00" />
          </div>
          <div>
            <label htmlFor="pref-end">Latest finish: </label>
            <input id="pref-end" type="time" defaultValue="22:00" />
          </div>
          <div>
            <label htmlFor="pref-slot">Slot length: </label>
            <select id="pref-slot" defaultValue="30 minutes">
              <option>30 minutes</option>
              <option>60 minutes</option>
            </select>
          </div>
        </section>
      </div>
    </section>
  );
}
