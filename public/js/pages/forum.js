/** ThePibes — Forum Page */
import { isLoggedIn } from '../store.js';

const CATEGORIES = ['all', 'general', 'gaming', 'memes', 'musica', 'tech', 'anuncios'];

export function renderForum() {
  const main = document.getElementById('main-content');
  main.innerHTML = `
    <div class="pt-nav py-section">
      <div class="container container--md">
        <div class="forum-header">
          <div>
            <span class="section-tag">Comunidad</span>
            <h1 class="text-h1">Foro</h1>
          </div>
          ${isLoggedIn() ? `<a href="/post/new" class="btn btn--primary" data-link>+ Nueva Publicación</a>` : ''}
        </div>
        <div class="flex flex-wrap" style="gap:8px;margin-bottom:24px" id="forum-cats">
          ${CATEGORIES.map(c => `<span class="tag${c === 'all' ? ' active' : ''}" data-cat="${c}">${c === 'all' ? '📋 Todas' : c}</span>`).join('')}
        </div>
        <div id="posts-list">
          <div class="empty-state"><div class="loader-spinner" style="margin:0 auto"></div><p class="mt-4">Cargando publicaciones...</p></div>
        </div>
      </div>
    </div>`;
  main.classList.add('page-enter');

  // Category filter
  let activeCat = 'all';
  document.getElementById('forum-cats').addEventListener('click', (e) => {
    const tag = e.target.closest('.tag');
    if (!tag) return;
    document.querySelectorAll('#forum-cats .tag').forEach(t => t.classList.remove('active'));
    tag.classList.add('active');
    activeCat = tag.dataset.cat;
    loadPosts(activeCat);
  });

  loadPosts('all');
}

async function loadPosts(category) {
  const container = document.getElementById('posts-list');
  try {
    const url = category === 'all' ? '/api/posts' : `/api/posts?category=${category}`;
    const res = await fetch(url);
    const { posts } = await res.json();

    if (!posts || posts.length === 0) {
      container.innerHTML = `<div class="empty-state"><div class="empty-state__title">No hay publicaciones</div><p class="text-sm">Sé el primero en publicar algo 🚀</p></div>`;
      return;
    }

    container.innerHTML = posts.map(p => {
      const date = new Date(p.created_at).toLocaleDateString('es-AR', { day: 'numeric', month: 'short', year: 'numeric' });
      const thumb = p.media?.length > 0 ? `<img src="${p.media[0].url}" class="post-card__thumb" alt="">` : '';
      return `
        <a href="/post/${p.id}" class="card post-card${p.is_pinned ? ' post-pinned' : ''}" data-link style="display:flex;margin-bottom:12px">
          <div class="post-card__content">
            ${p.is_pinned ? '<span class="badge badge--warning" style="margin-bottom:6px">📌 Fijado</span>' : ''}
            <span class="badge badge--primary">${p.category || 'general'}</span>
            <h3 class="post-card__title">${p.title}</h3>
            <p class="post-card__excerpt">${p.body.substring(0, 160)}...</p>
            <div class="card__meta" style="margin-top:8px">
              <img src="${p.profile_photo ? '/api/files/' + p.profile_photo : '/assets/default-avatar.png'}" class="avatar avatar--sm" alt="">
              <span>${p.username}</span>
              <span>·</span>
              <span>${date}</span>
            </div>
          </div>
          ${thumb}
        </a>`;
    }).join('');
  } catch (err) {
    container.innerHTML = `<div class="empty-state"><div class="empty-state__title">Error cargando publicaciones</div></div>`;
  }
}
