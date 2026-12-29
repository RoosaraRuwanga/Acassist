// Calls to the Spring Boot backend. Requests to /api are proxied (see vite.config.js).
// Fake login (VITE_FAKE_AUTH=true in .env.local) is only for working without the backend.

const FAKE_AUTH = import.meta.env.VITE_FAKE_AUTH === 'true';
let fakeUser = null;
let unauthorizedHandler = null;

/** App.jsx registers a function that returns the user to the login page after a 401. */
export function setUnauthorizedHandler(fn) {
  unauthorizedHandler = fn;
}

async function request(path, options = {}) {
  const response = await fetch(`/api${path}`, {
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (!response.ok) {
    if (response.status === 401 && unauthorizedHandler && path !== '/auth/lms-login' && path !== '/auth/me') {
      unauthorizedHandler();
    }
    let message = 'Something went wrong. Try again.';
    try {
      const body = await response.json();
      if (body.message) message = body.message;
    } catch {
      // The response had no JSON body, so keep the default message.
    }
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return response.status === 204 ? null : response.json();
}

// ---- auth ----

export async function login(username, password) {
  if (FAKE_AUTH) {
    if (username === 'demo' && password === 'demo') {
      fakeUser = { userId: 1, fullName: 'Demo Student' };
      return fakeUser;
    }
    throw new Error('Invalid login');
  }
  return request('/auth/lms-login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
}

export async function getCurrentUser() {
  if (FAKE_AUTH) {
    if (fakeUser) return fakeUser;
    throw new Error('Not logged in');
  }
  return request('/auth/me');
}

export async function logout() {
  if (FAKE_AUTH) {
    fakeUser = null;
    return null;
  }
  return request('/auth/logout', { method: 'POST' });
}

// ---- LMS, modules, tasks ----

export const importFromLms = () => request('/lms/import', { method: 'POST' });
export const getCourses = () => request('/courses');
export const getModuleAnalysis = () => request('/modules/analysis');

export const getTasks = () => request('/tasks');
export const createTask = (task) => request('/tasks', { method: 'POST', body: JSON.stringify(task) });
export const updateTask = (id, changes) =>
  request(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(changes) });
export const deleteTask = (id) => request(`/tasks/${id}`, { method: 'DELETE' });

// ---- availability ----

export const getAvailability = () => request('/availability');
export const saveAvailability = (data) =>
  request('/availability', { method: 'PUT', body: JSON.stringify(data) });

export const getBusyDays = () => request('/availability/busy');
export const createBusyDay = (busy) =>
  request('/availability/busy', { method: 'POST', body: JSON.stringify(busy) });
export const deleteBusyDay = (id) => request(`/availability/busy/${id}`, { method: 'DELETE' });

// ---- schedule ----

export const getSchedule = () => request('/schedule/current');
export const generateSchedule = () => request('/schedule/generate', { method: 'POST' });
export const rescheduleSchedule = () => request('/schedule/reschedule', { method: 'POST' });
export const markBlock = (id, status) =>
  request(`/schedule/blocks/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) });
export const getBlockExplanation = (id) => request(`/schedule/blocks/${id}/explanation`);

// ---- AI guide ----

export const createGuide = (taskId, note) =>
  request(`/tasks/${taskId}/guide`, { method: 'POST', body: JSON.stringify({ note }) });

/** Returns the saved guide, or null if none has been created yet. */
export async function getGuide(taskId) {
  try {
    return await request(`/tasks/${taskId}/guide`);
  } catch (err) {
    if (err.status === 404) return null;
    throw err;
  }
}
