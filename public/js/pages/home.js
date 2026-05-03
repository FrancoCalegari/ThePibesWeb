/** ThePibes — Home Page */
const FRIENDS = [
  { role: 'Gabo', name: 'Gabo', color: '#7c3aed', desc: 'El cerebro del grupo. Siempre con una idea nueva.', idx: 0 },
  { role: 'Lauty', name: 'Lauty', color: '#06b6d4', desc: 'El más gracioso. Si algo te hace reír, fue idea suya.', idx: 1 },
  { role: 'Octavio', name: 'Octavio', color: '#10b981', desc: 'El deportista. Cuando no está en la cancha, programa.', idx: 2 },
  { role: 'Giannino', name: 'Giannino', color: '#f43f5e', desc: 'El chef y filósofo. Siempre tiene una reflexión épica.', idx: 3 },
  { role: 'Agus', name: 'Agus', color: '#f59e0b', desc: 'El técnico. Cualquier cosa rota, Agus la arregla.', idx: 4 },
  { role: 'Franco', name: 'Franco', color: '#8b5cf6', desc: 'El organizador. Servidor prendido y plan listo.', idx: 5 },
];

export function renderHome() {
  const main = document.getElementById('main-content');
  main.innerHTML = `
    <section class="character-select" id="friends-grid">
      ${FRIENDS.map(f => `
        <a href="/profile/${f.role}" class="character-slot" data-link data-role="${f.role}">
          <div class="character-slot__bg" style="background:linear-gradient(to top, ${f.color}, transparent);"></div>
          <!-- Fallback avatar when no image is set -->
          <div class="character-slot__fallback" style="font-size:8rem;font-family:var(--font-display);font-weight:900;color:${f.color};opacity:0.2;position:absolute;top:50%;transform:translateY(-50%)">${f.name[0]}</div>
          <img class="character-slot__img" style="display:none" alt="${f.name}">
          <div class="character-slot__info">
            <div class="character-slot__name" style="color:${f.color}">${f.name}</div>
            <div class="character-slot__desc">${f.desc}</div>
          </div>
        </a>
      `).join('')}
    </section>

    <section class="py-section">
      <div class="container">
        <div class="flex-between mb-6" style="align-items:center">
          <h2 class="text-h2">Últimos Posts en el <span class="gradient-text">Foro</span></h2>
          <a href="/forum" class="btn btn--secondary btn--sm" data-link>Ver todos</a>
        </div>
        <div id="home-recent-posts" style="display:flex; flex-direction:column; gap:16px;">
          <div class="loader-spinner" style="margin:40px auto"></div>
        </div>
      </div>
    </section>

    <section class="py-section" style="background:var(--bg-2)">
      <div class="container text-center">
        <h2 class="text-h2 mb-6">Explorá <span class="gradient-text">ThePibes</span></h2>
        <div style="display:flex;gap:16px;justify-content:center;margin-bottom:48px;flex-wrap:wrap">
          <a href="/forum" class="btn btn--primary btn--lg" data-link>Entrar al Foro</a>
          <a href="/servers" class="btn btn--secondary btn--lg" data-link>Ver Servidores</a>
        </div>
        <div class="grid grid-3" style="gap:32px">
          <div class="card card--glass text-center" style="padding:40px 24px">
            <div style="font-size:2.5rem;margin-bottom:16px;color:var(--primary)"><i class="fa-solid fa-pen-to-square"></i></div>
            <h3 class="text-h3">Foro</h3>
            <p class="text-sm text-secondary" style="margin-top:8px">Publicá ideas, memes, proyectos y más.</p>
          </div>
          <div class="card card--glass text-center" style="padding:40px 24px">
            <div style="font-size:2.5rem;margin-bottom:16px;color:var(--primary)"><i class="fa-solid fa-gamepad"></i></div>
            <h3 class="text-h3">Servidores</h3>
            <p class="text-sm text-secondary" style="margin-top:8px">Conectate a los servers del grupo.</p>
          </div>
          <div class="card card--glass text-center" style="padding:40px 24px">
            <div style="font-size:2.5rem;margin-bottom:16px;color:var(--primary)"><i class="fa-solid fa-calendar-days"></i></div>
            <h3 class="text-h3">Eventos</h3>
            <p class="text-sm text-secondary" style="margin-top:8px">Cumpleaños, juntadas y torneos.</p>
          </div>
        </div>
      </div>
    </section>
  `;
  main.classList.add('page-enter');
  loadFriendAvatars();
  loadRecentPosts();

  // Mobile interaction logic for character select
  document.querySelectorAll('.character-slot').forEach(slot => {
    slot.addEventListener('click', (e) => {
      // If mobile view, require double tap to navigate
      if (window.innerWidth <= 900) {
        if (!slot.classList.contains('active')) {
          e.preventDefault();
          document.querySelectorAll('.character-slot').forEach(s => s.classList.remove('active'));
          slot.classList.add('active');
        }
      }
    });
  });
}

async function loadRecentPosts() {
  try {
    const res = await fetch('/api/posts?limit=3');
    const { posts } = await res.json();
    const container = document.getElementById('home-recent-posts');
    if (!posts || posts.length === 0) {
      container.innerHTML = '<p class="text-muted text-center">Aún no hay publicaciones.</p>';
      return;
    }

    container.innerHTML = posts.map(p => {
      let thumb = '';
      if (p.media && p.media.length > 0) {
        if (p.media[0].media_type === 'image') {
          thumb = `<img src="${p.media[0].url}" class="post-card__thumb" alt="Thumbnail">`;
        } else {
          thumb = `<div class="post-card__thumb flex-center" style="font-size:1.5rem"><i class="fa-solid fa-play"></i></div>`;
        }
      }
      return `
        <a href="/post/${p.id}" class="card post-card" data-link>
          ${thumb}
          <div class="post-card__content">
            <h3 class="post-card__title">
              ${p.is_pinned ? '<span class="badge badge--warning">Fijado</span>' : ''}
              ${p.title}
            </h3>
            <p class="post-card__excerpt">${p.body.replace(/<[^>]+>/g, '')}</p>
            <div style="font-size:0.8rem;color:var(--text-3);margin-top:8px">
              Por ${p.username} el ${new Date(p.created_at).toLocaleDateString('es-AR')} en <span style="text-transform:capitalize">${p.category}</span>
            </div>
          </div>
        </a>
      `;
    }).join('');
  } catch {
    const container = document.getElementById('home-recent-posts');
    if (container) container.innerHTML = '<p class="text-muted text-center">Error al cargar los posts.</p>';
  }
}

async function loadFriendAvatars() {
  try {
    const res = await fetch('/api/users/friends/all');
    if (!res.ok) return;
    const { profiles } = await res.json();
    if (!profiles || profiles.length === 0) return;

    profiles.forEach(p => {
      const slot = document.querySelector(`.character-slot[data-role="${p.role_name}"]`);
      if (slot) {
        if (p.pose_image) {
          const fallback = slot.querySelector('.character-slot__fallback');
          if (fallback) fallback.style.display = 'none';
          
          const img = slot.querySelector('.character-slot__img');
          img.src = '/api/files/' + p.pose_image;
          img.style.display = 'block';
        }
        if (p.short_description) {
          const desc = slot.querySelector('.character-slot__desc');
          if (desc) desc.textContent = p.short_description;
        }
      }
    });
  } catch { /* ignore */ }
}
