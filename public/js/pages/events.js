/** ThePibes — Events Page */
export function renderEvents() {
  const main = document.getElementById('main-content');
  main.innerHTML = `
    <div class="pt-nav py-section">
      <div class="container container--md">
        <span class="section-tag">Calendario</span>
        <h1 class="text-h1 mb-8"><i class="fa-solid fa-calendar-days"></i> Eventos y Cumpleaños</h1>
        <div id="events-list">
          <div class="loader-spinner" style="margin:40px auto"></div>
        </div>
      </div>
    </div>`;
  main.classList.add('page-enter');
  loadEvents();
}

async function loadEvents() {
  const container = document.getElementById('events-list');
  try {
    const res = await fetch('/api/events');
    const { events } = await res.json();
    if (!events || events.length === 0) {
      container.innerHTML = `<div class="empty-state"><div class="empty-state__title">No hay eventos programados</div><p class="text-sm">Los admins pueden crear eventos desde el panel.</p></div>`;
      return;
    }

    // Split into upcoming and past
    const now = new Date();
    const upcoming = events.filter(e => new Date(e.event_date) >= now);
    const past = events.filter(e => new Date(e.event_date) < now);

    let html = '';
    if (upcoming.length > 0) {
      html += `<h2 class="text-h2 mb-6">🔜 Próximos</h2>`;
      html += upcoming.map(e => renderEventCard(e)).join('');
    }
    if (past.length > 0) {
      html += `<div class="divider"></div><h2 class="text-h2 mb-6 text-muted">📁 Pasados</h2>`;
      html += past.map(e => renderEventCard(e, true)).join('');
    }
    container.innerHTML = html;
  } catch {
    container.innerHTML = `<div class="empty-state"><div class="empty-state__title">Error cargando eventos</div></div>`;
  }
}

function renderEventCard(e, isPast = false) {
  const d = new Date(e.event_date);
  const months = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
  return `
    <div class="card event-card${e.is_birthday ? ' event-card--birthday' : ''}" style="margin-bottom:16px;${isPast ? 'opacity:.6' : ''}">
      <div class="event-card__date-block">
        <div class="event-card__day">${d.getDate()}</div>
        <div class="event-card__month">${months[d.getMonth()]}</div>
      </div>
      <div>
        <div class="event-card__title">${e.is_birthday ? '<i class="fa-solid fa-cake-candles" style="color:var(--warning)"></i> ' : ''}${e.title}</div>
        <p class="text-sm text-secondary" style="margin-top:4px">${e.description || ''}</p>
        ${e.event_time ? `<span class="text-xs text-muted"><i class="fa-regular fa-clock"></i> ${e.event_time}</span>` : ''}
        <span class="text-xs text-muted" style="margin-left:8px">por ${e.username}</span>
      </div>
    </div>`;
}
