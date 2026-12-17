// GSAP Animations - Optimized for mobile
gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

// ============================================
// Mobile detection & performance flags
// ============================================
const isMobile = window.innerWidth < 768;
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const reduceMotion = prefersReduced || isMobile; // Reduce on mobile for performance

// ============================================
// 1. Hero Glow - DISABLED on mobile (no mouse, heavy)
// ============================================
if (!isMobile) {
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
}

// ============================================
// 2. Opening scroll fade - SIMPLIFIED on mobile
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
      scrub: isMobile ? 0.1 : 0.3, // Faster scrub on mobile
      onUpdate: (self) => {
        const progress = self.progress;
        if (progress >= 0.95) dismissed = true;
        const p = dismissed ? 1 : progress;

        if (reduceMotion || isMobile) {
          // Simple fade on mobile - no clipPath, no SVG filter
          opening.style.opacity = 1 - p;
          openingImage.style.transform = `scale(${1.08 - 0.08 * p})`;
          if (inkDisplace && inkBlur) opening.style.filter = 'none';
        } else {
          // Full ink effect on desktop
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
// 3. Reveal animations - BATCHED ScrollTrigger (single trigger)
// ============================================
const revealItems = document.querySelectorAll('.reveal');

// Set initial state for all
gsap.set(revealItems, { opacity: 0, y: reduceMotion ? 0 : 20 });

// Single ScrollTrigger with batch for performance
ScrollTrigger.batch(revealItems, {
  start: 'top 90%',
  once: true,
  onEnter: (elements) => {
    gsap.to(elements, {
      opacity: 1,
      y: 0,
      duration: reduceMotion ? 0.3 : 0.6,
      ease: 'power2.out',
      stagger: reduceMotion ? 0 : 0.04, // Faster stagger
      overwrite: 'auto'
    });
  }
});

// ============================================
// 4. Hero entrance - SIMPLIFIED on mobile
// ============================================
const heroCopy = document.querySelector('.hero-copy');
const heroActions = document.querySelector('.hero-actions');
const heroNote = document.querySelector('.hero-note');

if (!reduceMotion) {
  if (heroCopy) {
    gsap.from(heroCopy.children, {
      opacity: 0,
      y: isMobile ? 20 : 40,
      duration: isMobile ? 0.6 : 1,
      ease: 'power2.out',
      stagger: isMobile ? 0.06 : 0.12,
      delay: 0.2
    });
  }

  if (heroActions) {
    gsap.from(heroActions.children, {
      opacity: 0,
      y: isMobile ? 15 : 30,
      duration: isMobile ? 0.5 : 0.8,
      ease: 'power2.out',
      stagger: isMobile ? 0.05 : 0.1,
      delay: isMobile ? 0.5 : 0.8
    });
  }

  if (heroNote) {
    gsap.from(heroNote, {
      opacity: 0,
      y: isMobile ? 10 : 20,
      duration: isMobile ? 0.5 : 0.8,
      ease: 'power2.out',
      delay: isMobile ? 0.7 : 1.2
    });
  }
} else {
  // Reduced motion - show immediately
  gsap.set([heroCopy, heroActions, heroNote].filter(Boolean), { opacity: 1, y: 0 });
}

// ============================================
// 5. Service cards hover - DESKTOP ONLY
// ============================================
if (!isMobile) {
  document.querySelectorAll('.service').forEach(card => {
    const more = card.querySelector('.service-more');
    if (more) {
      card.addEventListener('mouseenter', () => {
        gsap.to(more, { x: -8, duration: 0.25, ease: 'power2.out' });
      });
      card.addEventListener('mouseleave', () => {
        gsap.to(more, { x: 0, duration: 0.25, ease: 'power2.out' });
      });
    }
  });
}

// ============================================
// 6. Button arrow animations - SIMPLIFIED
// ============================================
document.querySelectorAll('.btn, .button').forEach(btn => {
  const arrow = btn.querySelector('.btn-arrow');
  if (arrow) {
    const animProps = { x: -6, duration: 0.2, ease: 'power2.out' };
    const resetProps = { x: 0, duration: 0.2, ease: 'power2.out' };

    const enter = () => gsap.to(arrow, animProps);
    const leave = () => gsap.to(arrow, resetProps);

    if (!isMobile) {
      btn.addEventListener('mouseenter', enter);
      btn.addEventListener('mouseleave', leave);
    }
    btn.addEventListener('focus', enter);
    btn.addEventListener('blur', leave);
  }
});

// ============================================
// 7. Stats counter - simple numeric animation (no GSAP for large numbers)
// ============================================
const stats = document.querySelectorAll('.stat strong');
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function animateCounter(stat, finalText) {
  if (prefersReduced) { stat.textContent = finalText; return; }
  
  let targetVal = 0;
  if (finalText.endsWith('K')) targetVal = parseFloat(finalText) * 1000;
  else if (finalText.endsWith('M')) targetVal = parseFloat(finalText) * 1000000;
  else targetVal = parseFloat(finalText);

  const duration = 800; // ms
  const startTime = performance.now();
  
  function tick(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
    const val = targetVal * eased;
    
    if (val >= 1000000) stat.textContent = (val / 1000000).toFixed(2).replace(/\.00$/, '') + 'M';
    else if (val >= 1000) stat.textContent = (val / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
    else stat.textContent = Math.round(val).toString();
    
    if (progress < 1) requestAnimationFrame(tick);
    else stat.textContent = finalText;
  }
  requestAnimationFrame(tick);
}

// IntersectionObserver for stats
if ('IntersectionObserver' in window) {
  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const stat = entry.target.querySelector('strong');
        const finalText = stat.textContent.trim();
        animateCounter(stat, finalText);
        statsObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5, rootMargin: '0px 0px -50px 0px' });
  
  document.querySelectorAll('.stat').forEach(stat => statsObserver.observe(stat));
}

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

    if (open && !reduceMotion) {
      gsap.from(navigation.querySelectorAll('a'), {
        opacity: 0,
        x: isMobile ? 20 : 30,
        duration: 0.3,
        ease: 'power2.out',
        stagger: 0.04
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
// 10. Smooth scroll for anchor links - NATIVE on mobile
// ============================================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const targetId = this.getAttribute('href');
    if (targetId === '#') return;
    const target = document.querySelector(targetId);
    if (target) {
      e.preventDefault();
      if (isMobile) {
        // Native smooth scroll on mobile (lighter)
        const offset = 80;
        const targetPos = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top: targetPos, behavior: 'smooth' });
      } else {
        gsap.to(window, {
          duration: 1,
          scrollTo: { y: target, offsetY: 80 },
          ease: 'power3.inOut'
        });
      }
    }
  });
});