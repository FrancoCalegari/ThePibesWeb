/** ThePibes — Login Page */
import { setUser } from '../store.js';
import { showToast } from '../components/toast.js';

export function renderLogin() {
  const main = document.getElementById('main-content');
  main.innerHTML = `
    <div class="auth-page">
      <div class="card card--glass auth-card">
        <h1 class="auth-card__title"><span class="gradient-text">Iniciar Sesión</span></h1>
        <form id="login-form">
          <div class="form-group">
            <label class="form-label" for="login-email">Email</label>
            <input type="email" id="login-email" class="form-input" placeholder="tu@email.com" required>
          </div>
          <div class="form-group">
            <label class="form-label" for="login-password">Contraseña</label>
            <input type="password" id="login-password" class="form-input" placeholder="••••••••" required>
          </div>
          <button type="submit" class="btn btn--primary btn--full btn--lg" id="login-submit">Ingresar</button>
        </form>
        <div class="auth-card__footer">
          ¿No tenés cuenta? <a href="/register" data-link>Registrate</a>
        </div>
      </div>
    </div>`;
  main.classList.add('page-enter');

  document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('login-submit');
    btn.disabled = true;
    btn.textContent = 'Ingresando...';

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: document.getElementById('login-email').value,
          password: document.getElementById('login-password').value
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setUser(data.user);
      showToast(`¡Bienvenido, ${data.user.username}!`, 'success');
      window.history.pushState({}, '', '/');
      window.dispatchEvent(new PopStateEvent('popstate'));
    } catch (err) {
      showToast(err.message || 'Error al iniciar sesión', 'error');
      btn.disabled = false;
      btn.textContent = 'Ingresar';
    }
  });
}
