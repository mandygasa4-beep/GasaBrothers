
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

