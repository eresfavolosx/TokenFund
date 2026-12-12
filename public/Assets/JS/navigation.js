(() => {
  const menu = document.querySelector('.fund-menu');
  const nav = document.getElementById('fund-sections');
  const mobile = window.matchMedia('(max-width: 1050px)');
  const setOpen = open => menu.setAttribute('aria-expanded', String(open));
  menu.hidden = false;
  menu.addEventListener('click', () => setOpen(menu.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', event => {
    if (event.target.closest('a')) setOpen(false);
  });
  menu.closest('header').addEventListener('keydown', event => {
    if (event.key === 'Escape' && mobile.matches && menu.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      menu.focus();
    }
  });
  mobile.addEventListener('change', () => setOpen(false));
})();
