const root = document.documentElement;
const theme = document.getElementById('themeToggle');
function syncTheme() {
  const dark = root.dataset.theme === 'dark';
  theme.setAttribute('aria-label', 'Switch to ' + (dark ? 'light' : 'dark') + ' theme');
  document.querySelector('meta[name="theme-color"]').content = dark ? '#10111a' : '#f8f9fc';
}
syncTheme();
theme.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
  syncTheme();
});
const menu = document.getElementById('menuToggle');
const nav = document.getElementById('navigation');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { setMenu(false); menu.focus(); }
});
const desktop = matchMedia('(min-width: 861px)');
desktop.addEventListener('change', e => { if (e.matches) setMenu(false); });
const links = [...nav.querySelectorAll('a')];
const sections = [...document.querySelectorAll('main section[id]')];
function activeSection() {
  let current = '';
  for (const section of sections) if (section.getBoundingClientRect().top <= 150) current = section.id;
  for (const link of links) {
    if (link.hash === '#' + current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
let ticking = false;
window.addEventListener('scroll', () => {
  if (!ticking) requestAnimationFrame(() => { activeSection(); ticking = false; });
  ticking = true;
}, { passive: true });
activeSection();
document.getElementById('year').textContent = new Date().getFullYear();
const form = document.getElementById('contactForm');
const status = document.getElementById('formStatus');
const submit = form.querySelector('button[type="submit"]');
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (!form.reportValidity() || submit.disabled) return;
  submit.disabled = true;
  status.textContent = 'Sending…';
  status.dataset.state = 'pending';
  try {
    const result = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
    if (!result.ok) throw new Error('Submission failed');
    form.reset();
    status.textContent = 'Thanks for reaching out! Your message was sent.';
    status.dataset.state = 'success';
  } catch {
    status.textContent = 'Unable to send right now. Please try again or use the email link.';
    status.dataset.state = 'error';
  } finally { submit.disabled = false; }
});
