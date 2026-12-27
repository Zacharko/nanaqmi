/* ================================================================
   KÚZLA: čierny režim, netopiere, pavúk, dvere oltárika, moľa, sedem príveskov, polička a čítačka
================================================================ */

/* ===== biely a čierny režim: klikni na sviečku alebo na tlačidlo hore ===== */
const nocBtn = $('nocBtn'), altar = document.querySelector('.altar'), jeNoc = () => root.classList.contains('noc');
function nocPopis() { nocBtn.textContent = jeNoc() ? T('Biely režim', 'White mode') : T('Čierny režim', 'Black mode'); nocBtn.setAttribute('aria-pressed', jeNoc()); }
function prepniNoc(x, y) {
  root.style.setProperty('--sx', x + 'px'); root.style.setProperty('--sy', y + 'px');
  root.style.setProperty('--mx', x + 'px'); root.style.setProperty('--my', y + 'px');
  const zmen = () => { root.classList.toggle('noc'); dispatchEvent(new Event('rezim')); setTimeout(() => kridla(x, y, jeNoc()), 260); store.set('nanaqmiNoc', jeNoc() ? '1' : '0'); nocPopis(); };
  if (!jeNoc()) { altar.classList.remove('sfuk'); void altar.getBoundingClientRect(); altar.classList.add('sfuk'); }
  if (document.startViewTransition && !calm) document.startViewTransition(zmen); else zmen();
}
nocBtn.onclick = e => { const b = nocBtn.getBoundingClientRect(); prepniNoc(b.left + b.width / 2, b.bottom); };
document.querySelectorAll('.svieca').forEach(s => s.addEventListener('click', e => prepniNoc(e.clientX, e.clientY)));
addEventListener('jazyk', nocPopis); nocPopis();
addEventListener('pointermove', e => { if (!jeNoc()) return; root.style.setProperty('--mx', e.clientX + 'px'); root.style.setProperty('--my', e.clientY + 'px'); }, { passive: true });

/* ===== kŕdeľ: do čierneho režimu vyletia netopiere, do bieleho perie ===== */
function kridla(x, y, tma, kolko = innerWidth < 820 ? 14 : 28) {
  if (calm) return; const c = document.createElement('canvas'), g = c.getContext('2d'), old = $('roj'); if (old) old.remove(); c.id = 'roj'; c.width = innerWidth; c.height = innerHeight; document.body.append(c);
  const z = Array.from({ length: kolko }, () => { const a = -Math.PI / 2 + (Math.random() - .5) * 4.6, v = 260 + Math.random() * 520; return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: 9 + Math.random() * 17, p: Math.random() * 7, o: Math.random() * .35 }; });
  let t0 = 0, last = 0;
  const f = t => { t0 = t0 || t; const dt = Math.min(.04, (t - (last || t)) / 1000), age = (t - t0) / 1000; last = t; g.clearRect(0, 0, c.width, c.height);
    for (const b of z) { if (age < b.o) continue; b.p += dt * (tma ? 19 : 3); if (tma) { b.vy -= 130 * dt; b.vx += Math.sin(b.p * .4) * 500 * dt; } else { b.vx *= 1 - 1.5 * dt; b.vy += (90 - b.vy) * 1.5 * dt; } b.x += b.vx * dt; b.y += b.vy * dt;
      g.save(); g.translate(b.x, b.y); g.globalAlpha = Math.max(0, Math.min(1, (tma ? 2.6 : 3.4) - age)); if (tma) { g.rotate(Math.max(-.5, Math.min(.5, b.vx / 900))); g.fillStyle = '#12080d'; g.strokeStyle = '#8a2c49'; tvarNetopiera(g, b.s, Math.sin(b.p) * .75); g.stroke(); } else { g.rotate(Math.cos(b.p) + .5); g.fillStyle = '#fff'; g.strokeStyle = '#8b91a3'; tvarPierka(g, b.s * .8); } g.restore(); }
    age < (tma ? 2.7 : 3.5) ? requestAnimationFrame(f) : c.remove(); };
  requestAnimationFrame(f);
}
document.querySelector('.spac').addEventListener('click', e => { sound(); [9, 6, 2].forEach((n, i) => setTimeout(() => tone(nota(n) * 4, .25, .12), i * 70)); kridla(e.clientX, e.clientY, true, 9); });

/* ===== pavúk: spustí sa, chvíľu visí, a keď k nemu prídeš, ujde hore ===== */
(() => {
  if (calm) return; const p = $('pavuk'), hero = document.querySelector('.hero'); let y = -60, ciel = -60, t0 = 0, last = 0, on = true, raf = 0, dalej = 2500;
  const tick = t => { raf = 0; if (!on || !jeNoc()) return; const dt = Math.min(.05, (t - last) / 1000); last = t; t0 = t0 || t;
    if (t - t0 > dalej) { t0 = t; const hore = ciel < 0; ciel = hore ? 170 + Math.random() * 200 : -60; dalej = hore ? 9000 + Math.random() * 7000 : 5000 + Math.random() * 6000; }
    const d = ciel - y; y += Math.sign(d) * Math.min(Math.abs(d), (ciel < 0 ? 420 : 75) * dt); p.classList.toggle('stoji', Math.abs(d) < 1);
    p.style.transform = `translateY(${y + (Math.abs(d) < 1 ? Math.sin(t / 700) * 4 : 0)}px) rotate(${Math.sin(t / 900) * 3}deg)`; pust(); };
  const pust = () => { if (!raf && on && jeNoc()) raf = requestAnimationFrame(tick); };
  hero.addEventListener('pointermove', e => { if (ciel < 0) return; const b = p.getBoundingClientRect(); if (Math.hypot(e.clientX - b.left - b.width / 2, e.clientY - b.top - b.height / 2) < 95) { ciel = -60; t0 = performance.now(); dalej = 7000; } });
  new IntersectionObserver(e => { on = e[0].isIntersecting; last = performance.now(); pust(); }).observe(hero); addEventListener('rezim', () => { y = ciel = -60; t0 = 0; dalej = 2500; last = performance.now(); pust(); }); 
})();

/* ===== dvere oltárika: samy sa otvoria, kliknutím na portrét ich zavrieš ===== */
(() => {
  const box = document.querySelector('.altar-box');
  altar.classList.add('uvod');
  altar.querySelector('.prave').addEventListener('animationend', () => altar.classList.remove('uvod'));
  const prepni = () => { altar.classList.remove('uvod'); const z = altar.classList.toggle('zavrete'); box.classList.toggle('je-zavrety', z); };
  const portret = altar.querySelector('g[clip-path="url(#c1)"]'); portret.style.cursor = 'pointer'; portret.addEventListener('click', prepni);
  altar.querySelectorAll('.dvere').forEach(d => d.addEventListener('click', prepni));
})();

/* ===== moľa: vyletí z rámu, sadne si na nadpis, v noci krúži okolo svetla ===== */
(() => {
  if (calm) return;
  const m = $('mola'), [lk, pk] = m.children, doma = $('molaDoma'), obr = doma.querySelector('image'), hero = document.querySelector('.hero'), h1 = hero.querySelector('h1');
  let stav = 'doma', t0 = performance.now(), cakaj = 6500, x = 0, y = 0, vx = 0, vy = 0, uhol = 0, faza = 0, mys = null, vidno = true, last = 0, raf = 0;
  const domov = () => { const a = obr.getBoundingClientRect(), b = hero.getBoundingClientRect(); return [a.left + a.width / 2 - b.left, a.top + a.height * .47 - b.top]; };
  const sedadlo = () => { const r = document.createRange(); r.selectNodeContents(h1.querySelector('.meno')); const a = r.getBoundingClientRect(), b = hero.getBoundingClientRect(), v = parseFloat(getComputedStyle(h1).fontSize); return [a.left + a.width * .335 - b.left, a.top + a.height / 2 - b.top - v * .19]; };
  const stavNa = s => { stav = s; t0 = performance.now(); };
  function vzlet() { if (stav !== 'doma') return; [x, y] = domov(); vx = -60; vy = -140; m.style.display = 'block'; obr.style.visibility = 'hidden'; stavNa(jeNoc() && mys ? 'svetlo' : 'tam'); pust(); }
  doma.addEventListener('click', vzlet);
  hero.addEventListener('pointermove', e => { const b = hero.getBoundingClientRect(); mys = [e.clientX - b.left, e.clientY - b.top]; if (stav === 'sedi' && Math.hypot(mys[0] - x, mys[1] - y) < 55) { vy = -220; vx = (x - mys[0]) * 4; stavNa('spat'); } });
  hero.addEventListener('pointerleave', () => mys = null);
  function frame(t) {
    raf = 0; const dt = Math.min(.03, (t - last) / 1000 || .016), vek = t - t0; last = t;
    if (stav === 'doma') { if (vek > cakaj) vzlet(); else { pust(); return; } }
    if (stav === 'sedi') {
      const k = .93 + .07 * Math.sin(t / 900); lk.style.transform = `scaleX(${k})`; pk.style.transform = `scaleX(${k})`; [x, y] = sedadlo();
      m.style.transform = `translate(${x}px,${y}px) rotate(-7deg)`; if (vek > 11000) { vy = -160; stavNa('spat'); }
    } else {
      if (stav === 'svetlo' && (vek > 14000 || !mys || !jeNoc())) stavNa('tam');
      let c = stav === 'spat' ? domov() : stav === 'tam' ? sedadlo() : [mys[0] + Math.cos(t / 420) * 85, mys[1] + Math.sin(t / 330) * 55];
      const dx = c[0] - x, dy = c[1] - y, d = Math.hypot(dx, dy) || 1, blizko = Math.min(1, d / 120), chaos = 620 * blizko;
      vx += (dx / d * 420 * Math.max(.35, blizko) + Math.sin(t / 170) * chaos + Math.sin(t / 97) * chaos * .5) * dt; vy += (dy / d * 420 * Math.max(.35, blizko) + Math.cos(t / 140) * chaos) * dt;
      const tlm = Math.exp(-(d < 90 && stav !== 'svetlo' ? 4.2 : 1.7) * dt); vx *= tlm; vy *= tlm; x += vx * dt; y += vy * dt;
      if (stav !== 'svetlo' && d < 40) { x += dx * dt * 4; y += dy * dt * 4; }
      faza += dt * 34; const k = .22 + .78 * Math.abs(Math.sin(faza)); lk.style.transform = `scaleX(${k})`; pk.style.transform = `scaleX(${k})`;
      uhol += (Math.max(-.7, Math.min(.7, vx / 260)) - uhol) * dt * 6; m.style.transform = `translate(${x}px,${y}px) rotate(${uhol}rad)`;
      if (d < 7 && stav === 'tam') { uhol = 0; stavNa('sedi'); }
      if (d < 9 && stav === 'spat') { m.style.display = 'none'; obr.style.visibility = ''; cakaj = 16000 + Math.random() * 16000; stavNa('doma'); }
    }
    pust();
  }
  function pust() { if (!raf && vidno) raf = requestAnimationFrame(frame); }
  new IntersectionObserver(e => { vidno = e[0].isIntersecting; last = performance.now(); pust(); }).observe(hero);
})();

/* ===== sedem skrytých príveskov ===== */
const najdene = new Set((() => { try { return JSON.parse(store.get('nanaqmiPrivesky', '[]')); } catch (e) { return []; } })());
const VSETKYCH = document.querySelectorAll('.najdi').length;
const maVsetky = () => najdene.size >= VSETKYCH;
let toastT = 0;
function toast(html) { const t = $('toast'); t.innerHTML = html; t.classList.add('je'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('je'), 3600); }
(() => {
  const jamky = [...document.querySelectorAll('.jamky button')], had = $('hadanka'); let ktora = null;
  const riddle = k => document.querySelector(`#hadanky [data-riddle="${k}"]`).innerHTML;
  function ukaz() {
    document.querySelectorAll('.najdi').forEach(b => b.classList.toggle('mam', najdene.has(b.dataset.ch)));
    jamky.forEach((b, i) => { const m = najdene.has(b.dataset.hint); b.classList.toggle('mam', m); b.setAttribute('aria-label', m ? T('nájdený prívesok', 'found charm') : T(`hádanka ${i + 1}`, `riddle ${i + 1}`)); });
    $('listBtn').hidden = !maVsetky();
  }
  jamky.forEach(b => b.onclick = () => { ktora = b.dataset.hint; had.innerHTML = riddle(ktora); });
  document.querySelectorAll('.najdi').forEach(b => b.addEventListener('click', e => {
    e.preventDefault(); e.stopPropagation(); const k = b.dataset.ch; if (najdene.has(k)) return;
    najdene.add(k); store.set('nanaqmiPrivesky', JSON.stringify([...najdene])); if (ktora === k) had.textContent = '';
    sound(); [0, 7, 12].forEach((n, i) => setTimeout(() => tone(nota(n) * 2, 1.2, .35), i * 90));
    toast(`<img src="ozdoby/p-${k}.webp" alt=""><span>${T(`Máš prívesok ${najdene.size} zo ${VSETKYCH}`, `Charm ${najdene.size} of ${VSETKYCH}`)}</span>`); ukaz();
    if (maVsetky()) { dispatchEvent(new Event('sedem')); setTimeout(() => $('list').showModal(), 1300); }
  }));
  $('listBtn').onclick = () => $('list').showModal(); $('listZavri').onclick = () => $('list').close();
  $('doSkladacky').onclick = () => { $('list').close(); $('skladacka').scrollIntoView({ block: 'center' }); };
  addEventListener('jazyk', ukaz); ukaz(); if (maVsetky()) dispatchEvent(new Event('sedem'));
})();

/* ===== polička ===== */
(() => {
  const chrbty = [...document.querySelectorAll('.chrbat')];
  chrbty.forEach(b => b.onclick = () => {
    const k = b.dataset.kniha, otv = b.getAttribute('aria-expanded') === 'true';
    chrbty.forEach(x => x.setAttribute('aria-expanded', x === b && !otv)); document.querySelectorAll('[data-karta]').forEach(a => a.hidden = otv || a.dataset.karta !== k);
    document.querySelector('.polica').classList.toggle('grof', k === 'dracula' && !otv);
  });
  document.querySelectorAll('[data-citaj]').forEach(b => b.onclick = () => citaj(b.dataset.citaj, b));
})();

/* ===== čítačka: strany, kapitoly, záložka ===== */
const knihy = {}; function KNIHA(k) { knihy[k.id] = k; }
let citaj;
(() => {
  const d = $('citacka'), okno = $('cOkno'), txt = $('cText'), kap = $('cKap'); let kniha = null, ki = 0, str = 0, stran = 1, krok = 1, pismo = +store.get('nanaqmiPismo', 1.25), zmeniloSa = 0;
  function zaloz() { if (kniha) store.set('nanaqmiKniha-' + kniha.id, JSON.stringify([ki, stran > 1 ? str / stran : 0])); }
  function rozloz(podiel) {
    const w = okno.clientWidth, dva = w > 860, med = dva ? 70 : 40; txt.style.setProperty('--cp', pismo + 'rem');
    txt.style.columnGap = med + 'px'; txt.style.columnWidth = (dva ? (w - med) / 2 : w) + 'px'; krok = w + med;
    stran = Math.max(1, Math.round((txt.scrollWidth + med) / krok + .49 - .01)); chod(Math.round(podiel * stran), true);
  }
  function chod(n, hned) {
    str = Math.max(0, Math.min(stran - 1, n)); txt.style.transitionDuration = hned || calm ? '0s' : ''; txt.style.transform = `translateX(${-str * krok}px)`;
    $('cStrana').textContent = T(`strana ${str + 1} z ${stran}`, `page ${str + 1} of ${stran}`); $('cSpat').disabled = !ki && !str; $('cDalej').disabled = ki === kniha.kapitoly.length - 1 && str === stran - 1; zaloz();
  }
  function kapitola(i, podiel) { ki = i; kap.value = i; const [n, h] = kniha.kapitoly[i]; txt.innerHTML = `<h3></h3>${h}`; txt.firstChild.textContent = n; rozloz(podiel); }
  const dalej = () => str < stran - 1 ? chod(str + 1) : ki < kniha.kapitoly.length - 1 && kapitola(ki + 1, 0);
  const spat = () => str > 0 ? chod(str - 1) : ki > 0 && kapitola(ki - 1, 1);
  function otvor(id) {
    kniha = knihy[id]; $('cNazov').textContent = kniha.nazov; kap.innerHTML = ''; kniha.kapitoly.forEach((k, i) => kap.add(new Option(k[0], i)));
    let z = [0, 0]; try { z = JSON.parse(store.get('nanaqmiKniha-' + id, '[0,0]')); } catch (e) {} if (!d.open) d.showModal(); kapitola(Math.min(z[0], kniha.kapitoly.length - 1), z[1]); document.fonts && document.fonts.ready.then(() => d.open && rozloz(stran > 1 ? str / stran : 0));
  }
  citaj = (id, btn) => {
    if (knihy[id]) return otvor(id); btn.disabled = true; const s = document.createElement('script'); s.src = `knihy/${id}.js`;
    s.onload = () => { btn.disabled = false; otvor(id); }; s.onerror = () => { btn.disabled = false; s.remove(); toast(`<span>${T('Knihu sa nepodarilo načítať. Skús to znova.', 'The book didn’t load. Try again.')}</span>`); }; document.body.append(s);
  };
  $('cDalej').onclick = dalej; $('cSpat').onclick = spat; $('cZavri').onclick = () => d.close(); kap.onchange = () => kapitola(+kap.value, 0);
  const vel = v => { const p = stran > 1 ? str / stran : 0; pismo = Math.max(.95, Math.min(2, pismo + v)); store.set('nanaqmiPismo', pismo); rozloz(p); }; $('cMensie').onclick = () => vel(-.1); $('cVacsie').onclick = () => vel(.1);
  d.addEventListener('keydown', e => { if (e.target === kap) return; if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); dalej(); } if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); spat(); } });
  let tx = null; okno.addEventListener('touchstart', e => tx = e.touches[0].clientX, { passive: true }); okno.addEventListener('touchend', e => { if (tx === null) return; const v = e.changedTouches[0].clientX - tx; tx = null; if (Math.abs(v) > 45) v < 0 ? dalej() : spat(); });
  addEventListener('resize', () => { if (!d.open) return; clearTimeout(zmeniloSa); const p = stran > 1 ? str / stran : 0; zmeniloSa = setTimeout(() => rozloz(p), 150); }); addEventListener('jazyk', () => kniha && d.open && chod(str, true));
})();
