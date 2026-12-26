/* ==========================================================================
   Happy New Year 2027 — Celebration script
   Sections: helpers, starfield, dust, fireworks engine, countdown,
   clock, navigation, music, celebrate actions, grand sequence, reveal
   ========================================================================== */

'use strict';

/* ---------- Config & helpers ---------- */

const TARGET_DATE = new Date('2027-01-01T00:00:00');

const $ = (sel) => document.querySelector(sel);

const rand = (min, max) => Math.random() * (max - min) + min;

const pick = (arr) => arr[(Math.random() * arr.length) | 0];

/* Firework palette: neon cyan, gold, white, red-rose, mint, pink, violet */
const PALETTE = [
  [62, 230, 255],   // neon cyan
  [255, 233, 168],  // bright gold
  [248, 249, 255],  // white
  [255, 59, 92],    // neon red
  [88, 255, 200],   // mint
  [255, 111, 156],  // neon pink
  [170, 140, 255],  // violet
  [255, 180, 60],   // amber
];

/* ---------- Smoky nebula clouds (own canvas, slowly drifting) ---------- */

const cloudCanvas = $('#clouds');
const cloudCtx = cloudCanvas.getContext('2d');
let clouds = [];

function resizeClouds() {
  cloudCanvas.width = window.innerWidth;
  cloudCanvas.height = window.innerHeight;
  clouds = Array.from({ length: 14 }, () => ({
    x: Math.random() * cloudCanvas.width,
    y: Math.random() * cloudCanvas.height,
    r: rand(140, 380),                      // smoke puff radius
    vx: rand(-0.08, 0.08) || 0.04,          // slow horizontal drift
    vy: rand(-0.03, 0.03) || 0.015,
    alpha: rand(0.035, 0.09),
    cyan: Math.random() < 0.35,             // a few puffs catch the neon tint
  }));
}

function drawClouds() {
  cloudCtx.clearRect(0, 0, cloudCanvas.width, cloudCanvas.height);
  for (const c of clouds) {
    c.x += c.vx;
    c.y += c.vy;
    /* wrap around the edges so the smoke never runs out */
    if (c.x < -c.r) c.x = cloudCanvas.width + c.r;
    if (c.x > cloudCanvas.width + c.r) c.x = -c.r;
    if (c.y < -c.r) c.y = cloudCanvas.height + c.r;
    if (c.y > cloudCanvas.height + c.r) c.y = -c.r;

    const g = cloudCtx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.r);
    if (c.cyan) {
      g.addColorStop(0, `rgba(62, 120, 200, ${c.alpha})`);
      g.addColorStop(1, 'rgba(62, 120, 200, 0)');
    } else {
      g.addColorStop(0, `rgba(120, 130, 180, ${c.alpha})`);
      g.addColorStop(1, 'rgba(120, 130, 180, 0)');
    }
    cloudCtx.beginPath();
    cloudCtx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
    cloudCtx.fillStyle = g;
    cloudCtx.fill();
  }
}

/* ---------- Starfield (twinkling stars on its own canvas) ---------- */

const starCanvas = $('#starfield');
const starCtx = starCanvas.getContext('2d');
let stars = [];

function resizeStarfield() {
  starCanvas.width = window.innerWidth;
  starCanvas.height = window.innerHeight;
  const count = Math.min(320, Math.floor((starCanvas.width * starCanvas.height) / 4200));
  stars = Array.from({ length: count }, () => ({
    x: Math.random() * starCanvas.width,
    y: Math.random() * starCanvas.height,
    r: Math.random() * 1.3 + 0.3,
    base: Math.random() * 0.6 + 0.25,     // base brightness
    phase: Math.random() * Math.PI * 2,   // twinkle phase
    speed: Math.random() * 0.02 + 0.005,
    blue: Math.random() < 0.18,           // some stars carry a blue tint
    spark: Math.random() < 0.3,           // brighter stars get a sparkle cross
  }));
}

function drawStarfield(t) {
  starCtx.clearRect(0, 0, starCanvas.width, starCanvas.height);
  for (const s of stars) {
    const tw = s.base + Math.sin(t * s.speed + s.phase) * 0.35;
    const a = Math.max(0.05, Math.min(1, tw));
    starCtx.beginPath();
    starCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    starCtx.fillStyle = s.blue
      ? `rgba(150, 180, 255, ${a})`
      : `rgba(255, 248, 230, ${a})`;
    starCtx.fill();

    /* sparkle cross on the brightest stars — tiny light flares */
    if (s.spark && a > 0.72) {
      const len = s.r * (2.5 + a * 3);
      starCtx.save();
      starCtx.globalCompositeOperation = 'lighter';
      starCtx.strokeStyle = `rgba(200, 235, 255, ${(a - 0.7) * 1.4})`;
      starCtx.lineWidth = 0.7;
      starCtx.beginPath();
      starCtx.moveTo(s.x - len, s.y);
      starCtx.lineTo(s.x + len, s.y);
      starCtx.moveTo(s.x, s.y - len);
      starCtx.lineTo(s.x, s.y + len);
      starCtx.stroke();
      starCtx.restore();
    }
  }
}

/* ---------- Golden dust (DOM sparkles, CSS-animated) ---------- */

const dustLayer = $('#dust');

function spawnSparkle() {
  const el = document.createElement('span');
  el.className = 'sparkle';
  const size = rand(2, 6);
  el.style.width = `${size}px`;
  el.style.height = `${size}px`;
  el.style.left = `${rand(0, 100)}vw`;
  el.style.top = `${rand(60, 110)}vh`;
  el.style.setProperty('--drift', `${rand(-40, 40)}px`);
  el.style.setProperty('--peak', `${rand(0.5, 0.95)}`);
  const dur = rand(9, 18);
  el.style.animationDuration = `${dur}s`;
  el.style.animationDelay = `${rand(0, 4)}s`;
  dustLayer.appendChild(el);
  // Remove when the animation finishes so the DOM stays small
  setTimeout(() => el.remove(), (dur + 5) * 1000);
}

function startDust() {
  for (let i = 0; i < 26; i++) spawnSparkle();
  setInterval(spawnSparkle, 900);
}

/* ---------- Fireworks engine (particles on one canvas) ---------- */

const fwCanvas = $('#fireworks');
const fwCtx = fwCanvas.getContext('2d');
let particles = [];
let rockets = [];

function resizeFireworks() {
  fwCanvas.width = window.innerWidth;
  fwCanvas.height = window.innerHeight;
}

/* One glowing point that fades out over its life */
function makeParticle(x, y, color, speed, angle, drag, gravity, size) {
  return {
    x, y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    color,
    life: 1,
    decay: rand(0.008, 0.02),
    drag,
    gravity,
    size: size || rand(1.2, 2.6),
    flicker: Math.random() < 0.3,
  };
}

/* Classic spherical burst with slight speed variance for a realistic shell */
function explode(x, y, baseColor, power) {
  const type = pick(['sphere', 'sphere', 'ring', 'willow', 'chrysanthemum', 'double']);
  burstByType(x, y, baseColor, power || 1, type);
}

/* Decorative burst shapes — each type flies differently */
function burstByType(x, y, color, power, type) {
  const twoTone = pick(PALETTE);

  if (type === 'ring') {
    /* tight luminous ring with a few falling sparks */
    const count = Math.floor(56 * power);
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count;
      const p = makeParticle(x, y, color, rand(5.4, 6.2) * power, angle, 0.97, 0.02, rand(1.6, 2.4));
      p.decay = rand(0.006, 0.011);
      particles.push(p);
    }
  } else if (type === 'willow') {
    /* long drooping golden trails that fall gracefully */
    const count = Math.floor(60 * power);
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + rand(-0.05, 0.05);
      const p = makeParticle(x, y, [255, 224, 150], rand(2.5, 4.6) * power, angle, 0.992, 0.09, rand(1.4, 2.2));
      p.decay = rand(0.004, 0.008);
      particles.push(p);
    }
  } else if (type === 'chrysanthemum') {
    /* dense core with layered outer petals */
    const count = Math.floor(110 * power);
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + rand(-0.06, 0.06);
      const speed = (i % 3 === 0 ? rand(3.4, 4.4) : rand(5, 7.4)) * power;
      const p = makeParticle(x, y, Math.random() < 0.75 ? color : twoTone, speed, angle, 0.984, 0.05);
      particles.push(p);
    }
  } else if (type === 'double') {
    /* a ring inside a sphere, in two colors */
    burstByType(x, y, color, power * 0.9, 'sphere');
    burstByType(x, y, twoTone, power * 0.6, 'ring');
  } else {
    /* sphere */
    const count = Math.floor(rand(60, 100) * power);
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + rand(-0.08, 0.08);
      const speed = (rand(1.5, 6.5) + count / 40) * power;
      particles.push(makeParticle(x, y, Math.random() < 0.72 ? color : twoTone, speed, angle, 0.985, 0.045));
    }
    /* crackling flash at the center */
    for (let i = 0; i < 10 * power; i++) {
      const p = makeParticle(x, y, [255, 255, 255], rand(0.4, 2), rand(0, Math.PI * 2), 0.94, 0.01, rand(0.8, 1.5));
      p.decay = rand(0.05, 0.09);
      particles.push(p);
    }
  }
}

/* Rocket that climbs, then explodes at its apex */
function launchRocket(targetY, color, power) {
  rockets.push({
    x: rand(window.innerWidth * 0.12, window.innerWidth * 0.88),
    y: window.innerHeight + 10,
    vy: rand(-11, -13.5),
    vx: rand(-0.6, 0.6),
    targetY: targetY || rand(window.innerHeight * 0.16, window.innerHeight * 0.42),
    color: color || pick(PALETTE),
    power,
    trail: 0,
  });
}

function stepFireworks() {
  /* fade the previous frame to create light trails */
  fwCtx.globalCompositeOperation = 'destination-out';
  fwCtx.fillStyle = 'rgba(0, 0, 0, 0.22)';
  fwCtx.fillRect(0, 0, fwCanvas.width, fwCanvas.height);
  fwCtx.globalCompositeOperation = 'lighter';

  /* rockets */
  for (let i = rockets.length - 1; i >= 0; i--) {
    const r = rockets[i];
    r.x += r.vx;
    r.y += r.vy;
    r.vy += 0.18; // slight deceleration from gravity

    /* rocket sparkle trail */
    particles.push(makeParticle(r.x, r.y, [255, 233, 168], rand(0.2, 0.9), rand(0, Math.PI * 2), 0.96, 0.02, 1.4));

    if (r.y <= r.targetY || r.vy >= -1) {
      explode(r.x, r.y, r.color, r.power);
      rockets.splice(i, 1);
    }
  }

  /* particles */
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.vx *= p.drag;
    p.vy *= p.drag;
    p.vy += p.gravity;
    p.x += p.vx;
    p.y += p.vy;
    p.life -= p.decay;

    if (p.life <= 0) {
      particles.splice(i, 1);
      continue;
    }

    const a = p.flicker ? p.life * (Math.random() * 0.5 + 0.5) : p.life;
    const [cr, cg, cb] = p.color;
    fwCtx.beginPath();
    fwCtx.arc(p.x, p.y, p.size * p.life + 0.4, 0, Math.PI * 2);
    fwCtx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${a})`;
    fwCtx.fill();

    /* small glow halo for the larger particles */
    if (p.size > 1.8) {
      fwCtx.beginPath();
      fwCtx.arc(p.x, p.y, p.size * p.life * 2.4, 0, Math.PI * 2);
      fwCtx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${a * 0.16})`;
      fwCtx.fill();
    }
  }
}

/* Combined render loop for all canvases */
function renderLoop(t) {
  drawClouds();
  drawStarfield(t);
  stepFireworks();
  requestAnimationFrame(renderLoop);
}

/* Ambient firework show: constant, colorful, decorative bursts */
let ambientTimer = null, ambientPairTimer = null;
function startAmbientShow(intensity) {
  stopAmbientShow();
  ambientTimer = setInterval(() => {
    if (document.hidden) return;
    if (rockets.length + particles.length < 1400) launchRocket(null, null, intensity);
  }, 850);
  /* an extra quick pair beat for a livelier sky */
  ambientPairTimer = setInterval(() => {
    if (document.hidden) return;
    if (rockets.length + particles.length < 1400) {
      launchRocket(null, pick(PALETTE), 0.9);
      setTimeout(() => launchRocket(null, pick(PALETTE), 0.9), 320);
    }
  }, 2600);
}
function stopAmbientShow() {
  if (ambientTimer) clearInterval(ambientTimer);
  if (ambientPairTimer) clearInterval(ambientPairTimer);
  ambientTimer = null;
  ambientPairTimer = null;
}

/* ---------- Countdown & live clock ---------- */

const cdDays = $('#cdDays'), cdHours = $('#cdHours'),
      cdMins = $('#cdMins'), cdSecs = $('#cdSecs'),
      countdownBox = $('#countdown'), arrivalMsg = $('#arrivalMsg');

const pad = (n) => String(n).padStart(2, '0');

function updateCountdown() {
  const diff = TARGET_DATE.getTime() - Date.now();
  if (diff <= 0) {
    /* 2027 has arrived — swap the countdown for a welcome message */
    countdownBox.classList.add('hidden');
    arrivalMsg.classList.remove('hidden');
    return;
  }
  const s = Math.floor(diff / 1000);
  cdDays.textContent = pad(Math.floor(s / 86400));
  cdHours.textContent = pad(Math.floor((s % 86400) / 3600));
  cdMins.textContent = pad(Math.floor((s % 3600) / 60));
  cdSecs.textContent = pad(s % 60);
}

const liveClock = $('#liveClock'), clockTz = $('#clockTz');

function updateClock() {
  const now = new Date();
  liveClock.textContent = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
}

/* ---------- Navigation ---------- */

const nav = $('#topnav'), navToggle = $('#navToggle'), navLinks = $('#navLinks');

window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

navToggle.addEventListener('click', () => {
  const open = navLinks.classList.toggle('open');
  navToggle.classList.toggle('open', open);
  navToggle.setAttribute('aria-expanded', String(open));
});

/* close the mobile menu after a link tap */
navLinks.addEventListener('click', (e) => {
  if (e.target.tagName === 'A' && navLinks.classList.contains('open')) {
    navLinks.classList.remove('open');
    navToggle.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  }
});

/* ---------- Background music (Web Audio generated chimes) ----------
   No audio file needed: a soft generative chime loop is synthesized
   locally with the Web Audio API, so it works fully offline. */

let audioCtx = null, musicPlaying = false, musicScheduler = null;

const musicBtn = $('#musicBtn'), iconOn = $('#iconMusicOn'), iconOff = $('#iconMusicOff');

function playChime(time, freq, gainVal) {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'sine';
  osc.frequency.value = freq;
  /* gentle attack / long shimmering release */
  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.exponentialRampToValueAtTime(gainVal, time + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + 2.4);
  osc.connect(gain).connect(audioCtx.destination);
  osc.start(time);
  osc.stop(time + 2.6);
}

/* pentatonic scale keeps every random combination pleasant */
const CHIME_NOTES = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

function musicLoop() {
  const now = audioCtx.currentTime;
  playChime(now, pick(CHIME_NOTES), 0.06);
  playChime(now + rand(0.3, 0.9), pick(CHIME_NOTES), 0.045);
  musicScheduler = setTimeout(musicLoop, rand(900, 1600));
}

function toggleMusic() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  musicPlaying = !musicPlaying;
  if (musicPlaying) {
    musicLoop();
  } else {
    clearTimeout(musicScheduler);
  }
  musicBtn.classList.toggle('playing', musicPlaying);
  iconOn.classList.toggle('hidden', !musicPlaying);
  iconOff.classList.toggle('hidden', musicPlaying);
  musicBtn.setAttribute('aria-label', musicPlaying ? 'Pause celebration music' : 'Play celebration music');
}

musicBtn.addEventListener('click', toggleMusic);

/* ---------- Celebrate button (bursts + toast + glow) ---------- */

const celebrateBtn = $('#celebrateBtn'),
      grandShowBtn = $('#grandShowBtn'),
      screenGlow = $('#screenGlow'),
      toast = $('#congratsToast');

let toastTimer = null;

function showCongrats() {
  clearTimeout(toastTimer);
  toast.classList.remove('hidden', 'leaving');
  /* restart the entrance animation */
  toast.style.animation = 'none';
  void toast.offsetWidth;
  toast.style.animation = '';
  toastTimer = setTimeout(() => {
    toast.classList.add('leaving');
    setTimeout(() => toast.classList.add('hidden'), 650);
  }, 3400);
}

/* Colorful DOM particles flying out of the button */
function burstFromButton(btn) {
  const rect = btn.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  for (let i = 0; i < 26; i++) {
    const p = document.createElement('span');
    p.className = 'burst-particle';
    const [r, g, b] = pick(PALETTE);
    const dist = rand(60, 190);
    const ang = rand(0, Math.PI * 2);
    p.style.left = `${cx}px`;
    p.style.top = `${cy}px`;
    p.style.background = `rgb(${r}, ${g}, ${b})`;
    p.style.boxShadow = `0 0 8px rgb(${r}, ${g}, ${b})`;
    p.style.setProperty('--dx', `${Math.cos(ang) * dist}px`);
    p.style.setProperty('--dy', `${Math.sin(ang) * dist - 40}px`);
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 1500);
  }
}

function celebrate() {
  /* colorful volley of fireworks */
  const colors = PALETTE.slice();
  for (let i = 0; i < 8; i++) {
    setTimeout(() => launchRocket(null, pick(colors), rand(0.9, 1.4)), i * 220);
  }
  burstFromButton(celebrateBtn);
  showCongrats();
  screenGlow.classList.add('active');
  setTimeout(() => screenGlow.classList.remove('active'), 4200);
  if (!musicPlaying) toggleMusic(); // start the chimes with the first celebration
}

celebrateBtn.addEventListener('click', celebrate);
grandShowBtn.addEventListener('click', celebrate);

/* ---------- Click anywhere: launch a firework to that spot ---------- */

/* A rocket that aims at an exact point (slightly curved like a real launch) */
function launchRocketTo(x, y, color, power) {
  rockets.push({
    x,
    y: window.innerHeight + 10,
    vy: rand(-13, -15),
    vx: 0,
    targetY: y,
    color: color || pick(PALETTE),
    power: power || rand(1.1, 1.5),
    trail: 0,
  });
}

/* Ignore taps on buttons/links/cards so interactions keep working */
function isInteractive(target) {
  return !!(target.closest && target.closest('button, a, .wish-float-card, #grandOverlay, #introOverlay'));
}

window.addEventListener('pointerdown', (e) => {
  if (isInteractive(e.target)) return;
  /* rocket launches from the ground below the tap point for realism */
  launchRocketTo(e.clientX, e.clientY);
});
/* ---------- Envelope: opens, then dissolves — the wish card floats free ---------- */

const envelope = $('#envelope'),
      wishFloat = $('#wishFloat'),
      wishFloatClose = $('#wishFloatClose'),
      reopenLetter = $('#reopenLetter');

/* soft neon petals drifting up when the seal breaks */
function petalShower(originEl) {
  const rect = originEl.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const petalColors = ['255, 59, 92', '255, 111, 156', '62, 230, 255'];
  for (let i = 0; i < 18; i++) {
    const p = document.createElement('span');
    p.className = 'burst-particle';
    const dist = rand(50, 160);
    const ang = rand(-Math.PI, 0); // upward arc
    const c = pick(petalColors);
    p.style.left = `${cx}px`;
    p.style.top = `${cy}px`;
    p.style.background = `rgb(${c})`;
    p.style.boxShadow = `0 0 10px rgba(${c}, 0.9)`;
    p.style.borderRadius = '60% 0 60% 0'; // petal shape
    p.style.width = '9px';
    p.style.height = '9px';
    p.style.setProperty('--dx', `${Math.cos(ang) * dist}px`);
    p.style.setProperty('--dy', `${Math.sin(ang) * dist}px`);
    p.style.animationDuration = `${rand(1.2, 2)}s`;
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 2100);
  }
}

let envelopeTimer = null;

envelope.addEventListener('click', () => {
  if (envelope.classList.contains('open') || envelope.classList.contains('vanishing')) return;
  envelope.classList.add('open');
  envelope.setAttribute('aria-expanded', 'true');
  petalShower(envelope);
  /* a short celebratory volley as the seal breaks */
  for (let i = 0; i < 6; i++) {
    setTimeout(() => launchRocket(null, pick(PALETTE), 1), i * 220);
  }
  /* a single welcoming chime (starts audio context if needed) */
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  playChime(audioCtx.currentTime, 1046.5, 0.07);

  /* the envelope opens, then dissolves into light and the card floats up */
  clearTimeout(envelopeTimer);
  envelopeTimer = setTimeout(() => {
    envelope.classList.add('vanishing');
    /* golden dust at the spot as it fades */
    petalShower(envelope);
    setTimeout(() => {
      envelope.classList.add('hidden');
      showWishCard();
      reopenLetter.classList.remove('hidden');
    }, 900);
  }, 1400);
});

function showWishCard() {
  wishFloat.classList.remove('hidden');
}

function closeWishCard() {
  wishFloat.classList.add('hidden');
}

wishFloatClose.addEventListener('click', closeWishCard);
wishFloat.addEventListener('click', (e) => {
  if (e.target === wishFloat) closeWishCard(); // click outside the card closes it
});
/* reopen resets the envelope so the whole reveal can be replayed */
reopenLetter.addEventListener('click', () => {
  closeWishCard();
  clearTimeout(envelopeTimer);
  envelope.classList.remove('hidden', 'open', 'vanishing');
  envelope.setAttribute('aria-expanded', 'false');
  reopenLetter.classList.add('hidden');
});

/* ---------- Grand cinematic sequence ---------- */

const grandOverlay = $('#grandOverlay');

function playGrandSequence() {
  if (!grandOverlay.classList.contains('hidden')) return;
  grandOverlay.classList.remove('hidden');
  grandOverlay.setAttribute('aria-hidden', 'false');

  /* screen gently darkens (overlay is already up), heavy volley fires */
  stopAmbientShow();
  for (let i = 0; i < 14; i++) {
    setTimeout(() => launchRocket(null, pick(PALETTE), rand(1, 1.6)), 300 + i * 300);
  }
  screenGlow.classList.add('active');
  if (!musicPlaying) toggleMusic();

  /* let the fireworks run, then settle back to the ambient show */
  setTimeout(() => {
    grandOverlay.classList.add('hidden');
    grandOverlay.setAttribute('aria-hidden', 'true');
    screenGlow.classList.remove('active');
    startAmbientShow(1);
  }, 7000);
}

/* ---------- Restart ---------- */

function restartCelebration() {
  /* clear the sky and scroll home */
  particles = [];
  rockets = [];
  window.scrollTo({ top: 0, behavior: 'smooth' });
  /* fade out, then replay the grand sequence from the top */
  playGrandSequence();
}

$('#restartBtn').addEventListener('click', restartCelebration);
$('#restartBtn2').addEventListener('click', restartCelebration);

/* ---------- Scroll reveal ---------- */

const observer = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  }
}, { threshold: 0.18 });

document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

/* Fire a small volley when the finale section scrolls into view */
const finaleObserver = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (entry.isIntersecting) {
      for (let i = 0; i < 4; i++) {
        setTimeout(() => launchRocket(null, null, 1), i * 350);
      }
    }
  }
}, { threshold: 0.4 });
finaleObserver.observe($('#finale'));

/* ---------- Cinematic 3-2-1 intro (plays once on load) ---------- */

const introOverlay = $('#introOverlay'),
      introNum = $('#introNum'),
      introTitle = $('#introTitle'),
      introSub = $('#introSub');

function playIntroCountdown() {
  if (sessionStorage.getItem('nye2027IntroDone')) return;
  sessionStorage.setItem('nye2027IntroDone', '1');

  const numbers = ['3', '2', '1'];
  let i = 0;

  function nextNumber() {
    if (i < numbers.length) {
      introNum.textContent = numbers[i];
      introNum.classList.remove('hidden');
      introNum.classList.remove('pop');       // restart the pop animation
      void introNum.offsetWidth;
      introNum.classList.add('pop');
      /* small firework beat with each number */
      launchRocket(null, pick(PALETTE), 0.8);
      i++;
      setTimeout(nextNumber, 1000);
    } else {
      /* 3-2-1 done — reveal the greeting */
      introNum.classList.add('hidden');
      introTitle.classList.remove('hidden');
      introSub.classList.remove('hidden');
      for (let k = 0; k < 8; k++) {
        setTimeout(() => launchRocket(null, pick(PALETTE), rand(1, 1.5)), k * 200);
      }
      if (!musicPlaying) toggleMusic();
      /* fade the overlay away */
      introOverlay.classList.add('fading');
      setTimeout(() => {
        introOverlay.classList.add('hidden');
        startAmbientShow(1);
      }, 1400);
    }
  }
  nextNumber();
}

/* ---------- Init ---------- */

function init() {
  resizeStarfield();
  resizeFireworks();
  resizeClouds();
  window.addEventListener('resize', () => {
    resizeStarfield();
    resizeFireworks();
    resizeClouds();
  });

  updateCountdown();
  setInterval(updateCountdown, 1000);
  updateClock();
  setInterval(updateClock, 1000);
  clockTz.textContent = Intl.DateTimeFormat().resolvedOptions().timeZone.split('/').pop().replace('_', ' ');

  startDust();
  startAmbientShow(1);
  requestAnimationFrame(renderLoop);
  playIntroCountdown();
}

init();
