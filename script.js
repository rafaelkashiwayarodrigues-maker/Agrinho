/* ============================================================
   AGROFORTE — script.js
   Modules: Header scroll | Reveal observer | Seed divider |
            Slideshow | Mobile nav | Form validation
   ============================================================ */

(function () {
  'use strict';

  /* ── 1. HEADER: shade on scroll ── */
  const header = document.getElementById('header');
  function updateHeader() {
    header.classList.toggle('scrolled', window.scrollY > 60);
  }
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  /* ── 2. REVEAL ON SCROLL ── */
  const revealEls = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
  );
  revealEls.forEach((el) => revealObserver.observe(el));

  /* ── 3. SEED DIVIDER: populate text ── */
  const seeds = ['🌾', '🌽', '🌿', '🚜', '🌱', '☀️', '💧', '🌻'];
  function buildSeedTrack(id) {
    const track = document.getElementById(id);
    if (!track) return;
    const segment = seeds.join('  ·  ') + '  ·  ';
    // repeat enough to fill 200vw (animation loops)
    track.textContent = (segment + segment + segment + segment + segment + segment);
  }
  buildSeedTrack('seedTrack');
  buildSeedTrack('seedTrack2');

  /* ── 4. SLIDESHOW ── */
  const slides     = document.querySelectorAll('.slide');
  const dotsWrap   = document.getElementById('slideDots');
  const btnPrev    = document.getElementById('slidePrev');
  const btnNext    = document.getElementById('slideNext');
  let   current    = 0;
  let   autoTimer  = null;

  if (slides.length) {
    // Build dot buttons
    slides.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.className = 'dot' + (i === 0 ? ' active' : '');
      dot.setAttribute('aria-label', `Slide ${i + 1}`);
      dot.addEventListener('click', () => goTo(i));
      dotsWrap.appendChild(dot);
    });

    function goTo(index) {
      slides[current].classList.remove('active');
      dotsWrap.children[current].classList.remove('active');
      current = (index + slides.length) % slides.length;
      slides[current].classList.add('active');
      dotsWrap.children[current].classList.add('active');
    }

    function startAuto() {
      clearInterval(autoTimer);
      autoTimer = setInterval(() => goTo(current + 1), 5000);
    }

    btnPrev.addEventListener('click', () => { goTo(current - 1); startAuto(); });
    btnNext.addEventListener('click', () => { goTo(current + 1); startAuto(); });

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft')  { goTo(current - 1); startAuto(); }
      if (e.key === 'ArrowRight') { goTo(current + 1); startAuto(); }
    });

    // Touch/swipe support
    let touchStartX = 0;
    const slideshowEl = document.getElementById('slideshow');
    slideshowEl.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
    slideshowEl.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 50) { goTo(dx < 0 ? current + 1 : current - 1); startAuto(); }
    });

    // Pause on hover
    slideshowEl.addEventListener('mouseenter', () => clearInterval(autoTimer));
    slideshowEl.addEventListener('mouseleave', startAuto);

    startAuto();
  }

  /* ── 5. MOBILE NAV TOGGLE ── */
  const navToggle = document.getElementById('navToggle');
  const nav       = document.getElementById('nav');

  navToggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    navToggle.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  });

  // Close nav on link click
  nav.querySelectorAll('.nav__link').forEach((link) => {
    link.addEventListener('click', () => {
      nav.classList.remove('open');
      navToggle.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });

  // Close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      nav.classList.remove('open');
      navToggle.classList.remove('open');
      document.body.style.overflow = '';
    }
  });

  /* ── 6. FORM VALIDATION ── */
  const form       = document.getElementById('contactForm');
  const submitBtn  = document.getElementById('submitBtn');
  const formSuccess = document.getElementById('formSuccess');

  if (form) {
    const rules = {
      nome:     { min: 3,  msg: 'Por favor, insira seu nome completo (mín. 3 caracteres).' },
      email:    { regex: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, msg: 'Por favor, insira um e-mail válido.' },
      cultura:  { required: true, msg: 'Por favor, selecione uma cultura.' },
      mensagem: { min: 10, msg: 'Por favor, escreva uma mensagem com pelo menos 10 caracteres.' },
    };

    function validate(field) {
      const el    = document.getElementById(field);
      const errEl = document.getElementById(field + 'Error');
      const rule  = rules[field];
      const val   = el.value.trim();
      let   msg   = '';

      if (rule.min && val.length < rule.min) msg = rule.msg;
      if (rule.regex && !rule.regex.test(val)) msg = rule.msg;
      if (rule.required && !val) msg = rule.msg;

      errEl.textContent = msg;
      el.classList.toggle('error', !!msg);
      return !msg;
    }

    // Live validation on blur
    Object.keys(rules).forEach((field) => {
      const el = document.getElementById(field);
      if (el) el.addEventListener('blur', () => validate(field));
      if (el) el.addEventListener('input',  () => {
        if (el.classList.contains('error')) validate(field);
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const allValid = Object.keys(rules).map(validate).every(Boolean);
      if (!allValid) return;

      // Simulate async submit
      submitBtn.querySelector('.btn__text').hidden = true;
      submitBtn.querySelector('.btn__loading').hidden = false;
      submitBtn.disabled = true;

      setTimeout(() => {
        submitBtn.querySelector('.btn__text').hidden = false;
        submitBtn.querySelector('.btn__loading').hidden = true;
        submitBtn.disabled = false;
        formSuccess.hidden = false;
        form.reset();
        formSuccess.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        setTimeout(() => { formSuccess.hidden = true; }, 6000);
      }, 1400);
    });
  }

  /* ── 7. CARD HOVER COLOR ACCENT ── */
  document.querySelectorAll('.card').forEach((card) => {
    card.addEventListener('mouseenter', () => {
      const color = card.dataset.color;
      const map = { green: '#52B788', gold: '#D4A017', brown: '#A0522D' };
      if (map[color]) card.style.setProperty('box-shadow', `0 12px 40px ${map[color]}33`);
    });
    card.addEventListener('mouseleave', () => {
      card.style.removeProperty('box-shadow');
    });
  });

})();
