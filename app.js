'use strict';

// ---------------------------------------------------------------- settings
// Put the host's number here (country code first, digits only, e.g. '919876543210')
// and replies go straight to them. Left empty, WhatsApp asks the guest who to send to.
const HOST_WHATSAPP = '';
const EVENT = {
  title: 'Wedding of Sravya & Arjun',
  place: 'ITC Grand Chola, Chennai',
  start: '20260818T130000Z', // 6:30 PM in Chennai
  end: '20260818T173000Z',
};

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const rand = (a, b) => a + Math.random() * (b - a);
if (calm) root.classList.add('calm');

// ---------------------------------------------------------------- doors
const doors = $('#doors');
const main = $('#main');
main.inert = true;
scrollTo(0, 0);
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

function layPanels() {
  const cols = innerWidth > 900 ? 2 : 1;
  const rows = innerHeight < 520 ? 2 : innerWidth > 900 ? 3 : 4;
  $$('.panels').forEach((p) => {
    p.style.setProperty('--c', cols);
    p.style.setProperty('--r', rows);
    p.innerHTML = '<i></i>'.repeat(cols * rows);
  });
}
layPanels();

// sixteen-petal edge of the seal
$('#scallop').innerHTML =
  Array.from({ length: 16 }, (_, i) => `<circle cx="80" r="17" transform="rotate(${i * 22.5})" fill="url(#gold)"/>`).join('') +
  '<circle r="84" fill="url(#gold)"/>';

$('#open').addEventListener('click', () => {
  doors.classList.add('open');
  root.classList.remove('shut');
  root.classList.add('opened');
  main.inert = false;
  swing(0, 0.05); swing(1, -0.05);
  burst(innerWidth / 2, innerHeight * 0.1, innerWidth < 700 ? 16 : 30);
  setTimeout(() => { doors.classList.add('gone'); $('#hall').setAttribute('tabindex', '-1'); $('#hall').focus({ preventScroll: true }); }, calm ? 500 : 2600);
  setTimeout(() => root.classList.add('slim'), 9000);
  setTimeout(watch, calm ? 0 : 3600);
}, { once: true });

// ---------------------------------------------------------------- reveal on arrival
function watch() {
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.35 });
  $$('.words p, .foot, .venue, .lotus.big').forEach((el) => io.observe(el));
}

// ---------------------------------------------------------------- bells: damped pendulums
const bells = $$('.bells').map((el) => ({ el, a: 0, v: 0 }));
let audio = null;
let soundOn = false;

function chime(pitch = 1, loud = 0.16) {
  if (!soundOn || !audio) return;
  const t = audio.currentTime;
  // inharmonic partials of a small brass temple bell
  [[1, 1, 3.2], [2.01, 0.6, 2.4], [2.76, 0.45, 1.8], [4.07, 0.25, 1.1], [5.4, 0.14, 0.7]].forEach(([f, g, d]) => {
    const o = audio.createOscillator();
    const n = audio.createGain();
    o.frequency.value = 620 * pitch * f;
    n.gain.setValueAtTime(0, t);
    n.gain.linearRampToValueAtTime(loud * g, t + 0.004);
    n.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(n).connect(audio.destination);
    o.start(t); o.stop(t + d);
  });
}
function swing(i, push) {
  bells[i].v += push;
  chime(i ? 1.12 : 1);
}
bells.forEach((b, i) => b.el.addEventListener('click', () => swing(i, i ? -0.045 : 0.045)));

$('#sound').addEventListener('click', (e) => {
  const btn = e.currentTarget;
  soundOn = !soundOn;
  if (soundOn) {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    audio.resume();
    swing(0, 0.03);
    setTimeout(() => swing(1, -0.03), 420);
  }
  btn.setAttribute('aria-pressed', soundOn);
  btn.setAttribute('aria-label', soundOn ? 'Turn bells off' : 'Turn bells on');
  $('span', btn).textContent = soundOn ? 'Turn bells off' : 'Turn bells on';
});

// ---------------------------------------------------------------- diyas
const diyaArt = `<svg viewBox="0 0 78 44" aria-hidden="true">
  <path d="M3 10C12 44 66 44 75 10 62 18 16 18 3 10Z" fill="#a8481c"/><path d="M3 10C16 18 62 18 75 10 58 4 20 4 3 10Z" fill="#6b2408"/>
  <path d="M10 22c14 12 44 12 58 0" fill="none" stroke="#f0b545" stroke-width="2.5" stroke-dasharray=".1 6" stroke-linecap="round"/>
  <path d="M28 38h22l5 5H23z" fill="#7d300f"/><path d="M39 12V2" stroke="#f8e6bd" stroke-width="3" stroke-linecap="round"/></svg>`;
$$('.lamps').forEach((box) => {
  box.innerHTML = [0, 1, 2].map((i) => `<div class="diya" style="--d:-${i * 0.6}s">${diyaArt}<i class="flame"></i></div>`).join('');
});
const row = $('#diyas');
row.innerHTML = Array.from({ length: 7 }, (_, i) =>
  `<button type="button" class="diya" aria-pressed="false" aria-label="Diya ${i + 1}" style="--d:-${i * 0.37}s">${diyaArt}<i class="flame"></i></button>`).join('');
row.addEventListener('click', (e) => {
  const d = e.target.closest('.diya');
  if (!d) return;
  d.setAttribute('aria-pressed', d.getAttribute('aria-pressed') !== 'true');
  const n = $$('[aria-pressed=true]', row).length;
  $('#bless').style.setProperty('--lit', n / 7);
  chime(1 + n * 0.09, 0.08);
  $('#lit').textContent = n === 7 ? 'All seven are lit. Thank you!' : n ? `${n} of 7 lit` : 'Tap each diya to light it.';
  if (n === 7) { burst(innerWidth * 0.25, 0, 50); burst(innerWidth * 0.75, 0, 50); }
});

// ---------------------------------------------------------------- drawn buildings
const arch = (x, y, w, h, cls = '', extra = '') => // y is the sill, cusped top
  `<path class="${cls}" ${extra} d="M${x} ${y}v${-h * 0.6}q0 ${-h * 0.2} ${w * 0.28} ${-h * 0.25}Q${x + w * 0.42} ${y - h * 0.88} ${x + w / 2} ${y - h}Q${x + w * 0.58} ${y - h * 0.88} ${x + w * 0.72} ${y - h * 0.85}q${w * 0.28} ${-h * 0.05} ${w * 0.28} ${h * 0.25}v${h * 0.6}z"/>`;
const dome = (cx, y, r) =>
  `<path d="M${cx - r} ${y}c${-r * 0.35} ${-r * 0.9} ${r * 0.5} ${-r * 1.15} ${r} ${-r * 1.75}c${r * 0.5} ${r * 0.6} ${r * 1.35} ${r * 0.85} ${r} ${r * 1.75}z"/><path d="M${cx - 1.5} ${y - r * 1.65}h3v${-r * 0.55}h-3z"/>`;
// stepped temple tower of Tamil Nadu
const gopuram = (cx, y, w, h, tiers = 6) => {
  let s = '';
  for (let i = 0; i < tiers; i++) {
    const tw = w * (1 - i * 0.115), th = h / (tiers + 1), ty = y - i * th;
    s += `<path d="M${cx - tw / 2} ${ty}l${w * 0.03} ${-th * 0.8}h${-w * 0.045}v${-th * 0.2}h${tw + w * 0.03}v${th * 0.2}h${-w * 0.045}l${w * 0.03} ${th * 0.8}z"/>`;
    s += arch(cx - w * 0.05, ty - 2, w * 0.1, th * 0.62, 'win');
  }
  const top = y - tiers * (h / (tiers + 1)), tw = w * 0.36;
  s += `<path d="M${cx - tw / 2} ${top}q0 ${-h * 0.1} ${tw / 2} ${-h * 0.1}t${tw / 2} ${h * 0.1}z"/>`;
  for (let i = -2; i <= 2; i++) s += `<path d="M${cx + i * tw * 0.18 - 2} ${top - h * 0.06}h4l-2 ${-h * 0.09}z"/>`;
  return s;
};
const chhatri = (x, y, w, h) =>
  `<path d="M${x} ${y}v${-h * 0.5}h${w}v${h * 0.5}h${-w * 0.12}v${-h * 0.38}h${-w * 0.2}v${h * 0.38}h${-w * 0.1}v${-h * 0.38}h${-w * 0.2}v${h * 0.38}h${-w * 0.1}v${-h * 0.38}h${-w * 0.16}v${h * 0.38}z"/><path d="M${x - w * 0.1} ${y - h * 0.5}h${w * 1.2}v${-h * 0.06}h${-w * 1.2}z"/>` + dome(x + w / 2, y - h * 0.55, w * 0.42);
const palm = (x, y, h) =>
  `<path d="M${x} ${y}q${h * 0.08} ${-h * 0.5} 0 ${-h}h5q${h * 0.09} ${h * 0.5} 5 ${h}z"/>` +
  [-165, -140, -105, -75, -40, -15, 10, 170].map((a) => `<path transform="translate(${x + 2} ${y - h}) rotate(${a})" d="M0 0Q${h * 0.2} ${-h * 0.14} ${h * 0.42} ${h * 0.05}Q${h * 0.2} ${-h * 0.03} 0 0z"/>`).join('');

function city() {
  const far = $('.far'), near = $('.near');
  far.setAttribute('viewBox', '0 0 2600 420'); near.setAttribute('viewBox', '0 0 3400 300');
  let f = '<g fill="currentColor"><path d="M0 420V360H2600V420z"/>';
  [160, 900, 1500, 2250].forEach((x, i) => { f += gopuram(x, 362, [210, 260, 200, 270][i], [290, 350, 270, 360][i]); });
  [[380, 120], [560, 90], [1130, 110], [1260, 84], [1760, 130], [1960, 96], [2460, 110]].forEach(([x, w]) => { f += chhatri(x, 362, w, w * 1.15); });
  far.innerHTML = f + '</g>';
  let n = '<g fill="currentColor">';
  for (let b = 0; b < 4; b++) {
    const x0 = 80 + b * 850;
    n += `<path d="M${x0} 300V150H${x0 + 470}V300z"/><path d="M${x0 - 10} 150h490v-12h-490z"/>`;
    for (let i = 0; i < 24; i++) n += `<path d="M${x0 + i * 20} 138v-9l5-6 5 6v9z"/>`;
    for (let i = 0; i < 7; i++) n += arch(x0 + 18 + i * 64, 285, 44, 108, 'win');
    n += chhatri(x0 + 6, 138, 62, 78) + chhatri(x0 + 402, 138, 62, 78) + chhatri(x0 + 180, 138, 110, 112);
    n += palm(x0 + 560, 300, 190) + palm(x0 + 625, 300, 145) + palm(x0 + 735, 300, 210);
  }
  near.innerHTML = n + '</g>';
}
city();

function palace() {
  let s = '<defs><linearGradient id="wall" x2="0" y2="1"><stop stop-color="#9d3a1c"/><stop offset="1" stop-color="#5d0f0e"/></linearGradient></defs><g fill="url(#wall)" stroke="#d9a441" stroke-width="1.5">';
  let n = 0;
  const lights = [];
  const lit = (x, y, w, h) => lights.push(arch(x, y, w, h, 'lit', `style="--n:${Math.round(Math.abs(x + w / 2 - 600) / 14) + (n++ % 5) * 3}"`));
  const block = (x, w, top, floors, cols) => {
    const fh = (520 - top) / floors;
    for (let f = 0; f < floors; f++) {
      const y = top + f * fh;
      s += `<path d="M${x} ${y}h${w}v${fh}h${-w}z"/><path fill="#c98f37" stroke="none" d="M${x - 6} ${y}h${w + 12}v6h${-w - 12}z"/>`;
      const cw = w / cols;
      for (let c = 0; c < cols; c++) if (!(x === 430 && f && c === 2)) lit(x + c * cw + cw * 0.22, y + fh - 10, cw * 0.56, fh * 0.72);
    }
  };
  s += dome(120, 250, 46) + dome(1080, 250, 46);
  block(-80, 340, 250, 3, 7); block(940, 340, 250, 3, 7);
  s += dome(310, 205, 40) + dome(890, 205, 40);
  block(250, 190, 205, 4, 4); block(760, 190, 205, 4, 4);
  s += dome(600, 128, 78) + dome(470, 150, 26) + dome(730, 150, 26);
  block(430, 340, 150, 3, 5);
  s += arch(552, 520, 96, 225, '', 'fill="#3a0409"');
  s += '</g>' + lights.join('') + arch(566, 520, 68, 195, 'lit', 'style="--n:0"');
  $('.palace').innerHTML = s;
}
palace();

// ---------------------------------------------------------------- procession driven by scroll
const walk = $('#walk'), stage = $('.stage'), days = $$('.days li');
const far = $('.far'), near = $('.near'), walker = $('.walker'), sun = $('.sun'), moon = $('.moon');
const sky2 = $('.sky-2'), sky3 = $('.sky-3');
let shown = -1, pSmooth = 0;
function procession(p) {
  const vw = innerWidth;
  sky2.style.opacity = clamp((p - 0.22) / 0.2);
  sky3.style.opacity = clamp((p - 0.56) / 0.2);
  stage.style.setProperty('--dusk', clamp((p - 0.4) / 0.25).toFixed(2));
  far.style.color = p < 0.5 ? '#7a1a12' : '#4c0a12';
  far.style.transform = `translate3d(${-p * (far.clientWidth - vw) * 0.45}px,0,0)`;
  near.style.transform = `translate3d(${-p * (near.clientWidth - vw)}px,0,0)`;
  sun.style.transform = `translate3d(0,${p * 95}vh,0)`;
  moon.style.transform = `translate3d(0,${(1 - clamp((p - 0.5) / 0.3)) * 70}vh,0)`;
  moon.style.opacity = clamp((p - 0.5) / 0.15);
  const step = p * 62; // footfalls across the whole walk
  walker.style.transform = `translate3d(${(p - 0.5) * vw * 0.22}px,${-Math.abs(Math.sin(step)) * 7}px,0) rotate(${Math.sin(step) * 1.4}deg)`;
  const i = p < 0.32 ? 0 : p < 0.66 ? 1 : 2;
  if (i !== shown) { days.forEach((d, k) => d.classList.toggle('on', k === i)); shown = i; }
}

// ---------------------------------------------------------------- air: garlands, petals, gold dust
const cv = $('#air'), cx = cv.getContext('2d');
let W = 0, H = 0, dpr = 1, flower = null, leaf = null, petalArt = [];

function sprite(size, draw) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  g.translate(size / 2, size / 2);
  draw(g, size / 2);
  return c;
}
function marigold(hue) {
  return sprite(96, (g, R) => {
    for (let ring = 0; ring < 6; ring++) {
      const r = R * 0.94 * (1 - ring * 0.155), n = 17 - ring * 2;
      for (let i = 0; i < n; i++) {
        g.save();
        g.rotate((i / n) * Math.PI * 2 + ring * 0.4);
        const gr = g.createLinearGradient(r * 0.4, 0, r, 0);
        gr.addColorStop(0, `hsl(${hue - 12} 92% ${26 + ring * 4}%)`);
        gr.addColorStop(1, `hsl(${hue + ring * 2} 96% ${47 + ring * 4}%)`);
        g.fillStyle = gr;
        g.beginPath();
        g.ellipse(r * 0.7, 0, r * 0.31, r * 0.21, 0, 0, 7);
        g.fill();
        g.restore();
      }
    }
  });
}
function makeArt() {
  flower = [marigold(26), marigold(40)];
  leaf = sprite(120, (g) => { // mango leaf, hanging down
    g.translate(0, -56);
    const gr = g.createLinearGradient(-16, 0, 16, 0);
    gr.addColorStop(0, '#1f4a1c'); gr.addColorStop(0.5, '#4f8a34'); gr.addColorStop(1, '#2b5c22');
    g.fillStyle = gr;
    g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(24, 26, 18, 78, 0, 112); g.bezierCurveTo(-18, 78, -24, 26, 0, 0); g.fill();
    g.strokeStyle = '#a9c86a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, 2); g.lineTo(0, 104); g.stroke();
  });
  petalArt = ['#f59a1d', '#ffc13b', '#c9182b', '#e2445c'].map((c) => sprite(48, (g) => {
    const gr = g.createLinearGradient(0, -20, 0, 20);
    gr.addColorStop(0, c); gr.addColorStop(1, '#6d0a0d');
    g.fillStyle = gr;
    g.beginPath(); g.moveTo(0, 20); g.bezierCurveTo(-24, 4, -15, -24, 0, -17); g.bezierCurveTo(15, -24, 24, 4, 0, 20); g.fill();
  }));
}

const petals = [], dust = [];
function newPetal(x, y, vx = 0, vy = 0, once = false) {
  const z = rand(0.5, 1.25);
  return { x, y, vx, vy, z, once, art: petalArt[(Math.random() * 4) | 0], r: rand(0, 6.3), vr: rand(-1.3, 1.3), f: rand(0, 6.3), vf: rand(1.2, 3), s: rand(0, 6.3) };
}
function burst(x, y, n) {
  if (calm) return;
  for (let i = 0; i < n; i++) petals.push(newPetal(x + rand(-120, 120), y + rand(-80, 20), rand(-170, 170), rand(-60, 120), true));
}

function size() {
  dpr = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  cv.width = W * dpr; cv.height = H * dpr;
}

// swags of marigold with mango leaves between, hung from hooks along a line
function toran(y, t, wind) {
  const small = W < 700, n = small ? 3 : Math.round(W / 260), span = W / n, d = small ? 19 : 25;
  for (let i = 0; i < n; i++) {
    const x0 = i * span, sag = span * 0.28, count = Math.round((span * 1.18) / (d * 0.72));
    for (let k = 0; k < 5; k++) {
      const u = (k + 1) / 6, lx = x0 + u * span, ly = y + sag * 4 * u * (1 - u);
      cx.save(); cx.translate(lx, ly); cx.rotate(Math.sin(t * 1.3 + i + k * 0.7) * 0.09 + wind * 0.6);
      cx.drawImage(leaf, -d, -2, d * 2, d * 2); cx.restore();
    }
    for (let k = 0; k <= count; k++) {
      const u = k / count, sw = Math.sin(u * Math.PI);
      cx.drawImage(flower[(k >> 2) & 1], x0 + u * span - d / 2 + sw * (Math.sin(t * 0.9 + i) * 2 + wind * 22), y + sag * 4 * u * (1 - u) - d / 2, d, d);
    }
  }
}
function strand(x, y, count, d, t, seed, wind) {
  for (let k = 0; k < count; k++) {
    const u = k / count;
    const sway = Math.sin(t * 0.8 + seed - u * 1.6) * 15 * u * u + wind * 120 * u * u;
    cx.drawImage(flower[((k / 5) | 0) & 1], x + sway - d / 2, y + k * d * 0.74 - d / 2, d, d);
  }
  const sway = Math.sin(t * 0.8 + seed - 1.6) * 15 + wind * 120;
  cx.save(); cx.translate(x + sway, y + count * d * 0.74 - 4); cx.rotate(sway * 0.008); cx.drawImage(leaf, -d, 0, d * 2, d * 2); cx.restore();
}

let last = 0, lastY = 0, wind = 0;
function tick(now) {
  requestAnimationFrame(tick);
  const dt = Math.min(0.05, (now - last) / 1000 || 0.016), t = now / 1000, y = scrollY;
  last = now;
  const dy = clamp((y - lastY) / 60, -1, 1); // scrolling stirs the air
  lastY = y;
  wind += (dy * 0.35 - wind) * 0.06;

  bells.forEach((b, i) => {
    b.v += (-b.a * 11 - b.v * 0.55) * dt + dy * (i ? -0.011 : 0.011) + Math.sin(t * 1.1 + i * 2) * 0.0009;
    b.a = clamp(b.a + b.v * dt * 8, -0.22, 0.22);
    b.el.style.transform = `rotate(${b.a}rad)`;
  });

  const r = walk.getBoundingClientRect();
  if (r.top < H && r.bottom > 0) {
    const target = clamp(-r.top / (r.height - H));
    pSmooth += (target - pSmooth) * Math.min(1, dt * 9);
    procession(pSmooth);
  }

  cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  cx.clearRect(0, 0, W, H);
  const hall = $hall.getBoundingClientRect();
  if (hall.bottom > 0) {
    if (W >= 1000) {
      const side = (W - 640) / 2, m = Math.floor(side / 84);
      for (let i = 0; i < m; i++) {
        const len = 9 + ((i * 7) % 5) * 3;
        strand(26 + i * 84, hall.top - 4, len, 30, t, i * 1.7, wind);
        strand(W - 26 - i * 84, hall.top - 4, len, 30, t, i * 1.7 + 2, wind);
      }
    }
    toran(hall.top + 6, t, wind);
  }
  const bl = $bless.getBoundingClientRect();
  if (bl.top < H && bl.bottom > 0) toran(bl.top + 8, t, wind);

  for (const p of dust) {
    p.y -= p.v * dt; p.x += Math.sin(t * 0.6 + p.s) * 7 * dt;
    if (p.y < -5) { p.y = H + 5; p.x = rand(0, W); }
    cx.globalAlpha = 0.25 + 0.5 * Math.abs(Math.sin(t * p.k + p.s));
    cx.fillStyle = '#ffd98a';
    cx.beginPath(); cx.arc(p.x, p.y - ((y * p.z) % H), p.r, 0, 7); cx.fill();
  }
  cx.globalAlpha = 1;

  const rp = $reply.getBoundingClientRect(), overForm = rp.top < H * 0.6 && rp.bottom > H * 0.5;
  for (let i = petals.length - 1; i >= 0; i--) {
    const p = petals[i];
    p.vx += (Math.sin(t * 0.7 + p.s) * 22 + wind * 80 - p.vx) * dt * 1.2;
    p.vy += (46 * p.z - p.vy) * dt * 1.2;
    p.x += p.vx * dt; p.y += (p.vy - dy * 160 * p.z) * dt;
    p.r += p.vr * dt; p.f += p.vf * dt;
    if (p.y > H + 40) {
      if (p.once) { petals.splice(i, 1); continue; }
      p.y = -30; p.x = rand(0, W);
    } else if (p.y < -260) p.y = H + 30;
    const s = 22 * p.z;
    cx.save();
    cx.globalAlpha = overForm ? 0.25 : 1; // keep the form easy to read
    cx.translate(p.x, p.y); cx.rotate(p.r); cx.scale(1, 0.25 + 0.75 * Math.abs(Math.cos(p.f))); // tumbling in depth
    cx.drawImage(p.art, -s / 2, -s / 2, s, s);
    cx.restore();
  }
}
const $hall = $('#hall'), $bless = $('#bless'), $reply = $('#reply');

if (calm) {
  procession(0.1);
} else {
  makeArt();
  size();
  for (let i = 0; i < (W < 700 ? 8 : 20); i++) petals.push(newPetal(rand(0, W), rand(-H, H)));
  for (let i = 0; i < (W < 700 ? 24 : 46); i++) dust.push({ x: rand(0, W), y: rand(0, H), r: rand(0.6, 1.8), v: rand(5, 18), s: rand(0, 6), k: rand(0.5, 1.6), z: rand(0, 0.1) });
  procession(0);
  requestAnimationFrame(tick);
}
addEventListener('resize', () => {
  if (!calm && (innerWidth !== W || innerHeight !== H)) size();
  if (root.classList.contains('shut')) layPanels();
});

// ---------------------------------------------------------------- calendar and reply
$('#cal').addEventListener('click', () => {
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//wedding-invitation//EN', 'BEGIN:VEVENT',
    'UID:sravya-arjun-20260818@wedding-invitation', 'DTSTAMP:20260101T000000Z',
    `DTSTART:${EVENT.start}`, `DTEND:${EVENT.end}`, `SUMMARY:${EVENT.title}`,
    `LOCATION:${EVENT.place.replace(/,/g, '\\,')}`, 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  a.download = 'sravya-arjun-wedding.ics';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
});

const form = $('#rsvp');
form.addEventListener('change', () => { $('#guests').hidden = form.yes.value === '0'; $('#guests').style.display = form.yes.value === '0' ? 'none' : ''; });
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = form.elements.name.value.trim();
  const n = +form.guests.value;
  const text = form.yes.value === '1'
    ? `Namaste! ${name} here. Yes, we will be at Sravya and Arjun's wedding on 18 August. Guests: ${n}.`
    : `Namaste! ${name} here. We cannot make it to the wedding, but we send Sravya and Arjun our love and blessings.`;
  open(`https://wa.me/${HOST_WHATSAPP}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
});
