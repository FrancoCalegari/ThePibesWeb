/** ThePibes — SPA Client App */
import { refreshUser } from './store.js';
import { renderNavbar } from './components/navbar.js';
import { renderFooter } from './components/footer.js';
import { renderHome } from './pages/home.js';
import { renderLogin } from './pages/login.js';
import { renderRegister } from './pages/register.js';
import { renderForum } from './pages/forum.js';
import { renderPost } from './pages/post.js';
import { renderProfile } from './pages/profile.js';
import { renderServers } from './pages/servers.js';
import { renderEvents } from './pages/events.js';
import { renderDashboard } from './pages/dashboard.js';
import { renderAdmin } from './pages/admin.js';

// ---- Router ----
function getPath() {
  return window.location.pathname;
}

function route() {
  const path = getPath();
  const main = document.getElementById('main-content');
  main.innerHTML = '';
  main.className = '';

  // Render navbar with current path
  renderNavbar(path);

  // Route matching
  if (path === '/' || path === '') {
    renderHome();
  } else if (path === '/login') {
    renderLogin();
  } else if (path === '/register') {
    renderRegister();
  } else if (path === '/forum') {
    renderForum();
  } else if (path.startsWith('/post/')) {
    const id = path.split('/post/')[1];
    renderPost(id);
  } else if (path.startsWith('/profile/')) {
    const role = path.split('/profile/')[1];
    renderProfile(role);
  } else if (path === '/servers') {
    renderServers();
  } else if (path === '/events') {
    renderEvents();
  } else if (path === '/dashboard') {
    renderDashboard();
  } else if (path === '/admin') {
    renderAdmin();
  } else {
    main.innerHTML = `
      <div class="pt-nav py-section container text-center">
        <h1 class="text-display gradient-text">404</h1>
        <p class="text-h3 mt-4">Página no encontrada</p>
        <a href="/" class="btn btn--primary mt-8" data-link>Volver al inicio</a>
      </div>`;
  }

  // Render footer
  renderFooter();

  // Scroll to top on navigation
  window.scrollTo(0, 0);
}

// ---- Link Interception ----
document.addEventListener('click', (e) => {
  const link = e.target.closest('[data-link]');
  if (link) {
    e.preventDefault();
    const href = link.getAttribute('href');
    if (href && href !== getPath()) {
      window.history.pushState({}, '', href);
      route();
    }
  }
});

// ---- History Navigation ----
window.addEventListener('popstate', route);

// ---- Init ----
async function init() {
  // Try to refresh user session from server
  await refreshUser();

  // Hide loader
  const loader = document.getElementById('page-loader');
  if (loader) loader.classList.add('hidden');

  // Initial route
  route();
}

init();
