const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');
const authFeedback = document.getElementById('authFeedback');

const usersKey = 'luminaUsers';
const sessionKey = 'luminaSession';
const defaultAdmin = { name: 'Store Admin', email: 'admin@lumina.com', password: 'Admin123!' };

function ensureDefaultAdmin() {
  const users = loadUsers();
  if (!users.some((item) => item.email.toLowerCase() === defaultAdmin.email.toLowerCase())) {
    users.push(defaultAdmin);
    saveUsers(users);
  }
}

ensureDefaultAdmin();

function loadUsers() {
  const saved = localStorage.getItem(usersKey);
  return saved ? JSON.parse(saved) : [];
}

function saveUsers(users) {
  localStorage.setItem(usersKey, JSON.stringify(users));
}

function setSession(session) {
  localStorage.setItem(sessionKey, JSON.stringify(session));
}

function getSession() {
  const saved = localStorage.getItem(sessionKey);
  return saved ? JSON.parse(saved) : null;
}

function getRoleFromEmail(email) {
  const adminEmail = 'admin@lumina.com';
  return email.toLowerCase() === adminEmail ? 'admin' : 'user';
}

function showMessage(message, type = 'info') {
  if (!authFeedback) return;
  authFeedback.textContent = message;
  authFeedback.className = `rounded-3xl border border-transparent px-5 py-4 text-sm ${
    type === 'error' ? 'bg-red-500/15 text-red-200' : 'bg-cyan-500/10 text-cyan-200'
  }`;
}

loginForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;

  const users = loadUsers();
  const user = users.find((item) => item.email.toLowerCase() === email.toLowerCase());

  if (!user || user.password !== password) {
    showMessage('Incorrect email or password.', 'error');
    return;
  }

  const role = getRoleFromEmail(email);
  setSession({ email, role, name: user.name });
  showMessage(`Welcome back, ${user.name}. Redirecting to ${role === 'admin' ? 'admin' : 'user'} area...`);
  setTimeout(() => {
    window.location.href = role === 'admin' ? 'admin.html' : 'user.html';
  }, 1000);
});

signupForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  const name = document.getElementById('signupName').value.trim();
  const email = document.getElementById('signupEmail').value.trim();
  const password = document.getElementById('signupPassword').value;

  if (!name || !email || !password) {
    showMessage('Please fill in every field.', 'error');
    return;
  }

  const users = loadUsers();
  if (users.some((item) => item.email.toLowerCase() === email.toLowerCase())) {
    showMessage('This email is already registered.', 'error');
    return;
  }

  users.push({ name, email, password });
  saveUsers(users);
  setSession({ email, role: getRoleFromEmail(email), name });
  showMessage('Signup complete. Redirecting to your account...');
  setTimeout(() => {
    window.location.href = 'user.html';
  }, 1000);
});

window.addEventListener('DOMContentLoaded', () => {
  const session = getSession();
  if (session) {
    showMessage(`Already signed in as ${session.name}. Redirecting...`);
    setTimeout(() => {
      window.location.href = session.role === 'admin' ? 'admin.html' : 'user.html';
    }, 1000);
  }
});
