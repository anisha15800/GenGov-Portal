import {
  signUpUser,
  signInUser,
  signOutUser,
  getCurrentUser,
  getSession,
} from './supabaseClient.js';

const THEME_STORAGE_KEY = 'gengov.theme';

function initializeThemeToggle() {
  const themeToggle = document.querySelector('#theme-toggle');
  if (!themeToggle) return;

  let theme = 'day';
  try {
    theme = localStorage.getItem(THEME_STORAGE_KEY) === 'night' ? 'night' : 'day';
  } catch {
    theme = 'day';
  }

  function applyTheme() {
    const isNight = theme === 'night';
    document.body.classList.toggle('theme-night', isNight);
    themeToggle.setAttribute('aria-pressed', String(isNight));
    themeToggle.title = isNight ? 'Switch to day mode' : 'Switch to night mode';
    themeToggle.innerHTML = `<i class="bi ${isNight ? 'bi-sun' : 'bi-moon-stars'}" aria-hidden="true"></i>`;
  }

  applyTheme();
  themeToggle.addEventListener('click', () => {
    theme = theme === 'night' ? 'day' : 'night';
    applyTheme();
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Storage unavailable fallback
    }
  });
}

function initializeLoginUi() {
  const loginForm = document.querySelector('#login-form');
  if (!loginForm) return;

  const displayNameInput = document.querySelector('#display-name');
  const displayNameGroup = document.querySelector('#display-name-group');
  const emailInput = document.querySelector('#identifier');
  const passwordInput = document.querySelector('#password');
  const passwordToggle = document.querySelector('#password-toggle');
  const loginStatus = document.querySelector('#login-status');
  const forgotLink = document.querySelector('#forgot-link');
  const signInTab = document.querySelector('#signin-tab');
  const signUpTab = document.querySelector('#signup-tab');
  const loginPanel = document.querySelector('#login-panel');
  const loginTitle = document.querySelector('#login-title');
  const loginDescription = document.querySelector('#login-description');
  const submitButton = loginForm.querySelector('button[type="submit"]');
  const submitSpan = submitButton.querySelector('span');

  let isSignUpMode = false;

  // If already logged in, redirect directly to index (Home)
  const currentUser = getCurrentUser();
  if (currentUser?.email) {
    window.location.replace('./index.html');
    return;
  }

  function setMode(signUp) {
    isSignUpMode = signUp;
    signInTab.setAttribute('aria-selected', String(!signUp));
    signInTab.tabIndex = signUp ? -1 : 0;
    signUpTab.setAttribute('aria-selected', String(signUp));
    signUpTab.tabIndex = signUp ? 0 : -1;
    loginPanel.setAttribute('aria-labelledby', signUp ? 'signup-tab' : 'signin-tab');

    if (displayNameGroup) {
      displayNameGroup.hidden = !signUp;
      if (displayNameInput) displayNameInput.required = signUp;
    }

    if (forgotLink) {
      forgotLink.hidden = signUp;
    }

    loginTitle.textContent = signUp ? 'Create your account' : 'Welcome back';
    loginDescription.textContent = signUp
      ? 'Sign up with your name, email, and password.'
      : 'Sign in to continue to your services.';
    submitSpan.textContent = signUp ? 'Create account' : 'Sign in';
    passwordInput.autocomplete = signUp ? 'new-password' : 'current-password';
    loginStatus.hidden = true;
    loginStatus.textContent = '';
  }

  signInTab.addEventListener('click', () => setMode(false));
  signUpTab.addEventListener('click', () => setMode(true));

  if (passwordToggle) {
    passwordToggle.addEventListener('click', () => {
      const showingPassword = passwordInput.type === 'password';
      passwordInput.type = showingPassword ? 'text' : 'password';
      passwordToggle.setAttribute('aria-pressed', String(showingPassword));
      passwordToggle.setAttribute('aria-label', showingPassword ? 'Hide password' : 'Show password');
      passwordToggle.innerHTML = `<i class="bi ${showingPassword ? 'bi-eye-slash' : 'bi-eye'}" aria-hidden="true"></i>`;
    });
  }

  if (forgotLink) {
    forgotLink.addEventListener('click', (e) => {
      e.preventDefault();
      loginStatus.className = 'form-status';
      loginStatus.textContent = 'Password reset: Please contact your system administrator or sign up with a new email.';
      loginStatus.hidden = false;
    });
  }

  const demoBtn = document.querySelector('#demo-signin-btn');
  if (demoBtn) {
    demoBtn.addEventListener('click', async () => {
      try {
        demoBtn.disabled = true;
        demoBtn.textContent = 'Signing in as Citizen Anisha...';
        await signInUser({ email: 'anisha@gmail.com', password: 'password123' });
        window.location.replace('./index.html');
      } catch (err) {
        window.location.replace('./index.html');
      }
    });
  }

  loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    loginStatus.hidden = true;

    const email = emailInput.value?.trim();
    const password = passwordInput.value;
    const name = displayNameInput ? displayNameInput.value?.trim() : '';

    if (!email || !password) {
      loginStatus.className = 'form-status';
      loginStatus.textContent = 'Please enter both email and password.';
      loginStatus.hidden = false;
      return;
    }

    submitButton.disabled = true;
    submitSpan.textContent = isSignUpMode ? 'Creating account...' : 'Signing in...';

    try {
      if (isSignUpMode) {
        await signUpUser({ name, email, password });
        window.location.replace('./index.html');
      } else {
        await signInUser({ email, password });
        window.location.replace('./index.html');
      }
    } catch (err) {
      loginStatus.className = 'form-status';
      loginStatus.textContent = err.message || 'Authentication failed. Please check your credentials.';
      loginStatus.hidden = false;
      submitButton.disabled = false;
      submitSpan.textContent = isSignUpMode ? 'Create account' : 'Sign in';
    }
  });
}

function initializeDashboardUi() {
  const dashboardMain = document.querySelector('.dashboard-page');
  if (!dashboardMain) return;

  const navToggle = document.querySelector('#nav-toggle');
  const dashboardNav = document.querySelector('#dashboard-nav');
  if (navToggle && dashboardNav) {
    navToggle.addEventListener('click', () => {
      const isOpen = dashboardNav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });
  }

  // Session verification
  const currentUser = getCurrentUser();
  if (!currentUser?.email && !getSession()) {
    // Unauthenticated user -> redirect to login
    window.location.replace('./login.html');
    return;
  }

  // Populate user data in the user details page
  const profileName = document.querySelector('#profile-name');
  const accountDisplayName = document.querySelector('#account-display-name');
  const accountEmail = document.querySelector('#account-email');
  const accountRole = document.querySelector('#account-role');
  const accountState = document.querySelector('#account-state');
  const accountOccupation = document.querySelector('#account-occupation');

  const displayName = currentUser?.name || currentUser?.email?.split('@')[0] || 'Citizen';
  const email = currentUser?.email || 'Registered Citizen';
  const role = currentUser?.role ? currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1) : 'Citizen';
  const state = currentUser?.state || localStorage.getItem('gengov.citizen.state') || 'Karnataka';
  const occupation = currentUser?.occupation || localStorage.getItem('gengov.citizen.occupation') || 'Farmer';

  if (profileName) profileName.textContent = displayName;
  if (accountDisplayName) accountDisplayName.textContent = displayName;
  if (accountEmail) accountEmail.textContent = email;
  if (accountRole) accountRole.textContent = role;
  if (accountState) accountState.textContent = state;
  if (accountOccupation) accountOccupation.textContent = occupation;

  // Handle logout buttons
  const logoutButtons = document.querySelectorAll('#logout-button, #security-logout');
  logoutButtons.forEach((btn) => {
    btn.removeAttribute('disabled');
    btn.addEventListener('click', async () => {
      btn.setAttribute('disabled', 'true');
      await signOutUser();
      window.location.replace('./login.html');
    });
  });
}

initializeThemeToggle();
initializeLoginUi();
initializeDashboardUi();
