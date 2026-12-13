// =========================================================
// Marat Martypasha | Portfolio scripts
// =========================================================

const CONTACT_EMAIL = 'maratmartypasha@gmail.com';

// ---------- Mobile navigation ----------
const burger = document.querySelector('.burger');
const menu = document.getElementById('menu');

if (burger && menu) {
  const setOpen = (open) => {
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };

  burger.addEventListener('click', () => setOpen(!menu.classList.contains('open')));

  // Close the menu after choosing a link, pressing Escape or clicking outside it
  menu.addEventListener('click', (event) => {
    if (event.target.closest('a')) setOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.classList.contains('open')) {
      setOpen(false);
      burger.focus();
    }
  });
  document.addEventListener('click', (event) => {
    if (menu.classList.contains('open') && !event.target.closest('.nav-in')) setOpen(false);
  });
}

// ---------- Current year in the footer ----------
document.querySelectorAll('[data-year]').forEach((el) => {
  el.textContent = new Date().getFullYear();
});

// ---------- Hero query card ----------
// The query plays once when the page loads (pure CSS). The Run button replays it.
const query = document.querySelector('.query');
const runButton = document.querySelector('.query-run');

if (query && runButton) {
  runButton.addEventListener('click', () => {
    query.classList.remove('play');
    void query.offsetWidth; // forces the browser to restart the animation
    query.classList.add('play');
  });
}

// ---------- Project filter ----------
const filterBar = document.querySelector('.filters');

if (filterBar) {
  const buttons = [...filterBar.querySelectorAll('button[data-filter]')];
  const cards = [...document.querySelectorAll('.projects-grid [data-cat]')];
  const empty = document.querySelector('.filter-empty');
  const inCategory = (card, filter) => filter === 'all' || card.dataset.cat.split(' ').includes(filter);

  // Count the projects in each category
  buttons.forEach((button) => {
    const count = button.querySelector('.count');
    if (count) count.textContent = cards.filter((card) => inCategory(card, button.dataset.filter)).length;
  });

  const applyFilter = (filter) => {
    let shown = 0;
    buttons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.filter === filter)));
    cards.forEach((card) => {
      const match = inCategory(card, filter);
      card.hidden = !match;
      if (match) shown += 1;
    });
    if (empty) empty.hidden = shown > 0;
  };

  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      const filter = button.dataset.filter;
      applyFilter(filter);
      // Keep the chosen filter in the address, so a link like projects.html#data opens it directly
      try {
        history.replaceState(null, '', filter === 'all' ? location.pathname : `#${filter}`);
      } catch (error) {
        /* some browsers block this on local files; the filter still works */
      }
    });
  });

  const fromAddress = location.hash.slice(1);
  if (buttons.some((button) => button.dataset.filter === fromAddress)) applyFilter(fromAddress);
}

// ---------- Contact form (Formspree) ----------
const form = document.getElementById('contact-form');

if (form) {
  const status = form.querySelector('.form-status');
  const submit = form.querySelector('button[type="submit"]');

  const show = (message, type = '') => {
    status.className = `form-status ${type}`.trim();
    status.textContent = message;
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (form.action.includes('YOUR_FORM_ID')) {
      show(`This form isn't connected yet. Please email me at ${CONTACT_EMAIL}.`, 'err');
      return;
    }

    submit.disabled = true;
    show('Sending…');

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) throw new Error(`Formspree answered ${response.status}`);
      form.reset();
      show('Thanks! Your message has been sent.', 'ok');
    } catch (error) {
      show(`The message couldn't be sent. Please email me at ${CONTACT_EMAIL}.`, 'err');
    } finally {
      submit.disabled = false;
    }
  });
}
