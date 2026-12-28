import { useEffect, useState } from 'react';
import { getBlockExplanation } from '../api.js';
import { formatDay } from '../dateUtils.js';
import GuidePanel from './GuidePanel.jsx';

/** Details for the selected study block: why it is there, and the AI guide for its task. */
export default function BlockPanel({ block }) {
  const [explanation, setExplanation] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setExplanation(null);
    setError('');
    getBlockExplanation(block.id)
      .then((e) => {
        if (!cancelled) setExplanation(e);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      });
    return () => {
      cancelled = true;
    };
  }, [block.id, block.status]);

  return (
    <section className="block-panel" aria-label="Selected block">
      <h2>{block.title}</h2>
      <p>
        {formatDay(block.date)}, {block.start}-{block.end} ({block.status})
      </p>

      <h3>Why is it scheduled here?</h3>
      {error && <p role="alert">{error}</p>}
      {!explanation && !error && <p>Loading...</p>}
      {explanation && (
        <div className="explanation">
          <p>{explanation.summary}</p>
          <ul>
            {explanation.reasons.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        </div>
      )}

      <GuidePanel task={{ id: block.taskId, title: block.title }} />
    </section>
  );
}
