import { useEffect, useState } from 'react';
import { createGuide, getGuide } from '../api.js';

/** The AI guide for one task. It reloads whenever a different task is passed in. */
export default function GuidePanel({ task, onClose }) {
  const [guide, setGuide] = useState(null);
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setGuide(null);
    setNote('');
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
        <h3>AI guide for this task</h3>
        {onClose && <button type="button" onClick={onClose}>Close</button>}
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

          <h4>Steps</h4>
          <ol>
            {(guide.steps ?? []).map((s, i) => (
              <li key={i}>
                <strong>{s.title}</strong> ({s.estMinutes} min)
                <br />
                {s.description}
              </li>
            ))}
          </ol>

          <h4>Key concepts</h4>
          <ul>
            {(guide.keyConcepts ?? []).map((c, i) => (
              <li key={i}>{c}</li>
            ))}
          </ul>

          <h4>Self-check questions</h4>
          <ul>
            {(guide.selfCheckQuestions ?? []).map((q, i) => (
              <li key={i}>{q}</li>
            ))}
          </ul>

          <h4>Common mistakes</h4>
          <ul>
            {(guide.commonMistakes ?? []).map((m, i) => (
              <li key={i}>{m}</li>
            ))}
          </ul>

          <h4>When to ask your lecturer</h4>
          <p>{guide.askLecturerWhen}</p>
        </div>
      )}
    </section>
  );
}
