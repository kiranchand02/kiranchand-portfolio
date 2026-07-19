// ---- Mobile nav toggle ----
const navToggle = document.getElementById('navToggle');
const navLinksWrap = document.querySelector('.nav-links');

if (navToggle && navLinksWrap) {
  navToggle.addEventListener('click', () => {
    const isOpen = navLinksWrap.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });

  navLinksWrap.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinksWrap.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

// ---- Footer year, always current ----
const yearEl = document.getElementById('year');
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}

// ---- Scroll progress bar ----
const scrollProgress = document.getElementById('scrollProgress');
function updateScrollProgress() {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  if (scrollProgress) scrollProgress.style.width = pct + '%';
}

// ---- Back to top button ----
const backToTop = document.getElementById('backToTop');
function updateBackToTop() {
  if (!backToTop) return;
  if (window.scrollY > 480) {
    backToTop.classList.add('visible');
  } else {
    backToTop.classList.remove('visible');
  }
}
if (backToTop) {
  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

window.addEventListener('scroll', () => {
  updateScrollProgress();
  updateBackToTop();
}, { passive: true });

updateScrollProgress();
updateBackToTop();

// ---- Scroll-reveal animations ----
const revealEls = document.querySelectorAll('[data-reveal]');
if ('IntersectionObserver' in window && revealEls.length) {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

  revealEls.forEach(el => revealObserver.observe(el));
} else {
  revealEls.forEach(el => el.classList.add('in-view'));
}

// ---- Loading screen ----
const loader = document.getElementById('loader');
if (loader) {
  document.body.classList.add('loading');
  const MIN_DISPLAY_MS = 2000;
  const start = Date.now();

  function hideLoader() {
    const elapsed = Date.now() - start;
    const remaining = Math.max(MIN_DISPLAY_MS - elapsed, 0);
    setTimeout(() => {
      loader.classList.add('hide');
      document.body.classList.remove('loading');
    }, remaining);
  }

  if (document.readyState === 'complete') {
    hideLoader();
  } else {
    window.addEventListener('load', hideLoader);
    setTimeout(hideLoader, 4000);
  }
}

// ---- Active navbar link on scroll ----
const navLinkEls = document.querySelectorAll('a[data-nav-link]');
const trackedSections = Array.from(navLinkEls)
  .map(link => document.getElementById(link.dataset.target))
  .filter(Boolean);

if ('IntersectionObserver' in window && trackedSections.length) {
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const link = document.querySelector(`a[data-nav-link][data-target="${entry.target.id}"]`);
      if (!link) return;
      if (entry.isIntersecting) {
        navLinkEls.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
      }
    });
  }, { threshold: 0, rootMargin: '-45% 0px -50% 0px' });

  trackedSections.forEach(section => navObserver.observe(section));
}

// ---- Resume button: ripple, then download ----
document.querySelectorAll('.resume-trigger').forEach(btn => {
  btn.addEventListener('click', function (e) {
    e.preventDefault();
    const href = this.getAttribute('href');
    const filename = this.getAttribute('download') || 'resume.pdf';

    const rect = this.getBoundingClientRect();
    const ripple = document.createElement('span');
    const size = Math.max(rect.width, rect.height) * 1.8;
    ripple.className = 'ripple';
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
    ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
    this.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove());

    setTimeout(() => {
      const a = document.createElement('a');
      a.href = href;
      a.setAttribute('download', filename);
      document.body.appendChild(a);
      a.click();
      a.remove();
    }, 380);
  });
});

// ---- Screenshot lightbox ----
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxClose = document.getElementById('lightboxClose');

function openLightbox(src, alt) {
  if (!lightbox || !lightboxImg) return;
  lightboxImg.src = src;
  lightboxImg.alt = alt || '';
  lightbox.classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeLightbox() {
  if (!lightbox) return;
  lightbox.classList.remove('open');
  document.body.style.overflow = '';
}

document.querySelectorAll('.shot').forEach(shot => {
  shot.addEventListener('click', () => {
    const full = shot.getAttribute('data-full');
    const img = shot.querySelector('img');
    openLightbox(full, img ? img.alt : '');
  });
});

if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
if (lightbox) {
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeLightbox();
});