/** ThePibes — Admin Page */
import { isAdmin } from '../store.js';
import { showToast } from '../components/toast.js';
import { openModal, closeModal } from '../components/modal.js';

const ALL_ROLES = ['user', 'admin', 'Gabo', 'Lauty', 'Octavio', 'Giannino', 'Agus', 'Franco'];

export function renderAdmin() {
  if (!isAdmin()) { window.history.pushState({}, '', '/'); window.dispatchEvent(new PopStateEvent('popstate')); return; }
  const main = document.getElementById('main-content');
  main.innerHTML = `
    <div class="pt-nav py-section">
      <div class="container">
        <h1 class="text-h1 mb-8"><span class="gradient-text"><i class="fa-solid fa-gear"></i> Panel Admin</span></h1>
        <div id="admin-stats" class="admin-stats mb-8"></div>
        <div class="tabs" id="admin-tabs">
          <div class="tab active" data-tab="users"><i class="fa-solid fa-users"></i> Usuarios</div>
          <div class="tab" data-tab="servers"><i class="fa-solid fa-gamepad"></i> Servidores</div>
          <div class="tab" data-tab="requests"><i class="fa-solid fa-envelope-open-text"></i> Solicitudes</div>
          <div class="tab" data-tab="events"><i class="fa-solid fa-calendar-days"></i> Eventos</div>
          <div class="tab" data-tab="friends"><i class="fa-solid fa-user-group"></i> Perfiles</div>
        </div>
        <div id="admin-content"></div>
      </div>
    </div>`;
  main.classList.add('page-enter');

  document.getElementById('admin-tabs').addEventListener('click', (e) => {
    const tab = e.target.closest('.tab');
    if (!tab) return;
    document.querySelectorAll('#admin-tabs .tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    loadAdminTab(tab.dataset.tab);
  });

  loadStats();
  loadAdminTab('users');
}

async function loadStats() {
  try {
    const r = await fetch('/api/admin/stats');
    const { stats } = await r.json();
    document.getElementById('admin-stats').innerHTML = `
      <div class="card stat-card"><div class="stat-card__number gradient-text">${stats.users}</div><div class="stat-card__label">Usuarios</div></div>
      <div class="card stat-card"><div class="stat-card__number gradient-text">${stats.posts}</div><div class="stat-card__label">Posts</div></div>
      <div class="card stat-card"><div class="stat-card__number gradient-text">${stats.servers}</div><div class="stat-card__label">Servidores</div></div>
      <div class="card stat-card"><div class="stat-card__number gradient-text">${stats.pendingRequests}</div><div class="stat-card__label">Solicitudes</div></div>`;
  } catch {}
}

async function loadAdminTab(tab) {
  const content = document.getElementById('admin-content');
  content.innerHTML = `<div class="loader-spinner" style="margin:40px auto"></div>`;

  if (tab === 'users') {
    try {
      const r = await fetch('/api/admin/users');
      const { users } = await r.json();
      content.innerHTML = `
        <div class="table-wrap mt-6">
          <table class="table">
            <thead><tr><th>ID</th><th>Usuario</th><th>Email</th><th>Roles</th><th>Acciones</th></tr></thead>
            <tbody>${(users || []).map(u => `<tr>
              <td>${u.id}</td><td>${u.username}</td><td>${u.email}</td>
              <td>${(u.roles || []).map(r => `<span class="badge badge--primary" style="margin:2px">${r.name}</span>`).join('')}</td>
              <td><button class="btn btn--sm btn--secondary assign-role-btn" data-uid="${u.id}" data-uname="${u.username}">+ Rol</button></td>
            </tr>`).join('')}</tbody>
          </table>
        </div>`;
      content.querySelectorAll('.assign-role-btn').forEach(btn => {
        btn.addEventListener('click', () => showAssignRole(btn.dataset.uid, btn.dataset.uname));
      });
    } catch { content.innerHTML = '<p class="text-muted">Error cargando usuarios</p>'; }
  } else if (tab === 'requests') {
    try {
      const r = await fetch('/api/servers/requests/list');
      const { requests } = await r.json();
      if (!requests || requests.length === 0) { content.innerHTML = '<p class="text-muted mt-6">Sin solicitudes.</p>'; return; }
      content.innerHTML = requests.map(req => `
        <div class="card mb-4" style="padding:20px">
          <div class="flex-between"><h3>${req.game_name}</h3><span class="badge badge--${req.status === 'pending' ? 'warning' : req.status === 'approved' ? 'success' : 'danger'}">${req.status}</span></div>
          <p class="text-sm text-secondary mt-4">${req.description || ''}</p>
          <p class="text-xs text-muted">por ${req.username} — ${new Date(req.created_at).toLocaleDateString('es-AR')}</p>
          ${req.status === 'pending' ? `<div style="margin-top:12px;display:flex;gap:8px">
            <button class="btn btn--sm btn--primary resolve-btn" data-rid="${req.id}" data-action="approved"><i class="fa-solid fa-check"></i> Aprobar</button>
            <button class="btn btn--sm btn--danger resolve-btn" data-rid="${req.id}" data-action="rejected"><i class="fa-solid fa-xmark"></i> Rechazar</button>
          </div>` : ''}
        </div>`).join('');
      content.querySelectorAll('.resolve-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          await fetch(`/api/servers/requests/${btn.dataset.rid}`, {
            method: 'PUT', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: btn.dataset.action, admin_note: '' })
          });
          showToast('Solicitud actualizada', 'success');
          loadAdminTab('requests');
        });
      });
    } catch { content.innerHTML = '<p class="text-muted">Error</p>'; }
  } else if (tab === 'servers') {
    content.innerHTML = `<button class="btn btn--primary mb-6" id="add-server-btn">+ Crear Servidor</button><div id="admin-servers-list"></div>`;
    document.getElementById('add-server-btn').addEventListener('click', showCreateServer);
    loadAdminServers();
  } else if (tab === 'events') {
    content.innerHTML = `<button class="btn btn--primary mb-6" id="add-event-btn">+ Crear Evento</button><div id="admin-events-list"></div>`;
    document.getElementById('add-event-btn').addEventListener('click', showCreateEvent);
    loadAdminEvents();
  } else if (tab === 'friends') {
    loadFriendsAdmin(content);
  }
}

function showAssignRole(userId, username) {
  openModal(`Asignar Rol a ${username}`,
    `<div style="display:flex;flex-wrap:wrap;gap:8px">${ALL_ROLES.map(r =>
      `<button class="btn btn--secondary btn--sm role-assign-btn" data-role="${r}">${r}</button>`
    ).join('')}</div>`);
  document.querySelectorAll('.role-assign-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      try {
        const r = await fetch(`/api/admin/users/${userId}/roles`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ role_name: btn.dataset.role })
        });
        const data = await r.json();
        if (!r.ok) throw new Error(data.error);
        showToast(`Rol ${btn.dataset.role} asignado`, 'success');
        closeModal();
        loadAdminTab('users');
      } catch (e) { showToast(e.message, 'error'); }
    });
  });
}

function showCreateServer() {
  openModal('Crear Servidor', `
    <form id="create-server-form">
      <div class="form-group"><label class="form-label">Juego *</label><input class="form-input" id="cs-game" required></div>
      <div class="form-group"><label class="form-label">Host *</label><input class="form-input" id="cs-host" required placeholder="192.168.1.1"></div>
      <div class="form-group"><label class="form-label">Puerto</label><input class="form-input" id="cs-port" type="number" placeholder="25565"></div>
      <div class="form-group"><label class="form-label">Descripción</label><textarea class="form-textarea" id="cs-desc"></textarea></div>
      <div class="form-group"><label class="form-label">Pasos para conectarse</label><textarea class="form-textarea" id="cs-steps"></textarea></div>
      <div class="form-group"><label class="form-label">Max jugadores</label><input class="form-input" id="cs-max" type="number" value="10"></div>
      <button type="submit" class="btn btn--primary btn--full">Crear</button>
    </form>`);
  document.getElementById('create-server-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const form = new FormData();
      form.append('game_name', document.getElementById('cs-game').value);
      form.append('connection_host', document.getElementById('cs-host').value);
      form.append('connection_port', document.getElementById('cs-port').value || 0);
      form.append('description', document.getElementById('cs-desc').value);
      form.append('steps_to_connect', document.getElementById('cs-steps').value);
      form.append('max_players', document.getElementById('cs-max').value || 10);
      const r = await fetch('/api/servers', { method: 'POST', body: form });
      if (!r.ok) throw new Error();
      closeModal(); showToast('Servidor creado', 'success'); loadAdminTab('servers');
    } catch { showToast('Error creando servidor', 'error'); }
  });
}

async function loadAdminServers() {
  try {
    const r = await fetch('/api/servers');
    const { servers } = await r.json();
    const list = document.getElementById('admin-servers-list');
    if (!servers?.length) { list.innerHTML = '<p class="text-muted">Sin servidores</p>'; return; }
    list.innerHTML = servers.map(s => `
      <div class="card mb-4 flex-between" style="padding:16px">
        <div><strong>${s.game_name}</strong> — ${s.connection_host}:${s.connection_port}</div>
        <button class="btn btn--danger btn--sm del-srv" data-id="${s.id}"><i class="fa-solid fa-trash"></i></button>
      </div>`).join('');
    list.querySelectorAll('.del-srv').forEach(b => b.addEventListener('click', async () => {
      await fetch(`/api/servers/${b.dataset.id}`, { method: 'DELETE' });
      showToast('Eliminado', 'success'); loadAdminTab('servers');
    }));
  } catch {}
}

function showCreateEvent() {
  openModal('Crear Evento', `
    <form id="create-event-form">
      <div class="form-group"><label class="form-label">Título *</label><input class="form-input" id="ce-title" required></div>
      <div class="form-group"><label class="form-label">Fecha *</label><input class="form-input" id="ce-date" type="date" required></div>
      <div class="form-group"><label class="form-label">Hora</label><input class="form-input" id="ce-time" type="time"></div>
      <div class="form-group"><label class="form-label">Descripción</label><textarea class="form-textarea" id="ce-desc"></textarea></div>
      <div class="form-group" style="display:flex;align-items:center;gap:8px"><input type="checkbox" id="ce-bday"><label for="ce-bday">Es cumpleaños</label></div>
      <button type="submit" class="btn btn--primary btn--full">Crear</button>
    </form>`);
  document.getElementById('create-event-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const r = await fetch('/api/events', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: document.getElementById('ce-title').value,
          event_date: document.getElementById('ce-date').value,
          event_time: document.getElementById('ce-time').value || null,
          description: document.getElementById('ce-desc').value,
          is_birthday: document.getElementById('ce-bday').checked
        })
      });
      if (!r.ok) throw new Error();
      closeModal(); showToast('Evento creado', 'success'); loadAdminTab('events');
    } catch { showToast('Error', 'error'); }
  });
}

async function loadAdminEvents() {
  try {
    const r = await fetch('/api/events');
    const { events } = await r.json();
    const list = document.getElementById('admin-events-list');
    if (!events?.length) { list.innerHTML = '<p class="text-muted">Sin eventos</p>'; return; }
    list.innerHTML = events.map(e => `
      <div class="card mb-4 flex-between" style="padding:16px">
        <div>${e.is_birthday ? '<i class="fa-solid fa-cake-candles"></i>' : '<i class="fa-solid fa-calendar-days"></i>'} <strong>${e.title}</strong> — ${e.event_date}</div>
        <button class="btn btn--danger btn--sm del-evt" data-id="${e.id}"><i class="fa-solid fa-trash"></i></button>
      </div>`).join('');
    list.querySelectorAll('.del-evt').forEach(b => b.addEventListener('click', async () => {
      await fetch(`/api/events/${b.dataset.id}`, { method: 'DELETE' });
      showToast('Eliminado', 'success'); loadAdminTab('events');
    }));
  } catch {}
}

async function loadFriendsAdmin(content) {
  try {
    const r = await fetch('/api/users/friends/all');
    const { profiles } = await r.json();
    content.innerHTML = (profiles || []).map(p => `
      <div class="card mb-4" style="padding:20px">
        <div class="flex-between mb-4"><h3>${p.display_name}</h3><span class="badge badge--cyan">${p.role_name}</span></div>
        <p class="text-sm text-secondary">${p.short_description || 'Sin descripción'}</p>
        <button class="btn btn--sm btn--secondary mt-4 edit-friend" data-role="${p.role_name}"><i class="fa-solid fa-pen"></i> Editar</button>
      </div>`).join('');
    content.querySelectorAll('.edit-friend').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = profiles.find(pr => pr.role_name === btn.dataset.role);
        openModal(`Editar ${p.display_name}`, `
          <form id="edit-friend-form">
            <div class="form-group"><label class="form-label">Nombre</label><input class="form-input" id="ef-name" value="${p.display_name}"></div>
            <div class="form-group"><label class="form-label">Descripción corta</label><input class="form-input" id="ef-desc" value="${p.short_description || ''}"></div>
            <div class="form-group"><label class="form-label">Bio completa</label><textarea class="form-textarea" id="ef-bio">${p.full_bio || ''}</textarea></div>
            <div class="form-group"><label class="form-label">Juego favorito</label><input class="form-input" id="ef-game" value="${p.favorite_game || ''}"></div>
            <div class="form-group"><label class="form-label">Canción favorita</label><input class="form-input" id="ef-song" value="${p.favorite_song || ''}"></div>
            <div class="form-group"><label class="form-label">Fun fact</label><input class="form-input" id="ef-fact" value="${p.fun_fact || ''}"></div>
            <div class="form-group"><label class="form-label">Imagen de Pose</label><input type="file" class="form-input" id="ef-pose" accept="image/*"></div>
            <button type="submit" class="btn btn--primary btn--full">Guardar</button>
          </form>`);
        document.getElementById('edit-friend-form').addEventListener('submit', async (e) => {
          e.preventDefault();
          const form = new FormData();
          form.append('display_name', document.getElementById('ef-name').value);
          form.append('short_description', document.getElementById('ef-desc').value);
          form.append('full_bio', document.getElementById('ef-bio').value);
          form.append('favorite_game', document.getElementById('ef-game').value);
          form.append('favorite_song', document.getElementById('ef-song').value);
          form.append('fun_fact', document.getElementById('ef-fact').value);
          const poseImg = document.getElementById('ef-pose').files[0];
          if (poseImg) form.append('pose_image', poseImg);

          await fetch(`/api/admin/friends/${p.role_name}`, {
            method: 'PUT',
            body: form
          });
          closeModal(); showToast('Perfil actualizado', 'success'); loadFriendsAdmin(content);
        });
      });
    });
  } catch { content.innerHTML = '<p class="text-muted">Error</p>'; }
}
