const header = document.querySelector('.site-header');
const nav = header.querySelector('nav');
const toggle = header.querySelector('.menu-toggle');
const social = header.querySelector('.social-links');
const links = [...nav.querySelectorAll('a')];

function setOpen(open) {
  toggle.setAttribute('aria-expanded', String(open));
  nav.inert = header.classList.contains('compact') && !open;
}

function fitNavigation() {
  const gap = parseFloat(getComputedStyle(nav).columnGap);
  const linksWidth = links.reduce((sum, link) => sum + link.getBoundingClientRect().width, 0);
  const available = header.getBoundingClientRect().width - social.getBoundingClientRect().width
    - parseFloat(getComputedStyle(header).columnGap);
  const compact = linksWidth + gap * (links.length - 1) > available;
  if (compact === header.classList.contains('compact')) return;
  const focused = document.activeElement;
  header.classList.toggle('compact', compact);
  setOpen(false);
  if (compact && nav.contains(focused)) toggle.focus();
  if (!compact && focused === toggle) (nav.querySelector('[aria-current="page"]') || links[0]).focus();
}

toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
header.addEventListener('keydown', event => {
  if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
    setOpen(false);
    toggle.focus();
  }
});
document.addEventListener('click', event => {
  if (!header.contains(event.target)) setOpen(false);
});
header.addEventListener('focusout', event => {
  if (!header.contains(event.relatedTarget)) setOpen(false);
});

fitNavigation();
const observer = new ResizeObserver(fitNavigation);
observer.observe(header);
observer.observe(social);
links.forEach(link => observer.observe(link));
