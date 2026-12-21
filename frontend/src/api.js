// Calls to the Spring Boot backend. Requests to /api are proxied (see vite.config.js).
// Set VITE_FAKE_AUTH=true in .env.local to log in without a backend (username demo, password demo).

const FAKE_AUTH = true;
//const FAKE_AUTH = import.meta.env.VITE_FAKE_AUTH === 'true';
let fakeUser = null;

async function request(path, options = {}) {
  const response = await fetch(`/api${path}`, {
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (!response.ok) {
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