/* ================================================================
   MINIHRY
   1. Polnočná niť   (rytmus: iskra beží po niti, navliekaš korálky)
   2. Lapač príveskov (chytáš prívesky do mušle)
   Ľahšie/ťažšie: zmeň čísla v NIT a LAPAC.
================================================================ */
const NIT = { kola: 8, tempo: 84, zrychlenie: 7, presne: 65, dobre: 140, sviecky: 5 };   /* ms */
const LAPAC = { sekundy: 40, rychlost: 190 };

/* ---------- kreslenie príveskov (spoločné pre obe hry) ---------- */
function orb(g, x, y, r, col) {
  const q = g.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r);
  q.addColorStop(0, '#fff'); q.addColorStop(.45, col[0]); q.addColorStop(1, col[1]);
  g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
}
const PERLA = ['#eef0f7', '#8b91a3'], MODRA = ['#b9cbff', '#4d5f9c'], RUZA = ['#f0c3d0', '#8a3a55'], TMAVA = ['#4a4a55', '#17171b'];
function star(g, x, y, r, n = 5, k = .45, rot = 0) {
  g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot - Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r * k : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath();
}
function silver(g, r) { const q = g.createLinearGradient(-r, -r, r, r); q.addColorStop(0, '#fff'); q.addColorStop(.5, '#aab0c0'); q.addColorStop(.6, '#7c8296'); q.addColorStop(1, '#eef1f8'); return q; }
function krizik(g, r) { obrazok(g, 'K', r * 2.5); }
function kridlo(g, r) { obrazok(g, 'W', r * 2.7); }

/* ---------- zvuk: jemné zvončeky, všetko vyrobené v prehliadači ---------- */
let ac = null, out = null;
function sound() {
  if (ac) { ac.resume(); return; }
  const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
  ac = new A(); out = ac.createGain(); out.gain.value = .32;
  const d = ac.createDelay(1), f = ac.createGain(); d.delayTime.value = .31; f.gain.value = .33;
  out.connect(ac.destination); out.connect(d); d.connect(f); f.connect(d); f.connect(ac.destination);
}
function tone(hz, len = 1.2, vol = .5, type = 'sine') {
  if (!ac) return; const t = ac.currentTime;
  [[1, 1], [2.76, .22]].forEach(([m, v]) => {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = hz * m;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + len / (m > 1 ? 3 : 1));
    o.connect(g).connect(out); o.start(t); o.stop(t + len);
  });
}
const nota = n => 220 * 2 ** (n / 12);
const STUPNICA = [0, 3, 5, 7, 10, 12, 15, 17, 19];      /* molová pentatonika */
const BAS = [0, -4, -7, -5];

function sprav(canvas, draw) {     /* slučka beží, len kým je hra na obrazovke */
  let on = false, last = 0; const step = t => { if (!on) return; const dt = Math.min(.05, (t - last) / 1000); last = t; draw(t, dt); requestAnimationFrame(step); };
  new IntersectionObserver(e => { const v = e[0].isIntersecting; if (v && !on) { on = true; last = performance.now(); requestAnimationFrame(step); } else if (!v) { on = false; canvas.dispatchEvent(new Event('prec')); } }).observe(canvas);
}
function napis(g, txt, x, y, px, col = '#fff', font = "'Jacquard 24'") { g.font = `${px}px ${font}, serif`; g.textAlign = 'center'; g.fillStyle = col; g.fillText(font === 'Mansalva' ? txt : String(txt).toLowerCase(), x, y); }

/* ================= 1. POLNOČNÁ NIŤ ================= */
(() => {
  const c = $('threadGame'), g = c.getContext('2d'), W = 960, H = 600, KROKOV = 16;
  let mode = 'idle', lap = 0, lapT = 0, dir = 1, beads = [], strung = [], sparks = [], flash = [], trail = [], candles = NIT.sviecky, score = 0, combo = 0, top = 0, acc = 0, count = 0, lastBeat = -1, clean = true, shake = 0;
  let best = +store.get('nanaqmiNitBest', 0); $('threadBest').textContent = best;

  /* tvar nite: náhrdelník na neviditeľnom krku */
  const N = 480, path = [];
  for (let i = 0; i < N; i++) { const a = -Math.PI / 2 + i / N * 2 * Math.PI, s = Math.sin(a), k = Math.cos(a); path.push([W / 2 + 300 * k * (1 - .16 * Math.max(0, s)) , 252 + 185 * s + (s > 0 ? 42 * s ** 6 : 0)]); }
  const at = u => { u = ((u % 1) + 1) % 1 * N; const i = Math.floor(u), f = u - i, a = path[i], b = path[(i + 1) % N]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; };
  const stars = Array.from({ length: 90 }, () => [Math.random() * W, Math.random() * H, Math.random() * 1.5 + .4, Math.random() * 7]);
  const lapMs = () => KROKOV * 30000 / (NIT.tempo + lap * NIT.zrychlenie);

  function pattern() {
    const want = Math.min(10, 5 + Math.ceil(lap * .7)), slots = [];
    const strong = [4, 8, 12, 6, 10, 14], weak = [3, 5, 7, 9, 11, 13, 15];
    const bag = [...strong.sort(() => Math.random() - .3), ...weak.sort(() => Math.random() - .5)];
    if (lap < 2) bag.splice(6);
    for (const s of bag) if (slots.length < want) slots.push(s);
    slots.sort((a, b) => a - b); let n = Math.floor(Math.random() * 4);
    beads = slots.map((s, i) => { n = Math.max(0, Math.min(8, n + pick([-2, -1, 1, 1, 2]))); return { s, n, cross: s === 8 && lap % 2 === 1, st: 0 }; });
  }
  function nextLap(now) { lap++; lapT = now; dir = lap >= 4 && lap % 2 ? -1 : 1; clean = true; lastBeat = -1; trail = []; pattern(); }
  function start() {
    sound(); music.pause(); mode = 'play'; lap = -1; strung = []; sparks = []; flash = []; candles = NIT.sviecky; score = combo = top = acc = count = 0;
    nextLap(performance.now()); $('threadSave').hidden = true; c.focus({ preventScroll: true });
    if (innerWidth < 820) c.scrollIntoView({ block: 'center' });
  }
  function end(win) {
    mode = win ? 'win' : 'lose'; beads = [];
    if (score > best) { best = score; store.set('nanaqmiNitBest', best); $('threadBest').textContent = best; }
    $('threadSave').hidden = strung.length < 1;
    (win ? [0, 7, 12, 15, 19] : [7, 3, 0]).forEach((n, i) => setTimeout(() => tone(nota(n), 2, .4), i * 130));
  }
  const pos = b => at(dir * b.s / KROKOV), when = b => lapT + b.s / KROKOV * lapMs();
  function burst(x, y, col, n = 14) { for (let i = 0; i < n; i++) { const a = Math.random() * 7, v = 40 + Math.random() * 150; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 1, col }); } }
  function say(x, y, txt, col) { flash.push({ x, y, txt, col, t: 1 }); }
  function miss(b) { const [x, y] = pos(b); b.st = 2; combo = 0; count++; clean = false; if (lap > 0) candles--;   /* prvé kolo je cvičné */ shake = 1; say(x, y - 24, T('mimo', 'missed'), '#e58ba3'); tone(92, .5, .5, 'triangle'); if (candles <= 0) end(false); }
  function hit() {
    if (mode !== 'play') return;
    const now = performance.now(); let b = null, d = 1e9;
    for (const x of beads) if (!x.st && Math.abs(now - when(x)) < d) { d = Math.abs(now - when(x)); b = x; }
    if (!b || d > NIT.dobre) { combo = 0; tone(150, .12, .25, 'triangle'); return; }
    const ok = d <= NIT.presne, [x, y] = pos(b); b.st = 1; combo++; top = Math.max(top, combo); count++; acc += ok ? 1 : .5;
    score += Math.round((ok ? 100 : 50) * (b.cross ? 2 : 1) * (1 + Math.min(combo, 50) * .04));
    strung.push({ u: (((dir * b.s / KROKOV) % 1) + 1) % 1, col: b.cross ? 'x' : ok ? pick([PERLA, PERLA, RUZA]) : MODRA });
    tone(nota(STUPNICA[b.n]) * 2, 1.5, .55); if (b.cross) tone(nota(STUPNICA[b.n] + 7) * 2, 1.8, .3);
    burst(x, y, ok ? '#fff' : '#b9cbff', ok ? 18 : 8); say(x, y - 24, ok ? T('krása', 'lovely') : T('dobre', 'good'), ok ? '#fff' : '#b9cbff');
  }
  function candle(x, y, lit, t) {
    g.fillStyle = lit ? '#e9ebf3' : '#4a4a55'; g.beginPath(); g.roundRect(x - 7, y - 34, 14, 34, 3); g.fill(); g.fillStyle = '#7c8296'; g.fillRect(x - 13, y, 26, 4);
    if (lit) { const w = Math.sin(t / 170 + x) * 2; const q = g.createRadialGradient(x, y - 46, 1, x, y - 46, 30); q.addColorStop(0, '#cfdcff66'); q.addColorStop(1, '#cfdcff00'); g.fillStyle = q; g.fillRect(x - 30, y - 76, 60, 60); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x + w, y - 60); g.quadraticCurveTo(x + 9, y - 42, x, y - 36); g.quadraticCurveTo(x - 9, y - 42, x + w, y - 60); g.fill(); }
    else { g.strokeStyle = '#6c7288'; g.beginPath(); g.moveTo(x, y - 35); g.quadraticCurveTo(x + 6 + Math.sin(t / 500 + x) * 4, y - 48, x, y - 62); g.stroke(); }
  }
  /* hotový náhrdelník: navlečené korálky vedľa seba od stredu dole */
  function necklace(g, t, grow = 1) {
    const all = strung, n = Math.max(all.length, 1), gap = Math.min(.03, .96 / n);
    all.forEach((b, i) => { if (i > n * grow) return; const k = (i % 2 ? 1 : -1) * Math.ceil(i / 2), [x, y] = at(.5 + k * gap);
      if (b.col === 'x') { g.save(); g.translate(x, y + 16); g.rotate(Math.sin(t / 700 + i) * .12); krizik(g, 20); g.restore(); orb(g, x, y - 6, 5, PERLA); } else orb(g, x, y, i ? 9.5 : 14, b.col); });
  }
  function back(g, t) {
    const q = g.createRadialGradient(W / 2, 260, 40, W / 2, 260, 560); q.addColorStop(0, '#34384b'); q.addColorStop(.6, '#1c1d27'); q.addColorStop(1, '#101014'); g.fillStyle = q; g.fillRect(0, 0, W, H);
    for (const s of stars) { g.globalAlpha = .35 + .35 * Math.sin(t / 900 + s[3]); g.fillStyle = '#fff'; g.beginPath(); g.arc(s[0], s[1], s[2], 0, 7); g.fill(); } g.globalAlpha = 1;
    g.strokeStyle = '#8b91a3'; g.lineWidth = 1.6; g.beginPath(); path.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.stroke(); g.lineWidth = 1;
  }
  let ended = 0;
  sprav(c, (t, dt) => {
    const now = performance.now(); g.save(); shake = Math.max(0, shake - dt * 4); if (!calm) g.translate(Math.sin(t / 18) * 6 * shake, 0);
    back(g, t);
    if (mode === 'play') {
      ended = 0;
      if (now - lapT >= lapMs()) {
        if (clean && candles < NIT.sviecky) { candles++; say(W / 2, 530, T('sviečka sa rozhorela', 'a candle relit'), '#fff'); }
        if (lap + 1 >= NIT.kola) end(true); else nextLap(lapT + lapMs());
      }
    }
    if (mode === 'play') {
      const p = (now - lapT) / lapMs(), beat = Math.floor(p * 4);
      if (beat !== lastBeat) { lastBeat = beat; tone(nota(BAS[lap % 4]) / 2, 1.4, .5, 'triangle'); tone(nota(BAS[lap % 4] + 7), .5, .12); }
      for (const b of beads) if (!b.st && now - when(b) > NIT.dobre) { miss(b); if (mode !== 'play') break; }
      for (const b of beads) {
        const [x, y] = pos(b), near = Math.max(0, 1 - Math.abs(now - when(b)) / 420);
        if (b.st === 1) { if (b.cross) { g.save(); g.translate(x, y); krizik(g, 24); g.restore(); } else orb(g, x, y, 15, PERLA); }
        else { if (near > 0 && !b.st) { const q = g.createRadialGradient(x, y, 8, x, y, 46); q.addColorStop(0, `rgba(207,220,255,${near * .7})`); q.addColorStop(1, 'rgba(207,220,255,0)'); g.fillStyle = q; g.fillRect(x - 46, y - 46, 92, 92); }
          if (b.cross) { g.save(); g.translate(x, y); g.globalAlpha = b.st ? .25 : .65 + near * .35; krizik(g, 24); g.restore(); }
          else { g.fillStyle = b.st ? '#2a2a30' : '#17171b'; g.strokeStyle = b.st ? '#7d1f3a' : '#dfe3ee'; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, 15, 0, 7); g.fill(); g.stroke(); g.lineWidth = 1; } }
      }
      const [x, y] = at(dir * p); trail.push([x, y]); if (trail.length > 26) trail.shift();
      trail.forEach((q, i) => { g.globalAlpha = i / trail.length * .7; g.fillStyle = '#cfdcff'; g.beginPath(); g.arc(q[0], q[1], i / trail.length * 6, 0, 7); g.fill(); }); g.globalAlpha = 1;
      g.shadowColor = '#cfdcff'; g.shadowBlur = 24; g.fillStyle = '#fff'; star(g, x, y, 21, 4, .24, t / 500); g.fill(); g.shadowBlur = 0;
      napis(g, score, W / 2, 250, 84); if (combo > 1) napis(g, T(`${combo} v rade`, `${combo} in a row`), W / 2, 296, 24, '#cfdcff', 'Mansalva');
      napis(g, (lap ? T(`kolo ${lap + 1} z ${NIT.kola}`, `round ${lap + 1} of ${NIT.kola}`) : T('cvičné kolo', 'practice round')) + (dir < 0 ? T(', opačne!', ', backwards!') : ''), W / 2, 336, 22, dir < 0 ? '#f0c3d0' : '#aab0c0', 'Mansalva');
      for (let i = 0; i < NIT.sviecky; i++) candle(W / 2 + (i - (NIT.sviecky - 1) / 2) * 46, 576, i < candles, t);
    } else if (mode === 'idle') {
      for (let i = 0; i < 46; i++) { const [x, y] = at(.5 + (i - 22.5) * .0205); orb(g, x, y, i % 6 === 3 ? 11 : 7, i % 6 === 3 ? MODRA : PERLA); }
      napis(g, T('Polnočná niť', 'Midnight Thread'), W / 2, 262, 74); napis(g, T('klikni a začni navliekať', 'click to start stringing'), W / 2, 308, 26, '#cfdcff', 'Mansalva');
    } else {
      ended += dt; necklace(g, t, Math.min(1, ended / 1.6));
      const pc = count ? Math.round(acc / count * 100) : 0;
      napis(g, mode === 'win' ? T('Náhrdelník je hotový', 'Your necklace is done') : T('Sviečky zhasli', 'The candles went out'), W / 2, 210, 58);
      napis(g, score, W / 2, 292, 84); napis(g, T(`presnosť ${pc} %, najviac ${top} v rade`, `accuracy ${pc}%, best streak ${top}`), W / 2, 334, 24, '#cfdcff', 'Mansalva');
    }
    for (let i = sparks.length; i--;) { const s = sparks[i]; s.t -= dt * 1.8; if (s.t <= 0) { sparks.splice(i, 1); continue; } s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 160 * dt; g.globalAlpha = s.t; g.fillStyle = s.col; star(g, s.x, s.y, 6 * s.t + 1, 4, .3); g.fill(); }
    for (let i = flash.length; i--;) { const f = flash[i]; f.t -= dt * 1.4; if (f.t <= 0) { flash.splice(i, 1); continue; } g.globalAlpha = Math.min(1, f.t * 2); napis(g, f.txt, f.x, f.y - (1 - f.t) * 26, 26, f.col, 'Mansalva'); }
    g.globalAlpha = 1; g.restore();
  });
  c.addEventListener('pointerdown', e => { e.preventDefault(); c.focus({ preventScroll: true }); if (mode === 'play') hit(); else if (mode === 'idle' || ended > 1) start(); });
  c.addEventListener('keydown', e => { if (e.code !== 'Space' && e.key !== 'Enter') return; e.preventDefault(); if (e.repeat) return; if (mode === 'play') hit(); else if (mode === 'idle' || ended > 1) start(); });
  const stop = () => { if (mode === 'play') { mode = 'idle'; beads = []; } };
  c.addEventListener('prec', stop); document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  $('threadStart').onclick = start;
  $('threadSave').onclick = () => {
    const k = document.createElement('canvas'); k.width = W; k.height = H; const q = k.getContext('2d'); back(q, 0); necklace(q, 0); napis(q, 'nanaqmi', W / 2, 290, 84);
    try { const a = document.createElement('a'); a.download = 'nanaqmi-nahrdelnik.png'; a.href = k.toDataURL('image/png'); a.click(); } catch (e) {}
  };
})();

/* ================= 2. LAPAČ PRÍVESKOV ================= */
(() => {
  const c = $('charmGame'), g = c.getContext('2d'), W = 960, H = 600;
  let on = false, over = false, left = 0, score = 0, x = W / 2, tx = x, items = [], pops = [], wait = 0, keys = {}, squash = 0;
  let best = +store.get('nanaqmiCharmBest', 0); $('charmBest').textContent = best;
  const DRUHY = ['perla', 'perla', 'kriz', 'kridlo', 'hviezda', 'trn'];
  function kus(d, r) {
    if (d === 'perla') orb(g, 0, 0, r * .75, PERLA); else if (d === 'kriz') krizik(g, r); else if (d === 'kridlo') kridlo(g, r);
    else if (d === 'hviezda') { g.shadowColor = '#f0c3d0'; g.shadowBlur = 26; obrazok(g, 'T', r * 2.9); g.shadowBlur = 0; orb(g, 0, r * .16, r * .3, RUZA); }
    else { g.strokeStyle = '#9b2f4d'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(-r, r * .7); g.quadraticCurveTo(0, -r * .3, r, -r * .8); g.stroke(); g.fillStyle = '#9b2f4d'; [[-.5, .25, -1], [.05, -.1, 1], [.55, -.5, -1]].forEach(([a, b, s]) => { g.beginPath(); g.moveTo(r * (a - .16), r * b); g.lineTo(r * (a + .16), r * b); g.lineTo(r * (a + .1 * s), r * b + s * r * .6); g.fill(); }); g.lineWidth = 1; }
  }
  function musla() {
    g.save(); g.translate(x, H - 80); g.scale(1 + squash * .12, 1 - squash * .16); g.shadowColor = '#000a'; g.shadowBlur = 16; g.shadowOffsetY = 6; obrazok(g, 'kos', 158); g.restore();
  }
  function start() { sound(); music.pause(); on = true; over = false; left = LAPAC.sekundy; score = 0; items = []; pops = []; wait = 0; $('charmStart').disabled = true; c.focus({ preventScroll: true }); }
  function finish() { on = false; over = true; $('charmStart').disabled = false; if (score > best) { best = score; store.set('nanaqmiCharmBest', best); $('charmBest').textContent = best; } }
  sprav(c, (t, dt) => {
    const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#17171f'); q.addColorStop(1, '#3a3f56'); g.fillStyle = q; g.fillRect(0, 0, W, H);
    g.fillStyle = '#e9ebf3'; g.beginPath(); g.arc(790, 120, 56, 0, 7); g.fill(); g.fillStyle = '#1c1d27'; g.beginPath(); g.arc(766, 108, 52, 0, 7); g.fill();
    g.fillStyle = '#14141a'; g.beginPath(); g.moveTo(0, H);   /* silueta cintorína */
    [[0, 470], [60, 470], [60, 420], [90, 385], [120, 420], [120, 480], [210, 480], [210, 380], [190, 380], [190, 362], [210, 362], [210, 330], [228, 330], [228, 362], [248, 362], [248, 380], [228, 380], [228, 490], [420, 505], [640, 495], [640, 430], [675, 390], [710, 430], [710, 480], [820, 475], [820, 420], [806, 420], [806, 406], [820, 406], [820, 380], [834, 380], [834, 406], [848, 406], [848, 420], [834, 420], [834, 470], [W, 460], [W, H]].forEach(p => g.lineTo(...p)); g.fill();
    if (on) {
      const p = 1 - left / LAPAC.sekundy; left -= dt; if (left <= 0) finish();
      if (keys.ArrowLeft) tx -= 720 * dt; if (keys.ArrowRight) tx += 720 * dt; tx = Math.max(74, Math.min(W - 74, tx)); x += (tx - x) * Math.min(1, dt * 18);
      if ((wait -= dt) <= 0) { wait = .72 - p * .38; items.push({ x: 50 + Math.random() * (W - 100), y: -30, d: pick(DRUHY), v: LAPAC.rychlost * (.8 + Math.random() * .5) * (1 + p * .9), p: Math.random() * 7 }); }
      for (let i = items.length; i--;) {
        const o = items[i]; o.y += o.v * dt; o.p += dt * 2;
        if (o.y > H - 84 && o.y < H - 36 && Math.abs(o.x - x) < 82) {
          const b = o.d === 'hviezda' ? 3 : o.d === 'trn' ? -3 : 1; score = Math.max(0, score + b); squash = 1; pops.push({ x: o.x, y: H - 100, txt: (b > 0 ? '+' : '') + b, bad: b < 0, t: 1 }); items.splice(i, 1);
          b < 0 ? tone(98, .5, .5, 'triangle') : tone(nota(pick(STUPNICA)) * 2, .9, .4);
        } else if (o.y > H + 40) items.splice(i, 1);
      }
      napis(g, score, W / 2, 86, 74); napis(g, T(`${Math.ceil(left)} s`, `${Math.ceil(left)} s`), 70, 56, 28, '#cfdcff', 'Mansalva');
    }
    squash = Math.max(0, squash - dt * 5);
    for (const o of items) { g.save(); g.translate(o.x, o.y); g.rotate(Math.sin(o.p) * .4); if (!on) g.globalAlpha = .3; kus(o.d, 24); g.restore(); }
    musla();
    for (let i = pops.length; i--;) { const o = pops[i]; o.t -= dt * 1.6; if (o.t <= 0) { pops.splice(i, 1); continue; } g.globalAlpha = o.t; napis(g, o.txt, o.x, o.y - (1 - o.t) * 40, 34, o.bad ? '#e58ba3' : '#fff', 'Mansalva'); g.globalAlpha = 1; }
    if (!on) { napis(g, over ? T('Koniec', 'Time’s up') : T('Lapač príveskov', 'Charm Catcher'), W / 2, 240, 74); napis(g, over ? T(`chytené za ${score} bodov, klikni a skús znova`, `${score} points, click to try again`) : T('klikni a chytaj', 'click to play'), W / 2, 290, 26, '#cfdcff', 'Mansalva'); }
  });
  const move = e => { const b = c.getBoundingClientRect(); tx = (e.clientX - b.left) * W / b.width; };
  c.addEventListener('pointermove', move);
  c.addEventListener('pointerdown', e => { move(e); if (!on) start(); });
  c.addEventListener('keydown', e => { if (e.key.startsWith('Arrow')) { keys[e.key] = true; if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') e.preventDefault(); } if ((e.key === ' ' || e.key === 'Enter') && !on) { e.preventDefault(); start(); } });
  c.addEventListener('keyup', e => keys[e.key] = false); c.addEventListener('blur', () => keys = {});
  c.addEventListener('prec', () => { if (on) { on = false; items = []; $('charmStart').disabled = false; } });
  $('charmStart').onclick = start;
})();
