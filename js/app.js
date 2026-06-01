(function () {
  const USER_KEY = 'studybuddy_users';
  const SESSION_KEY = 'studybuddy_sessions';
  const CURRENT_KEY = 'studybuddy_currentUser';
  const SEED_KEY = 'studybuddy_seeded_v1';

  const demoUsers = [
    {
      id: 'u_admin',
      username: 'admin',
      email: 'admin@studybuddy.ro',
      password: 'admin123',
      faculty: 'ETTI',
      year: '4',
      role: 'admin',
      bio: 'Administrator platformă StudyBuddy.'
    },
    {
      id: 'u_maria',
      username: 'maria.popescu',
      email: 'maria@studybuddy.ro',
      password: 'parola123',
      faculty: 'ETTI',
      year: '2',
      role: 'student',
      bio: 'Îmi place să învăț în grup pentru examenele tehnice.'
    },
    {
      id: 'u_andrei',
      username: 'andrei.ionescu',
      email: 'andrei@studybuddy.ro',
      password: 'parola123',
      faculty: 'Automatică și Calculatoare',
      year: '1',
      role: 'student',
      bio: 'Caut colegi pentru programare și matematică.'
    }
  ];

  const today = new Date();
  const isoInDays = (days) => {
    const d = new Date(today);
    d.setDate(today.getDate() + days);
    return d.toISOString().slice(0, 10);
  };

  const demoSessions = [
    {
      id: 's_tpsm',
      title: 'Recapitulare TPSM pentru parțial',
      subject: 'TPSM',
      faculty: 'ETTI',
      date: isoInDays(2),
      time: '18:00',
      format: 'online',
      location: 'Google Meet - link transmis după înscriere',
      maxParticipants: 6,
      description: 'Lucrăm exerciții de probabilități, distribuții și variabile aleatoare. Ritm potrivit pentru studenți care vor să recapituleze înainte de test.',
      creatorId: 'u_maria',
      participants: ['u_maria'],
      createdAt: new Date().toISOString()
    },
    {
      id: 's_web',
      title: 'Programare Web: HTML, CSS și JavaScript',
      subject: 'Programare Web',
      faculty: 'ETTI',
      date: isoInDays(4),
      time: '16:30',
      format: 'fizic',
      location: 'Biblioteca facultății, etajul 1',
      maxParticipants: 5,
      description: 'Sesiune practică pentru structurarea unui proiect web, formulare, localStorage și responsive design.',
      creatorId: 'u_andrei',
      participants: ['u_andrei'],
      createdAt: new Date().toISOString()
    },
    {
      id: 's_micro',
      title: 'Microeconomie - exerciții grilă',
      subject: 'Microeconomie',
      faculty: 'ASE',
      date: isoInDays(5),
      time: '12:00',
      format: 'online',
      location: 'Discord StudyBuddy',
      maxParticipants: 8,
      description: 'Discutăm concepte de bază, cerere și ofertă, elasticitate și câteva exemple de test.',
      creatorId: 'u_maria',
      participants: ['u_maria', 'u_andrei'],
      createdAt: new Date().toISOString()
    },
    {
      id: 's_bd',
      title: 'Baze de date - proiect SQL',
      subject: 'Baze de date',
      faculty: 'Automatică și Calculatoare',
      date: isoInDays(7),
      time: '17:00',
      format: 'fizic',
      location: 'Campus, sala de lectură',
      maxParticipants: 4,
      description: 'Ne ajutăm cu modelarea tabelelor, relații, interogări și pregătirea prezentării proiectului.',
      creatorId: 'u_andrei',
      participants: ['u_andrei'],
      createdAt: new Date().toISOString()
    }
  ];

  function read(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch (error) {
      console.warn('Eroare la citirea localStorage:', error);
      return fallback;
    }
  }

  function write(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function seedDemoData() {
    const seeded = localStorage.getItem(SEED_KEY);
    const users = read(USER_KEY, null);
    const sessions = read(SESSION_KEY, null);

    if (!seeded || !Array.isArray(users) || !Array.isArray(sessions)) {
      write(USER_KEY, demoUsers);
      write(SESSION_KEY, demoSessions);
      localStorage.setItem(SEED_KEY, 'true');
    }
  }

  function getUsers() {
    return read(USER_KEY, []);
  }

  function saveUsers(users) {
    write(USER_KEY, users);
  }

  function getSessions() {
    return read(SESSION_KEY, []);
  }

  function saveSessions(sessions) {
    write(SESSION_KEY, sessions);
  }

  function getCurrentUser() {
    const currentId = localStorage.getItem(CURRENT_KEY);
    if (!currentId) return null;
    return getUsers().find((user) => user.id === currentId) || null;
  }

  function setCurrentUser(userId) {
    localStorage.setItem(CURRENT_KEY, userId);
  }

  function clearCurrentUser() {
    localStorage.removeItem(CURRENT_KEY);
  }

  function escapeHtml(value) {
    return String(value || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function formatDate(dateString) {
    if (!dateString) return '-';
    const date = new Date(`${dateString}T00:00:00`);
    return new Intl.DateTimeFormat('ro-RO', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    }).format(date);
  }

  function findUserName(userId) {
    const user = getUsers().find((item) => item.id === userId);
    return user ? user.username : 'Utilizator necunoscut';
  }

  function isFull(session) {
    return (session.participants || []).length >= Number(session.maxParticipants || 0);
  }

  function setActiveNav() {
    const page = document.body.dataset.page;
    document.querySelectorAll('[data-nav]').forEach((link) => {
      link.classList.toggle('active', link.dataset.nav === page);
    });
  }

  function updateNavigation() {
    const user = getCurrentUser();
    document.querySelectorAll('[data-auth-only]').forEach((element) => {
      element.hidden = !user;
    });
    document.querySelectorAll('[data-guest-only]').forEach((element) => {
      element.hidden = !!user;
    });
    document.querySelectorAll('[data-admin-only]').forEach((element) => {
      element.hidden = !user || user.role !== 'admin';
    });

    const navUser = document.querySelector('[data-current-user]');
    if (navUser) {
      navUser.textContent = user ? user.username : '';
    }
  }

  function requireAuth() {
    if (!getCurrentUser()) {
      window.location.href = 'login.html?redirect=' + encodeURIComponent(window.location.pathname.split('/').pop() || 'dashboard.html');
      return false;
    }
    return true;
  }

  function requireAdmin() {
    const user = getCurrentUser();
    if (!user) {
      window.location.href = 'login.html?redirect=admin.html';
      return false;
    }
    if (user.role !== 'admin') {
      window.location.href = 'dashboard.html';
      return false;
    }
    return true;
  }

  function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    window.setTimeout(() => toast.classList.add('visible'), 20);
    window.setTimeout(() => {
      toast.classList.remove('visible');
      window.setTimeout(() => toast.remove(), 250);
    }, 3200);
  }

  function getQueryParam(name) {
    return new URLSearchParams(window.location.search).get(name);
  }

  function renderHomeStats() {
    const sessionCount = document.querySelector('[data-session-count]');
    const userCount = document.querySelector('[data-user-count]');
    const onlineCount = document.querySelector('[data-online-count]');

    if (sessionCount) sessionCount.textContent = getSessions().length;
    if (userCount) userCount.textContent = getUsers().filter((user) => user.role === 'student').length;
    if (onlineCount) onlineCount.textContent = getSessions().filter((session) => session.format === 'online').length;
  }

  function attachLogout() {
    document.querySelectorAll('[data-logout]').forEach((button) => {
      button.addEventListener('click', () => {
        clearCurrentUser();
        showToast('Te-ai deconectat cu succes.');
        window.setTimeout(() => {
          window.location.href = 'index.html';
        }, 350);
      });
    });
  }

  function resetDemoData() {
    write(USER_KEY, demoUsers);
    write(SESSION_KEY, demoSessions);
    clearCurrentUser();
    showToast('Datele demo au fost resetate.');
    window.setTimeout(() => window.location.reload(), 500);
  }

  function attachResetDemo() {
    document.querySelectorAll('[data-reset-demo]').forEach((button) => {
      button.addEventListener('click', resetDemoData);
    });
  }

  window.StudyBuddy = {
    USER_KEY,
    SESSION_KEY,
    CURRENT_KEY,
    seedDemoData,
    getUsers,
    saveUsers,
    getSessions,
    saveSessions,
    getCurrentUser,
    setCurrentUser,
    clearCurrentUser,
    requireAuth,
    requireAdmin,
    escapeHtml,
    formatDate,
    findUserName,
    isFull,
    showToast,
    getQueryParam,
    updateNavigation
  };

  document.addEventListener('DOMContentLoaded', () => {
    seedDemoData();
    setActiveNav();
    updateNavigation();
    attachLogout();
    attachResetDemo();
    renderHomeStats();
  });
})();
