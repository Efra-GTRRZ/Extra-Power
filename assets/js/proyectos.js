(() => {
  const gallery = document.querySelector('.proyectos-grid');
  const dialog = document.querySelector('#proyecto-detalle');
  const title = document.querySelector('#proyecto-titulo');
  const screenshot = dialog.querySelector('.portfolio-shot');
  const visit = dialog.querySelector('.portfolio-visit');
  const close = dialog.querySelector('.portfolio-close');
  let lastTrigger = null;
  let downOnBackdrop = false;
  gallery.addEventListener('click', (event) => {
    const trigger = event.target.closest('.project-window');
    if (!trigger || dialog.open) return;
    title.textContent = trigger.dataset.name;
    screenshot.alt = 'Captura completa de ' + trigger.dataset.name;
    screenshot.src = trigger.querySelector('img').getAttribute('src');
    visit.href = trigger.dataset.url;
    visit.setAttribute('aria-label', 'Visitar ' + trigger.dataset.name);
    lastTrigger = trigger;
    dialog.showModal();
    close.focus({ preventScroll: true });
  });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('pointerdown', (event) => { downOnBackdrop = event.target === dialog; });
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog && downOnBackdrop) dialog.close();
    downOnBackdrop = false;
  });
  dialog.addEventListener('close', () => {
    lastTrigger?.focus({ preventScroll: true });
    screenshot.removeAttribute('src');
    visit.removeAttribute('href');
  });
})();
