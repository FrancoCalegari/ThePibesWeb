/** ThePibes — Dashboard Page */
import { getUser, isLoggedIn, refreshUser } from '../store.js';
import { showToast } from '../components/toast.js';

export function renderDashboard() {
  if (!isLoggedIn()) { window.history.pushState({}, '', '/login'); window.dispatchEvent(new PopStateEvent('popstate')); return; }
  const user = getUser();
  const main = document.getElementById('main-content');
  main.innerHTML = `
    <div class="pt-nav">
      <div class="dashboard-grid">
        <aside class="dash-sidebar glass">
          <div class="text-center mb-6" style="padding-top:24px">
            <div class="avatar avatar--xl" style="width:80px;height:80px;margin:0 auto;display:flex;align-items:center;justify-content:center;font-size:2rem">
              ${user.profile_photo ? `<img src="/api/files/${user.profile_photo}" style="width:100%;height:100%;border-radius:50%;object-fit:cover">` : user.username?.[0]?.toUpperCase()}
            </div>
            <h3 class="text-h3" style="margin-top:12px">${user.username}</h3>
            <p class="text-xs text-muted">${user.email}</p>
            <div style="margin-top:8px">${(user.roles || []).map(r => `<span class="badge badge--primary" style="margin:2px">${r}</span>`).join('')}</div>
          </div>
          <div class="divider"></div>
          <div class="dash-sidebar__item active" data-tab="profile"><i class="fa-solid fa-user"></i> Mi Perfil</div>
          <div class="dash-sidebar__item" data-tab="posts"><i class="fa-solid fa-pen-to-square"></i> Mis Posts</div>
          <div class="dash-sidebar__item" data-tab="social"><i class="fa-solid fa-link"></i> Redes Sociales</div>
        </aside>
        <div class="dash-content" id="dash-content"></div>
      </div>
    </div>`;
  main.classList.add('page-enter');

  // Tab switching
  document.querySelectorAll('.dash-sidebar__item').forEach(item => {
    item.addEventListener('click', () => {
      document.querySelectorAll('.dash-sidebar__item').forEach(i => i.classList.remove('active'));
      item.classList.add('active');
      renderTab(item.dataset.tab);
    });
  });
  renderTab('profile');
}

function renderTab(tab) {
  const content = document.getElementById('dash-content');
  const user = getUser();
  if (tab === 'profile') {
    content.innerHTML = `
      <h2 class="text-h2 mb-6">Editar Perfil</h2>
      <form id="profile-form">
        <div class="form-group"><label class="form-label">Biografía</label><textarea class="form-textarea" id="prof-bio" placeholder="Contá algo sobre vos...">${user.bio || ''}</textarea></div>
        <div class="form-group"><label class="form-label">Foto de perfil</label><input type="file" class="form-input" id="prof-avatar" accept="image/*"></div>
        <div class="form-group"><label class="form-label">CV (PDF/imagen)</label><input type="file" class="form-input" id="prof-cv" accept="image/*,.pdf"></div>
        <button type="submit" class="btn btn--primary">Guardar Cambios</button>
      </form>`;
    document.getElementById('profile-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const form = new FormData();
      form.append('bio', document.getElementById('prof-bio').value);
      const avatar = document.getElementById('prof-avatar').files[0];
      if (avatar) form.append('avatar', avatar);
      const cv = document.getElementById('prof-cv').files[0];
      if (cv) form.append('cv', cv);
      try {
        const res = await fetch('/api/users/me', { method: 'PUT', body: form });
        if (!res.ok) throw new Error();
        await refreshUser();
        showToast('Perfil actualizado', 'success');
      } catch { showToast('Error actualizando perfil', 'error'); }
    });
  } else if (tab === 'social') {
    const fields = [
      { key: 'instagram', icon: '<i class="fa-brands fa-instagram"></i>', label: 'Instagram' },
      { key: 'discord', icon: '<i class="fa-brands fa-discord"></i>', label: 'Discord' },
      { key: 'spotify', icon: '<i class="fa-brands fa-spotify"></i>', label: 'Spotify' },
      { key: 'facebook', icon: '<i class="fa-brands fa-facebook"></i>', label: 'Facebook' },
      { key: 'steam', icon: '<i class="fa-brands fa-steam"></i>', label: 'Steam' },
      { key: 'github', icon: '<i class="fa-brands fa-github"></i>', label: 'GitHub' },
      { key: 'linkedin', icon: '<i class="fa-brands fa-linkedin"></i>', label: 'LinkedIn' },
    ];
    content.innerHTML = `
      <h2 class="text-h2 mb-6">Redes Sociales</h2>
      <form id="social-form">
        ${fields.map(f => `<div class="form-group"><label class="form-label">${f.icon} ${f.label}</label><input type="text" class="form-input" id="soc-${f.key}" value="${user[f.key] || ''}" placeholder="Tu usuario de ${f.label}"></div>`).join('')}
        <button type="submit" class="btn btn--primary">Guardar</button>
      </form>`;
    document.getElementById('social-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const data = {};
      fields.forEach(f => { data[f.key] = document.getElementById(`soc-${f.key}`).value; });
      try {
        const res = await fetch('/api/users/me', {
          method: 'PUT', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
        if (!res.ok) throw new Error();
        await refreshUser();
        showToast('Redes actualizadas', 'success');
      } catch { showToast('Error actualizando redes', 'error'); }
    });
  } else if (tab === 'posts') {
    content.innerHTML = `<h2 class="text-h2 mb-6">Mis Publicaciones</h2><div id="my-posts"><div class="loader-spinner" style="margin:20px auto"></div></div>`;
    loadMyPosts();
  }
}

async function loadMyPosts() {
  const container = document.getElementById('my-posts');
  try {
    const res = await fetch('/api/posts');
    const { posts } = await res.json();
    const user = getUser();
    const myPosts = (posts || []).filter(p => p.user_id === user.id);
    if (myPosts.length === 0) { container.innerHTML = '<p class="text-muted">No tenés publicaciones aún.</p>'; return; }
    container.innerHTML = myPosts.map(p => `
      <a href="/post/${p.id}" class="card" data-link style="display:block;margin-bottom:12px;padding:16px">
        <span class="badge badge--primary">${p.category}</span>
        <h3 style="font-size:1rem;margin-top:6px">${p.title}</h3>
        <p class="text-xs text-muted" style="margin-top:4px">${new Date(p.created_at).toLocaleDateString('es-AR')}</p>
      </a>`).join('');
  } catch { container.innerHTML = '<p class="text-muted">Error cargando publicaciones.</p>'; }
}
