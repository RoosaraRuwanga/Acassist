import { useState } from 'react';
import { login } from '../api.js';

export default function LoginPage({ onLoggedIn }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(username, password);
      setPassword('');
      onLoggedIn(user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login">
      <h1>Study Planner</h1>
      <h2>Log in with your LMS account</h2>

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="lms-username">LMS username</label>
          <input
            id="lms-username"
            type="text"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="lms-password">LMS password</label>
          <input
            id="lms-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        {error && <p role="alert">{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? 'Logging in...' : 'Log in'}
        </button>
      </form>

      <p>Your password is sent to the LMS to sign you in and is not stored by this app.</p>

      {import.meta.env.DEV && (
        <p>Development: with the mock LMS, use username demo and password demo.</p>
      )}
    </main>
  );
}