(() => {
  const toggle = document.getElementById('nav-toggle');
  const nav = toggle.closest('nav');
  const menu = document.createElement('div');
  menu.id = 'mobile-links';
  menu.className = 'md:hidden';
  for (const link of toggle.previousElementSibling.querySelectorAll('a')) {
    const item = link.cloneNode(true);
    item.style.cssText = 'display:block;padding:12px';
    menu.append(item);
  }
  nav.append(menu);
  function show(open) {
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    toggle.textContent = open ? '\u00d7' : '\u2630';
  }
  show(false);
  window.matchMedia('(min-width: 768px)').addEventListener('change', () => show(false));
  window.addEventListener('pageshow', () => show(false));
  document.addEventListener('focusin', e => {
    if (!menu.hidden && !nav.contains(e.target)) show(false);
  });
  toggle.onclick = () => show(menu.hidden);
  document.addEventListener('click', e => {
    if (!nav.contains(e.target) || e.target.closest('a')) show(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !menu.hidden) {
      show(false);
      toggle.focus();
    }
  });
})();
