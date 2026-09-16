const gallery = document.querySelector('[data-gallery]');
if (gallery) {
  const thumbnails = [...gallery.querySelectorAll('.gallery-thumbs a')];
  const mainLink = gallery.querySelector('.gallery-main-link');
  const mainImage = gallery.querySelector('#foto-principal');
  const dialog = gallery.querySelector('dialog');
  const largeImage = gallery.querySelector('#foto-ampliada');
  let current = 0;
  let opener;
  gallery.querySelector('.gallery-controls').hidden = false;

  function show(index, scroll = false) {
    current = (index + thumbnails.length) % thumbnails.length;
    const selected = thumbnails[current];
    const alt = selected.querySelector('img').alt;
    mainImage.src = selected.href;
    mainImage.alt = alt;
    mainLink.href = selected.href;
    if (dialog.open) { largeImage.src = selected.href; largeImage.alt = alt; }
    thumbnails.forEach((thumbnail, i) => thumbnail.setAttribute('aria-current', String(i === current)));
    const counter = `${current + 1} / ${thumbnails.length}`;
    gallery.querySelector('.gallery-count').textContent = counter;
    gallery.querySelector('.lightbox-count').textContent = `Foto ${counter}`;
    if (scroll) {
      const strip = gallery.querySelector('.gallery-thumbs');
      strip.scrollLeft = selected.offsetLeft - strip.offsetLeft - strip.clientWidth / 2 + selected.clientWidth / 2;
    }
  }
  function open(event) {
    if (typeof dialog.showModal !== 'function') return;
    event.preventDefault();
    opener = event.currentTarget;
    dialog.showModal();
    document.body.classList.add('modal-open');
    show(current);
  }
  mainLink.addEventListener('click', open);
  gallery.querySelector('[data-expand]').addEventListener('click', open);
  thumbnails.forEach((thumbnail, i) => thumbnail.addEventListener('click', event => {
    event.preventDefault(); show(i);
  }));
  gallery.querySelectorAll('[data-move]').forEach(button => button.addEventListener('click', () => show(current + Number(button.dataset.move), true)));
  gallery.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    document.body.classList.remove('modal-open');
    opener?.focus();
  });
  gallery.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault(); show(current + (event.key === 'ArrowLeft' ? -1 : 1), true);
    }
  });
  for (const surface of gallery.querySelectorAll('.gallery-stage, .lightbox-stage')) {
    let start = null;
    surface.addEventListener('touchstart', event => {
      const touch = event.touches[0]; start = { x: touch.clientX, y: touch.clientY };
    }, { passive: true });
    surface.addEventListener('touchend', event => {
      if (!start) return;
      const touch = event.changedTouches[0];
      const dx = touch.clientX - start.x;
      const dy = touch.clientY - start.y;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(current + (dx < 0 ? 1 : -1), true);
      start = null;
    }, { passive: true });
    surface.addEventListener('touchcancel', () => { start = null; });
  }
}
