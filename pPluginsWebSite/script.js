/* ════════════════════════════════════════════
   PPlugins — script.js
   ════════════════════════════════════════════ */

'use strict';

/* ─────────────────────────────────────
   NAVBAR: scroll effect + mobile menu
   ───────────────────────────────────── */
const navbar    = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('navLinks');

if (!navbar || !hamburger || !navLinks) {
  console.warn('PPlugins: navbar elements not found');
}

const navLinkEls = navLinks ? navLinks.querySelectorAll('a') : [];

function handleNavbarScroll() {
  if (!navbar) return;
  navbar.classList.toggle('scrolled', window.scrollY > 40);
}

function toggleMobileMenu() {
  if (!navLinks || !hamburger) return;
  const isOpen = navLinks.classList.toggle('active');
  hamburger.classList.toggle('active', isOpen);
  hamburger.setAttribute('aria-expanded', String(isOpen));
  document.body.style.overflow = isOpen ? 'hidden' : '';
}

function closeMobileMenu() {
  if (!navLinks || !hamburger) return;
  navLinks.classList.remove('active');
  hamburger.classList.remove('active');
  hamburger.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}

window.addEventListener('scroll', handleNavbarScroll, { passive: true });

if (hamburger) {
  hamburger.addEventListener('click', toggleMobileMenu);
}

navLinkEls.forEach(link => {
  link.addEventListener('click', closeMobileMenu);
});

document.addEventListener('click', (e) => {
  if (navLinks && navLinks.classList.contains('active') &&
      !navLinks.contains(e.target) &&
      hamburger && !hamburger.contains(e.target)) {
    closeMobileMenu();
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && navLinks && navLinks.classList.contains('active')) {
    closeMobileMenu();
  }
});

/* ─── Active nav link highlight on scroll ─── */
const sections    = document.querySelectorAll('section[id]');
const allNavLinks = document.querySelectorAll('.nav-link');

function highlightNavOnScroll() {
  const scrollY = window.scrollY;

  sections.forEach(section => {
    const sectionTop    = section.offsetTop - 120;
    const sectionBottom = sectionTop + section.offsetHeight;
    const sectionId     = section.getAttribute('id');

    if (scrollY >= sectionTop && scrollY < sectionBottom) {
      allNavLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${sectionId}`) {
          link.classList.add('active');
        }
      });
    }
  });
}

window.addEventListener('scroll', highlightNavOnScroll, { passive: true });

/* ─────────────────────────────────────
   INTERSECTION OBSERVER: scroll animations
   ───────────────────────────────────── */
const animateElements = document.querySelectorAll('[data-animate]');

const animationObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      const siblings = Array.from(
        entry.target.parentElement.querySelectorAll('[data-animate]')
      );
      const siblingIndex = siblings.indexOf(entry.target);
      const delay = siblingIndex * 80;

      setTimeout(() => {
        entry.target.classList.add('is-visible');
      }, delay);

      animationObserver.unobserve(entry.target);
    }
  });
}, {
  root: null,
  rootMargin: '0px 0px -60px 0px',
  threshold: 0.1
});

animateElements.forEach(el => animationObserver.observe(el));

/* ─────────────────────────────────────
   STAT COUNTER ANIMATION
   ───────────────────────────────────── */
const statNumbers     = document.querySelectorAll('.stat-number');
const statsSection    = document.getElementById('stats');
let countersStarted   = false;

function easeOutQuart(t) {
  return 1 - Math.pow(1 - t, 4);
}

function animateCounter(el, target, duration = 2000) {
  const startTime = performance.now();

  function update(currentTime) {
    const elapsed  = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const value    = Math.floor(easeOutQuart(progress) * target);

    el.textContent = value.toLocaleString('pt-BR');

    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      el.textContent = target.toLocaleString('pt-BR');
    }
  }

  requestAnimationFrame(update);
}

function startCounters() {
  if (countersStarted) return;
  countersStarted = true;

  statNumbers.forEach(el => {
    const target = parseInt(el.getAttribute('data-target'), 10);
    if (!isNaN(target)) {
      animateCounter(el, target);
    }
  });
}

if (statsSection) {
  const statsObserver = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      startCounters();
      statsObserver.disconnect();
    }
  }, { threshold: 0.3 });

  statsObserver.observe(statsSection);
}

/* ─────────────────────────────────────
   BACK TO TOP
   ───────────────────────────────────── */
const backToTopBtn = document.getElementById('backToTop');

window.addEventListener('scroll', () => {
  if (!backToTopBtn) return;
  backToTopBtn.classList.toggle('visible', window.scrollY > 500);
}, { passive: true });

if (backToTopBtn) {
  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ─────────────────────────────────────
   SMOOTH ANCHOR SCROLLING
   ───────────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    const href = anchor.getAttribute('href');
    if (!href || href === '#') return;

    const target = document.querySelector(href);
    if (!target) return;

    e.preventDefault();
    const offset = 80;
    const top    = target.getBoundingClientRect().top + window.scrollY - offset;

    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* ─────────────────────────────────────
   HOVER PARALLAX on hero glows (subtle)
   ───────────────────────────────────── */
const heroSection = document.querySelector('.hero');
const glowLeft    = document.querySelector('.hero-glow--left');
const glowRight   = document.querySelector('.hero-glow--right');

if (heroSection && glowLeft && glowRight) {
  if (window.matchMedia('(pointer: fine)').matches) {
    heroSection.addEventListener('mousemove', (e) => {
      const rect  = heroSection.getBoundingClientRect();
      const x     = (e.clientX - rect.left) / rect.width;
      const y     = (e.clientY - rect.top)  / rect.height;
      const moveX = (x - 0.5) * 30;
      const moveY = (y - 0.5) * 20;

      glowLeft.style.transform  = `translate(${moveX * 0.5}px, ${moveY * 0.5}px)`;
      glowRight.style.transform = `translate(${-moveX * 0.4}px, ${-moveY * 0.4}px)`;
    });

    heroSection.addEventListener('mouseleave', () => {
      glowLeft.style.transform  = '';
      glowRight.style.transform = '';
    });
  }
}

/* ─────────────────────────────────────
   GLASS CARD tilt effect
   ───────────────────────────────────── */
if (window.matchMedia('(pointer: fine)').matches) {
  const tiltCards = document.querySelectorAll('.plugin-card, .service-card, .team-card');

  tiltCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect  = card.getBoundingClientRect();
      const x     = (e.clientX - rect.left) / rect.width  - 0.5;
      const y     = (e.clientY - rect.top)  / rect.height - 0.5;
      const tiltX = y * 4;
      const tiltY = -x * 4;

      card.style.transform = `perspective(800px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-4px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

/* ─────────────────────────────────────
   LOGO FALLBACK
   ───────────────────────────────────── */
const logoImages = document.querySelectorAll('.nav-logo-img, .footer-logo-img');

logoImages.forEach(img => {
  img.addEventListener('error', () => {
    img.style.display = 'none';
  });
});

/* ─────────────────────────────────────
   INITIAL CALLS
   ───────────────────────────────────── */
handleNavbarScroll();
highlightNavOnScroll();