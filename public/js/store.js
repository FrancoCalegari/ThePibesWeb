/** ThePibes — State Store */
const STORAGE_KEY = 'thepibes_user';

let currentUser = null;

export function setUser(user) {
  currentUser = user;
  if (user) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(STORAGE_KEY);
  }
}

export function getUser() {
  if (currentUser) return currentUser;
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try { currentUser = JSON.parse(stored); } catch { currentUser = null; }
  }
  return currentUser;
}

export function isLoggedIn() {
  return !!getUser();
}

export function isAdmin() {
  const u = getUser();
  return u?.roles?.includes('admin') || false;
}

export function hasRole(role) {
  const u = getUser();
  return u?.roles?.includes(role) || false;
}

export async function refreshUser() {
  try {
    const res = await fetch('/api/auth/me');
    if (res.ok) {
      const data = await res.json();
      setUser(data.user);
      return data.user;
    } else {
      setUser(null);
      return null;
    }
  } catch {
    return getUser();
  }
}
