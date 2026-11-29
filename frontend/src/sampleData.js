// Placeholder data. Replace with backend calls later.

export const courses = ['Databases', 'Statistics', 'Web Dev'];

export const weekStart = '2026-11-30';

export const tasks = [
  { id: 1, title: 'Databases: ER diagram', course: 'Databases', deadline: '2026-12-04', weight: 20, hours: 6, status: 'Scheduled' },
  { id: 2, title: 'Web Dev: report draft', course: 'Web Dev', deadline: '2026-12-07', weight: 30, hours: 10, status: 'Scheduled' },
  { id: 3, title: 'Statistics: problem set', course: 'Statistics', deadline: '2026-12-09', weight: 15, hours: 5, status: 'Scheduled' },
  { id: 4, title: 'Statistics: practice set', course: 'Statistics', deadline: '2026-11-30', weight: 5, hours: 2, status: 'Done' },
  { id: 5, title: 'Databases: lab sheet', course: 'Databases', deadline: '2026-12-02', weight: 10, hours: 3, status: 'Missed' },
];

export const studyBlocks = [
  { id: 1, date: '2026-11-30', start: '18:00', end: '19:30', title: 'Statistics: practice set', status: 'Done' },
  { id: 2, date: '2026-12-01', start: '19:00', end: '20:30', title: 'Databases: ER diagram', status: 'Missed' },
  { id: 3, date: '2026-12-02', start: '18:00', end: '20:00', title: 'Databases: ER diagram', status: 'Planned' },
  { id: 4, date: '2026-12-03', start: '18:30', end: '20:00', title: 'Web Dev: report draft', status: 'Planned' },
  { id: 5, date: '2026-12-04', start: '17:00', end: '18:30', title: 'Statistics: revision', status: 'Planned' },
  { id: 6, date: '2026-12-05', start: '10:00', end: '12:00', title: 'Web Dev: report draft', status: 'Planned' },
  { id: 7, date: '2026-12-07', start: '18:00', end: '19:30', title: 'Web Dev: report draft', status: 'Planned' },
  { id: 8, date: '2026-12-08', start: '18:00', end: '19:30', title: 'Statistics: problem set', status: 'Planned' },
  { id: 9, date: '2026-12-09', start: '18:00', end: '19:30', title: 'Statistics: problem set', status: 'Planned' },
];

export const busyDays = [
  { id: 1, date: '2026-12-10', allDay: true, from: '', to: '', reason: 'Work', note: '', repeatWeekly: false },
  { id: 2, date: '2026-12-17', allDay: false, from: '12:00', to: '20:00', reason: 'Work', note: '', repeatWeekly: false },
];

export const availability = [
  { day: 'Mon', from: '18:00', to: '22:00', rest: false },
  { day: 'Tue', from: '18:00', to: '22:00', rest: false },
  { day: 'Wed', from: '18:00', to: '22:00', rest: false },
  { day: 'Thu', from: '18:00', to: '22:00', rest: false },
  { day: 'Fri', from: '17:00', to: '21:00', rest: false },
  { day: 'Sat', from: '10:00', to: '16:00', rest: false },
  { day: 'Sun', from: '', to: '', rest: true },
];
