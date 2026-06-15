// ===== STATE =====
let currentScene = 1;
const totalScenes = 5;

// ===== INIT =====
window.addEventListener('DOMContentLoaded', () => {
  createFloatingHearts();
  initParticles();
  triggerSceneAnimations(1);

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') nextScene();
    if (e.key === 'ArrowLeft'  || e.key === 'ArrowUp')   prevScene();
  });

  // Touch/swipe
  initSwipe();
});

// ===== SCENE NAVIGATION =====
function goToScene(num) {
  if (num === currentScene) return;
  const direction = num > currentScene ? 1 : -1;
  transitionScene(currentScene, num, direction);
}

function nextScene() {
  if (currentScene >= totalScenes) return;
  transitionScene(currentScene, currentScene + 1, 1);
}

function prevScene() {
  if (currentScene <= 1) return;
  transitionScene(currentScene, currentScene - 1, -1);
}

function transitionScene(from, to, direction) {
  const fromEl = document.getElementById(`scene${from}`);
  const toEl   = document.getElementById(`scene${to}`);

  // Prep exit
  fromEl.classList.remove('hidden');
  fromEl.style.opacity = '1';
  fromEl.style.transform = 'translateX(0)';

  // Prep entrance
  toEl.classList.remove('hidden');
  toEl.style.opacity = '0';
  toEl.style.transform = `translateX(${direction * 60}px)`;
  toEl.style.pointerEvents = 'none';

  // Force reflow
  toEl.getBoundingClientRect();

  // Transition
  fromEl.style.transition = 'opacity 0.7s ease, transform 0.7s ease';
  toEl.style.transition   = 'opacity 0.7s ease, transform 0.7s ease';

  fromEl.style.opacity   = '0';
  fromEl.style.transform = `translateX(${direction * -60}px)`;
  toEl.style.opacity     = '1';
  toEl.style.transform   = 'translateX(0)';
  toEl.style.pointerEvents = '';

  setTimeout(() => {
    fromEl.classList.add('hidden');
    fromEl.style.transition = '';
    toEl.style.transition   = '';

    currentScene = to;
    updateDots();
    triggerSceneAnimations(to);

    // Auto-play video on scene 5
    if (to === 5) {
      setTimeout(() => launchConfetti(), 600);
    }
  }, 750);
}

function restartCard() {
  const video = document.getElementById('birthdayVideo');
  video.pause();
  video.currentTime = 0;
  document.getElementById('videoOverlay').style.opacity = '1';
  document.getElementById('videoOverlay').style.pointerEvents = 'auto';
  goToScene(1);
}

// ===== DOT PROGRESS =====
function updateDots() {
  const dots = document.querySelectorAll('.dot');
  dots.forEach((dot, i) => {
    dot.classList.toggle('active', i + 1 === currentScene);
  });
}

// ===== SCENE ANIMATIONS =====
function triggerSceneAnimations(sceneNum) {
  const scene = document.getElementById(`scene${sceneNum}`);
  const animEls = scene.querySelectorAll('.animate-up, .animate-card');

  // Reset first
  animEls.forEach(el => {
    el.classList.remove('visible');
  });

  // Stagger in
  setTimeout(() => {
    animEls.forEach(el => {
      const delay = parseFloat(getComputedStyle(el).transitionDelay) * 1000 || 0;
      setTimeout(() => el.classList.add('visible'), delay);
    });
  }, 100);
}

// ===== VIDEO =====
function playVideo() {
  const video   = document.getElementById('birthdayVideo');
  const overlay = document.getElementById('videoOverlay');

  overlay.style.transition = 'opacity 0.5s ease';
  overlay.style.opacity    = '0';
  overlay.style.pointerEvents = 'none';

  setTimeout(() => {
    overlay.style.display = 'none';
    video.play().catch(() => {});
  }, 500);
}

// ===== FLOATING HEARTS =====
function createFloatingHearts() {
  const container = document.getElementById('floatingHearts');
  const symbols   = ['❤️','💕','💖','💗','💓','🌹','✨','🎀','💝'];

  for (let i = 0; i < 22; i++) {
    const heart = document.createElement('div');
    heart.className = 'float-heart';
    heart.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    heart.style.left     = `${Math.random() * 100}%`;
    heart.style.fontSize = `${0.7 + Math.random() * 1.2}rem`;
    heart.style.animationDuration  = `${6 + Math.random() * 10}s`;
    heart.style.animationDelay     = `${Math.random() * 8}s`;
    container.appendChild(heart);
  }
}

// ===== PARTICLE SYSTEM =====
function initParticles() {
  const canvas = document.getElementById('particleCanvas');
  const ctx    = canvas.getContext('2d');

  let particles = [];
  let W, H;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  window.addEventListener('resize', resize);
  resize();

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x     = Math.random() * W;
      this.y     = Math.random() * H;
      this.vx    = (Math.random() - 0.5) * 0.3;
      this.vy    = (Math.random() - 0.5) * 0.3;
      this.alpha = Math.random() * 0.4 + 0.05;
      this.r     = Math.random() * 2 + 0.5;
      const hues = [340, 355, 320, 45, 280];
      this.hue   = hues[Math.floor(Math.random() * hues.length)];
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.x < 0 || this.x > W || this.y < 0 || this.y > H) this.reset();
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${this.hue}, 80%, 70%, ${this.alpha})`;
      ctx.fill();
    }
  }

  for (let i = 0; i < 100; i++) particles.push(new Particle());

  function loop() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(loop);
  }

  loop();
}

// ===== CONFETTI =====
function launchConfetti() {
  const canvas = document.getElementById('confettiCanvas');
  const ctx    = canvas.getContext('2d');
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;

  const pieces = [];
  const colors = ['#e8416e','#ff7aa2','#f5c842','#fde98a','#a855f7','#60a5fa','#34d399','#fb923c'];

  class Piece {
    constructor() {
      this.x    = Math.random() * canvas.width;
      this.y    = -20;
      this.vx   = (Math.random() - 0.5) * 4;
      this.vy   = 2 + Math.random() * 4;
      this.rot  = Math.random() * 360;
      this.rotV = (Math.random() - 0.5) * 8;
      this.w    = 8 + Math.random() * 10;
      this.h    = 4 + Math.random() * 6;
      this.color = colors[Math.floor(Math.random() * colors.length)];
      this.alpha = 1;
    }
    update() {
      this.x   += this.vx;
      this.y   += this.vy;
      this.rot += this.rotV;
      this.vy  += 0.05;
      if (this.y > canvas.height - 50) this.alpha -= 0.02;
    }
    draw() {
      ctx.save();
      ctx.globalAlpha = Math.max(0, this.alpha);
      ctx.translate(this.x, this.y);
      ctx.rotate((this.rot * Math.PI) / 180);
      ctx.fillStyle = this.color;
      ctx.fillRect(-this.w / 2, -this.h / 2, this.w, this.h);
      ctx.restore();
    }
  }

  // Burst 3 waves
  for (let i = 0; i < 180; i++) {
    setTimeout(() => pieces.push(new Piece()), Math.random() * 1200);
  }

  function confettiLoop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = pieces.length - 1; i >= 0; i--) {
      pieces[i].update();
      pieces[i].draw();
      if (pieces[i].alpha <= 0) pieces.splice(i, 1);
    }
    if (pieces.length > 0) requestAnimationFrame(confettiLoop);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  confettiLoop();
}

// ===== SWIPE SUPPORT =====
function initSwipe() {
  let startX = 0;
  let startY = 0;

  document.addEventListener('touchstart', (e) => {
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
  }, { passive: true });

  document.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - startX;
    const dy = e.changedTouches[0].clientY - startY;

    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 50) {
      if (dx < 0) nextScene();
      else         prevScene();
    }
  }, { passive: true });
}
