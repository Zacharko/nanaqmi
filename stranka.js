/* ================================================================
   POŽEHNANIA: každý riadok je [slovensky, anglicky].
   Pridaj ďalší riadok alebo nejaký zmaž.
================================================================ */
const POZEHNANIA = [
  ['Nech ti cestu svietia tiché hviezdy.', 'May your path be lit by quiet stars.'],
  ['Niekto ťa drží, aj v tichu.', 'You are held, even in the silence.'],
  ['Nech je dnešok mäkký ako padajúce perie.', 'Let today be soft, like feathers falling.'],
  ['Tvoje srdce je katedrála. Zaobchádzaj s ním nežne.', 'Your heart is a cathedral, treat it gently.'],
  ['Mesiac dnes stráži tvoje tajomstvá.', 'The moon keeps your secrets safe tonight.'],
  ['Nikdy si to nemala niesť celé sama.', 'You were never meant to carry it all alone.'],
  ['Mäkké srdcia prežijú aj najchladnejšie zimy.', 'Soft hearts survive the coldest winters.'],
  ['Aj anjeli potrebujú padnúť niekam do mäkkého.', 'Even angels need somewhere soft to fall.'],
  ['Nech je tvoja nežnosť tvojím brnením.', 'Let your softness be its own kind of armor.'],
  ['Kvitneš svojím vlastným tempom.', 'You are blooming at your own gentle pace.'],
  ['Nech je čaj teplý a starosti ľahké.', 'May your tea be warm and your burdens light.'],
  ['Tiché srdce je mocná vec.', 'A quiet heart is a powerful thing.'],
  ['V tomto malom vrecku sveta si v bezpečí.', 'You are safe in this little pocket of the world.']
];

/* Čierny režim má vlastné požehnania. */
const TEMNE_POZEHNANIA = [
  ['Nech ti nikdy nedôjdu sviečky.', 'May you never run out of candles.'],
  ['Tma nie je prázdna. Len sa pozerá naspäť.', 'The dark isn’t empty. It is just looking back.'],
  ['Pozvi dnu len toho, kto vie odísť.', 'Only invite in those who know how to leave.'],
  ['Nech ťa ráno nájde až poobede.', 'May the morning not find you before noon.'],
  ['Pavúk ti upratal roh. Poďakuj mu.', 'The spider tidied your corner. Say thank you.'],
  ['Aj netopier vidí svet hore nohami a lieta.', 'A bat sees the world upside down and still flies.'],
  ['Čo je naozaj tvoje, vráti sa po západe slnka.', 'What is truly yours comes back after sunset.'],
  ['Maj tesáky, ale hryz len čokoládu.', 'Have fangs, but only bite chocolate.']
];

/* ================================================================
   MOCHI: čo hovorí a ako rýchlo hladne
================================================================ */
const MOCHI = {
  jedlo:   [['mňam, ďakujem!', 'yum yum, thank you!'], ['mmm, výborné', 'mmm, delicious'], ['ešte, prosím?', 'more please?']],
  hladkanie:[['toto mám rád', 'i love pets'], ['pradie od šťastia', '*happy purring*'], ['ťuk ňufákom do ruky', '*nuzzles your hand*']],
  hra:     [['juchúú, to bola zábava!', 'wheee, that was fun!!'], ['ešte raz, ešte raz!', 'again, again!!'], ['najlepší deň na svete', 'best day ever']],
  smutok:  [['...som trochu hladný', "...i'm a little hungry"], ['...je mi smutno', '...feeling a bit lonely'], ['...chýbal si mi', '...missed you']],
  /* keď je z neho upír */
  jedloNoc: [['mňam, paradajková šťava', 'yum, tomato juice'], ['čerešne! moja krvná skupina', 'cherries! my blood type'], ['ešte jeden dúšok?', 'one more sip?']],
  hladkanieNoc: [['pozor, hryziem. trošičku', 'careful, i bite. a little'], ['zabalí ťa do plášťa', '*wraps you in the cape*'], ['studené labky, teplé srdce', 'cold paws, warm heart']],
  hraNoc: [['letím! skoro!', 'i’m flying! almost!'], ['schovávačka v rakve?', 'hide and seek in the coffin?'], ['do úsvitu máme čas', 'we have until dawn']],
  levely:  [[0, 'bábätko', 'baby'], [15, 'mláďa', 'young'], [40, 'dospelák', 'grown'], [80, 'nebeský', 'celestial']],
  tikMs: 15000   /* väčšie číslo = hladne pomalšie */
};

/* ================================================================
   SEZÓNA: čo padá v pozadí. 'auto' ide podľa mesiaca
   (december až február sneh, marec až máj lupene, október netopiere, inak perie).
   Alebo napíš natvrdo: 'sneh', 'lupene', 'netopiere', 'perie'
================================================================ */
const SEZONA = 'auto';

/* ---------------- odtiaľto nižšie už netreba nič meniť ---------------- */
const $ = id => document.getElementById(id);
const root = document.documentElement;
const T = (sk, en) => root.dataset.lang === 'sk' ? sk : en;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
};
const noc = () => root.classList.contains('noc');
const pick = a => a[Math.floor(Math.random() * a.length)];

/* ===== jazyk ===== */
$('langBtn').onclick = () => {
  root.dataset.lang = root.lang = T('en', 'sk');
  store.set('nanaqmiLang', root.lang);
  dispatchEvent(new Event('jazyk'));
};

/* ===== hudba v pozadí ===== */
const music = $('bgMusic'), musicBtn = $('musicBtn');
music.volume = .4;
function musicLabel() {
  musicBtn.textContent = music.paused ? T('Pustiť hudbu', 'Play music') : T('Stíšiť hudbu', 'Pause music');
  musicBtn.setAttribute('aria-pressed', !music.paused);
}
musicBtn.onclick = () => music.paused ? music.play().catch(() => {}) : music.pause();
music.onplay = music.onpause = musicLabel;
addEventListener('jazyk', musicLabel); musicLabel();

/* ===== menu: náhrdelník s príveskami. Hojdá sa a keď zaň potiahneš dole, pretrhne sa ===== */
(() => {
  const nav = $('necklace'), svg = nav.querySelector('.strand'), links = [...nav.querySelectorAll('a')];
  const sw = links.map(() => ({ a: 0, v: 0, x: 0, y: 0, row: 0, dy: 0, vy: 0 }));
  nav.classList.add('live');
  const drops = [18, 40, 26, 52, 62, 52, 26, 40, 18];
  let beads = [], rows = [], navH = 0, W = 0;
  function layout() {
    W = nav.clientWidth; const nr = W < 520 ? 3 : W < 960 ? 2 : 1;
    const split = nr === 1 ? [9] : nr === 2 ? [5, 4] : [3, 3, 3];
    const sag = nr === 1 ? 74 : 34, step = 182;
    let i = 0, dots = '', hit = ''; beads = []; rows = [];
    split.forEach((n, r) => {
      const y0 = 8 + r * step, f = x => y0 + sag * (1 - (2 * x / W - 1) ** 2);
      rows.push({ f, px: W / 2, pull: 0, v: 0, state: 'cela', t: 0 });
      for (let x = -6, k = 0; x <= W + 6; k++) {
        const big = k % 9 === 4, s = 4 * sag * (1 - 2 * x / W) / W;
        beads.push({ hx: x, hy: f(x), x, y: f(x), vx: 0, vy: 0, r: big ? 5.6 : 3.1, row: r });
        dots += `<circle cx="${x.toFixed(1)}" cy="${f(x).toFixed(1)}" r="${big ? 5.6 : 3.1}"/>`;
        x += ((k + 1) % 9 === 4 || big ? 9.2 : 6.6) / Math.hypot(1, s);
      }
      hit += `<path class="chyt" data-r="${r}" d="M0 ${y0}Q${W / 2} ${y0 + 2 * sag} ${W} ${y0}" fill="none" stroke="#fff0" stroke-width="30"/>`;
      for (let j = 0; j < n; j++, i++) {
        const x = W * (j + .5) / n * (nr === 1 ? .94 : 1) + (nr === 1 ? W * .03 : 0), a = links[i];
        Object.assign(sw[i], { x, y: f(x), row: r, dy: 0, vy: 0, drop: nr === 1 ? drops[i] : 14 + (j % 2) * 12 });
        a.style.left = x + 'px'; a.style.top = f(x) + 'px';
        a.style.setProperty('--drop', sw[i].drop + 'px');
      }
    });
    svg.innerHTML = `<g fill="url(#pearl)" stroke="#6c7288" stroke-width=".7">${dots}</g>${hit}`;
    svg.querySelectorAll('circle').forEach((c, k) => beads[k].el = c);
    svg.querySelectorAll('.chyt').forEach(p => p.onpointerdown = grab);
    navH = 8 + (split.length - 1) * step + sag + (nr === 1 ? 190 : 162); nav.style.height = navH + 'px';
  }
  layout(); let lw = innerWidth; addEventListener('resize', () => { if (innerWidth !== lw) { lw = innerWidth; layout(); } });

  const tik = v => { if (typeof ac !== 'undefined' && ac) tone(1900 + Math.random() * 1500, .07, v); };
  let held = null, raf = 0, last = 0;
  function grab(e) {
    const R = rows[+e.target.dataset.r]; if (R.state !== 'cela' || calm) return;
    e.preventDefault(); if (typeof sound === 'function') sound();
    held = R; try { e.target.setPointerCapture(e.pointerId); } catch (x) {}
    const b = nav.getBoundingClientRect(); R.px = Math.max(30, Math.min(W - 30, e.clientX - b.left)); wake();
  }
  addEventListener('pointermove', e => {
    if (!held) return; const b = nav.getBoundingClientRect();
    held.px += (Math.max(30, Math.min(W - 30, e.clientX - b.left)) - held.px) * .4;
    held.pull = Math.max(-25, e.clientY - b.top - held.f(held.px)); held.v = 0;
    if (held.pull > (innerWidth < 820 ? 70 : 105)) snap(held); wake();
  });
  addEventListener('pointerup', () => held = null); addEventListener('pointercancel', () => held = null);
  function snap(R) {
    held = null; R.state = 'padá'; R.t = 0; const r = rows.indexOf(R);
    beads.forEach(b => { if (b.row === r) { b.y += 0; b.vx = (b.x - R.px) * (.3 + Math.random() * .7) + (Math.random() - .5) * 120; b.vy = -60 - Math.random() * 260 * Math.exp(-Math.abs(b.x - R.px) / 260); } });
    sw.forEach(s => { if (s.row === r) { s.vy = -40; s.v += (Math.random() - .5) * 5; } });
    if (typeof ac !== 'undefined' && ac) tone(130, .3, .4, 'triangle'); R.pull = 0;
  }
  const tri = (x, p) => x < p ? x / p : (W - x) / (W - p);
  function tick(t) {
    const dt = Math.min(.03, (t - last) / 1000 || .016); last = t; let e = 0;
    rows.forEach((R, r) => {
      R.t += dt;
      if (R.state === 'cela') {
        if (R !== held) { R.v += (-520 * R.pull - 9 * R.v) * dt; R.pull += R.v * dt; }
        e += Math.abs(R.pull) + Math.abs(R.v) * .02;
        if (Math.abs(R.pull) < .05 && Math.abs(R.v) < 1) R.pull = R.v = 0;
      } else e += 1;
      if (R.state === 'padá' && R.t > 3.6) { R.state = 'späť'; R.t = 0; beads.forEach(b => { b.sx = b.x; b.sy = b.y; }); sw.forEach(s => s.sd = s.dy); }
      if (R.state === 'späť' && R.t > 2) { R.state = 'cela'; R.t = 0; beads.forEach(b => { if (b.row === r) { b.x = b.hx; b.y = b.hy; b.vx = b.vy = 0; } }); sw.forEach(s => { if (s.row === r) s.dy = s.vy = 0; }); }
    });
    const floor = navH - 6;
    for (const b of beads) {
      const R = rows[b.row];
      if (R.state === 'cela') { b.x = b.hx; b.y = b.hy + R.pull * tri(b.hx, R.px); }
      else if (R.state === 'padá') {
        b.vy += 1500 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.x < b.r || b.x > W - b.r) { b.vx *= -.6; b.x = Math.max(b.r, Math.min(W - b.r, b.x)); }
        if (b.y > floor - b.r) { b.y = floor - b.r; if (b.vy > 160 && Math.random() < .14) tik(Math.min(.22, b.vy / 4000)); b.vy *= -.48; b.vx *= .86; if (Math.abs(b.vy) < 30) b.vy = 0; }
      } else {
        const q = Math.max(0, Math.min(1, (R.t - b.hx / W * 1.05) / .85)), k = q * q * (3 - 2 * q);
        b.x = b.sx + (b.hx - b.sx) * k; b.y = b.sy + (b.hy - b.sy) * k - Math.sin(k * Math.PI) * 26;
      }
      b.el.setAttribute('cx', b.x.toFixed(1)); b.el.setAttribute('cy', b.y.toFixed(1));
    }
    sw.forEach((s, i) => {
      const R = rows[s.row];
      s.v += (-42 * Math.sin(s.a) - 1.5 * s.v) * dt; s.a += s.v * dt;
      if (R.state === 'cela') s.dy = R.pull * tri(s.x, R.px);
      else if (R.state === 'padá') { const lim = Math.max(4, navH - s.y - s.drop - 110); s.vy += 1300 * dt; s.dy += s.vy * dt; if (s.dy > lim) { s.dy = lim; if (s.vy > 90) tik(.2); s.vy *= -.35; if (Math.abs(s.vy) < 40) s.vy = 0; } }
      else { const q = Math.max(0, Math.min(1, (R.t - s.x / W * 1.05) / .85)); s.dy = s.sd * (1 - q * q * (3 - 2 * q)); }
      e += Math.abs(s.a) + Math.abs(s.v);
      links[i].style.transform = `translateY(${s.dy.toFixed(2)}px) rotate(${s.a.toFixed(4)}rad)`;
    });
    raf = e > .01 || held ? requestAnimationFrame(tick) : 0;
  }
  const wake = () => { if (!raf && !calm) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  if (calm) return;
  let px = null;
  nav.addEventListener('pointermove', e => {
    const b = nav.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
    if (px !== null && !held) sw.forEach(s => { if (Math.abs(x - s.x) < 48 && y > s.y + 14 && y < s.y + 150) s.v = Math.max(-3, Math.min(3, s.v - (x - px) * .05)); });
    px = x; wake();
  });
  nav.addEventListener('pointerleave', () => px = null);
  sw.forEach((s, i) => s.v = (i % 2 ? 1 : -1) * .9); wake();
})();

/* ===== tvary, ktoré používa pozadie aj kŕdeľ ===== */
function tvarNetopiera(g, s, k) {
  g.beginPath();
  for (const z of [-1, 1]) { g.moveTo(0, -s * .2); g.quadraticCurveTo(z * s * .8, -s * (.5 + k), z * s * 1.9, -s * (.1 + k)); g.quadraticCurveTo(z * s * 1.35, s * (.05 - k * .6), z * s * 1.2, s * (.35 - k * .5)); g.quadraticCurveTo(z * s * .85, s * (.05 - k * .3), z * s * .6, s * .42); g.quadraticCurveTo(z * s * .3, s * .15, 0, s * .6); }
  g.moveTo(-s * .22, -s * .1); g.lineTo(-s * .2, -s * .6); g.lineTo(0, -s * .32); g.lineTo(s * .2, -s * .6); g.lineTo(s * .22, -s * .1); g.fill();
}
function tvarPierka(g, s) {
  g.beginPath(); g.moveTo(0, -s * 1.5); g.quadraticCurveTo(s * .7, -s * .2, 0, s); g.quadraticCurveTo(-s * .6, -s * .3, 0, -s * 1.5); g.fill(); g.stroke(); g.beginPath(); g.moveTo(0, -s); g.lineTo(0, s * 1.4); g.stroke();
}

/* ===== čo padá v pozadí podľa mesiaca + iskričky za myšou ===== */
(() => {
  if (calm) return;
  const c = $('feathers'), g = c.getContext('2d'), small = innerWidth < 820, mes = new Date().getMonth() + 1;
  const chcem = new URLSearchParams(location.search).get('sezona') || SEZONA;
  const druh = chcem !== 'auto' ? chcem : [12, 1, 2].includes(mes) ? 'sneh' : [3, 4, 5].includes(mes) ? 'lupene' : mes === 10 ? 'netopiere' : 'perie';
  const kolko = { sneh: 46, lupene: 22, netopiere: 7, perie: 11 }[druh] || 11;
  let W, H; const size = () => { W = c.width = innerWidth; H = c.height = innerHeight; }; size(); addEventListener('resize', size);
  const novy = () => ({ x: Math.random() * W, y: Math.random() * H, s: Math.random(), p: Math.random() * 7, d: Math.random() < .5 ? 1 : -1 });
  const kusy = Array.from({ length: Math.ceil(kolko * (small ? .45 : 1)) }, novy), sp = [];
  let lx = 0, ly = 0, last = 0;
  if (!small) addEventListener('pointermove', e => {
    if (Math.hypot(e.clientX - lx, e.clientY - ly) < 22) return;
    lx = e.clientX; ly = e.clientY; sp.push({ x: lx, y: ly, t: 1, r: 3 + Math.random() * 4 }); if (sp.length > 24) sp.shift();
  }, { passive: true });
  const kresli = {
    perie(f, dt, noc) {
      const s = 7 + f.s * 9; f.y += (14 + f.s * 18) * dt; f.p += dt;
      g.translate(f.x + Math.sin(f.p) * 34, f.y); g.rotate(Math.cos(f.p) * .9 + .6);
      g.beginPath(); g.moveTo(0, -s * 1.5); g.quadraticCurveTo(s * .7, -s * .2, 0, s); g.quadraticCurveTo(-s * .6, -s * .3, 0, -s * 1.5);
      g.fillStyle = noc ? '#ffffff50' : '#ffffffd0'; g.strokeStyle = '#8b91a390'; g.fill(); g.stroke(); g.beginPath(); g.moveTo(0, -s); g.lineTo(0, s * 1.4); g.stroke();
    },
    sneh(f, dt, noc) {
      const s = 3 + f.s * f.s * 9; f.y += (18 + f.s * 34) * dt; f.p += dt * (.4 + f.s * .5);
      g.translate(f.x + Math.sin(f.p) * 26, f.y); g.rotate(f.p * .5 * f.d); g.strokeStyle = noc ? '#ffffffb0' : '#8b91a3b0'; g.lineWidth = s > 7 ? 1.3 : 1;
      if (s < 5) { g.fillStyle = noc ? '#ffffffa0' : '#aab0c0b0'; g.beginPath(); g.arc(0, 0, s * .55, 0, 7); g.fill(); return; }
      g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, X = Math.cos(a), Y = Math.sin(a); g.moveTo(0, 0); g.lineTo(X * s, Y * s); for (const z of [-1, 1]) { g.moveTo(X * s * .58, Y * s * .58); g.lineTo(X * s * .58 + Math.cos(a + z) * s * .36, Y * s * .58 + Math.sin(a + z) * s * .36); } } g.stroke();
    },
    lupene(f, dt, noc) {
      const s = 5 + f.s * 6; f.y += (20 + f.s * 22) * dt; f.x += 9 * dt; if (f.x > W + 40) f.x = -30; f.p += dt * 1.3;
      g.translate(f.x + Math.sin(f.p) * 24, f.y); g.rotate(f.p * .8 * f.d); g.scale(1, .55 + .45 * Math.abs(Math.sin(f.p * 1.4)));
      g.beginPath(); g.moveTo(0, s); g.bezierCurveTo(s * 1.3, s * .3, s * .9, -s, s * .15, -s * .8); g.lineTo(0, -s * .55); g.lineTo(-s * .15, -s * .8); g.bezierCurveTo(-s * .9, -s, -s * 1.3, s * .3, 0, s);
      g.fillStyle = noc ? '#a8647ca0' : '#f0c3d0d0'; g.strokeStyle = '#b9708a90'; g.fill(); g.stroke();
    },
    netopiere(f, dt, tma) {
      const s = 9 + f.s * 13; f.p += dt * (7 + f.s * 3); f.x += f.d * (50 + f.s * 60) * dt; f.y += Math.sin(f.p * .23) * 26 * dt;
      if (f.x > W + 60 || f.x < -60) { f.x = f.d > 0 ? -50 : W + 50; f.y = Math.random() * H * .8; }
      g.translate(f.x, f.y); g.fillStyle = tma ? '#8a2c49c8' : '#17171bc0'; tvarNetopiera(g, s, Math.sin(f.p) * .7);
    }
  };
  const nakresli = kresli[druh] || kresli.perie;
  /* čierny režim: kŕdeľ netopierov a oči, čo sa pozerajú z tmy */
  const roj = Array.from({ length: small ? 6 : 13 }, novy), oci = Array.from({ length: small ? 2 : 5 }, (_, i) => ({ t: -i * 2.3, x: 0, y: 0 })); let mx = -999, my = -999;
  addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });
  function kresliOci(o, dt) {
    if ((o.t += dt) > 6 || !o.x) { if (o.x) o.t = -2 - Math.random() * 6; o.x = (Math.random() < .5 ? .02 + Math.random() * .1 : .88 + Math.random() * .1) * W; o.y = H * (.12 + Math.random() * .78); }
    if (o.t < 0) return; if (Math.hypot(mx - o.x, my - o.y) < 130) { o.t = 7; return; }
    const zmurk = Math.abs((o.t % 2.6) - 1.3) < .08 ? .1 : 1, a = Math.min(1, o.t, 6 - o.t), s = 4.6;
    g.save(); g.translate(o.x, o.y); g.globalAlpha = a; g.shadowColor = '#ff3355'; g.shadowBlur = 12; g.fillStyle = '#ff5573';
    for (const z of [-1, 1]) { g.beginPath(); g.ellipse(z * 9, 0, s, s * .62 * zmurk, z * .3, 0, 7); g.fill(); } g.shadowBlur = 0; g.fillStyle = '#1a0409'; if (zmurk === 1) for (const z of [-1, 1]) { g.beginPath(); g.ellipse(z * 9, 0, 1, 2.6, 0, 0, 7); g.fill(); } g.restore();
  }
  function frame(t) {
    const dt = Math.min(.05, (t - last) / 1000), noc = root.classList.contains('noc'); last = t; g.clearRect(0, 0, W, H);
    if (noc) { for (const o of oci) kresliOci(o, dt); for (const f of roj) { g.save(); kresli.netopiere(f, dt, true); g.restore(); } }
    else for (const f of kusy) { if (f.y > H + 25) { f.y = -22; f.x = Math.random() * W; } g.save(); nakresli(f, dt, noc); g.restore(); }
    for (let i = sp.length; i--;) {
      const s = sp[i]; s.t -= dt * 1.5; s.y += 14 * dt; if (s.t <= 0) { sp.splice(i, 1); continue; }
      const r = s.r * s.t * 1.6; g.beginPath();
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, q = k % 2 ? r * .25 : r; g.lineTo(s.x + Math.cos(a) * q, s.y + Math.sin(a) * q); }
      g.closePath(); g.fillStyle = '#fff'; g.strokeStyle = '#8b91a3'; g.fill(); g.stroke();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

/* ===== požehnanie dňa ===== */
(() => {
  let i = new Date().getDate(); const zoz = () => noc() ? TEMNE_POZEHNANIA : POZEHNANIA;
  const show = () => $('blessingText').textContent = T(...zoz()[i % zoz().length]);
  $('blessingNext').onclick = () => { i++; show(); };
  addEventListener('jazyk', show); addEventListener('rezim', show); show();
})();

/* ===== galéria ===== */
(() => {
  const d = $('lightbox'), img = d.querySelector('img'), cap = d.querySelector('p'), figs = [...document.querySelectorAll('.album figure')];
  let i = 0, sx = 0;
  const show = n => { i = (n + figs.length) % figs.length; img.src = figs[i].querySelector('img').src; cap.innerHTML = figs[i].querySelector('figcaption').innerHTML; };
  figs.forEach((f, n) => f.querySelector('button').onclick = () => { show(n); d.showModal(); });
  $('lbClose').onclick = () => d.close(); $('lbPrev').onclick = () => show(i - 1); $('lbNext').onclick = () => show(i + 1);
  d.onclick = e => { if (e.target === d) d.close(); };
  d.onkeydown = e => { if (e.key === 'ArrowRight') show(i + 1); if (e.key === 'ArrowLeft') show(i - 1); };
  img.onpointerdown = e => { sx = e.clientX; e.preventDefault(); };
  img.onpointerup = e => { const x = e.clientX - sx; if (Math.abs(x) > 40) show(i + (x < 0 ? 1 : -1)); };
})();

/* ===== jukebox a vajíčko: načítajú sa až po kliknutí ===== */
function frameInto(box, src, title, allow) {
  const f = document.createElement('iframe'); f.src = src; f.title = title; if (allow) f.allow = allow; f.allowFullscreen = true; box.replaceChildren(f);
}
document.querySelectorAll('.song').forEach(b => b.onclick = () => {
  music.pause(); document.querySelectorAll('.song').forEach(x => x.classList.toggle('on', x === b));
  frameInto($('screen'), `https://www.youtube.com/embed/${b.dataset.vid}?autoplay=1`, 'jukebox', 'autoplay; encrypted-media');
});
$('wakeEgg').onclick = e => { frameInto($('eggWrap'), 'https://autosam.github.io/Tamaweb/', 'Tamaweb', 'autoplay'); e.currentTarget.disabled = true; };
$('secret').onclick = () => $('secretNote').hidden = !$('secretNote').hidden;

/* ===== mochi (pamätá si meno aj level zo starej stránky) ===== */
(() => {
  const clamp = v => Math.max(0, Math.min(100, v));
  let s; try { s = JSON.parse(store.get('nanaqmiMochi', 'null')); } catch (e) {}
  s = Object.assign({ hunger: 70, happy: 70, name: 'mochi', careCount: 0, lastUpdate: Date.now() }, s);
  const gone = Math.floor(Math.min((Date.now() - s.lastUpdate) / 60000, 360) / 5);
  s.hunger = clamp(s.hunger - gone); s.happy = clamp(s.happy - gone);
  let line = null;
  function render() {
    for (const [id, v] of [['hungerBar', s.hunger], ['happyBar', s.happy]]) { $(id).style.width = v + '%'; $(id).className = v < 25 ? 'low' : ''; }
    document.querySelectorAll('[data-petname]').forEach(e => e.textContent = s.name);
    let n = 0; MOCHI.levely.forEach((l, i) => { if (s.careCount >= l[0]) n = i; });
    $('petLevel').textContent = `${s.name}, ${T(MOCHI.levely[n][1], MOCHI.levely[n][2])}, level ${n + 1}`;
    const sad = s.hunger < 20 || s.happy < 20;
    $('eyesOpen').style.display = sad ? 'none' : ''; $('eyesShut').style.display = sad ? '' : 'none';
    $('mochiMouth').setAttribute('d', sad ? 'M92 142q8 -8 16 0' : 'M90 136q5 7 10 0q5 7 10 0');
    if (line) $('mochiSpeech').textContent = T(...line);
    s.lastUpdate = Date.now(); store.set('nanaqmiMochi', JSON.stringify(s));
  }
  function act(h, p, say) {
    s.hunger = clamp(s.hunger + h); s.happy = clamp(s.happy + p); s.careCount++; line = pick(say); render();
    $('mochiSvg').style.transform = 'scale(1.08,.92)'; setTimeout(() => $('mochiSvg').style.transform = '', 160);
  }
  $('feedBtn').onclick = () => act(20, 0, noc() ? MOCHI.jedloNoc : MOCHI.jedlo);
  $('petBtn').onclick = () => act(0, 10, noc() ? MOCHI.hladkanieNoc : MOCHI.hladkanie);
  $('playBtn').onclick = () => act(-5, 15, noc() ? MOCHI.hraNoc : MOCHI.hra);
  $('petForm').onsubmit = e => {
    e.preventDefault(); const n = $('petNameInput').value.trim(); if (!n) return;
    s.name = n; $('petNameInput').value = ''; line = [`odteraz som ${n}!`, `i am ${n} now!`]; render();
  };
  setInterval(() => { s.hunger = clamp(s.hunger - 1); s.happy = clamp(s.happy - 1); if ((s.hunger < 25 || s.happy < 25) && Math.random() < .4) line = pick(MOCHI.smutok); render(); }, MOCHI.tikMs);
  addEventListener('jazyk', render); render();
})();
