/** ThePibes — Servers Page */
import { isLoggedIn } from '../store.js';
import { showToast } from '../components/toast.js';
import { openModal, closeModal } from '../components/modal.js';

export function renderServers() {
  const main = document.getElementById('main-content');
  main.innerHTML = `
    <div class="pt-nav py-section">
      <div class="container">
        <div class="forum-header">
          <div><span class="section-tag">Gaming</span><h1 class="text-h1"><i class="fa-solid fa-gamepad"></i> Servidores de Juegos</h1></div>
          ${isLoggedIn() ? `<button class="btn btn--secondary" id="request-server-btn">Solicitar Servidor</button>` : ''}
        </div>
        <div class="grid grid-3" id="servers-grid">
          <div class="empty-state" style="grid-column:1/-1"><div class="loader-spinner" style="margin:0 auto"></div></div>
        </div>
      </div>
    </div>`;
  main.classList.add('page-enter');
  loadServers();

  document.getElementById('request-server-btn')?.addEventListener('click', () => {
    openModal('Solicitar Servidor', `
      <form id="request-form">
        <div class="form-group"><label class="form-label">Nombre del juego *</label><input type="text" class="form-input" id="req-game" required></div>
        <div class="form-group"><label class="form-label">Descripción</label><textarea class="form-textarea" id="req-desc" placeholder="¿De qué se trata?"></textarea></div>
        <div class="form-group"><label class="form-label">Razón</label><textarea class="form-textarea" id="req-reason" placeholder="¿Por qué queres este server?"></textarea></div>
        <button type="submit" class="btn btn--primary btn--full">Enviar Solicitud</button>
      </form>
    `);
    document.getElementById('request-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const r = await fetch('/api/servers/requests', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            game_name: document.getElementById('req-game').value,
            description: document.getElementById('req-desc').value,
            reason: document.getElementById('req-reason').value
          })
        });
        if (!r.ok) throw new Error();
        closeModal();
        showToast('Solicitud enviada', 'success');
      } catch { showToast('Error enviando solicitud', 'error'); }
    });
  });
}

async function loadServers() {
  const grid = document.getElementById('servers-grid');
  try {
    const res = await fetch('/api/servers');
    const { servers } = await res.json();
    if (!servers || servers.length === 0) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><div class="empty-state__title">No hay servidores</div><p class="text-sm">Pedí que creen uno <i class="fa-solid fa-gamepad"></i></p></div>`;
      return;
    }
    grid.innerHTML = servers.map(s => `
      <div class="card server-card" data-id="${s.id}" style="cursor:pointer">
        <div class="card__header">
          <div style="display:flex;align-items:center;gap:12px">
            ${s.game_icon ? `<img src="${s.game_icon}" class="server-card__icon" alt="">` : `<div class="server-card__icon" style="display:flex;align-items:center;justify-content:center;font-size:1.5rem"><i class="fa-solid fa-server"></i></div>`}
            <div>
              <div class="server-card__game">${s.game_name}</div>
              <div class="server-card__connection">${s.connection_host}${s.connection_port ? ':' + s.connection_port : ''}</div>
            </div>
          </div>
          <div class="server-card__status"></div>
        </div>
        <div class="card__body text-sm">${s.description || ''}</div>
        <div class="card__footer">
          <span class="server-card__players"><i class="fa-solid fa-users"></i> ${s.current_players}/${s.max_players}</span>
          <span class="badge badge--success">Online</span>
        </div>
      </div>`).join('');

    // Click for details
    grid.querySelectorAll('.server-card').forEach(card => {
      card.addEventListener('click', () => showServerDetail(servers.find(s => s.id == card.dataset.id)));
    });
  } catch { grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><div class="empty-state__title">Error cargando servidores</div></div>`; }
}

function showServerDetail(s) {
  if (!s) return;
  const added = new Date(s.added_at).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' });
  openModal(s.game_name, `
    <div style="display:flex;align-items:center;gap:16px;margin-bottom:20px">
      ${s.game_icon ? `<img src="${s.game_icon}" style="width:64px;height:64px;border-radius:12px;object-fit:cover">` : ''}
      <div>
        <div style="font-family:var(--font-display);font-size:1.3rem;font-weight:700">${s.game_name}</div>
        <div style="font-family:monospace;color:var(--secondary)">${s.connection_host}${s.connection_port ? ':' + s.connection_port : ''}</div>
      </div>
    </div>
    <div class="divider"></div>
    ${s.description ? `<p style="margin-bottom:16px">${s.description}</p>` : ''}
    ${s.steps_to_connect ? `<div class="card mb-4" style="padding:16px"><h4 class="text-h3 mb-4">📋 Pasos para conectarse</h4><div class="text-sm">${s.steps_to_connect.replace(/\n/g, '<br>')}</div></div>` : ''}
    ${s.connection_extra ? `<p class="text-sm text-secondary"><strong>Info extra:</strong> ${s.connection_extra}</p>` : ''}
    <div class="grid grid-3 mt-6" style="text-align:center">
      <div class="card" style="padding:12px"><div style="font-size:1.5rem;font-weight:800">${s.current_players}</div><div class="text-xs text-muted">Jugadores</div></div>
      <div class="card" style="padding:12px"><div style="font-size:1.5rem;font-weight:800">${s.max_players}</div><div class="text-xs text-muted">Máximo</div></div>
      <div class="card" style="padding:12px"><div class="text-xs text-muted">Añadido</div><div class="text-sm">${added}</div></div>
    </div>
  `);
}
