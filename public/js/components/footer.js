/** ThePibes — Footer Component */
export function renderFooter() {
  document.getElementById('footer-container').innerHTML = `
    <footer class="glass-light" style="margin-top:var(--s12);padding:var(--s8) var(--s7);text-align:center">
      <div class="glow-line mb-6"></div>
      <p class="text-sm text-muted">© ${new Date().getFullYear()} <span class="gradient-text" style="font-weight:700">ThePibes</span> — El foro del grupo</p>
      <p class="text-xs text-muted" style="margin-top:8px">Hecho con 💜 por Los Pibes</p>
    </footer>`;
}
