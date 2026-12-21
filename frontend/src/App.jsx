import { useEffect, useState } from 'react';
import Layout from './components/Layout.jsx';
import LoginPage from './pages/LoginPage.jsx';
import SchedulePage from './pages/SchedulePage.jsx';
import CalendarPage from './pages/CalendarPage.jsx';
import TasksPage from './pages/TasksPage.jsx';
import AvailabilityPage from './pages/AvailabilityPage.jsx';
import { getCurrentUser, logout } from './api.js';

const PAGES = {
  Schedule: SchedulePage,
  Calendar: CalendarPage,
  Tasks: TasksPage,
  Availability: AvailabilityPage,
};

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [current, setCurrent] = useState('Schedule');

  useEffect(() => {
    getCurrentUser()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setChecking(false));
  }, []);

  async function handleLogout() {
    try {
      await logout();
    } catch {
      // Clear the local state even if the request fails.
    }
    setUser(null);
    setCurrent('Schedule');
  }

  if (checking) return <p>Loading...</p>;
  if (!user) return <LoginPage onLoggedIn={setUser} />;

  const Page = PAGES[current];

  return (
    <Layout
      pages={Object.keys(PAGES)}
      current={current}
      onNavigate={setCurrent}
      user={user}
      onLogout={handleLogout}
    >
      <Page />
    </Layout>
  );
}