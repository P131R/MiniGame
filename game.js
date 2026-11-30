(() => {
'use strict';
const T = 40, W = 800, H = 480;
const OR = '#ff6a00', TQ = '#00b8b0', INK = '#111', BG = '#f5f4ef';
const $ = id => document.getElementById(id);
const cv = $('c'), ctx = cv.getContext('2d');
const R = Math.min(window.devicePixelRatio || 1, 2);
cv.width = W * R; cv.height = H * R;

/* ---------- Levels (Koordinaten in Kacheln, 1 Kachel = 40px, Boden bei Reihe 10) ---------- */
const LEVELS = [
{ n: 'Erwachen', b(A) {
  A.st(2, 9); A.g(0, 12); A.c(5, 8); A.c(6, 8); A.c(7, 8); A.c(14, 6);
  A.g(16, 24); A.s(20, 9, 1); A.c(19, 7); A.c(21, 7);
  A.g(28, 36); A.k(29, 9); A.s(32, 9, 2); A.c(32, 7); A.c(33, 7);
  A.p(38, 8, 3); A.p(42, 7, 3); A.p(46, 8, 3); A.c(39, 6); A.c(43, 5); A.c(47, 6);
  A.g(50, 62); A.k(52, 9); A.s(56, 9, 1); A.c(54, 8); A.c(57, 7); A.e(60, 9);
}},
{ n: 'Abgründe', b(A) {
  A.st(2, 9); A.g(0, 10); A.c(5, 8); A.c(6, 8); A.c(12, 6);
  A.g(14, 20); A.k(14, 9); A.s(17, 9, 1); A.c(17, 7);
  A.g(24, 31); A.s(27, 9, 2); A.c(27, 7); A.c(28, 7); A.c(22, 6);
  A.p(34, 8, 3); A.p(38, 7, 3); A.p(42, 6, 2); A.c(35, 6); A.c(39, 5);
  A.g(45, 53); A.k(46, 9); A.s(49, 9, 2); A.c(49, 7); A.c(50, 7);
  A.m(54, 9, 3, 5, 1.4); A.c(58, 7);
  A.g(64, 74); A.k(65, 9); A.s(68, 9, 1); A.s(71, 9, 2); A.c(68, 7); A.c(71, 7); A.c(72, 7);
  A.p(77, 8, 2); A.p(80, 6, 2); A.p(83, 8, 2); A.c(81, 4); A.c(78, 6);
  A.g(86, 96); A.k(87, 9); A.s(90, 9, 1); A.c(90, 7); A.e(94, 9);
}},
{ n: 'Finale', b(A) {
  A.st(2, 9); A.g(0, 6); A.c(4, 8);
  A.p(8, 8, 2); A.p(11, 6, 2); A.p(14, 8, 2); A.c(12, 4); A.c(9, 6);
  A.g(17, 22); A.k(17, 9); A.s(19, 9, 2); A.c(19, 7); A.c(20, 7);
  A.m(24, 8, 2, 4, 1.6); A.c(27, 6);
  A.g(32, 37); A.k(33, 9); A.s(35, 9, 1); A.c(35, 7);
  A.p(40, 8, 2); A.p(43, 6, 2); A.p(46, 4, 2); A.p(49, 6, 2); A.p(52, 8, 2);
  A.c(44, 4); A.c(47, 2); A.c(50, 4);
  A.g(55, 62); A.k(56, 9); A.s(59, 9, 1); A.c(59, 7); A.c(61, 8);
  A.m(64, 8, 2, 4, 1.8); A.m(72, 6, 2, 4, 1.5); A.c(75, 4);
  A.p(80, 5, 2); A.p(83, 7, 2); A.c(81, 3); A.c(84, 5);
  A.g(86, 103); A.k(87, 9); A.s(90, 9, 1); A.s(94, 9, 1); A.s(98, 9, 1);
  A.c(90, 7); A.c(94, 7); A.c(98, 7); A.e(102, 9);
}}
];

function build(d) {
  const L = { s: [], h: [], c: [], k: [], m: [], e: null, st: { x: 2, y: 9 } };
  d.b({
    st: (x, y) => L.st = { x, y },
    g: (a, b) => L.s.push({ x: a * T, y: 10 * T, w: (b - a + 1) * T, h: 2 * T, t: 0 }),
    p: (x, y, w) => L.s.push({ x: x * T, y: y * T, w: w * T, h: 16, t: 1 }),
    s: (x, y, n) => L.h.push({ x: x * T, y: y * T, w: n * T, h: T }),
    c: (x, y) => L.c.push({ x: x * T + T / 2, y: y * T + T / 2, got: 0 }),
    k: (x, y) => L.k.push({ x: x * T, y: y * T, on: 0 }),
    m: (x, y, w, r, v) => L.m.push({ x: x * T, x0: x * T, y: y * T, w: w * T, h: 16, r: r * T, v, d: 1, dx: 0, t: 2 }),
    e: (x, y) => L.e = { x: x * T, y: y * T }
  });
  L.all = L.s.concat(L.m);
  L.w = Math.max(W, ...L.s.map(s => s.x + s.w), ...L.m.map(m => m.x0 + m.r + m.w), L.e.x + T) + T;
  return L;
}

/* ---------- Zustand ---------- */
let st = 'menu', lvl = 0, L, P, spawn, act = null;
let score = 0, lvScore = 0, lives = 3, tick = 0, shake = 0, banner = 0, fin = 0, parts = [];
const cam = { x: 0 }, key = {}, tch = { l: 0, r: 0, j: 0 };
const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- Sound ---------- */
let AC = null, mute = false;
function snd(f, d, type = 'sine', v = .05, to = 0) {
  if (mute) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === 'suspended') AC.resume();
    const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime;
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d);
  } catch (e) {}
}

/* ---------- Partikel ---------- */
function burst(x, y, n, c, sp = 3) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.283, v = Math.random() * sp + .5;
    parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, l: 30 + Math.random() * 20, m: 50, c, r: 2 + Math.random() * 3 });
  }
}
function dust(x, y, n) {
  for (let i = 0; i < n; i++)
    parts.push({ x: x + (Math.random() - .5) * 14, y, vx: (Math.random() - .5) * 2, vy: -Math.random() * .8, l: 20, m: 20, c: INK, r: 2 });
}

/* ---------- HUD & Overlay ---------- */
function pop(id) { const e = $(id); e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); }
function hud() {
  $('sc').textContent = score; $('lv').textContent = (lvl + 1) + '/' + LEVELS.length;
  $('li').textContent = '♥'.repeat(Math.max(lives, 0)) + '♡'.repeat(Math.max(3 - lives, 0));
}
function show(title, sub, btn, fn) {
  $('ot').textContent = title; $('os').textContent = sub; $('ob').textContent = btn;
  act = fn; $('ov').classList.remove('hide'); $('ob').focus();
}
function hide() { $('ov').classList.add('hide'); $('ob').blur(); }

/* ---------- Spielfluss ---------- */
function resetP() {
  P = { x: spawn.x, y: spawn.y, vx: 0, vy: 0, w: 20, h: 38, g: false, face: 1, ph: 0, coy: 0, buf: 0, dead: 0, sq: 0, ride: null };
}
function load(i) {
  lvl = i; L = build(LEVELS[i]); fin = 0; parts = []; banner = 150;
  spawn = { x: L.st.x * T + 10, y: L.st.y * T + T - 38 };
  resetP(); cam.x = 0; hud();
}
function startGame() { score = 0; lvScore = 0; lives = 3; load(0); st = 'play'; hide(); snd(520, .12, 'triangle', .05, 780); }
function restartLevel() { score = lvScore; lives = 3; load(lvl); st = 'play'; hide(); }
function over() { st = 'over'; show('Game Over', 'Punkte: ' + score, 'Neustart', restartLevel); }
function done() {
  if (lvl < LEVELS.length - 1) {
    st = 'done';
    show('Level ' + (lvl + 1) + ' geschafft', 'Punkte: ' + score, 'Weiter', () => { lvScore = score; lives = 3; load(lvl + 1); st = 'play'; hide(); });
  } else {
    st = 'won';
    show('Gewonnen', 'Alle ' + LEVELS.length + ' Level gemeistert. Endpunktzahl: ' + score, 'Nochmal spielen', startGame);
  }
}
function die() {
  if (P.dead) return;
  P.dead = 45; lives--; shake = 10; hud(); pop('li');
  burst(P.x + P.w / 2, P.y + P.h / 2, 22, OR, 4); burst(P.x + P.w / 2, P.y + P.h / 2, 10, INK, 3);
  snd(300, .35, 'sawtooth', .05, 60);
}
function pause() {
  if (st !== 'play') return;
  st = 'pause'; for (const k in key) key[k] = 0; tch.l = tch.r = tch.j = 0;
  show('Pause', 'Esc oder Taste drücken zum Fortsetzen', 'Weiter', resume);
}
function resume() { if (st === 'pause') { st = 'play'; hide(); } }

/* ---------- Update ---------- */
function step() {
  tick++;
  for (const m of L.m) {
    m.x += m.v * m.d;
    if (m.x >= m.x0 + m.r) { m.x = m.x0 + m.r; m.d = -1; } else if (m.x <= m.x0) { m.x = m.x0; m.d = 1; }
    m.dx = m.v * m.d;
    if (P.ride === m && !P.dead) P.x += m.dx;
  }
  for (const p of parts) { p.x += p.vx; p.y += p.vy; p.vy += .1; p.l--; }
  parts = parts.filter(p => p.l > 0);
  shake *= .85; if (banner > 0) banner--;
  const follow = () => { cam.x += (clamp(P.x + P.w / 2 - W * .42, 0, L.w - W) - cam.x) * .12; };
  if (P.dead) { if (--P.dead === 0) { lives <= 0 ? over() : resetP(); } follow(); return; }

  const lf = key.ArrowLeft || key.KeyA || tch.l, rt = key.ArrowRight || key.KeyD || tch.r;
  const jh = key.Space || key.ArrowUp || key.KeyW || tch.j;
  const d = fin ? 0 : (rt ? 1 : 0) - (lf ? 1 : 0);
  const tv = d * 4.3, ac = P.g ? .8 : .5;
  P.vx += Math.sign(tv - P.vx) * Math.min(ac, Math.abs(tv - P.vx));
  if (d) P.face = d;
  if (P.buf > 0) P.buf--;
  if (P.g) P.coy = 6; else if (P.coy > 0) P.coy--;
  if (P.buf > 0 && P.coy > 0 && !fin) {
    P.vy = -12.6; P.buf = 0; P.coy = 0; P.g = false; P.ride = null; P.sq = -.25;
    snd(420, .15, 'square', .035, 760); dust(P.x + P.w / 2, P.y + P.h, 4);
  }
  P.vy += .62 + (!jh && P.vy < -3 ? .9 : 0);
  if (P.vy > 14) P.vy = 14;

  const wasG = P.g, pv = P.vy;
  P.x += P.vx;
  for (const s of L.all) if (hit(P, s)) {
    if (P.vx > 0 || (P.vx === 0 && P.x + P.w / 2 < s.x + s.w / 2)) P.x = s.x - P.w; else P.x = s.x + s.w;
    P.vx = 0;
  }
  P.x = clamp(P.x, 0, L.w - P.w);
  const down = P.vy > 0; let col = false;
  P.y += P.vy; P.g = false; P.ride = null;
  for (const s of L.all) if (hit(P, s)) {
    if (down) { P.y = s.y - P.h; P.g = true; if (s.t === 2) P.ride = s; } else P.y = s.y + s.h;
    col = true;
  }
  if (col) P.vy = 0;
  if (P.g && !wasG && pv > 2) { P.sq = .3; dust(P.x + P.w / 2, P.y + P.h, 5); snd(140, .07, 'triangle', .05); }
  P.sq *= .8;
  if (P.g) P.ph += Math.abs(P.vx) * .12;

  const hb = { x: P.x + 3, y: P.y + 3, w: P.w - 6, h: P.h - 4 };
  for (const h of L.h) if (hit(hb, { x: h.x + 6, y: h.y + 16, w: h.w - 12, h: h.h - 16 })) { die(); return; }
  if (P.y > H + 60) { die(); return; }

  for (const c of L.c) if (!c.got && Math.hypot(c.x - (P.x + P.w / 2), c.y - (P.y + P.h / 2)) < 24) {
    c.got = 1; score += 10; hud(); pop('sc'); burst(c.x, c.y, 9, TQ, 2.5); snd(880, .12, 'sine', .05, 1320);
  }
  for (const k of L.k) if (!k.on && hit(P, { x: k.x, y: k.y - 10, w: T, h: T + 10 })) {
    k.on = 1; spawn = { x: k.x + 10, y: k.y + T - P.h - .01 }; burst(k.x + 14, k.y, 14, TQ, 3); snd(600, .25, 'triangle', .05, 900);
  }
  if (!fin && hit(P, { x: L.e.x, y: L.e.y - T, w: T, h: 2 * T })) {
    fin = 60; score += 100; hud(); pop('sc');
    burst(L.e.x + T / 2, L.e.y - 10, 30, TQ, 5); burst(L.e.x + T / 2, L.e.y - 10, 20, OR, 5);
    snd(660, .5, 'triangle', .06, 1320);
  }
  if (fin && --fin === 0) { done(); return; }
  follow();
}

/* ---------- Zeichnen ---------- */
function drawPlayer() {
  if (P.dead) return;
  ctx.save();
  ctx.translate(P.x + P.w / 2, P.y + P.h);
  ctx.scale(P.face * (1 + P.sq), 1 - P.sq);
  ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = INK;
  const air = !P.g, s = air ? 0 : Math.sin(P.ph) * 7;
  ctx.translate(0, -(P.g && Math.abs(P.vx) > .5 ? Math.abs(Math.sin(P.ph)) * 1.5 : 0));
  ctx.beginPath();
  ctx.moveTo(0, -25); ctx.lineTo(0, -13);
  if (air) {
    ctx.moveTo(0, -13); ctx.lineTo(6, -5); ctx.moveTo(0, -13); ctx.lineTo(-5, -3);
    const up = P.vy < 0 ? -28 : -17;
    ctx.moveTo(0, -22); ctx.lineTo(8, up); ctx.moveTo(0, -22); ctx.lineTo(-7, up + 1);
  } else {
    ctx.moveTo(0, -13); ctx.lineTo(s, 0); ctx.moveTo(0, -13); ctx.lineTo(-s, 0);
    ctx.moveTo(0, -22); ctx.lineTo(-s * .8, -14); ctx.moveTo(0, -22); ctx.lineTo(s * .8, -14);
  }
  ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -31, 6, 0, 6.283); ctx.fillStyle = BG; ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(2.5, -32, 1.3, 0, 6.283); ctx.fill();
  ctx.strokeStyle = OR; ctx.lineWidth = 3; ctx.beginPath();
  const w = Math.sin(tick * .3) * 2;
  ctx.moveTo(-1, -25); ctx.lineTo(-8, -24 + w - P.vy * .3); ctx.lineTo(-13, -22 - w - P.vy * .5); ctx.stroke();
  ctx.restore();
}

function draw() {
  ctx.setTransform(R, 0, 0, R, 0, 0);
  ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(17,17,17,.05)'; ctx.lineWidth = 1; ctx.beginPath();
  for (let x = -(cam.x * .4) % 80; x < W; x += 80) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
  for (let y = 40; y < H; y += 80) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
  ctx.stroke();
  ctx.save();
  ctx.translate(-Math.round(cam.x) + (Math.random() - .5) * shake, (Math.random() - .5) * shake);
  for (const s of L.s) {
    ctx.fillStyle = INK; ctx.fillRect(s.x, s.y, s.w, s.h);
    if (s.t === 1) { ctx.fillStyle = TQ; ctx.fillRect(s.x, s.y, s.w, 4); }
  }
  for (const m of L.m) {
    ctx.fillStyle = TQ; ctx.fillRect(m.x, m.y, m.w, m.h);
    ctx.fillStyle = INK; ctx.fillRect(m.x, m.y + m.h - 4, m.w, 4);
  }
  ctx.fillStyle = OR;
  for (const h of L.h) for (let i = 0; i < h.w / T; i++) {
    const x = h.x + i * T; ctx.beginPath();
    ctx.moveTo(x + 3, h.y + T); ctx.lineTo(x + T / 2, h.y + 8); ctx.lineTo(x + T - 3, h.y + T); ctx.fill();
  }
  for (const k of L.k) {
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(k.x + 14, k.y + T); ctx.lineTo(k.x + 14, k.y - 10); ctx.stroke();
    ctx.fillStyle = k.on ? TQ : OR; ctx.beginPath();
    ctx.moveTo(k.x + 14, k.y - 10); ctx.lineTo(k.x + 34, k.y); ctx.lineTo(k.x + 14, k.y + 10); ctx.fill();
  }
  ctx.lineWidth = 3;
  for (const c of L.c) if (!c.got) {
    const y = c.y + Math.sin(tick / 20 + c.x) * 3;
    ctx.strokeStyle = TQ; ctx.beginPath(); ctx.arc(c.x, y, 8, 0, 6.283); ctx.stroke();
    ctx.fillStyle = OR; ctx.beginPath(); ctx.arc(c.x, y, 2.5, 0, 6.283); ctx.fill();
  }
  const cx = L.e.x + T / 2, by = L.e.y + T;
  ctx.strokeStyle = TQ; ctx.lineWidth = 4; ctx.beginPath();
  ctx.moveTo(cx - 18, by); ctx.lineTo(cx - 18, by - 48); ctx.arc(cx, by - 48, 18, Math.PI, 0); ctx.lineTo(cx + 18, by); ctx.stroke();
  ctx.fillStyle = OR; ctx.beginPath(); ctx.arc(cx, by - 30, 6 + Math.sin(tick / 10) * 2, 0, 6.283); ctx.fill();
  drawPlayer();
  for (const p of parts) { ctx.globalAlpha = Math.min(1, p.l / p.m); ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, p.r, p.r); }
  ctx.globalAlpha = 1;
  ctx.restore();
  if (banner > 0 && st === 'play') {
    ctx.globalAlpha = Math.min(1, banner / 30);
    ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.font = '700 22px system-ui,sans-serif';
    ctx.fillText('Level ' + (lvl + 1) + ': ' + LEVELS[lvl].n, W / 2, 90);
    ctx.fillStyle = OR; ctx.fillRect(W / 2 - 40, 102, 40, 4); ctx.fillStyle = TQ; ctx.fillRect(W / 2, 102, 40, 4);
    ctx.globalAlpha = 1;
  }
}

let last = 0, acc = 0;
function loop(ts) {
  const dt = Math.min(ts - last, 100); last = ts;
  if (st === 'play') { acc += dt; while (acc >= 16.667) { step(); acc -= 16.667; } } else acc = 0;
  draw(); requestAnimationFrame(loop);
}

/* ---------- Eingaben ---------- */
const JUMP = ['Space', 'ArrowUp', 'KeyW'];
addEventListener('keydown', e => {
  if (JUMP.concat(['ArrowLeft', 'ArrowRight', 'ArrowDown']).includes(e.code) && st === 'play') e.preventDefault();
  if (e.repeat) return;
  if (e.code === 'Escape' || e.code === 'KeyP') { st === 'play' ? pause() : resume(); return; }
  if (st !== 'play') return;
  key[e.code] = 1;
  if (JUMP.includes(e.code)) P.buf = 7;
});
addEventListener('keyup', e => { key[e.code] = 0; });
addEventListener('blur', pause);
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

[['tl', 'l'], ['tr', 'r'], ['tj', 'j']].forEach(([id, k]) => {
  const b = $(id);
  b.addEventListener('pointerdown', e => {
    e.preventDefault(); tch[k] = 1; b.classList.add('on');
    if (k === 'j' && st === 'play') P.buf = 7;
    try { b.setPointerCapture(e.pointerId); } catch (_) {}
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => b.addEventListener(n, () => { tch[k] = 0; b.classList.remove('on'); }));
  b.addEventListener('contextmenu', e => e.preventDefault());
});
const showTouch = () => document.body.classList.add('touch');
if (matchMedia('(pointer:coarse)').matches) showTouch();
addEventListener('touchstart', showTouch, { once: true, passive: true });

$('ob').addEventListener('click', () => { if (act) act(); });
$('bp').addEventListener('click', () => { st === 'play' ? pause() : resume(); $('bp').blur(); });
$('bm').addEventListener('click', () => { mute = !mute; $('bm').classList.toggle('off', mute); $('bm').blur(); });

/* ---------- Start ---------- */
load(0);
show('Strichsprung', 'A / D oder Pfeiltasten laufen, Leertaste springen, Esc pausiert. Sammle Münzen, meide Orange, erreiche das Tor.', 'Start', startGame);
requestAnimationFrame(loop);
})();
