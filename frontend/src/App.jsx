import { useState } from 'react';
import Layout from './components/Layout.jsx';
import SchedulePage from './pages/SchedulePage.jsx';
import CalendarPage from './pages/CalendarPage.jsx';
import TasksPage from './pages/TasksPage.jsx';
import AvailabilityPage from './pages/AvailabilityPage.jsx';

const PAGES = {
  Schedule: SchedulePage,
  Calendar: CalendarPage,
  Tasks: TasksPage,
  Availability: AvailabilityPage,
};

export default function App() {
  const [current, setCurrent] = useState('Schedule');
  const Page = PAGES[current];

  return (
    <Layout pages={Object.keys(PAGES)} current={current} onNavigate={setCurrent}>
      <Page />
    </Layout>
  );
}
