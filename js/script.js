// -------------------------------
// PORTFOLIO JS COMPLET
// -------------------------------

document.addEventListener('DOMContentLoaded', function() {

  document.title = "Ayoub Benlamferred — Portfolio";

  // --- FOND RÉSEAU ANIMÉ (plein écran, réagit à la souris) ---
  const canvas = document.getElementById('networkCanvas');

  if (canvas) {
    const ctx = canvas.getContext('2d');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let W = 0, H = 0, nodes = [], mx = -999, my = -999;

    function resize() {
      const widthChanged = window.innerWidth !== W;
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (widthChanged || !nodes.length) {
        const n = Math.round(Math.min(85, (W * H) / 15000));
        nodes = Array.from({ length: n }, () => ({
          x: Math.random() * W, y: Math.random() * H,
          vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
          r: Math.random() * 1.6 + 1.2, k: Math.random() < 0.18
        }));
      }
    }

    function draw() {
      const light = document.documentElement.getAttribute('data-theme') === 'light';
      const c1 = light ? '8,110,140' : '34,211,238';
      const c2 = light ? '99,52,214' : '139,92,246';
      const D = 135;
      ctx.clearRect(0, 0, W, H);
      for (const p of nodes) {
        if (!reduce) { p.x += p.vx; p.y += p.vy; }
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
        const dx = p.x - mx, dy = p.y - my, dm = Math.hypot(dx, dy);
        if (dm < 140 && dm > 0) { p.x += (dx / dm) * 1.6; p.y += (dy / dm) * 1.6; }
      }
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const q = nodes[j], d = Math.hypot(a.x - q.x, a.y - q.y);
          if (d < D) {
            ctx.strokeStyle = `rgba(${c1},${(1 - d / D) * (light ? 0.6 : 0.45)})`;
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
        const dm = Math.hypot(a.x - mx, a.y - my);
        if (dm < 170) {
          ctx.strokeStyle = `rgba(${c2},${(1 - dm / 170) * 0.8})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mx, my); ctx.stroke();
        }
        ctx.fillStyle = `rgb(${a.k ? c2 : c1})`;
        ctx.shadowColor = `rgb(${a.k ? c2 : c1})`;
        ctx.shadowBlur = light ? 4 : (a.k ? 14 : 8);
        ctx.beginPath(); ctx.arc(a.x, a.y, a.k ? a.r + 1.4 : a.r + (light ? 0.5 : 0), 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      }
      if (!reduce && !document.hidden) requestAnimationFrame(draw);
    }

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });
    ['pointerleave', 'pointerup', 'pointercancel'].forEach(ev =>
      window.addEventListener(ev, () => { mx = my = -999; }));
    document.addEventListener('visibilitychange', () => { if (!document.hidden) draw(); });
    resize();
    draw();
  }

  // --- MENU HAMBURGER (mobile) ---
  initNavigation();

  // --- ANIMATION SCROLL ---
  function checkSections() {
    const triggerBottom = window.innerHeight * 0.85;

    document.querySelectorAll('section').forEach(section => {
      const sectionTop = section.getBoundingClientRect().top;
      section.classList.toggle('visible', sectionTop < triggerBottom);
    });
  }

  window.addEventListener('scroll', checkSections);
  window.addEventListener('load', checkSections);
  checkSections();

  // --- ANNÉE COURANTE FOOTER ---
  const yearSpan = document.getElementById('year');

  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }

  // --- THÈME ---
  applySavedTheme();
  setupThemeToggle();

  // --- BOUTON RETOUR EN HAUT ---
  initBackToTop();

  // --- CURSEUR NEON RAPIDE ---
  initNeonCursor();

});


// ============================================
// NAVIGATION MOBILE (menu burger)
// Ce fichier est le SEUL à gérer le menu : ne pas rajouter
// d'écouteur sur .nav-toggle dans les pages (sinon le menu
// s'ouvre puis se referme aussitôt).
// ============================================

function initNavigation() {
  const toggle = document.querySelector('.nav-toggle');
  const menu = document.getElementById('nav-menu') || document.querySelector('nav ul');
  if (!toggle || !menu || toggle.dataset.navReady) return;
  toggle.dataset.navReady = 'true';

  const desktop = window.matchMedia('(min-width: 1280px)');

  function isOpen() {
    return menu.classList.contains('active');
  }

  function setOpen(open) {
    menu.classList.toggle('active', open);
    toggle.classList.toggle('active', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    document.body.classList.toggle('menu-open', open);
  }

  // Page courante signalée aux lecteurs d'écran
  const current = menu.querySelector('li.active a');
  if (current) current.setAttribute('aria-current', 'page');

  // Ouvrir / fermer avec le bouton
  toggle.addEventListener('click', event => {
    event.stopPropagation();
    setOpen(!isOpen());
  });

  // Fermer quand on choisit un lien
  menu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', event => {
      setOpen(false);
      // Lien de la page où l'on est déjà : pas de rechargement, on remonte en haut
      if (link.parentElement.classList.contains('active')) {
        event.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  });

  // Fermer en touchant à côté du menu
  document.addEventListener('click', event => {
    if (isOpen() && !menu.contains(event.target) && !toggle.contains(event.target)) {
      setOpen(false);
    }
  });

  // Fermer avec la touche Échap
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && isOpen()) {
      setOpen(false);
      toggle.focus();
    }
  });

  // Repasser en grand écran : on referme proprement
  const onBreakpoint = event => { if (event.matches) setOpen(false); };
  if (desktop.addEventListener) desktop.addEventListener('change', onBreakpoint);
  else if (desktop.addListener) desktop.addListener(onBreakpoint);
}


// ============================================
// SYSTÈME DE THÈME
// ============================================

function applySavedTheme() {
  // Sombre par défaut sur toutes les pages ; le clair n'est gardé que si
  // le visiteur l'a choisi lui-même avec le bouton de thème.
  let savedTheme = null;
  try { savedTheme = localStorage.getItem('theme'); } catch (e) {}

  const theme = savedTheme === 'light' ? 'light' : 'dark';

  document.documentElement.setAttribute('data-theme', theme);
  updateThemeIcon(theme);
}

function setupThemeToggle() {
  const themeToggle = document.getElementById('themeToggle');
  if (!themeToggle) return;

  themeToggle.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
  });
}

function updateThemeIcon(theme) {
  const themeToggle = document.getElementById('themeToggle');
  if (!themeToggle) return;

  const icon = themeToggle.querySelector('i');

  if (icon) {
    if (theme === 'dark') {
      icon.className = 'fas fa-moon';
      themeToggle.setAttribute('aria-label', 'Passer en mode clair');
    } else {
      icon.className = 'fas fa-sun';
      themeToggle.setAttribute('aria-label', 'Passer en mode sombre');
    }
  }
}


// ============================================
// BOUTON RETOUR EN HAUT
// ============================================

function initBackToTop() {
  const backToTopBtn = document.getElementById('backToTop');
  if (!backToTopBtn) return;

  backToTopBtn.style.display = 'none';

  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });

  window.addEventListener('scroll', () => {
    if (window.scrollY > 300) {
      backToTopBtn.style.display = 'flex';
    } else {
      backToTopBtn.style.display = 'none';
    }
  });

  if (window.scrollY > 300) {
    backToTopBtn.style.display = 'flex';
  }
}


// ============================================
// CURSEUR NEON FUTURISTE PLUS RAPIDE
// ============================================

function initNeonCursor() {
  if (window.innerWidth <= 768) return;

  const cursorOuter = document.createElement('div');
  const cursorInner = document.createElement('div');

  cursorOuter.className = 'cursor-outer';
  cursorInner.className = 'cursor-inner';

  document.body.appendChild(cursorOuter);
  document.body.appendChild(cursorInner);

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;

  let outerX = mouseX;
  let outerY = mouseY;

  let innerX = mouseX;
  let innerY = mouseY;

  // VITESSE AUGMENTÉE
  // Avant : outerSpeed = 0.1 et innerSpeed = 0.3
  // Maintenant : curseur beaucoup plus réactif
  const outerSpeed = 0.35;
  const innerSpeed = 0.75;

  document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  function updateCursor() {
    outerX += (mouseX - outerX) * outerSpeed;
    outerY += (mouseY - outerY) * outerSpeed;

    innerX += (mouseX - innerX) * innerSpeed;
    innerY += (mouseY - innerY) * innerSpeed;

    // translate(-50%, -50%) : centre le rond et le point exactement sur la souris
    cursorOuter.style.transform = `translate(${outerX}px, ${outerY}px) translate(-50%, -50%)`;
    cursorInner.style.transform = `translate(${innerX}px, ${innerY}px) translate(-50%, -50%)`;

    requestAnimationFrame(updateCursor);
  }

  const hoverElements = document.querySelectorAll(
    'a, button, .project-card, .nav-toggle, input, textarea, .control-btn'
  );

  hoverElements.forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursorOuter.style.width = '40px';
      cursorOuter.style.height = '40px';
      cursorOuter.style.borderColor = '#00ffff';
      cursorOuter.style.boxShadow = '0 0 20px #00ffff, inset 0 0 10px #00ffff';

      cursorInner.style.width = '10px';
      cursorInner.style.height = '10px';
      cursorInner.style.backgroundColor = '#00ffff';
      cursorInner.style.boxShadow = '0 0 15px #00ffff';
    });

    el.addEventListener('mouseleave', () => {
      cursorOuter.style.width = '30px';
      cursorOuter.style.height = '30px';
      cursorOuter.style.borderColor = '#22d8f8';
      cursorOuter.style.boxShadow = '0 0 10px #22d8f8';

      cursorInner.style.width = '6px';
      cursorInner.style.height = '6px';
      cursorInner.style.backgroundColor = '#22d8f8';
      cursorInner.style.boxShadow = '0 0 8px #22d8f8';
    });
  });

  document.addEventListener('mouseleave', () => {
    cursorOuter.style.opacity = '0';
    cursorInner.style.opacity = '0';
  });

  document.addEventListener('mouseenter', () => {
    cursorOuter.style.opacity = '1';
    cursorInner.style.opacity = '1';
  });

  document.querySelectorAll('*').forEach(el => {
    el.style.cursor = 'none';
  });

  updateCursor();
}