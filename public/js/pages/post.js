/** ThePibes — Post Page (view + create) */
import { isLoggedIn, getUser } from '../store.js';
import { showToast } from '../components/toast.js';

export function renderPost(postId) {
  if (postId === 'new') return renderNewPost();
  loadPost(postId);
}

async function loadPost(id) {
  const main = document.getElementById('main-content');
  main.innerHTML = `<div class="pt-nav py-section container container--md"><div class="loader-spinner" style="margin:40px auto"></div></div>`;

  try {
    const res = await fetch(`/api/posts/${id}`);
    if (!res.ok) throw new Error('Post not found');
    const { post } = await res.json();
    const date = new Date(post.created_at).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' });

    const mediaHTML = (post.media || []).map(m => {
      if (m.media_type === 'video') return `<video src="${m.url}" controls class="post-detail__media-item"></video>`;
      return `<img src="${m.url}" alt="" loading="lazy">`;
    }).join('');

    const commentsHTML = (post.comments || []).map(c => {
      const cDate = new Date(c.created_at).toLocaleDateString('es-AR', { day: 'numeric', month: 'short' });
      return `<div class="comment">
        <img src="${c.profile_photo ? '/api/files/' + c.profile_photo : '/assets/default-avatar.png'}" class="avatar avatar--sm" alt="">
        <div class="comment__body">
          <div class="comment__author">${c.username} <span class="text-xs text-muted">${cDate}</span></div>
          <div class="comment__text">${c.body}</div>
        </div>
      </div>`;
    }).join('');

    const user = getUser();
    const canDelete = user && (user.id === post.user_id || user.roles?.includes('admin'));

    main.innerHTML = `
      <div class="pt-nav py-section">
        <div class="container container--md post-detail page-enter">
          <a href="/forum" class="btn btn--ghost btn--sm mb-6" data-link>← Volver al foro</a>
          <span class="badge badge--primary mb-4">${post.category || 'general'}</span>
          ${post.is_pinned ? '<span class="badge badge--warning">📌 Fijado</span>' : ''}
          <h1 class="post-detail__title">${post.title}</h1>
          <div class="post-detail__meta">
            <img src="${post.profile_photo ? '/api/files/' + post.profile_photo : '/assets/default-avatar.png'}" class="avatar avatar--md" alt="">
            <span style="font-weight:600">${post.username}</span>
            <span>·</span><span>${date}</span>
            ${canDelete ? `<button class="btn btn--danger btn--sm" id="delete-post" style="margin-left:auto"><i class="fa-solid fa-trash"></i> Eliminar</button>` : ''}
          </div>
          <div class="divider"></div>
          <div class="post-detail__body">${post.body.replace(/\n/g, '<br>')}</div>
          ${mediaHTML ? `<div class="post-detail__media">${mediaHTML}</div>` : ''}
          <div class="comments-section">
            <h3 class="text-h3 mb-6">Comentarios (${post.comments?.length || 0})</h3>
            ${isLoggedIn() ? `
              <form id="comment-form" style="margin-bottom:24px;display:flex;gap:12px">
                <input type="text" class="form-input" placeholder="Escribí un comentario..." id="comment-input" required style="flex:1">
                <button type="submit" class="btn btn--primary">Enviar</button>
              </form>` : '<p class="text-sm text-muted mb-6"><a href="/login" data-link>Iniciá sesión</a> para comentar</p>'}
            <div id="comments-list">${commentsHTML || '<p class="text-muted text-sm">Sin comentarios aún.</p>'}</div>
          </div>
        </div>
      </div>`;

    // Comment submit
    document.getElementById('comment-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = document.getElementById('comment-input');
      const body = input.value.trim();
      if (!body) return;
      try {
        const r = await fetch(`/api/posts/${id}/comments`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ body })
        });
        if (!r.ok) throw new Error();
        input.value = '';
        showToast('Comentario agregado', 'success');
        loadPost(id); // Reload
      } catch { showToast('Error agregando comentario', 'error'); }
    });

    // Delete
    document.getElementById('delete-post')?.addEventListener('click', async () => {
      if (!confirm('¿Seguro querés eliminar esta publicación?')) return;
      const r = await fetch(`/api/posts/${id}`, { method: 'DELETE' });
      if (r.ok) { showToast('Publicación eliminada', 'success'); window.history.pushState({}, '', '/forum'); window.dispatchEvent(new PopStateEvent('popstate')); }
    });
  } catch { main.innerHTML = `<div class="pt-nav py-section container text-center"><h2>Publicación no encontrada</h2><a href="/forum" class="btn btn--primary mt-6" data-link>Volver al foro</a></div>`; }
}

function renderNewPost() {
  if (!isLoggedIn()) { window.history.pushState({}, '', '/login'); window.dispatchEvent(new PopStateEvent('popstate')); return; }
  const main = document.getElementById('main-content');
  const cats = ['general', 'gaming', 'memes', 'musica', 'tech', 'anuncios'];
  main.innerHTML = `
    <div class="pt-nav py-section">
      <div class="container container--sm page-enter">
        <a href="/forum" class="btn btn--ghost btn--sm mb-6" data-link>← Volver</a>
        <h1 class="text-h1 mb-8"><span class="gradient-text">Nueva Publicación</span></h1>
        <form id="new-post-form" enctype="multipart/form-data">
          <div class="form-group">
            <label class="form-label">Título *</label>
            <input type="text" class="form-input" id="post-title" required placeholder="¿De qué querés hablar?">
          </div>
          <div class="form-group">
            <label class="form-label">Categoría</label>
            <select class="form-input" id="post-category">${cats.map(c => `<option value="${c}">${c}</option>`).join('')}</select>
          </div>
          <div class="form-group">
            <label class="form-label">Contenido *</label>
            <textarea class="form-textarea" id="post-body" required placeholder="Escribí tu publicación..." style="min-height:200px"></textarea>
          </div>
          <div class="form-group">
            <label class="form-label">Imágenes / Videos (opcional)</label>
            <input type="file" class="form-input" id="post-media" multiple accept="image/*,video/*">
          </div>
          <button type="submit" class="btn btn--primary btn--full btn--lg" id="post-submit">Publicar</button>
        </form>
      </div>
    </div>`;
  main.classList.add('page-enter');

  document.getElementById('new-post-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('post-submit');
    btn.disabled = true; btn.textContent = 'Publicando...';
    try {
      const form = new FormData();
      form.append('title', document.getElementById('post-title').value);
      form.append('body', document.getElementById('post-body').value);
      form.append('category', document.getElementById('post-category').value);
      const files = document.getElementById('post-media').files;
      for (const f of files) form.append('media', f);

      const res = await fetch('/api/posts', { method: 'POST', body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      showToast('¡Publicación creada! 🎉', 'success');
      window.history.pushState({}, '', '/forum');
      window.dispatchEvent(new PopStateEvent('popstate'));
    } catch (err) {
      showToast(err.message || 'Error creando publicación', 'error');
      btn.disabled = false; btn.textContent = 'Publicar';
    }
  });
}
