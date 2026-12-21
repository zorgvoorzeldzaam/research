// ===== LANGUAGE TOGGLE =====
function setLanguage(lang) {
  document.documentElement.setAttribute('lang', lang);
  try { localStorage.setItem('zorgvoorzeldzaam-lang', lang); } catch (e) {}
  document.querySelectorAll('.lang-switch button').forEach(btn => {
    const on = btn.dataset.lang === lang;
    btn.classList.toggle('active', on);
    btn.setAttribute('aria-pressed', on);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  let saved = 'en';
  try { saved = localStorage.getItem('zorgvoorzeldzaam-lang') || 'en'; } catch (e) {}
  setLanguage(saved);
  document.querySelectorAll('.lang-switch button').forEach(btn =>
    btn.addEventListener('click', () => setLanguage(btn.dataset.lang)));

  // Mobile menu
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      const open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open);
    });
    links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      links.classList.remove('open');
      toggle.setAttribute('aria-expanded', false);
    }));
  }
});

// ===== NAVBAR SHADOW ON SCROLL =====
window.addEventListener('scroll', () => {
  const navbar = document.querySelector('.navbar');
  if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 10);
});

// ===== HIDE PAST EVENTS =====
document.addEventListener('DOMContentLoaded', () => {
  const list = document.getElementById('upcoming-events');
  if (!list) return;
  const now = new Date();
  list.querySelectorAll('[data-end]').forEach(card => {
    if (new Date(card.dataset.end) < now) card.remove();
  });
  if (!list.querySelector('.event-card')) list.classList.add('is-empty');
});

// ===== SEMINAR SERIES: NEXT SESSION (first Wednesday, 15:00-16:00 Amsterdam) =====
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-series-start]').forEach(card => {
    const [sy, sm] = card.dataset.seriesStart.split('-').map(Number);
    const [ey, em] = card.dataset.seriesEnd.split('-').map(Number);
    const now = new Date();
    let y = sy, m = sm;
    while (y < ey || (y === ey && m <= em)) {
      // first Wednesday of month m
      const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
      const day = 1 + ((3 - first + 7) % 7);
      // Amsterdam offset: summer time (UTC+2) roughly April-October, else UTC+1
      const offset = (m >= 4 && m <= 10) ? 2 : 1;
      const start = new Date(Date.UTC(y, m - 1, day, 15 - offset));
      const end = new Date(Date.UTC(y, m - 1, day, 16 - offset));
      if (end > now) {
        const opts = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Amsterdam' };
        card.querySelector('.next-en').textContent = start.toLocaleDateString('en-GB', opts) + ', 3:00 to 4:00 pm';
        card.querySelector('.next-nl').textContent = start.toLocaleDateString('nl-NL', opts) + ', 15.00 tot 16.00 uur';
        card.querySelector('.next-session').hidden = false;
        return;
      }
      m++; if (m > 12) { m = 1; y++; }
    }
    const list = card.closest('.event-list');
    card.remove(); // series finished
    if (list && !list.querySelector('.event-card')) list.classList.add('is-empty');
  });
});
