(function () {
  function registerUser(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const username = formData.get('username').trim();
    const email = formData.get('email').trim().toLowerCase();
    const password = formData.get('password');
    const confirmPassword = formData.get('confirmPassword');
    const faculty = formData.get('faculty').trim();
    const year = formData.get('year');

    if (!username || !email || !password || !faculty || !year) {
      return StudyBuddy.showToast('Completează toate câmpurile obligatorii.', 'error');
    }

    if (!email.includes('@') || !email.includes('.')) {
      return StudyBuddy.showToast('Introdu o adresă de email validă.', 'error');
    }

    if (password.length < 6) {
      return StudyBuddy.showToast('Parola trebuie să aibă minimum 6 caractere.', 'error');
    }

    if (password !== confirmPassword) {
      return StudyBuddy.showToast('Parolele introduse nu coincid.', 'error');
    }

    const users = StudyBuddy.getUsers();
    const exists = users.some((user) => user.email === email || user.username.toLowerCase() === username.toLowerCase());
    if (exists) {
      return StudyBuddy.showToast('Username-ul sau email-ul este deja folosit.', 'error');
    }

    const newUser = {
      id: `u_${Date.now()}`,
      username,
      email,
      password,
      faculty,
      year,
      role: 'student',
      bio: ''
    };

    users.push(newUser);
    StudyBuddy.saveUsers(users);
    StudyBuddy.setCurrentUser(newUser.id);
    StudyBuddy.showToast('Cont creat cu succes. Bine ai venit!');
    window.setTimeout(() => {
      window.location.href = 'dashboard.html';
    }, 500);
  }

  function loginUser(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const email = formData.get('email').trim().toLowerCase();
    const password = formData.get('password');

    const user = StudyBuddy.getUsers().find((item) => item.email === email && item.password === password);
    if (!user) {
      return StudyBuddy.showToast('Email sau parolă incorectă.', 'error');
    }

    StudyBuddy.setCurrentUser(user.id);
    StudyBuddy.showToast('Autentificare reușită.');
    const redirect = StudyBuddy.getQueryParam('redirect') || 'dashboard.html';
    window.setTimeout(() => {
      window.location.href = redirect;
    }, 400);
  }

  function loadProfile() {
    if (!StudyBuddy.requireAuth()) return;
    const user = StudyBuddy.getCurrentUser();
    const form = document.querySelector('[data-profile-form]');
    if (!form || !user) return;

    form.username.value = user.username;
    form.email.value = user.email;
    form.faculty.value = user.faculty;
    form.year.value = user.year;
    form.bio.value = user.bio || '';
    document.querySelector('[data-profile-role]').textContent = user.role === 'admin' ? 'Administrator' : 'Student';
  }

  function saveProfile(event) {
    event.preventDefault();
    const currentUser = StudyBuddy.getCurrentUser();
    if (!currentUser) return;

    const form = event.currentTarget;
    const formData = new FormData(form);
    const users = StudyBuddy.getUsers();
    const index = users.findIndex((user) => user.id === currentUser.id);
    if (index === -1) return;

    const newEmail = formData.get('email').trim().toLowerCase();
    const newUsername = formData.get('username').trim();
    const alreadyUsed = users.some((user) => user.id !== currentUser.id && (user.email === newEmail || user.username.toLowerCase() === newUsername.toLowerCase()));

    if (alreadyUsed) {
      return StudyBuddy.showToast('Email-ul sau username-ul este folosit de alt cont.', 'error');
    }

    users[index] = {
      ...users[index],
      username: newUsername,
      email: newEmail,
      faculty: formData.get('faculty').trim(),
      year: formData.get('year'),
      bio: formData.get('bio').trim()
    };

    StudyBuddy.saveUsers(users);
    StudyBuddy.updateNavigation();
    StudyBuddy.showToast('Profilul a fost actualizat.');
  }

  function changePassword(event) {
    event.preventDefault();
    const currentUser = StudyBuddy.getCurrentUser();
    if (!currentUser) return;

    const form = event.currentTarget;
    const formData = new FormData(form);
    const oldPassword = formData.get('oldPassword');
    const newPassword = formData.get('newPassword');
    const confirmPassword = formData.get('confirmNewPassword');

    if (currentUser.password !== oldPassword) {
      return StudyBuddy.showToast('Parola veche nu este corectă.', 'error');
    }

    if (newPassword.length < 6) {
      return StudyBuddy.showToast('Parola nouă trebuie să aibă minimum 6 caractere.', 'error');
    }

    if (newPassword !== confirmPassword) {
      return StudyBuddy.showToast('Parolele noi nu coincid.', 'error');
    }

    const users = StudyBuddy.getUsers();
    const index = users.findIndex((user) => user.id === currentUser.id);
    users[index].password = newPassword;
    StudyBuddy.saveUsers(users);
    form.reset();
    StudyBuddy.showToast('Parola a fost schimbată cu succes.');
  }

  function resetPassword(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const email = new FormData(form).get('email').trim().toLowerCase();
    const users = StudyBuddy.getUsers();
    const index = users.findIndex((user) => user.email === email);

    if (index === -1) {
      return StudyBuddy.showToast('Nu există niciun cont cu acest email.', 'error');
    }

    users[index].password = 'reset123';
    StudyBuddy.saveUsers(users);
    const result = document.querySelector('[data-reset-result]');
    if (result) {
      result.hidden = false;
      result.innerHTML = 'Parola a fost resetată pentru demonstrație. Noua parolă este: <strong>reset123</strong>';
    }
    StudyBuddy.showToast('Parola a fost resetată.');
  }

  function attachDemoLoginButtons() {
    document.querySelectorAll('[data-demo-login]').forEach((button) => {
      button.addEventListener('click', () => {
        const type = button.dataset.demoLogin;
        const emailInput = document.querySelector('input[name="email"]');
        const passwordInput = document.querySelector('input[name="password"]');
        if (type === 'admin') {
          emailInput.value = 'admin@studybuddy.ro';
          passwordInput.value = 'admin123';
        } else {
          emailInput.value = 'maria@studybuddy.ro';
          passwordInput.value = 'parola123';
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    const page = document.body.dataset.page;
    if (page === 'register') {
      document.querySelector('[data-register-form]').addEventListener('submit', registerUser);
    }
    if (page === 'login') {
      document.querySelector('[data-login-form]').addEventListener('submit', loginUser);
      attachDemoLoginButtons();
    }
    if (page === 'profile') {
      loadProfile();
      document.querySelector('[data-profile-form]').addEventListener('submit', saveProfile);
      document.querySelector('[data-password-form]').addEventListener('submit', changePassword);
    }
    if (page === 'reset-password') {
      document.querySelector('[data-reset-form]').addEventListener('submit', resetPassword);
    }
  });
})();
