/* ═══════════════════════════════════════════════════════════
   J.A.R.V.I.S PORTFOLIO — js/main.js
═══════════════════════════════════════════════════════════ */
"use strict";

/* ── CUSTOM CURSOR ─────────────────────────────────────── */
const cursorDot  = document.getElementById('cursor-dot');
const cursorRing = document.getElementById('cursor-ring');
let mouseX = 0, mouseY = 0, ringX = 0, ringY = 0;

document.addEventListener('mousemove', e => {
  mouseX = e.clientX; mouseY = e.clientY;
  cursorDot.style.left  = mouseX + 'px';
  cursorDot.style.top   = mouseY + 'px';
});
function animCursor() {
  ringX += (mouseX - ringX) * 0.16;
  ringY += (mouseY - ringY) * 0.16;
  cursorRing.style.left = ringX + 'px';
  cursorRing.style.top  = ringY + 'px';
  requestAnimationFrame(animCursor);
}
animCursor();
document.querySelectorAll('a, button, .project-card, .jf-item, .skill-tag, .tech-strip span, .contact-link').forEach(el => {
  el.addEventListener('mouseenter', () => document.body.classList.add('hovered'));
  el.addEventListener('mouseleave', () => document.body.classList.remove('hovered'));
});

/* ── BACKGROUND PARTICLE CANVAS ─────────────────────────── */
const bgCanvas = document.getElementById('bgCanvas');
const bctx = bgCanvas.getContext('2d');
let BW, BH, particles = [];

function resizeBg() {
  BW = bgCanvas.width  = window.innerWidth;
  BH = bgCanvas.height = window.innerHeight;
}
resizeBg();
window.addEventListener('resize', resizeBg);

class Particle {
  constructor() { this.reset(); }
  reset() {
    this.x  = Math.random() * BW;
    this.y  = Math.random() * BH;
    this.vx = (Math.random() - 0.5) * 0.3;
    this.vy = (Math.random() - 0.5) * 0.3;
    this.r  = Math.random() * 1.4 + 0.3;
    this.a  = Math.random() * 0.5 + 0.05;
    this.color = Math.random() > 0.7 ? '0,212,255' : '0,102,255';
  }
  update() {
    this.x += this.vx; this.y += this.vy;
    if (this.x < 0 || this.x > BW || this.y < 0 || this.y > BH) this.reset();
  }
  draw() {
    bctx.beginPath();
    bctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
    bctx.fillStyle = `rgba(${this.color},${this.a})`;
    bctx.fill();
  }
}
for (let i = 0; i < 160; i++) particles.push(new Particle());

function drawBg() {
  bctx.clearRect(0, 0, BW, BH);
  // Grid
  bctx.strokeStyle = 'rgba(0,212,255,0.028)';
  bctx.lineWidth = 1;
  for (let x = 0; x < BW; x += 80) { bctx.beginPath(); bctx.moveTo(x,0); bctx.lineTo(x,BH); bctx.stroke(); }
  for (let y = 0; y < BH; y += 80) { bctx.beginPath(); bctx.moveTo(0,y); bctx.lineTo(BW,y); bctx.stroke(); }
  // Particles + connections
  for (let i = 0; i < particles.length; i++) {
    particles[i].update();
    particles[i].draw();
    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x;
      const dy = particles[i].y - particles[j].y;
      const dist = Math.sqrt(dx*dx + dy*dy);
      if (dist < 100) {
        bctx.beginPath();
        bctx.moveTo(particles[i].x, particles[i].y);
        bctx.lineTo(particles[j].x, particles[j].y);
        bctx.strokeStyle = `rgba(0,212,255,${0.06 * (1 - dist/100)})`;
        bctx.lineWidth = 0.5;
        bctx.stroke();
      }
    }
  }
  requestAnimationFrame(drawBg);
}
drawBg();

/* ── HUD RING DRAW UTILITY ───────────────────────────────── */
function drawHudRing(canvas, ctx, opts) {
  const { angle, angle2, angle3, pulse, size, speaking } = opts;
  const cx = size / 2, cy = size / 2;
  ctx.clearRect(0, 0, size, size);

  const r1 = size * 0.46, r2 = size * 0.37, r3 = size * 0.26;

  // Outer glow
  const grad = ctx.createRadialGradient(cx,cy,r2*0.6, cx,cy,r1);
  grad.addColorStop(0, 'rgba(0,212,255,0.04)');
  grad.addColorStop(1, 'transparent');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.arc(cx,cy,r1,0,Math.PI*2); ctx.fill();

  // Outer tick ring
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2 + angle * Math.PI / 180;
    const big = i % 8 === 0, med = i % 4 === 0;
    const len = big ? size*0.055 : med ? size*0.03 : size*0.015;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a)*r1, cy + Math.sin(a)*r1);
    ctx.lineTo(cx + Math.cos(a)*(r1-len), cy + Math.sin(a)*(r1-len));
    ctx.strokeStyle = big ? 'rgba(0,212,255,0.75)' : med ? 'rgba(0,212,255,0.3)' : 'rgba(0,212,255,0.12)';
    ctx.lineWidth = big ? 1.5 : 0.7;
    ctx.stroke();
  }

  // Middle gold dashed ring
  for (let i = 0; i < 24; i++) {
    const a1 = (i/24)*Math.PI*2 + angle2*Math.PI/180;
    const a2 = ((i+0.55)/24)*Math.PI*2 + angle2*Math.PI/180;
    ctx.beginPath();
    ctx.moveTo(cx+Math.cos(a1)*r2, cy+Math.sin(a1)*r2);
    ctx.lineTo(cx+Math.cos(a2)*r2, cy+Math.sin(a2)*r2);
    ctx.strokeStyle = i%4===0 ? 'rgba(240,192,64,0.65)' : 'rgba(240,192,64,0.18)';
    ctx.lineWidth = 1.3; ctx.stroke();
  }

  // Progress arc
  const progress = speaking
    ? 0.7 + 0.28*Math.abs(Math.sin(pulse * 2.8))
    : 0.45 + 0.38*Math.sin(pulse);
  const arcColor = speaking ? 'rgba(240,192,64,0.9)' : 'rgba(0,212,255,0.9)';
  ctx.strokeStyle = arcColor; ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, r2*0.85, -Math.PI/2, -Math.PI/2 + progress*Math.PI*2);
  ctx.stroke();

  // Arc tip glow dot
  const tipA = -Math.PI/2 + progress*Math.PI*2;
  const tx = cx + Math.cos(tipA)*r2*0.85;
  const ty = cy + Math.sin(tipA)*r2*0.85;
  const tg = ctx.createRadialGradient(tx,ty,0,tx,ty,8);
  tg.addColorStop(0, speaking ? 'rgba(240,192,64,0.95)' : 'rgba(0,212,255,0.95)');
  tg.addColorStop(1, 'transparent');
  ctx.fillStyle = tg; ctx.beginPath(); ctx.arc(tx,ty,8,0,Math.PI*2); ctx.fill();

  // Hexagon inner ring
  for (let i = 0; i < 6; i++) {
    const a1 = (i/6)*Math.PI*2 + angle3*Math.PI/180;
    const a2 = ((i+1)/6)*Math.PI*2 + angle3*Math.PI/180;
    ctx.beginPath();
    ctx.moveTo(cx+Math.cos(a1)*r3, cy+Math.sin(a1)*r3);
    ctx.lineTo(cx+Math.cos(a2)*r3, cy+Math.sin(a2)*r3);
    ctx.strokeStyle = 'rgba(0,212,255,0.35)';
    ctx.lineWidth = 1; ctx.stroke();
  }

  // Center glow circle
  const coreR = r3 * 0.5 + r3 * 0.2 * Math.sin(pulse * 1.8);
  const cg = ctx.createRadialGradient(cx,cy,0, cx,cy,coreR*2);
  cg.addColorStop(0, speaking ? 'rgba(240,192,64,0.2)' : 'rgba(0,212,255,0.15)');
  cg.addColorStop(1, 'transparent');
  ctx.fillStyle = cg;
  ctx.beginPath(); ctx.arc(cx,cy,coreR*2,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle = speaking ? 'rgba(240,192,64,0.6)' : 'rgba(0,212,255,0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(cx,cy,coreR,0,Math.PI*2); ctx.stroke();

  // Speaking wave bars
  if (speaking) {
    const bars = 11, bw = 2.5, sp = 5;
    const totalW = bars * sp;
    for (let i = 0; i < bars; i++) {
      const h = 3 + 14 * Math.abs(Math.sin(pulse*4 + i*0.45));
      ctx.fillStyle = 'rgba(240,192,64,0.7)';
      ctx.fillRect(cx - totalW/2 + i*sp, cy - h/2, bw, h);
    }
  }

  // Orbiting dot
  const orbitA = angle * 3.5 * Math.PI / 180;
  const ox = cx + Math.cos(orbitA) * r2 * 0.62;
  const oy = cy + Math.sin(orbitA) * r2 * 0.62;
  ctx.fillStyle = 'rgba(0,255,212,0.85)';
  ctx.beginPath(); ctx.arc(ox,oy,3.5,0,Math.PI*2); ctx.fill();
}

/* ── HERO RING ───────────────────────────────────────────── */
let hAngle=0, hAngle2=0, hAngle3=0, hPulse=0;
const heroRingEl = document.getElementById('heroRing');
const hrCtx = heroRingEl ? heroRingEl.getContext('2d') : null;
function animHeroRing() {
  if (!hrCtx) return;
  hAngle += 0.7; hAngle2 -= 0.48; hAngle3 += 2.2; hPulse += 0.055;
  drawHudRing(heroRingEl, hrCtx, {
    angle:hAngle, angle2:hAngle2, angle3:hAngle3, pulse:hPulse, size:420, speaking:false
  });
  requestAnimationFrame(animHeroRing);
}
animHeroRing();

/* ── AVATAR RING ─────────────────────────────────────────── */
let avAngle=0, avAngle2=0, avPulse=0;
const avatarRingEl = document.getElementById('avatarRing');
const arCtx = avatarRingEl ? avatarRingEl.getContext('2d') : null;
function animAvatarRing() {
  if (!arCtx) return;
  avAngle += 0.9; avAngle2 -= 0.6; avPulse += 0.07;
  drawHudRing(avatarRingEl, arCtx, {
    angle:avAngle, angle2:avAngle2, angle3:avAngle, pulse:avPulse, size:200, speaking:false
  });
  requestAnimationFrame(animAvatarRing);
}
animAvatarRing();

/* ── JARVIS SHOWCASE RING ────────────────────────────────── */
let jAngle=0, jAngle2=0, jAngle3=0, jPulse=0, jSpeaking=false;
const jarvisRingEl = document.getElementById('jarvisRing');
const jrCtx = jarvisRingEl ? jarvisRingEl.getContext('2d') : null;
function animJarvisRing() {
  if (!jrCtx) return;
  jAngle += 0.8; jAngle2 -= 0.55; jAngle3 += 2; jPulse += 0.06;
  drawHudRing(jarvisRingEl, jrCtx, {
    angle:jAngle, angle2:jAngle2, angle3:jAngle3, pulse:jPulse, size:360, speaking:jSpeaking
  });
  requestAnimationFrame(animJarvisRing);
}
animJarvisRing();
// Pulse the JARVIS ring occasionally to show "speaking"
setInterval(() => {
  jSpeaking = true;
  setTimeout(() => { jSpeaking = false; }, 2500 + Math.random()*2000);
}, 6000);

/* ── NAVBAR ──────────────────────────────────────────────── */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
  updateActiveNav();
});

function updateActiveNav() {
  const sections = document.querySelectorAll('.section');
  let current = '';
  sections.forEach(s => {
    if (window.scrollY >= s.offsetTop - 120) current = s.id;
  });
  document.querySelectorAll('.nav-link').forEach(a => {
    a.classList.toggle('active', a.dataset.section === current);
  });
}

/* ── HAMBURGER MENU ──────────────────────────────────────── */
const hamburger   = document.getElementById('hamburger');
const mobileMenu  = document.getElementById('mobileMenu');
hamburger.addEventListener('click', () => {
  mobileMenu.classList.toggle('open');
  const open = mobileMenu.classList.contains('open');
  hamburger.querySelectorAll('span')[0].style.transform = open ? 'translateY(7px) rotate(45deg)' : '';
  hamburger.querySelectorAll('span')[1].style.opacity  = open ? '0' : '1';
  hamburger.querySelectorAll('span')[2].style.transform = open ? 'translateY(-7px) rotate(-45deg)' : '';
});
function closeMob() { mobileMenu.classList.remove('open'); hamburger.querySelectorAll('span').forEach(s=>{s.style.transform='';s.style.opacity='1';}); }

/* ── REVEAL ON SCROLL ────────────────────────────────────── */
const revealEls = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: 0.12 });
revealEls.forEach(el => revealObserver.observe(el));

/* ── COUNT-UP STATS ──────────────────────────────────────── */
const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.querySelectorAll('.stat-n[data-target]').forEach(el => {
      const target = parseInt(el.dataset.target);
      let current = 0;
      const step = target / 60;
      const interval = setInterval(() => {
        current = Math.min(current + step, target);
        el.textContent = Math.floor(current) + (target === 100 ? '%' : '+');
        if (current >= target) clearInterval(interval);
      }, 20);
    });
    statsObserver.unobserve(e.target);
  });
}, { threshold: 0.5 });
const heroStats = document.querySelector('.hero-stats');
if (heroStats) statsObserver.observe(heroStats);

/* ── SMOOTH SCROLL (nav links) ───────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

/* ── CONTACT FORM ────────────────────────────────────────── */
const contactForm = document.getElementById('contactForm');
const cfSuccess   = document.getElementById('cfSuccess');
const cfError     = document.getElementById('cfError');
const cfSubmit    = document.getElementById('cfSubmit');

if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    cfSuccess.style.display = 'none';
    cfError.style.display   = 'none';

    const name    = contactForm.querySelector('[name="name"]').value.trim();
    const email   = contactForm.querySelector('[name="email"]').value.trim();
    const message = contactForm.querySelector('[name="message"]').value.trim();

    if (!name || !email || !message) {
      cfError.style.display = 'block';
      return;
    }

    // Show loading state
    cfSubmit.classList.add('loading');
    cfSubmit.querySelector('.cf-submit-text').textContent = 'SENDING...';

    /* ────────────────────────────────────────────────────────
       HOW TO MAKE THE FORM ACTUALLY SEND EMAILS:
       
       Option A (FREE — Formspree):
         1. Go to https://formspree.io → sign up free
         2. Create a new form → copy your endpoint URL
         3. Replace the fetch URL below with your Formspree URL
         Example: 'https://formspree.io/f/YOUR_FORM_ID'
       
       Option B (FREE — EmailJS):
         1. Go to https://www.emailjs.com → sign up free
         2. Connect your Gmail/Outlook
         3. Use the EmailJS SDK instead of fetch
       
       Option C (GitHub Pages workaround):
         Since GitHub Pages is static, Formspree is the easiest.
    ──────────────────────────────────────────────────────── */

    try {
      // ✏️ REPLACE THIS URL WITH YOUR FORMSPREE ENDPOINT
      const FORMSPREE_URL = 'https://formspree.io/f/YOUR_FORM_ID';

      const response = await fetch(FORMSPREE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          name, email,
          subject: contactForm.querySelector('[name="subject"]').value.trim(),
          message
        })
      });

      if (response.ok) {
        cfSuccess.style.display = 'block';
        contactForm.reset();
      } else {
        // Fallback: open email client
        openEmailFallback(name, email, message);
      }
    } catch (err) {
      // Fallback: open email client
      openEmailFallback(name, email, message);
    }

    cfSubmit.classList.remove('loading');
    cfSubmit.querySelector('.cf-submit-text').textContent = 'SEND MESSAGE';
  });
}

function openEmailFallback(name, email, message) {
  // ✏️ REPLACE WITH YOUR EMAIL ADDRESS
  const YOUR_EMAIL = 'your.email@gmail.com';
  const subject = encodeURIComponent(`Portfolio Contact from ${name}`);
  const body = encodeURIComponent(`From: ${name} (${email})\n\n${message}`);
  window.open(`mailto:${YOUR_EMAIL}?subject=${subject}&body=${body}`);
  cfSuccess.style.display = 'block';
}

/* ── TECH STRIP ANIMATION ────────────────────────────────── */
const techStrip = document.querySelector('.tech-strip');
if (techStrip) {
  const items = techStrip.querySelectorAll('span');
  items.forEach((item, i) => {
    setInterval(() => {
      item.style.borderColor = 'var(--cyan)';
      item.style.color = 'var(--cyan)';
      item.style.background = 'rgba(0,212,255,0.08)';
      setTimeout(() => {
        item.style.borderColor = '';
        item.style.color = '';
        item.style.background = '';
      }, 400);
    }, 3000 + i * 300);
  });
}

/* ── PROJECT CARD TILT EFFECT ────────────────────────────── */
document.querySelectorAll('.project-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `perspective(600px) rotateY(${x*6}deg) rotateX(${-y*4}deg)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
});

/* ── GLITCH TEXT EFFECT ON NAME ──────────────────────────── */
const nameEl = document.querySelector('.title-name');
if (nameEl) {
  setInterval(() => {
    if (Math.random() > 0.93) {
      nameEl.style.textShadow = `
        ${(Math.random()-0.5)*6}px 0 rgba(255,0,0,0.6),
        ${(Math.random()-0.5)*6}px 0 rgba(0,255,255,0.6),
        0 0 40px rgba(0,212,255,0.4)
      `;
      setTimeout(() => {
        nameEl.style.textShadow = '0 0 40px rgba(0,212,255,0.4), 0 0 80px rgba(0,212,255,0.15)';
      }, 80);
    }
  }, 200);
}

/* ── TYPING EFFECT FOR HERO SUBTITLE ─────────────────────── */
// Already handled by CSS reveal animation

console.log('%cJ.A.R.V.I.S PORTFOLIO LOADED', 'color:#00d4ff;font-family:monospace;font-size:14px;font-weight:bold;');
console.log('%cAll systems operational.', 'color:#00ff88;font-family:monospace;font-size:11px;');
