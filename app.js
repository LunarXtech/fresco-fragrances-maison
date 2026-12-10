/* Fresco Fragrances — Sensation V1
   Lightweight UI behaviour: header state, product cursor, scroll reveals. */

const header = document.getElementById('site-header');
const philosophySection = document.getElementById('philosophy');
const cursorEl = document.getElementById('product-cursor');
const cursorTextEl = document.getElementById('product-cursor-text');

/* Floating product cursor on product links */
let cursorX = 0;
let cursorY = 0;
let targetX = 0;
let targetY = 0;

window.addEventListener('pointermove', (e) => {
  targetX = e.clientX;
  targetY = e.clientY;
});

document.querySelectorAll('.product-trigger').forEach((el) => {
  el.addEventListener('pointerenter', () => {
    if (cursorTextEl && el.dataset.cursorLabel) {
      cursorTextEl.textContent = el.dataset.cursorLabel;
    }
    if (cursorEl) cursorEl.classList.add('active');
  });
  el.addEventListener('pointerleave', () => cursorEl && cursorEl.classList.remove('active'));
});

function followCursor() {
  if (cursorEl) {
    cursorX += (targetX - cursorX) * 0.22;
    cursorY += (targetY - cursorY) * 0.22;
    cursorEl.style.left = `${cursorX}px`;
    cursorEl.style.top = `${cursorY}px`;
  }
  requestAnimationFrame(followCursor);
}
followCursor();

/* Scroll reveals for sections below the hero */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
);
document.querySelectorAll('.reveal-up').forEach((el) => revealObserver.observe(el));

/* Day / Night theme */
const root = document.documentElement;
const themeToggle = document.getElementById('theme-toggle');
const toggleLabel = document.getElementById('toggle-label');

function currentTheme() {
  return root.getAttribute('data-theme') === 'day' ? 'day' : 'night';
}

function syncThemeUI() {
  const theme = currentTheme();
  if (toggleLabel) toggleLabel.textContent = theme === 'day' ? 'Day' : 'Night';
  if (themeToggle) {
    themeToggle.setAttribute('aria-label', theme === 'day' ? 'Switch to night theme' : 'Switch to day theme');
  }
  updateHeaderState();
}

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const next = currentTheme() === 'day' ? 'night' : 'day';
    root.classList.add('theme-transition');
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('fresco-theme', next); } catch (e) {}
    syncThemeUI();
    setTimeout(() => root.classList.remove('theme-transition'), 700);
  });
}

/* Header: solid on scroll; light styling in Day theme */
function updateHeaderState() {
  header.classList.toggle('scrolled', window.scrollY > 36);
  header.classList.toggle('light-mode', currentTheme() === 'day');
}
window.addEventListener('scroll', updateHeaderState, { passive: true });
syncThemeUI();

/* Gallery Lightbox */
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxCaption = document.getElementById('lightbox-caption');
const lightboxClose = document.getElementById('lightbox-close');
const galleryTrack = document.getElementById('gallery-track');

function openLightbox(src, caption) {
  if (!lightbox || !lightboxImg) return;
  if (galleryTrack) galleryTrack.classList.add('is-paused');
  lightboxImg.src = src;
  lightboxImg.alt = caption || '';
  if (lightboxCaption) lightboxCaption.textContent = caption || '';
  lightbox.hidden = false;
  requestAnimationFrame(() => lightbox.classList.add('open'));
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  if (!lightbox || lightbox.hidden) return;
  if (galleryTrack) galleryTrack.classList.remove('is-paused');
  lightbox.classList.remove('open');
  document.body.style.overflow = '';
  setTimeout(() => {
    lightbox.hidden = true;
    if (lightboxImg) lightboxImg.src = '';
  }, 280);
}

document.querySelectorAll('.gallery-item').forEach((item) => {
  item.addEventListener('click', () => {
    openLightbox(item.dataset.lightboxSrc, item.dataset.lightboxCaption);
  });
});

if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
if (lightbox) {
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
}
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeLightbox();
});
