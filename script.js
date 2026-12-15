const canvas = document.querySelector('#universe');
const ctx = canvas.getContext('2d');
let w = 0, h = 0, points = [], raf;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  w = innerWidth; h = innerHeight;
  canvas.width = w * dpr; canvas.height = h * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const amount = Math.min(85, Math.floor((w * h) / 15500));
  points = Array.from({ length: amount }, () => ({
    x: Math.random() * w, y: Math.random() * h,
    vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25,
    r: Math.random() * 1.5 + .5
  }));
}
function draw() {
  ctx.clearRect(0, 0, w, h);
  points.forEach((p, i) => {
    if (!reducedMotion) { p.x += p.vx; p.y += p.vy; }
    if (p.x < 0 || p.x > w) p.vx *= -1;
    if (p.y < 0 || p.y > h) p.vy *= -1;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = '#9cefff'; ctx.globalAlpha = .5; ctx.fill();
    for (let j = i + 1; j < points.length; j++) {
      const q = points[j], d = Math.hypot(p.x - q.x, p.y - q.y);
      if (d < 115) {
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y);
        ctx.strokeStyle = '#79dfff'; ctx.globalAlpha = (1 - d / 115) * .15; ctx.stroke();
      }
    }
  });
  ctx.globalAlpha = 1;
  if (!reducedMotion) raf = requestAnimationFrame(draw);
}
resize(); draw(); addEventListener('resize', () => { cancelAnimationFrame(raf); resize(); draw(); });

const intro = document.querySelector('#introScreen');
function enterExperience() {
  intro.classList.add('exit');
  document.body.classList.remove('locked');
  setTimeout(() => intro.remove(), 900);
}
document.querySelector('#enterButton').addEventListener('click', enterExperience);

// Countdown to the scheduled event (local browser time).
const eventDate = new Date(2026, 11, 23, 14, 0, 0);
const clock = { days: document.querySelector('#days'), hours: document.querySelector('#hours'), minutes: document.querySelector('#minutes'), seconds: document.querySelector('#seconds') };
function updateCountdown() {
  const left = Math.max(0, eventDate.getTime() - Date.now());
  const total = Math.floor(left / 1000);
  clock.days.textContent = String(Math.floor(total / 86400)).padStart(2, '0');
  clock.hours.textContent = String(Math.floor((total % 86400) / 3600)).padStart(2, '0');
  clock.minutes.textContent = String(Math.floor((total % 3600) / 60)).padStart(2, '0');
  clock.seconds.textContent = String(total % 60).padStart(2, '0');
}
updateCountdown(); setInterval(updateCountdown, 1000);

// Follow the pointer with a restrained light bloom.
const glow = document.querySelector('.cursor-glow');
addEventListener('pointermove', (event) => {
  glow.style.transform = `translate(${event.clientX}px, ${event.clientY}px)`;
});

// Reveal the celebration in a short burst when the visitor reaches it.
let burstPlayed = false;
const party = document.querySelector('#soiree');
const observer = new IntersectionObserver((entries) => {
  if (entries[0].isIntersecting && !burstPlayed) { burstPlayed = true; dropConfetti(); }
}, { threshold: .32 });
observer.observe(party);
function dropConfetti() {
  const layer = document.querySelector('.confetti-layer');
  const colors = ['#ff9b42', '#6cecff', '#9d83ff', '#f5f3ed', '#ff5fb8'];
  for (let i = 0; i < 90; i++) {
    const bit = document.createElement('i'); bit.className = 'confetti';
    bit.style.left = `${Math.random() * 100}%`;
    bit.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    bit.style.setProperty('--drift', `${(Math.random() - .5) * 220}px`);
    bit.style.setProperty('--spin', `${Math.random() * 900 - 450}deg`);
    bit.style.setProperty('--fall', `${2.5 + Math.random() * 3}s`);
    bit.style.animationDelay = `${Math.random() * 1.1}s`;
    layer.appendChild(bit); setTimeout(() => bit.remove(), 7000);
  }
}

// Cinematic scroll choreography and subtle 3D reactions.
const canAnimate = !matchMedia('(prefers-reduced-motion: reduce)').matches;
const revealItems = document.querySelectorAll('.section-heading, .program-card, .formation-footer, .party-main, .party-image');
revealItems.forEach((item, index) => {
  item.classList.add('reveal');
  if (item.classList.contains('program-card')) item.style.setProperty('--delay', `${(index % 4) * 75}ms`);
});
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: .12 });
revealItems.forEach((item) => revealObserver.observe(item));

if (canAnimate && matchMedia('(pointer:fine)').matches) {
  const art = document.querySelector('.hero-art');
  art.addEventListener('pointermove', (event) => {
    const box = art.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - .5;
    const y = (event.clientY - box.top) / box.height - .5;
    art.querySelector('.core').style.transform = `translate(${x * 13}px, ${y * 13}px)`;
  });
  art.addEventListener('pointerleave', () => { art.querySelector('.core').style.transform = ''; });

  document.querySelectorAll('.program-card').forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      const box = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${event.clientX - box.left}px`);
      card.style.setProperty('--my', `${event.clientY - box.top}px`);
      const x = (event.clientX - box.left) / box.width - .5;
      const y = (event.clientY - box.top) / box.height - .5;
      card.style.transform = `translateY(-4px) rotateX(${-y * 3}deg) rotateY(${x * 3}deg)`;
    });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  });

  const poster = document.querySelector('.party-image');
  poster.addEventListener('pointermove', (event) => {
    const box = poster.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - .5;
    const y = (event.clientY - box.top) / box.height - .5;
    poster.style.transform = `perspective(700px) rotateY(${x * 5 + 2}deg) rotateX(${-y * 4}deg)`;
  });
  poster.addEventListener('pointerleave', () => { poster.style.transform = ''; });
}

// Keep the official audio player available while visitors browse. Removing its
// iframe stops playback; restoring it gives the visitor the play controls again.
const musicDock = document.querySelector('#musicDock');
const audioFrame = document.querySelector('#audioFrame');
const musicToggle = document.querySelector('#musicToggle');
const musicPanel = document.querySelector('#musicPanel');
const musicIcon = document.querySelector('#musicIcon');
const musicCollapse = document.querySelector('#musicCollapse');
const audioEmbedUrl = 'https://www.youtube.com/embed/grRKZU-s3Ps?rel=0&controls=1';
musicToggle.addEventListener('click', () => {
  const isMuted = musicDock.classList.toggle('muted');
  if (isMuted) {
    audioFrame.replaceChildren();
    musicDock.classList.remove('panel-open');
    musicIcon.textContent = '♫';
    musicToggle.setAttribute('aria-label', 'Activer le son');
    musicToggle.setAttribute('aria-pressed', 'false');
    musicToggle.setAttribute('aria-expanded', 'false');
  } else {
    const player = document.createElement('iframe');
    player.src = audioEmbedUrl;
    player.title = 'Audio officiel : Pilé (Gospel) de Mauvais Djo et Kano Choir';
    player.setAttribute('scrolling', 'no');
    player.setAttribute('frameborder', '0');
    player.setAttribute('allow', 'autoplay');
    audioFrame.append(player);
    musicDock.classList.add('panel-open');
    musicIcon.textContent = '■';
    musicToggle.setAttribute('aria-label', 'Désactiver le son');
    musicToggle.setAttribute('aria-pressed', 'true');
    musicToggle.setAttribute('aria-expanded', 'true');
  }
});
musicCollapse.addEventListener('click', () => {
  musicDock.classList.remove('panel-open');
  musicToggle.setAttribute('aria-expanded', 'false');
});


