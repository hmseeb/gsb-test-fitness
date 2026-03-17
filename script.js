/* =============================================
   IRON PULSE FITNESS STUDIO - SCRIPT
   ============================================= */

'use strict';

// -----------------------------------------------
// Navbar scroll effect
// -----------------------------------------------
const navbar = document.getElementById('navbar');

function handleNavbarScroll() {
  if (window.scrollY > 50) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
}

window.addEventListener('scroll', handleNavbarScroll, { passive: true });
handleNavbarScroll();

// -----------------------------------------------
// Mobile hamburger menu
// -----------------------------------------------
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');

hamburger.addEventListener('click', () => {
  const isOpen = hamburger.classList.toggle('open');
  navLinks.classList.toggle('open', isOpen);
  document.body.style.overflow = isOpen ? 'hidden' : '';
  hamburger.setAttribute('aria-expanded', isOpen.toString());
});

// Close nav when a link is clicked
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
    document.body.style.overflow = '';
    hamburger.setAttribute('aria-expanded', 'false');
  });
});

// Close nav on backdrop click
document.addEventListener('click', (e) => {
  if (navLinks.classList.contains('open') &&
      !navLinks.contains(e.target) &&
      !hamburger.contains(e.target)) {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
    document.body.style.overflow = '';
  }
});

// -----------------------------------------------
// Pricing Toggle (Monthly / Annual)
// -----------------------------------------------
const billingToggle = document.getElementById('billingToggle');
const monthlyLabel = document.getElementById('monthlyLabel');
const annualLabel = document.getElementById('annualLabel');
const priceElements = document.querySelectorAll('.price');

let isAnnual = false;

billingToggle.addEventListener('click', () => {
  isAnnual = !isAnnual;
  billingToggle.classList.toggle('active', isAnnual);
  monthlyLabel.classList.toggle('active', !isAnnual);
  annualLabel.classList.toggle('active', isAnnual);

  priceElements.forEach(el => {
    const monthly = el.getAttribute('data-monthly');
    const annual = el.getAttribute('data-annual');
    const targetPrice = isAnnual ? annual : monthly;

    // Animate price change
    el.style.transform = 'translateY(-8px)';
    el.style.opacity = '0';

    setTimeout(() => {
      el.textContent = targetPrice;
      el.style.transform = 'translateY(8px)';
      el.style.opacity = '0';

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          el.style.transition = 'transform 0.3s ease, opacity 0.3s ease';
          el.style.transform = 'translateY(0)';
          el.style.opacity = '1';
        });
      });
    }, 150);
  });
});

// -----------------------------------------------
// Testimonials Carousel
// -----------------------------------------------
const carouselTrack = document.getElementById('carouselTrack');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const dotsContainer = document.getElementById('carouselDots');

const cards = carouselTrack.querySelectorAll('.testimonial-card');
const totalCards = cards.length;
let currentIndex = 0;
let autoplayTimer = null;
let isDragging = false;
let dragStartX = 0;
let dragDeltaX = 0;

// Calculate cards per view based on screen width
function getCardsPerView() {
  if (window.innerWidth < 640) return 1;
  if (window.innerWidth < 1024) return 2;
  return 3;
}

let cardsPerView = getCardsPerView();
let maxIndex = Math.max(0, totalCards - cardsPerView);

// Create dots
function createDots() {
  dotsContainer.innerHTML = '';
  const dotCount = maxIndex + 1;
  for (let i = 0; i < dotCount; i++) {
    const dot = document.createElement('button');
    dot.className = 'dot' + (i === currentIndex ? ' active' : '');
    dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
    dot.addEventListener('click', () => goToSlide(i));
    dotsContainer.appendChild(dot);
  }
}

function updateDots() {
  const dots = dotsContainer.querySelectorAll('.dot');
  dots.forEach((dot, i) => {
    dot.classList.toggle('active', i === currentIndex);
  });
}

function getCardWidth() {
  if (cards.length === 0) return 0;
  const cardEl = cards[0];
  const gap = 24;
  return cardEl.getBoundingClientRect().width + gap;
}

function goToSlide(index) {
  currentIndex = Math.max(0, Math.min(index, maxIndex));
  const offset = -currentIndex * getCardWidth();
  carouselTrack.style.transform = `translateX(${offset}px)`;
  updateDots();
  updateButtons();
}

function updateButtons() {
  prevBtn.disabled = currentIndex === 0;
  nextBtn.disabled = currentIndex >= maxIndex;
}

prevBtn.addEventListener('click', () => {
  if (currentIndex > 0) {
    goToSlide(currentIndex - 1);
    resetAutoplay();
  }
});

nextBtn.addEventListener('click', () => {
  if (currentIndex < maxIndex) {
    goToSlide(currentIndex + 1);
    resetAutoplay();
  }
});

// Touch/drag support
carouselTrack.addEventListener('mousedown', startDrag);
carouselTrack.addEventListener('touchstart', startDrag, { passive: true });

document.addEventListener('mousemove', onDrag);
document.addEventListener('touchmove', onDrag, { passive: true });

document.addEventListener('mouseup', endDrag);
document.addEventListener('touchend', endDrag);

function startDrag(e) {
  isDragging = true;
  dragStartX = e.type === 'touchstart' ? e.touches[0].clientX : e.clientX;
  dragDeltaX = 0;
  carouselTrack.style.transition = 'none';
  resetAutoplay();
}

function onDrag(e) {
  if (!isDragging) return;
  const clientX = e.type === 'touchmove' ? e.touches[0].clientX : e.clientX;
  dragDeltaX = clientX - dragStartX;
  const base = -currentIndex * getCardWidth();
  carouselTrack.style.transform = `translateX(${base + dragDeltaX}px)`;
}

function endDrag() {
  if (!isDragging) return;
  isDragging = false;
  carouselTrack.style.transition = 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)';

  const threshold = 80;
  if (dragDeltaX < -threshold && currentIndex < maxIndex) {
    goToSlide(currentIndex + 1);
  } else if (dragDeltaX > threshold && currentIndex > 0) {
    goToSlide(currentIndex - 1);
  } else {
    goToSlide(currentIndex);
  }
  startAutoplay();
}

function startAutoplay() {
  clearInterval(autoplayTimer);
  autoplayTimer = setInterval(() => {
    if (currentIndex >= maxIndex) {
      goToSlide(0);
    } else {
      goToSlide(currentIndex + 1);
    }
  }, 4500);
}

function resetAutoplay() {
  clearInterval(autoplayTimer);
  startAutoplay();
}

// Handle resize
let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    cardsPerView = getCardsPerView();
    maxIndex = Math.max(0, totalCards - cardsPerView);
    currentIndex = Math.min(currentIndex, maxIndex);
    createDots();
    goToSlide(currentIndex);
  }, 200);
});

// Initialize carousel
createDots();
updateButtons();
startAutoplay();

// -----------------------------------------------
// Contact Form
// -----------------------------------------------
const contactForm = document.getElementById('contactForm');
const formSuccess = document.getElementById('formSuccess');

contactForm.addEventListener('submit', (e) => {
  e.preventDefault();

  // Basic validation
  const required = contactForm.querySelectorAll('[required]');
  let valid = true;

  required.forEach(field => {
    field.style.borderColor = '';
    if (!field.value.trim()) {
      field.style.borderColor = '#ff4444';
      valid = false;
    }
  });

  // Email validation
  const emailField = contactForm.querySelector('#email');
  if (emailField.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailField.value)) {
    emailField.style.borderColor = '#ff4444';
    valid = false;
  }

  if (!valid) return;

  // Simulate submission
  const submitBtn = contactForm.querySelector('.submit-btn');
  submitBtn.disabled = true;
  submitBtn.querySelector('.btn-text').textContent = 'Sending...';

  setTimeout(() => {
    contactForm.style.display = 'none';
    formSuccess.classList.add('visible');
  }, 1200);
});

// Clear error state on input
contactForm.querySelectorAll('input, select, textarea').forEach(field => {
  field.addEventListener('input', () => {
    field.style.borderColor = '';
  });
});

// -----------------------------------------------
// Scroll Animations (Intersection Observer)
// -----------------------------------------------
const aosElements = document.querySelectorAll('[data-aos]');

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('aos-visible');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -40px 0px'
  });

  aosElements.forEach(el => observer.observe(el));
} else {
  // Fallback for older browsers
  aosElements.forEach(el => el.classList.add('aos-visible'));
}

// -----------------------------------------------
// Smooth active nav highlight on scroll
// -----------------------------------------------
const sections = document.querySelectorAll('section[id]');
const navAnchors = document.querySelectorAll('.nav-links a:not(.btn-nav)');

function updateActiveNav() {
  const scrollY = window.scrollY + 100;

  sections.forEach(section => {
    const sectionTop = section.offsetTop;
    const sectionHeight = section.offsetHeight;
    const id = section.getAttribute('id');

    if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
      navAnchors.forEach(a => {
        a.classList.remove('active-nav');
        if (a.getAttribute('href') === `#${id}`) {
          a.classList.add('active-nav');
        }
      });
    }
  });
}

window.addEventListener('scroll', updateActiveNav, { passive: true });

// Add active nav style
const activeNavStyle = document.createElement('style');
activeNavStyle.textContent = '.active-nav { color: var(--neon) !important; }';
document.head.appendChild(activeNavStyle);

// -----------------------------------------------
// Parallax subtle effect on hero grid
// -----------------------------------------------
const heroGrid = document.querySelector('.hero-grid');

if (heroGrid) {
  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    heroGrid.style.transform = `translate(${scrolled * 0.02}px, ${scrolled * 0.03}px)`;
  }, { passive: true });
}
