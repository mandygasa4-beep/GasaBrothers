
/* ---------- Mobile menu ---------- */
const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');

menuToggle.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  menuToggle.textContent = isOpen ? 'Close' : 'Menu';
});

nav.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.textContent = 'Menu';
  });
});

/* ---------- Footer year ---------- */
document.getElementById('year').textContent = new Date().getFullYear();

/* ---------- Hero slideshow ---------- */
const slides = document.querySelectorAll('.slide');
const dotsBox = document.querySelector('.dots');
let current = 0;
let timer = null;

const dots = Array.from(slides).map((slide, i) => {
  const dot = document.createElement('button');
  dot.type = 'button';
  dot.setAttribute('aria-label', 'Show photo ' + (i + 1));
  dot.addEventListener('click', () => {
    showSlide(i);
    startTimer();
  });
  dotsBox.appendChild(dot);
  return dot;
});

function showSlide(index) {
  slides[current].classList.remove('active');
  dots[current].classList.remove('active');
  current = index;
  slides[current].classList.add('active');
  dots[current].classList.add('active');
}

function startTimer() {
  clearInterval(timer);
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  timer = setInterval(() => showSlide((current + 1) % slides.length), 5000);
}

if (slides.length > 0) {
  dots[0].classList.add('active');
  if (slides.length > 1) startTimer();
}

/* ---------- Quote form: address search + WhatsApp ---------- */
const WHATSAPP_NUMBER = '27826341966';

function labelFor(p) {
  const street = [p.housenumber, p.street].filter(Boolean).join(' ');
  const parts = [p.name, street, p.locality || p.district, p.city, p.state, p.postcode];
  return parts.filter((part, i) => part && parts.indexOf(part) === i).join(', ');
}

function setupPlace(inputId) {
  const input = document.getElementById(inputId);
  const list = document.getElementById(inputId + '-list');
  const status = document.getElementById(inputId + '-status');
  const manual = document.getElementById(inputId + '-manual');
  const place = { chosen: null };
  let shown = [];
  let active = -1;
  let delay = null;
  let controller = null;

  function closeList() {
    list.hidden = true;
    list.innerHTML = '';
    input.setAttribute('aria-expanded', 'false');
    active = -1;
  }

  function choose(i) {
    const item = shown[i];
    input.value = item.label;
    place.chosen = item;
    status.textContent = '✓ Location confirmed';
    status.classList.remove('warn');
    closeList();
  }

  function render() {
    list.innerHTML = '';
    shown.forEach((item, i) => {
      const li = document.createElement('li');
      li.setAttribute('role', 'option');
      li.textContent = item.label;
      li.addEventListener('mousedown', e => { e.preventDefault(); choose(i); });
      list.appendChild(li);
    });
    active = -1;
    list.hidden = shown.length === 0;
    input.setAttribute('aria-expanded', String(shown.length > 0));
  }

  async function search(q) {
    if (controller) controller.abort();
    controller = new AbortController();
    const url = 'https://photon.komoot.io/api/?q=' + encodeURIComponent(q) +
      '&limit=10&lang=en&lat=-29.86&lon=31.02&bbox=16.4,-34.9,32.9,-22.1';
    try {
      const res = await fetch(url, { signal: controller.signal });
      const data = await res.json();
      shown = data.features
        .filter(f => f.properties.countrycode === 'ZA')
        .map(f => ({
          label: labelFor(f.properties),
          lat: f.geometry.coordinates[1],
          lon: f.geometry.coordinates[0]
        }))
        .filter(item => item.label)
        .slice(0, 6);
      render();
      if (shown.length === 0) {
        status.textContent = 'No match found. Try adding the suburb or town.';
        status.classList.add('warn');
      } else {
        status.textContent = '';
      }
    } catch (err) {
      if (err.name === 'AbortError') return;
      closeList();
      status.textContent = 'Address search is unavailable right now. Please try again, or use the WhatsApp button.';
      status.classList.add('warn');
    }
  }

   input.addEventListener('input', () => {
    place.chosen = null;
    status.classList.remove('warn');
    clearTimeout(delay);
    const q = input.value.trim();
    if (manual.checked) {
      closeList();
      if (q) place.chosen = { label: q, manual: true };
      status.textContent = q ? 'Will be sent exactly as typed. We will confirm it with you.' : '';
      return;
    }
    status.textContent = '';
    if (q.length < 3) { closeList(); return; }
    delay = setTimeout(() => search(q), 400);
  });

  manual.addEventListener('change', () => {
    closeList();
    place.chosen = null;
    status.textContent = '';
    input.placeholder = manual.checked ? 'Type the full address' : 'Start typing an address';
    input.dispatchEvent(new Event('input'));
  });

  input.addEventListener('keydown', e => {
    const items = list.querySelectorAll('li');
    if (list.hidden || items.length === 0) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      active = e.key === 'ArrowDown' ? (active + 1) % items.length : (active - 1 + items.length) % items.length;
      items.forEach((li, i) => li.classList.toggle('active', i === active));
    } else if (e.key === 'Enter' && active >= 0) {
      e.preventDefault();
      choose(active);
    } else if (e.key === 'Escape') {
      closeList();
    }
  });

  input.addEventListener('blur', closeList);
  return place;
}

const quoteForm = document.getElementById('quote-form');

if (quoteForm) {
  const pickup = setupPlace('q-pickup');
  const dropoff = setupPlace('q-dropoff');
  const dateInput = document.getElementById('q-date');
  dateInput.min = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().split('T')[0];

  quoteForm.addEventListener('submit', e => {
    e.preventDefault();
    const error = document.getElementById('q-error');
    const name = document.getElementById('q-name').value.trim();
    const phone = document.getElementById('q-phone').value.trim();
    const load = document.getElementById('q-load').value;
    const date = dateInput.value;
    const notes = document.getElementById('q-notes').value.trim();

    if (!name) { error.textContent = 'Please enter your name.'; return; }
    if (phone.replace(/\D/g, '').length < 9) { error.textContent = 'Please enter a valid phone number.'; return; }
    if (!pickup.chosen || !dropoff.chosen) {
          error.textContent = "Please choose both addresses from the suggestions, or tick \"I can't find my address\" and type it in.";      error.textContent = "Please choose both addresses from the suggestions, or tick \"I can't find my address\" and type it in.";
    }
    if (!load) { error.textContent = 'Please choose what we are moving.'; return; }
    error.textContent = '';

    const mapLink = p => 'https://www.google.com/maps/search/?api=1&query=' + p.lat + ',' + p.lon;
    const describe = p => p.manual
      ? p.label + ' (typed by the customer, please confirm)'
      : p.label + '\n' + mapLink(p);
    const lines = [
      'Hello Gasa Brothers, I would like a quote.',
      '',
      'Name: ' + name,
      'Phone: ' + phone,
      'Load: ' + load,
      '',
      'Pick-up: ' + describe(pickup.chosen),
      '',
      'Drop-off: ' + describe(dropoff.chosen)
    ];
    if (date) {
      lines.push('', 'Preferred date: ' + new Date(date + 'T00:00').toLocaleDateString('en-ZA', { day: 'numeric', month: 'long', year: 'numeric' }));
    }
    if (notes) lines.push('', 'Details: ' + notes);

    const url = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(lines.join('\n'));
    const win = window.open(url, '_blank');
    if (!win) window.location.href = url;
  });
}