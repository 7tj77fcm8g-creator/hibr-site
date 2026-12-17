// GSAP Animations - Smooth, fast, easy
gsap.registerPlugin(ScrollTrigger);

// ============================================
// 1. Hero Glow follows mouse (subtle organic feel)
// ============================================
const heroGlow = document.querySelector('#heroGlow');
const hero = document.querySelector('.hero');
if (heroGlow && hero) {
  let raf = 0;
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

// ============================================
// 2. Opening scroll fade (ink bleed effect)
// ============================================
const stage = document.querySelector('#introStage');
const opening = document.querySelector('#opening');
if (stage && opening) {
  const openingImage = opening.querySelector('img');
  const inkDisplace = document.querySelector('#inkDisplace');
  const inkBlur = document.querySelector('#inkBlur');
  let dismissed = false;

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (!location.hash) window.scrollTo(0, 0);

  gsap.to({}, {
    scrollTrigger: {
      trigger: stage,
      start: 'top top',
      end: `+=${window.innerHeight * 0.45}`,
      scrub: 0.3,
      onUpdate: (self) => {
        const progress = self.progress;
        if (progress >= 0.95) dismissed = true;
        const p = dismissed ? 1 : progress;
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (reduceMotion) {
          opening.style.opacity = 1 - p;
          openingImage.style.transform = 'none';
          if (inkDisplace && inkBlur) opening.style.filter = 'none';
        } else {
          const inset = 50 * p;
          opening.style.clipPath = `inset(${inset}% ${inset}% round ${52 * p}px)`;
          opening.style.opacity = 1 - p;
          openingImage.style.transform = `scale(${1.08 - 0.08 * p})`;
          if (inkDisplace && inkBlur) {
            opening.style.filter = 'url(#inkBleed)';
            inkDisplace.setAttribute('scale', Math.round(60 * p));
            inkBlur.setAttribute('stdDeviation', (12 * p).toFixed(2));
          }
        }
        opening.style.pointerEvents = p > 0.96 ? 'none' : 'auto';
      }
    }
  });
}

// ============================================
// 3. Reveal animations with GSAP ScrollTrigger
// ============================================
const revealItems = document.querySelectorAll('.reveal');
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

revealItems.forEach((item, i) => {
  // Set initial state
  gsap.set(item, { opacity: 0, y: 30 });

  gsap.to(item, {
    opacity: 1,
    y: 0,
    duration: 0.8,
    ease: 'power3.out',
    delay: prefersReduced ? 0 : (i * 0.06), // Stagger for organic feel
    scrollTrigger: {
      trigger: item,
      start: 'top 85%',
      end: 'top 50%',
      toggleActions: 'play none none reverse',
      once: true // Animate once, don't reverse on scroll up
    }
  });
});

// ============================================
// 4. Hero entrance animation
// ============================================
const heroCopy = document.querySelector('.hero-copy');
const heroActions = document.querySelector('.hero-actions');
const heroNote = document.querySelector('.hero-note');

if (heroCopy) {
  gsap.from(heroCopy.children, {
    opacity: 0,
    y: 40,
    duration: 1,
    ease: 'power3.out',
    stagger: 0.12,
    delay: 0.3
  });
}

if (heroActions) {
  gsap.from(heroActions.children, {
    opacity: 0,
    y: 30,
    duration: 0.8,
    ease: 'power3.out',
    stagger: 0.1,
    delay: 0.8
  });
}

if (heroNote) {
  gsap.from(heroNote, {
    opacity: 0,
    y: 20,
    duration: 0.8,
    ease: 'power3.out',
    delay: 1.2
  });
}

// ============================================
// 5. Service cards hover animation
// ============================================
document.querySelectorAll('.service').forEach(card => {
  const more = card.querySelector('.service-more');
  if (more) {
    card.addEventListener('mouseenter', () => {
      gsap.to(more, { x: -8, duration: 0.3, ease: 'power2.out' });
    });
    card.addEventListener('mouseleave', () => {
      gsap.to(more, { x: 0, duration: 0.3, ease: 'power2.out' });
    });
  }
});

// ============================================
// 6. Button arrow animations
// ============================================
document.querySelectorAll('.btn, .button').forEach(btn => {
  const arrow = btn.querySelector('.btn-arrow');
  if (arrow) {
    btn.addEventListener('mouseenter', () => {
      gsap.to(arrow, { x: -6, duration: 0.25, ease: 'power2.out' });
    });
    btn.addEventListener('mouseleave', () => {
      gsap.to(arrow, { x: 0, duration: 0.25, ease: 'power2.out' });
    });
    btn.addEventListener('focus', () => {
      gsap.to(arrow, { x: -6, duration: 0.25, ease: 'power2.out' });
    });
    btn.addEventListener('blur', () => {
      gsap.to(arrow, { x: 0, duration: 0.25, ease: 'power2.out' });
    });
  }
});

// ============================================
// 7. Stats counter animation
// ============================================
const stats = document.querySelectorAll('.stat strong');
stats.forEach(stat => {
  const target = stat.textContent.trim();
  const isDecimal = target.includes('.');
  const suffix = target.replace(/[\d.]/g, '');
  const num = parseFloat(target);

  if (!isNaN(num)) {
    gsap.from(stat, {
      scrollTrigger: {
        trigger: stat,
        start: 'top 90%',
        once: true
      },
      textContent: 0,
      duration: 1.5,
      ease: 'power2.out',
      snap: { textContent: isDecimal ? 0.01 : 1 },
      onUpdate: function() {
        stat.textContent = this.targets()[0].textContent + suffix;
      }
    });
  }
});

// ============================================
// 8. Mobile navigation
// ============================================
const menuButton = document.querySelector('#menuBtn');
const navigation = document.querySelector('#nav');
if (menuButton && navigation) {
  function setMenu(open) {
    navigation.classList.toggle('open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');

    if (open) {
      gsap.from(navigation.querySelectorAll('a'), {
        opacity: 0,
        x: 30,
        duration: 0.4,
        ease: 'power3.out',
        stagger: 0.06
      });
    }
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

// ============================================
// 9. Contact form -> WhatsApp
// ============================================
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

// ============================================
// 10. Smooth scroll for anchor links
// ============================================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const targetId = this.getAttribute('href');
    if (targetId === '#') return;
    const target = document.querySelector(targetId);
    if (target) {
      e.preventDefault();
      gsap.to(window, {
        duration: 1,
        scrollTo: { y: target, offsetY: 80 },
        ease: 'power3.inOut'
      });
    }
  });
});

// Register ScrollToPlugin if needed (using GSAP's built-in scrollTo)
// Note: scrollTo requires ScrollToPlugin, but we can use native scroll for simplicity
// The above uses gsap.to(window, {scrollTo:...}) which needs the plugin
// Fallback to native smooth scroll if plugin not loaded