// Hero glow follows mouse (subtle, human touch)
const heroGlow = document.querySelector('#heroGlow');
if (heroGlow) {
  let raf = 0;
  const hero = document.querySelector('.hero');
  if (hero) {
    hero.addEventListener('mousemove', (e) => {
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const rect = hero.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        heroGlow.style.setProperty('--mx', `${x}%`);
        heroGlow.style.setProperty('--my', `${y}%`);
      });
    });
    hero.addEventListener('mouseleave', () => {
      heroGlow.style.setProperty('--mx', '50%');
      heroGlow.style.setProperty('--my', '50%');
    });
  }
}

// Scroll-controlled opening: shown on load, fades going down, gone until reload.
const stage = document.querySelector('#introStage');
const opening = document.querySelector('#opening');

if (stage && opening) {
  const openingImage = opening.querySelector('img');
  const inkDisplace = document.querySelector('#inkDisplace');
  const inkBlur = document.querySelector('#inkBlur');
  let framePending = false;
  let dismissed = false;

  // A reload must always start with the opening, even if the browser restores scroll.
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (!location.hash) window.scrollTo(0, 0);

  function updateOpening() {
    framePending = false;
    // Fade quickly within the first half-viewport, then keep it gone until the page reloads.
    const travel = Math.max(1, window.innerHeight * 0.45);
    const rawProgress = Math.max(0, Math.min(1, window.scrollY / travel));
    if (rawProgress >= 0.95) dismissed = true;
    const progress = dismissed ? 1 : rawProgress;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduceMotion) {
      opening.style.clipPath = 'none';
      opening.style.opacity = String(1 - progress);
      openingImage.style.transform = 'none';
      if (inkDisplace && inkBlur) opening.style.filter = 'none';
    } else {
      const inset = 50 * progress;
      opening.style.clipPath = `inset(${inset}% ${inset}% round ${52 * progress}px)`;
      opening.style.opacity = String(1 - progress);
      openingImage.style.transform = `scale(${1.08 - 0.08 * progress})`;
      // Ink bleeds and blurs as the opening scrolls away.
      if (inkDisplace && inkBlur) {
        opening.style.filter = 'url(#inkBleed)';
        inkDisplace.setAttribute('scale', String(Math.round(60 * progress)));
        inkBlur.setAttribute('stdDeviation', (12 * progress).toFixed(2));
      }
    }

    opening.style.pointerEvents = progress > 0.96 ? 'none' : 'auto';
  }

  function queueOpeningUpdate() {
    if (!framePending) {
      framePending = true;
      window.requestAnimationFrame(updateOpening);
    }
  }

  window.addEventListener('scroll', queueOpeningUpdate, { passive: true });
  window.addEventListener('resize', queueOpeningUpdate);
  window.addEventListener('load', () => {
    if (!location.hash) window.scrollTo(0, 0);
    queueOpeningUpdate();
  });
  updateOpening();
}

// Reveal headings and cards as they enter the viewport — with organic stagger.
const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        // Tiny random delay for organic feel (reduced motion respected)
        const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const delay = prefersReduced ? 0 : Math.random() * 180;
        setTimeout(() => {
          entry.target.classList.add('is-visible');
        }, delay);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -40px 0px' });
  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add('is-visible'));
}

// Mobile navigation.
const menuButton = document.querySelector('#menuBtn');
const navigation = document.querySelector('#nav');
if (menuButton && navigation) {
  function setMenu(open) {
    navigation.classList.toggle('open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
  }

  menuButton.addEventListener('click', () => {
    setMenu(!navigation.classList.contains('open'));
  });
  navigation.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMenu(false));
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setMenu(false);
  });
  document.addEventListener('click', (event) => {
    if (!navigation.contains(event.target) && !menuButton.contains(event.target)) setMenu(false);
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 640) setMenu(false);
  });
}

// The contact form prepares a WhatsApp message; it does not send data to a server.
const contactForm = document.querySelector('#contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const formData = new FormData(contactForm);
    const lines = [
      'مرحبًا حبر، أود الاستفسار عن مشروع.',
      `الاسم: ${formData.get('name')}`,
      `رقم واتساب: ${formData.get('phone')}`,
      `الخدمة: ${formData.get('service')}`,
      formData.get('details') ? `تفاصيل: ${formData.get('details')}` : ''
    ].filter(Boolean);
    const whatsappUrl = `https://wa.me/213697596384?text=${encodeURIComponent(lines.join('\n'))}`;
    window.location.href = whatsappUrl;
  });
}
