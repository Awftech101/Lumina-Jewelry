const SESSION_KEY = 'luminaSession';
const USERS_KEY = 'luminaUsers';

function getSession() {
  const saved = localStorage.getItem(SESSION_KEY);
  return saved ? JSON.parse(saved) : null;
}

function setSession(session) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

function loadUsers() {
  const saved = localStorage.getItem(USERS_KEY);
  return saved ? JSON.parse(saved) : [];
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function getRoleFromEmail(email) {
  return email?.toLowerCase() === 'admin@lumina.com' ? 'admin' : 'user';
}

function requireRole(role) {
  const session = getSession();
  if (!session || session.role !== role) {
    window.location.href = 'auth.html';
  }
}

function updateAuthNav() {
  const authNavItem = document.getElementById('authNavItem');
  const authMobileItem = document.getElementById('authMobileItem');
  const session = getSession();

  if (!authNavItem || !authMobileItem) return;

  if (session) {
    authNavItem.textContent = `Logout (${session.role})`;
    authNavItem.href = '#';
    authNavItem.addEventListener('click', (event) => {
      event.preventDefault();
      clearSession();
      window.location.href = 'auth.html';
    });

    authMobileItem.textContent = `Logout (${session.role})`;
    authMobileItem.href = '#';
    authMobileItem.addEventListener('click', (event) => {
      event.preventDefault();
      clearSession();
      window.location.href = 'auth.html';
    });
  } else {
    authNavItem.textContent = 'Login';
    authNavItem.href = 'auth.html';
    authMobileItem.textContent = 'Login';
    authMobileItem.href = 'auth.html';
  }
}

window.authSession = {
  getSession,
  setSession,
  clearSession,
  loadUsers,
  saveUsers,
  getRoleFromEmail,
  requireRole,
};

window.addEventListener('DOMContentLoaded', updateAuthNav);
