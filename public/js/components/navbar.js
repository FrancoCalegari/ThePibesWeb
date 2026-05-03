/** ThePibes — Navbar Component */
import { getUser, isLoggedIn } from '../store.js';

export function renderNavbar(currentPath) {
  const user = getUser();
  const logged = isLoggedIn();
  const isAdmin = user?.roles?.includes('admin');

  const links = [
    { href: '/', label: '<i class="fa-solid fa-house"></i> Inicio', id: 'nav-home' },
    { href: '/forum', label: '<i class="fa-solid fa-pen-to-square"></i> Foro', id: 'nav-forum' },
    { href: '/servers', label: '<i class="fa-solid fa-gamepad"></i> Servidores', id: 'nav-servers' },
    { href: '/events', label: '<i class="fa-solid fa-calendar-days"></i> Eventos', id: 'nav-events' },
  ];

  const navbar = document.getElementById('navbar-container');
  navbar.innerHTML = `
    <header class="navbar" id="main-navbar">
      <div class="navbar__inner">
        <a href="/" class="navbar__brand" data-link>
          <span class="gradient-text">ThePibes</span>
        </a>
        <button class="navbar__toggle" id="nav-toggle" aria-label="Toggle menu">☰</button>
        <div class="navbar__links" id="nav-links">
          ${links.map(l => `<a href="${l.href}" class="navbar__link${currentPath === l.href ? ' active' : ''}" data-link id="${l.id}">${l.label}</a>`).join('')}
          ${isAdmin ? `<a href="/admin" class="navbar__link${currentPath === '/admin' ? ' active' : ''}" data-link id="nav-admin"><i class="fa-solid fa-gear"></i> Admin</a>` : ''}
        </div>
        <div class="navbar__user">
          ${logged
            ? `<a href="/dashboard" class="navbar__link${currentPath === '/dashboard' ? ' active' : ''}" data-link id="nav-dash" title="${user.username}">
                <img src="${user.profile_photo ? '/api/files/' + user.profile_photo : '/assets/default-avatar.png'}" class="avatar avatar--sm" alt="${user.username}">
              </a>
              <button class="btn btn--ghost btn--sm" id="logout-btn">Salir</button>`
            : `<a href="/login" class="btn btn--secondary btn--sm" data-link>Ingresar</a>
               <a href="/register" class="btn btn--primary btn--sm" data-link>Registrarse</a>`
          }
        </div>
      </div>
    </header>`;

  // Toggle mobile menu
  document.getElementById('nav-toggle')?.addEventListener('click', () => {
    document.getElementById('nav-links')?.classList.toggle('open');
  });

  // Logout
  document.getElementById('logout-btn')?.addEventListener('click', async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    localStorage.removeItem('thepibes_user');
    window.location.href = '/';
  });

  // Scroll effect
  window.addEventListener('scroll', () => {
    const nav = document.getElementById('main-navbar');
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 30);
  }, { passive: true });
}
