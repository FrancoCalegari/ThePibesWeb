/** ThePibes — Profile Page */
export function renderProfile(roleName) {
  const main = document.getElementById('main-content');
  main.innerHTML = `<div class="pt-nav py-section container"><div class="loader-spinner" style="margin:40px auto"></div></div>`;
  loadProfile(roleName);
}

async function loadProfile(role) {
  const main = document.getElementById('main-content');
  try {
    const res = await fetch(`/api/users/friend/${role}`);
    if (!res.ok) throw new Error();
    const { profile } = await res.json();
    const u = profile.linkedUser;
    const socials = [];
    if (u) {
      if (u.instagram) socials.push({ icon: '<i class="fa-brands fa-instagram"></i>', label: 'Instagram', value: u.instagram, url: `https://instagram.com/${u.instagram}` });
      if (u.discord) socials.push({ icon: '<i class="fa-brands fa-discord"></i>', label: 'Discord', value: u.discord });
      if (u.spotify) socials.push({ icon: '<i class="fa-brands fa-spotify"></i>', label: 'Spotify', value: u.spotify });
      if (u.steam) socials.push({ icon: '<i class="fa-brands fa-steam"></i>', label: 'Steam', value: u.steam });
      if (u.github) socials.push({ icon: '<i class="fa-brands fa-github"></i>', label: 'GitHub', value: u.github, url: `https://github.com/${u.github}` });
      if (u.linkedin) socials.push({ icon: '<i class="fa-brands fa-linkedin"></i>', label: 'LinkedIn', value: u.linkedin });
      if (u.facebook) socials.push({ icon: '<i class="fa-brands fa-facebook"></i>', label: 'Facebook', value: u.facebook });
    }

    main.innerHTML = `
      <div class="page-enter">
        <div class="profile-header">
          <div class="profile-header__avatar avatar avatar--xl" style="width:140px;height:140px;display:flex;align-items:center;justify-content:center;font-size:4rem;background:linear-gradient(135deg,var(--primary-dark),var(--bg-3))">
            ${u?.profile_photo ? `<img src="/api/files/${u.profile_photo}" style="width:100%;height:100%;border-radius:50%;object-fit:cover">` : profile.display_name[0]}
          </div>
          <h1 class="profile-header__name gradient-text">${profile.display_name}</h1>
          <p class="profile-header__bio">${profile.short_description || ''}</p>
          ${socials.length > 0 ? `
            <div class="profile-socials">
              ${socials.map(s => `<a href="${s.url || '#'}" target="_blank" class="social-link">${s.icon} ${s.label}: ${s.value}</a>`).join('')}
            </div>` : ''}
        </div>
        <div class="container container--md">
          <div class="divider"></div>
          ${profile.full_bio ? `<div class="card mb-6"><div class="card__header"><h3 class="card__title">Biografía</h3></div><div class="card__body">${profile.full_bio}</div></div>` : ''}
          <div class="grid grid-2" style="gap:16px">
            ${profile.favorite_game ? `<div class="card"><div class="card__header"><h3 class="card__title"><i class="fa-solid fa-gamepad"></i> Juego Favorito</h3></div><div class="card__body">${profile.favorite_game}</div></div>` : ''}
            ${profile.favorite_song ? `<div class="card"><div class="card__header"><h3 class="card__title"><i class="fa-solid fa-music"></i> Canción Favorita</h3></div><div class="card__body">${profile.favorite_song}</div></div>` : ''}
          </div>
          ${profile.fun_fact ? `<div class="card mt-6"><div class="card__header"><h3 class="card__title"><i class="fa-solid fa-lightbulb"></i> Fun Fact</h3></div><div class="card__body">${profile.fun_fact}</div></div>` : ''}
          <div class="text-center mt-8">
            <a href="/" class="btn btn--secondary" data-link>← Volver al inicio</a>
          </div>
        </div>
      </div>`;
  } catch {
    main.innerHTML = `<div class="pt-nav py-section container text-center"><h2>Perfil no encontrado</h2><a href="/" class="btn btn--primary mt-6" data-link>Volver</a></div>`;
  }
}
