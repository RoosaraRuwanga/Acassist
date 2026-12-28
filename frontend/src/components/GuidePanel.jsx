import { useEffect, useState } from 'react';
import { createGuide, getGuide } from '../api.js';

/** Shows the AI guide for one task and lets the student generate or refresh it. */
export default function GuidePanel({ task, onClose }) {
  const [guide, setGuide] = useState(null);
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setGuide(null);
    setError('');
    setLoading(true);
    getGuide(task.id)
      .then((g) => {
        if (!cancelled) setGuide(g);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [task.id]);

  async function handleGenerate() {
    setBusy(true);
    setError('');
    try {
      setGuide(await createGuide(task.id, note));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="guide-panel" aria-label="AI guide">
      <header>
        <h2>AI guide: {task.title}</h2>
        <button type="button" onClick={onClose}>Close</button>
      </header>

      <div>
        <label htmlFor="guide-note">What are you stuck on? (optional)</label>
        <textarea id="guide-note" rows="3" value={note} onChange={(e) => setNote(e.target.value)} />
        <button type="button" onClick={handleGenerate} disabled={busy}>
          {busy ? 'Generating...' : guide ? 'Generate a new guide' : 'Generate guide'}
        </button>
      </div>

      {error && <p role="alert">{error}</p>}
      {loading && <p>Loading...</p>}
      {!loading && !guide && !busy && <p>No guide yet for this task.</p>}

      {guide && (
        <div className="guide">
          <p>{guide.summary}</p>

          <h3>Steps</h3>
          <ol>
            {(guide.steps ?? []).map((s, i) => (
              <li key={i}>
                <strong>{s.title}</strong> ({s.estMinutes} min)
                <br />
                {s.description}
              </li>
            ))}
          </ol>

          <h3>Key concepts</h3>
          <ul>
            {(guide.keyConcepts ?? []).map((c, i) => (
              <li key={i}>{c}</li>
            ))}
          </ul>

          <h3>Self-check questions</h3>
          <ul>
            {(guide.selfCheckQuestions ?? []).map((q, i) => (
              <li key={i}>{q}</li>
            ))}
          </ul>

          <h3>Common mistakes</h3>
          <ul>
            {(guide.commonMistakes ?? []).map((m, i) => (
              <li key={i}>{m}</li>
            ))}
          </ul>

          <h3>When to ask your lecturer</h3>
          <p>{guide.askLecturerWhen}</p>
        </div>
      )}
    </section>
  );
}
