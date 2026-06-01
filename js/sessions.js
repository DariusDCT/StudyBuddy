(function () {
  function sessionCard(session, options = {}) {
    const participants = session.participants || [];
    const spotsLeft = Number(session.maxParticipants) - participants.length;
    const full = StudyBuddy.isFull(session);
    const creator = StudyBuddy.findUserName(session.creatorId);
    const badgeClass = session.format === 'online' ? 'badge-online' : 'badge-physical';

    return `
      <article class="session-card">
        <div class="session-card-header">
          <span class="badge ${badgeClass}">${session.format === 'online' ? 'Online' : 'Fizic'}</span>
          <span class="muted small">${participants.length}/${session.maxParticipants} participanți</span>
        </div>
        <h3>${StudyBuddy.escapeHtml(session.title)}</h3>
        <p class="muted">${StudyBuddy.escapeHtml(session.description).slice(0, 150)}${session.description.length > 150 ? '...' : ''}</p>
        <div class="meta-grid">
          <span>📘 ${StudyBuddy.escapeHtml(session.subject)}</span>
          <span>🏫 ${StudyBuddy.escapeHtml(session.faculty)}</span>
          <span>📅 ${StudyBuddy.formatDate(session.date)}</span>
          <span>⏰ ${StudyBuddy.escapeHtml(session.time)}</span>
        </div>
        <div class="session-card-footer">
          <span class="muted small">Creată de ${StudyBuddy.escapeHtml(creator)}</span>
          <div class="card-actions">
            ${full ? '<span class="badge badge-warning">Completă</span>' : spotsLeft <= 2 ? `<span class="badge badge-warning">${spotsLeft} locuri</span>` : ''}
            <a class="btn btn-small btn-secondary" href="session-details.html?id=${encodeURIComponent(session.id)}">Detalii</a>
            ${options.admin ? `<button class="btn btn-small btn-danger" data-delete-session="${session.id}">Șterge</button>` : ''}
          </div>
        </div>
      </article>
    `;
  }

  function createSession(event) {
    event.preventDefault();
    if (!StudyBuddy.requireAuth()) return;

    const form = event.currentTarget;
    const formData = new FormData(form);
    const currentUser = StudyBuddy.getCurrentUser();
    const maxParticipants = Number(formData.get('maxParticipants'));

    if (maxParticipants < 2 || maxParticipants > 30) {
      return StudyBuddy.showToast('Numărul de participanți trebuie să fie între 2 și 30.', 'error');
    }

    const session = {
      id: `s_${Date.now()}`,
      title: formData.get('title').trim(),
      subject: formData.get('subject').trim(),
      faculty: formData.get('faculty').trim(),
      date: formData.get('date'),
      time: formData.get('time'),
      format: formData.get('format'),
      location: formData.get('location').trim(),
      maxParticipants,
      description: formData.get('description').trim(),
      creatorId: currentUser.id,
      participants: [currentUser.id],
      createdAt: new Date().toISOString()
    };

    const requiredFields = ['title', 'subject', 'faculty', 'date', 'time', 'format', 'location', 'description'];
    const missing = requiredFields.some((field) => !session[field]);
    if (missing) {
      return StudyBuddy.showToast('Completează toate câmpurile sesiunii.', 'error');
    }

    if (new Date(`${session.date}T${session.time}`) < new Date()) {
      return StudyBuddy.showToast('Alege o dată și o oră din viitor.', 'error');
    }

    const sessions = StudyBuddy.getSessions();
    sessions.unshift(session);
    StudyBuddy.saveSessions(sessions);
    StudyBuddy.showToast('Sesiunea de studiu a fost creată.');
    window.setTimeout(() => {
      window.location.href = `session-details.html?id=${session.id}`;
    }, 500);
  }

  function filterSessions() {
    const form = document.querySelector('[data-filter-form]');
    const list = document.querySelector('[data-sessions-list]');
    const empty = document.querySelector('[data-empty-state]');
    if (!form || !list) return;

    const formData = new FormData(form);
    const subject = (formData.get('subject') || '').toLowerCase().trim();
    const faculty = (formData.get('faculty') || '').toLowerCase().trim();
    const date = formData.get('date');
    const format = formData.get('format');

    const sessions = StudyBuddy.getSessions()
      .filter((session) => !subject || session.subject.toLowerCase().includes(subject) || session.title.toLowerCase().includes(subject))
      .filter((session) => !faculty || session.faculty.toLowerCase().includes(faculty))
      .filter((session) => !date || session.date === date)
      .filter((session) => !format || session.format === format)
      .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));

    list.innerHTML = sessions.map((session) => sessionCard(session)).join('');
    if (empty) empty.hidden = sessions.length > 0;
  }

  function renderSessionDetails() {
    const container = document.querySelector('[data-session-details]');
    if (!container) return;

    const sessionId = StudyBuddy.getQueryParam('id');
    const session = StudyBuddy.getSessions().find((item) => item.id === sessionId);
    const currentUser = StudyBuddy.getCurrentUser();

    if (!session) {
      container.innerHTML = `
        <div class="empty-state">
          <h2>Sesiunea nu a fost găsită</h2>
          <p>Este posibil ca sesiunea să fi fost ștearsă sau linkul să fie greșit.</p>
          <a class="btn btn-primary" href="browse-sessions.html">Înapoi la sesiuni</a>
        </div>`;
      return;
    }

    const participants = session.participants || [];
    const isParticipant = currentUser && participants.includes(currentUser.id);
    const isCreator = currentUser && session.creatorId === currentUser.id;
    const full = StudyBuddy.isFull(session);
    const participantNames = participants.map(StudyBuddy.findUserName).map(StudyBuddy.escapeHtml).join(', ');
    const creator = StudyBuddy.findUserName(session.creatorId);

    container.innerHTML = `
      <section class="details-panel">
        <div class="details-heading">
          <div>
            <span class="badge ${session.format === 'online' ? 'badge-online' : 'badge-physical'}">${session.format === 'online' ? 'Online' : 'Fizic'}</span>
            <h1>${StudyBuddy.escapeHtml(session.title)}</h1>
            <p class="muted">Creată de ${StudyBuddy.escapeHtml(creator)}</p>
          </div>
          <div class="details-actions">
            ${!currentUser ? '<a class="btn btn-primary" href="login.html?redirect=session-details.html?id=' + encodeURIComponent(session.id) + '">Autentifică-te pentru înscriere</a>' : ''}
            ${currentUser && !isParticipant && !full ? `<button class="btn btn-primary" data-join-session="${session.id}">Înscrie-mă la sesiune</button>` : ''}
            ${currentUser && isParticipant ? '<span class="badge badge-success">Ești înscris</span>' : ''}
            ${full && !isParticipant ? '<span class="badge badge-warning">Sesiune completă</span>' : ''}
          </div>
        </div>

        <div class="details-grid">
          <div class="info-card"><strong>Materie</strong><span>${StudyBuddy.escapeHtml(session.subject)}</span></div>
          <div class="info-card"><strong>Facultate</strong><span>${StudyBuddy.escapeHtml(session.faculty)}</span></div>
          <div class="info-card"><strong>Data</strong><span>${StudyBuddy.formatDate(session.date)}</span></div>
          <div class="info-card"><strong>Ora</strong><span>${StudyBuddy.escapeHtml(session.time)}</span></div>
          <div class="info-card"><strong>Locație / Link</strong><span>${StudyBuddy.escapeHtml(session.location)}</span></div>
          <div class="info-card"><strong>Participanți</strong><span>${participants.length}/${session.maxParticipants}</span></div>
        </div>

        <div class="content-box">
          <h2>Descrierea sesiunii</h2>
          <p>${StudyBuddy.escapeHtml(session.description)}</p>
        </div>

        <div class="content-box">
          <h2>Participanți înscriși</h2>
          <p>${participantNames || 'Nu există participanți încă.'}</p>
        </div>

        ${isCreator ? '<p class="helper-text">Aceasta este o sesiune creată de tine. O poți urmări în dashboard.</p>' : ''}
      </section>
    `;
  }

  function joinSession(sessionId) {
    const currentUser = StudyBuddy.getCurrentUser();
    if (!currentUser) {
      window.location.href = `login.html?redirect=session-details.html?id=${encodeURIComponent(sessionId)}`;
      return;
    }

    const sessions = StudyBuddy.getSessions();
    const index = sessions.findIndex((session) => session.id === sessionId);
    if (index === -1) return;

    const session = sessions[index];
    session.participants = session.participants || [];

    if (session.participants.includes(currentUser.id)) {
      return StudyBuddy.showToast('Ești deja înscris la această sesiune.', 'error');
    }

    if (StudyBuddy.isFull(session)) {
      return StudyBuddy.showToast('Sesiunea este deja completă.', 'error');
    }

    session.participants.push(currentUser.id);
    sessions[index] = session;
    StudyBuddy.saveSessions(sessions);
    StudyBuddy.showToast('Te-ai înscris la sesiune.');
    renderSessionDetails();
  }

  function renderDashboard() {
    if (!StudyBuddy.requireAuth()) return;

    const user = StudyBuddy.getCurrentUser();
    const sessions = StudyBuddy.getSessions();
    const created = sessions.filter((session) => session.creatorId === user.id);
    const joined = sessions.filter((session) => (session.participants || []).includes(user.id) && session.creatorId !== user.id);

    const welcome = document.querySelector('[data-dashboard-welcome]');
    const stats = document.querySelector('[data-dashboard-stats]');
    const createdList = document.querySelector('[data-created-sessions]');
    const joinedList = document.querySelector('[data-joined-sessions]');

    if (welcome) {
      welcome.innerHTML = `Salut, <span>${StudyBuddy.escapeHtml(user.username)}</span>!`;
    }

    if (stats) {
      stats.innerHTML = `
        <div class="stat-card"><strong>${created.length}</strong><span>Sesiuni create</span></div>
        <div class="stat-card"><strong>${joined.length}</strong><span>Sesiuni la care participi</span></div>
        <div class="stat-card"><strong>${sessions.length}</strong><span>Sesiuni disponibile</span></div>
      `;
    }

    if (createdList) {
      createdList.innerHTML = created.length
        ? created.map((session) => sessionCard(session)).join('')
        : '<div class="empty-state compact"><p>Nu ai creat încă nicio sesiune.</p><a class="btn btn-primary" href="create-session.html">Creează prima sesiune</a></div>';
    }

    if (joinedList) {
      joinedList.innerHTML = joined.length
        ? joined.map((session) => sessionCard(session)).join('')
        : '<div class="empty-state compact"><p>Nu ești înscris încă la alte sesiuni.</p><a class="btn btn-secondary" href="browse-sessions.html">Caută sesiuni</a></div>';
    }
  }

  function renderAdmin() {
    if (!StudyBuddy.requireAdmin()) return;

    const usersList = document.querySelector('[data-admin-users]');
    const sessionsList = document.querySelector('[data-admin-sessions]');
    const users = StudyBuddy.getUsers();
    const sessions = StudyBuddy.getSessions();

    if (usersList) {
      usersList.innerHTML = users.map((user) => `
        <tr>
          <td>${StudyBuddy.escapeHtml(user.username)}</td>
          <td>${StudyBuddy.escapeHtml(user.email)}</td>
          <td>${StudyBuddy.escapeHtml(user.faculty)}</td>
          <td>${StudyBuddy.escapeHtml(user.year)}</td>
          <td><span class="badge ${user.role === 'admin' ? 'badge-warning' : 'badge-success'}">${user.role}</span></td>
        </tr>
      `).join('');
    }

    if (sessionsList) {
      sessionsList.innerHTML = sessions.length
        ? sessions.map((session) => sessionCard(session, { admin: true })).join('')
        : '<div class="empty-state compact"><p>Nu există sesiuni salvate.</p></div>';
    }
  }

  function deleteSession(sessionId) {
    const currentUser = StudyBuddy.getCurrentUser();
    if (!currentUser || currentUser.role !== 'admin') return;

    const sessions = StudyBuddy.getSessions().filter((session) => session.id !== sessionId);
    StudyBuddy.saveSessions(sessions);
    StudyBuddy.showToast('Sesiunea a fost ștearsă de administrator.');
    renderAdmin();
  }

  function attachGlobalSessionActions() {
    document.body.addEventListener('click', (event) => {
      const joinButton = event.target.closest('[data-join-session]');
      if (joinButton) {
        joinSession(joinButton.dataset.joinSession);
      }

      const deleteButton = event.target.closest('[data-delete-session]');
      if (deleteButton) {
        deleteSession(deleteButton.dataset.deleteSession);
      }
    });
  }

  function attachFilters() {
    const form = document.querySelector('[data-filter-form]');
    if (!form) return;

    form.addEventListener('input', filterSessions);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      filterSessions();
    });

    const clear = document.querySelector('[data-clear-filters]');
    if (clear) {
      clear.addEventListener('click', () => {
        form.reset();
        filterSessions();
      });
    }
  }

  function setMinDate() {
    document.querySelectorAll('input[type="date"]').forEach((input) => {
      input.min = new Date().toISOString().slice(0, 10);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    const page = document.body.dataset.page;
    setMinDate();
    attachGlobalSessionActions();

    if (page === 'create-session') {
      if (!StudyBuddy.requireAuth()) return;
      document.querySelector('[data-create-session-form]').addEventListener('submit', createSession);
    }

    if (page === 'browse-sessions') {
      attachFilters();
      filterSessions();
    }

    if (page === 'session-details') {
      renderSessionDetails();
    }

    if (page === 'dashboard') {
      renderDashboard();
    }

    if (page === 'admin') {
      renderAdmin();
    }
  });
})();
