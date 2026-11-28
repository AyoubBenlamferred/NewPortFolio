// -------------------------------
// PORTFOLIO JS COMPLET
// -------------------------------

document.addEventListener('DOMContentLoaded', function() {

  document.title = "Ayoub Benlamferred — Portfolio";

  // --- CANVAS RÉSEAU ---
  const canvas = document.getElementById('networkCanvas');

  if (canvas) {
    const ctx = canvas.getContext('2d');
    let nodes = [];
    let explosions = [];
    let width, height;
    let resizeTimeout;

    function initCanvas() {
      width = window.innerWidth;
      height = window.innerWidth <= 480 ? 120 : 180;

      canvas.width = width;
      canvas.height = height;
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(1, 0, 0, 1, 0, 0);

      nodes = Array.from({ length: 60 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 1.2,
        vy: (Math.random() - 0.5) * 1.2,
        radius: 1 + Math.random() * 1.5,
      }));
    }

    window.addEventListener('resize', () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        initCanvas();
        explosions.forEach(exp => {
          exp.x = Math.min(exp.x, width);
          exp.y = Math.min(exp.y, height);
        });
      }, 200);
    });

    class Particle {
      constructor(x, y) {
        this.x = x;
        this.y = y;
        this.radius = 2 + Math.random() * 3;
        this.vx = (Math.random() - 0.5) * 6;
        this.vy = (Math.random() - 0.5) * 6;
        this.alpha = 1;
        this.life = 40 + Math.random() * 40;
        this.color = `hsla(${180 + Math.random() * 30}, 100%, 70%, ${this.alpha})`;
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;
        this.alpha -= 1 / this.life;
        this.radius *= 0.97;
        this.color = `hsla(${180 + Math.random() * 30}, 100%, 70%, ${this.alpha})`;
      }

      draw() {
        if (this.alpha <= 0) return;
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.shadowColor = '#00ffff';
        ctx.shadowBlur = 15 * (this.alpha * 2);
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    class Ring {
      constructor(x, y) {
        this.x = x;
        this.y = y;
        this.radius = 0;
        this.maxRadius = 60 + Math.random() * 40;
        this.lineWidth = 2;
        this.alpha = 1;
        this.growthSpeed = 3 + Math.random() * 3;
      }

      update() {
        this.radius += this.growthSpeed;
        this.alpha -= 0.015;
        this.lineWidth = Math.max(0.5, this.lineWidth * 0.98);
      }

      draw() {
        if (this.alpha <= 0) return;
        ctx.save();
        ctx.globalAlpha = this.alpha * 0.7;
        ctx.strokeStyle = '#00ffff';
        ctx.shadowColor = '#00ffff';
        ctx.shadowBlur = 25 * this.alpha;
        ctx.lineWidth = this.lineWidth;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    canvas.addEventListener('click', e => {
      const rect = canvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      let closestNode = nodes.reduce((closest, node) => {
        const d = Math.hypot(node.x - mouseX, node.y - mouseY);
        return d < 25 && d < (closest.d || Infinity) ? { node, d } : closest;
      }, {}).node;

      if (closestNode) {
        explosions.push({
          x: closestNode.x,
          y: closestNode.y,
          rings: [new Ring(closestNode.x, closestNode.y)],
          particles: Array.from({ length: 30 }, () => new Particle(closestNode.x, closestNode.y)),
          createdAt: Date.now()
        });
      }
    });

    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const gradient = ctx.createRadialGradient(
        width / 2, height / 2, 0,
        width / 2, height / 2, Math.max(width, height) / 2
      );

      gradient.addColorStop(0, '#001a2a');
      gradient.addColorStop(1, '#000913');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      nodes.forEach(n => {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;
      });

      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 150) {
            const alpha = 1 - dist / 150;
            ctx.strokeStyle = `hsla(180, 100%, 70%, ${alpha * 0.3})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.stroke();
          }
        }
      }

      nodes.forEach(n => {
        ctx.save();
        ctx.shadowColor = '#00ffff';
        ctx.shadowBlur = 15;
        ctx.fillStyle = '#00ffff';
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      explosions.forEach(exp => {
        if (Date.now() - exp.createdAt > exp.rings.length * 200 && exp.rings.length < 3) {
          exp.rings.push(new Ring(exp.x, exp.y));
        }

        exp.rings.forEach(r => {
          r.update();
          r.draw();
        });

        exp.particles.forEach(p => {
          p.update();
          p.draw();
        });

        exp.particles = exp.particles.filter(p => p.alpha > 0.05);
      });

      explosions = explosions.filter(exp =>
        exp.particles.length > 0 || exp.rings.some(r => r.alpha > 0)
      );

      requestAnimationFrame(animate);
    }

    initCanvas();
    animate();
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
  const savedTheme = localStorage.getItem('theme');
  const prefersDarkScheme = window.matchMedia('(prefers-color-scheme: dark)');

  let theme = 'dark';

  if (savedTheme) {
    theme = savedTheme;
  } else if (!prefersDarkScheme.matches) {
    theme = 'light';
  }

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

    cursorOuter.style.transform = `translate(${outerX}px, ${outerY}px)`;
    cursorInner.style.transform = `translate(${innerX}px, ${innerY}px)`;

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