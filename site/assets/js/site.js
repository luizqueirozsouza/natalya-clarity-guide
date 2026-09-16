// Aprimoramento progressivo: links, conteúdo e FAQ funcionam sem JavaScript.
const menuButton = document.querySelector('.menu-toggle');
const menu = document.querySelector('#navegacao');
if (menuButton && menu) {
  document.documentElement.classList.add('js-menu');
  menuButton.hidden = false;
  const mobile = window.matchMedia('(max-width: 1100px)');
  const setMenu = (open, restoreFocus = false) => {
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.innerHTML = open ? 'Fechar <span aria-hidden="true">×</span>' : 'Menu <span aria-hidden="true">☰</span>';
    menu.classList.toggle('is-open', open);
    document.body.classList.toggle('modal-open', open);
    if (restoreFocus) menuButton.focus();
  };
  menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', event => {
    if (menuButton.getAttribute('aria-expanded') !== 'true') return;
    if (event.key === 'Escape') setMenu(false, true);
    if (event.key === 'Tab') {
      const links = [...menu.querySelectorAll('a[href]')];
      const last = links.at(-1);
      if (event.shiftKey && document.activeElement === menuButton) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); menuButton.focus(); }
    }
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('.site-header') && menu.classList.contains('is-open')) setMenu(false);
  });
  mobile.addEventListener('change', () => setMenu(false));
}
