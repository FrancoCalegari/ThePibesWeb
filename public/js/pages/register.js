/** ThePibes — Register Page */
import { setUser } from '../store.js';
import { showToast } from '../components/toast.js';

export function renderRegister() {
  const main = document.getElementById('main-content');
  main.innerHTML = `
    <div class="auth-page">
      <div class="card card--glass auth-card">
        <h1 class="auth-card__title"><span class="gradient-text">Crear Cuenta</span></h1>
        <form id="register-form">
          <div class="form-group">
            <label class="form-label" for="reg-username">Nombre de usuario *</label>
            <input type="text" id="reg-username" class="form-input" placeholder="Tu apodo" required minlength="3">
          </div>
          <div class="form-group">
            <label class="form-label" for="reg-email">Email *</label>
            <input type="email" id="reg-email" class="form-input" placeholder="tu@email.com" required>
          </div>
          <div class="form-group">
            <label class="form-label" for="reg-password">Contraseña *</label>
            <input type="password" id="reg-password" class="form-input" placeholder="Mínimo 6 caracteres" required minlength="6">
          </div>
          <div class="form-group">
            <label class="form-label" for="reg-avatar">Foto de perfil (opcional)</label>
            <input type="file" id="reg-avatar" class="form-input" accept="image/*">
          </div>
          <button type="submit" class="btn btn--primary btn--full btn--lg" id="reg-submit">Crear Cuenta</button>
        </form>
        <div class="auth-card__footer">
          ¿Ya tenés cuenta? <a href="/login" data-link>Ingresá</a>
        </div>
      </div>
    </div>`;
  main.classList.add('page-enter');

  document.getElementById('register-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('reg-submit');
    btn.disabled = true;
    btn.textContent = 'Creando...';

    try {
      const form = new FormData();
      form.append('username', document.getElementById('reg-username').value);
      form.append('email', document.getElementById('reg-email').value);
      form.append('password', document.getElementById('reg-password').value);
      const avatarFile = document.getElementById('reg-avatar').files[0];
      if (avatarFile) form.append('avatar', avatarFile);

      const res = await fetch('/api/auth/register', { method: 'POST', body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setUser(data.user);
      showToast('¡Cuenta creada! Bienvenido 🎉', 'success');
      window.history.pushState({}, '', '/');
      window.dispatchEvent(new PopStateEvent('popstate'));
    } catch (err) {
      showToast(err.message || 'Error al registrarse', 'error');
      btn.disabled = false;
      btn.textContent = 'Crear Cuenta';
    }
  });
}
