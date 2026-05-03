/** ThePibes — Modal Component */
export function openModal(title, bodyHTML, footerHTML = '') {
  const container = document.getElementById('modal-container');
  container.innerHTML = `
    <div class="modal-overlay visible" id="modal-overlay">
      <div class="modal">
        <div class="modal__header">
          <h3 class="modal__title">${title}</h3>
          <button class="modal__close" onclick="document.getElementById('modal-overlay').classList.remove('visible');setTimeout(()=>document.getElementById('modal-container').innerHTML='',300)">&times;</button>
        </div>
        <div class="modal__body">${bodyHTML}</div>
        ${footerHTML ? `<div class="modal__footer">${footerHTML}</div>` : ''}
      </div>
    </div>`;
}

export function closeModal() {
  const overlay = document.getElementById('modal-overlay');
  if (overlay) {
    overlay.classList.remove('visible');
    setTimeout(() => {
      document.getElementById('modal-container').innerHTML = '';
    }, 300);
  }
}
