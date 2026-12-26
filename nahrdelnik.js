/* ================================================================
   VYSKLADAJ SI NÁHRDELNÍK
   Korálky a prívesky: [písmeno, slovensky, anglicky].
   Názov zmeň podľa toho, čo máš naozaj v šuplíku. Písmeno nemeň,
   ukladá sa v odkazoch, ktoré ti ľudia pošlú.
================================================================ */
const KORALKY = [
  ['p', 'perla', 'pearl'], ['m', 'mesačný kameň', 'moonstone'], ['r', 'ružové sklo', 'pink glass'], ['v', 'granát', 'garnet'],
  ['o', 'ónyx', 'onyx'], ['n', 'porcelán', 'porcelain'], ['s', 'striebro', 'silver'], ['h', 'hviezdička', 'little star']
];
const PRIVESKY = [
  ['K', 'krížik', 'cross'], ['W', 'krídlo', 'wing'], ['T', 'hviezda', 'star'], ['U', 'mušľa', 'shell'],
  ['L', 'mesiac', 'moon'], ['D', 'srdce', 'heart'], ['B', 'mašľa', 'bow'], ['Z', 'siedme oko', 'seventh eye']   /* Z sa odomkne za všetkých sedem skrytých príveskov */
];
const NITE = [['r', 'strieborná retiazka', 'silver chain'], ['b', 'čierna stužka', 'black ribbon'], ['d', 'drobné perličky', 'tiny pearls']];

/* ---------------- odtiaľto nižšie už netreba nič meniť ---------------- */
(() => {
  const c = $('nahCanvas'), g = c.getContext('2d'), W = 720, H = 720, N = 27, S = 13, R = 17;
  let sada = Array(N).fill('0'), nit = 'r', stetec = 'p', kurzor = -1, drag = false, naposledy = -1, kyv = 0;
  const odomknute = () => typeof maVsetky === 'function' && maVsetky();

  /* tvar: U na zamatovom stojane, body rovnako ďaleko od seba */
  const hust = []; for (let i = 0; i <= 800; i++) { const t = i / 400 - 1; hust.push([W / 2 + 232 * Math.sin(t * 1.5) / Math.sin(1.5) * (1 - .1 * t * t), 92 + 442 * (1 - Math.abs(t) ** 2.5)]); }
  const dl = [0]; for (let i = 1; i < hust.length; i++) dl.push(dl[i - 1] + Math.hypot(hust[i][0] - hust[i - 1][0], hust[i][1] - hust[i - 1][1]));
  const bod = d => { let i = dl.findIndex(x => x >= d); if (i < 1) i = 1; const f = (d - dl[i - 1]) / (dl[i] - dl[i - 1]); return [hust[i - 1][0] + (hust[i][0] - hust[i - 1][0]) * f, hust[i - 1][1] + (hust[i][1] - hust[i - 1][1]) * f]; };
  const L = dl[dl.length - 1], KROK = 38, P = Array.from({ length: N }, (_, i) => bod(L / 2 + (i - S) * KROK));

  function koral(g, k, x, y, r) {
    if (k === 'p') orb(g, x, y, r, PERLA); else if (k === 'm') orb(g, x, y, r, MODRA); else if (k === 'r') orb(g, x, y, r, RUZA);
    else if (k === 'v') orb(g, x, y, r, ['#a8294c', '#2f0713']);
    else if (k === 'o') { orb(g, x, y, r, ['#3c3c48', '#08080b']); g.strokeStyle = '#8b91a388'; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); }
    else if (k === 's') { g.save(); g.translate(x, y); g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = silver(g, r); g.fill(); g.strokeStyle = '#4a5068'; g.stroke(); g.beginPath(); for (const a of [-.45, 0, .45]) { g.moveTo(a * r * 1.4, -r * .85 + Math.abs(a) * r * .5); g.quadraticCurveTo(a * r * 2.3, 0, a * r * 1.4, r * .85 - Math.abs(a) * r * .5); } g.stroke(); g.restore(); }
    else if (k === 'n') { orb(g, x, y, r, ['#fff', '#b9c4dd']); g.strokeStyle = g.fillStyle = '#2c4fa3'; for (let i = 0; i < 5; i++) { const a = i * 1.2566 - 1.57; g.beginPath(); g.ellipse(x + Math.cos(a) * r * .38, y + Math.sin(a) * r * .38, r * .24, r * .15, a, 0, 7); g.fill(); } g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, r * .13, 0, 7); g.fill(); g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, r * .82, .5, 2.6); g.stroke(); g.lineWidth = 1; }
    else if (k === 'h') { g.save(); g.translate(x, y); star(g, 0, 0, r * 1.12, 5, .52); g.lineJoin = 'round'; g.fillStyle = silver(g, r); g.fill(); g.strokeStyle = '#4a5068'; g.stroke(); g.restore(); }
  }
  const VISIACE = PRIVESKY.map(p => p[0]), jePrivesok = k => VISIACE.includes(k);

  function stojan(g) {
    const q = g.createLinearGradient(110, 0, 610, 0); q.addColorStop(0, '#0b0b0f'); q.addColorStop(.35, '#34343f'); q.addColorStop(.55, '#3e3e4b'); q.addColorStop(1, '#0c0c11');
    g.fillStyle = q; g.beginPath(); g.moveTo(262, 26); g.quadraticCurveTo(360, 50, 458, 26); g.bezierCurveTo(462, 92, 478, 120, 570, 158); g.bezierCurveTo(670, 200, 664, 330, 628, 470); g.bezierCurveTo(590, 610, 480, 692, 360, 700); g.bezierCurveTo(240, 692, 130, 610, 92, 470); g.bezierCurveTo(56, 330, 50, 200, 150, 158); g.bezierCurveTo(242, 120, 258, 92, 262, 26); g.closePath(); g.fill();
    g.strokeStyle = '#8b91a355'; g.lineWidth = 2; g.stroke(); g.lineWidth = 1;
    const e = g.createRadialGradient(300, 250, 20, 330, 330, 330); e.addColorStop(0, '#ffffff14'); e.addColorStop(1, '#ffffff00'); g.fillStyle = e; g.fill();
  }
  function kresli(g, t, cisto) {
    g.clearRect(0, 0, W, H); if (cisto) { const q = g.createRadialGradient(W / 2, 300, 40, W / 2, 360, 560); q.addColorStop(0, '#5c1c34'); q.addColorStop(1, '#1d0911'); g.fillStyle = q; g.fillRect(0, 0, W, H); }
    stojan(g);
    /* niť */
    if (nit === 'd') { for (let d = 0; d <= L; d += 7.6) orb(g, ...bod(Math.max(.01, d)), 3.6, PERLA); }
    else if (nit === 'b') { g.strokeStyle = '#000'; g.lineWidth = 11; g.beginPath(); hust.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); g.strokeStyle = '#5b5b6b'; g.lineWidth = 1.4; g.save(); g.translate(0, -4); g.stroke(); g.restore(); }
    else { for (let d = 0, i = 0; d < L - 1; d += 8.5, i++) { const [x, y] = bod(Math.max(.01, d)), [u, v] = bod(Math.min(L, d + 2)); g.save(); g.translate(x, y); g.rotate(Math.atan2(v - y, u - x)); g.strokeStyle = i % 2 ? '#dfe3ee' : '#9fa5b5'; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 0, 5.6, i % 2 ? 1.2 : 3.2, 0, 0, 7); g.stroke(); g.restore(); } }
    g.lineWidth = 1;
    sada.forEach((k, i) => {
      const [x, y] = P[i];
      if (k === '0') { if (!cisto) { g.setLineDash([3, 4]); g.strokeStyle = i === S ? '#ffffffb0' : '#ffffff66'; g.fillStyle = '#0b0b0f90'; g.beginPath(); g.arc(x, y, i === S ? 12 : 9, 0, 7); g.fill(); g.stroke(); g.setLineDash([]); } return; }
      if (!jePrivesok(k)) koral(g, k, x, y, i === S ? R + 4 : R);
    });
    sada.forEach((k, i) => {   /* prívesky až navrchu */
      if (!jePrivesok(k)) return; const [x, y] = P[i], r = i === S ? 34 : 23;
      koral(g, 's', x, y, 7); g.save(); g.translate(x, y + 4); g.rotate(cisto || calm ? 0 : Math.sin(t / 900 + i) * .05 + kyv * Math.sin(t / 110 + i) * .25);
      g.shadowColor = '#000b'; g.shadowBlur = 9; g.shadowOffsetY = 4; obrazok(g, k, r * 2.9, true); g.restore();
    });
    if (!cisto && kurzor >= 0) { const [x, y] = P[kurzor]; g.strokeStyle = '#cfdcff'; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, R + 8, 0, 7); g.stroke(); g.lineWidth = 1; }
    if (cisto) napis(g, 'nanaqmi', W / 2, 330, 74, '#ffffffd0');
  }
  sprav(c, (t, dt) => { kyv = Math.max(0, kyv - dt * 1.1); kresli(g, t, false); });

  /* zásuvky s korálkami */
  function zasuvky() {
    const rob = (box, zoz) => { box.innerHTML = ''; box.setAttribute('role', 'radiogroup');
      zoz.forEach(([k, sk, en]) => { if (k === 'Z' && !odomknute()) return;
        const b = document.createElement('button'), m = document.createElement('canvas'); m.width = m.height = 92; const q = m.getContext('2d'); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', k === stetec); b.title = k === 'x' ? T('odobrať', 'remove') : T(sk, en); b.setAttribute('aria-label', b.title); b.dataset.k = k;
        if (k === 'x') { q.strokeStyle = '#e6d3da'; q.lineWidth = 5; q.lineCap = 'round'; q.beginPath(); q.moveTo(28, 28); q.lineTo(64, 64); q.moveTo(64, 28); q.lineTo(28, 64); q.stroke(); }
        else if (jePrivesok(k)) { q.translate(46, 46); obrazok(q, k, 80); } else koral(q, k, 46, 46, 28);
        b.append(m); b.onclick = () => { stetec = k; document.querySelectorAll('.zasuvka button').forEach(x => x.setAttribute('aria-checked', x.dataset.k === k)); }; box.append(b); }); };
    rob($('koralky'), KORALKY); rob($('privesky'), [...PRIVESKY, ['x', 'odobrať', 'remove']]);
    $('nahNit').innerHTML = NITE.map(([k, sk, en]) => `<option value="${k}"${k === nit ? ' selected' : ''}>${T(sk, en)}</option>`).join('');
  }
  $('nahNit').onchange = e => { nit = e.target.value; zmena(); };

  function zmena() { $('nahSprava').hidden = true; store.set('nanaqmiNahrdelnik', kod()); }
  function daj(i, k) {
    const z = k === 'x' ? '0' : k, dve = $('nahZrkadlo').checked, j = N - 1 - i;
    if (sada[i] === z && (!dve || sada[j] === z)) return false;
    sada[i] = z; if (dve) sada[j] = z; kyv = 1; zmena(); if (ac) z === '0' ? tone(160, .12, .2, 'triangle') : tone(nota(STUPNICA[Math.abs(i - S) % 9]) * 2, .8, .3); return true;
  }
  const kde = e => { const b = c.getBoundingClientRect(), x = (e.clientX - b.left) * W / b.width, y = (e.clientY - b.top) * H / b.height; let n = -1, d = 46; P.forEach((p, i) => { const q = Math.min(Math.hypot(p[0] - x, p[1] - y), jePrivesok(sada[i]) ? Math.hypot(p[0] - x, p[1] + 38 - y) : 99); if (q < d) { d = q; n = i; } }); return n; };
  c.addEventListener('pointerdown', e => { e.preventDefault(); sound(); c.focus({ preventScroll: true }); drag = true; try { c.setPointerCapture(e.pointerId); } catch (x) {} const i = kde(e); naposledy = i; if (i >= 0 && !daj(i, stetec)) daj(i, 'x'); });
  c.addEventListener('pointermove', e => { const i = kde(e); if (e.pointerType === 'mouse') kurzor = i; if (drag && i >= 0 && i !== naposledy) { naposledy = i; daj(i, stetec); } });
  c.addEventListener('pointerup', () => drag = false); c.addEventListener('pointercancel', () => drag = false); c.addEventListener('pointerleave', () => { if (!drag) kurzor = -1; });
  c.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); kurzor = kurzor < 0 ? S : (kurzor + (e.key === 'ArrowRight' ? 1 : -1) + N) % N; }
    if ((e.key === ' ' || e.key === 'Enter') && kurzor >= 0) { e.preventDefault(); sound(); if (!daj(kurzor, stetec)) daj(kurzor, 'x'); }
    if ((e.key === 'Delete' || e.key === 'Backspace') && kurzor >= 0) { e.preventDefault(); daj(kurzor, 'x'); }
  });
  c.addEventListener('blur', () => kurzor = -1);

  function nahoda() {
    const k = [...KORALKY].sort(() => Math.random() - .5).map(x => x[0]), pr = PRIVESKY.map(x => x[0]).filter(x => x !== 'Z').sort(() => Math.random() - .5), krok = 2 + Math.floor(Math.random() * 3), vis = 3 + Math.floor(Math.random() * 3);
    for (let d = 0; d <= S; d++) { const z = d === 0 ? pr[0] : d === vis ? pr[1] : d > 11 && Math.random() < .5 ? '0' : d % krok === 0 ? k[1] : k[0]; sada[S - d] = sada[S + d] = z; }
    nit = pick(NITE)[0]; $('nahNit').value = nit; kyv = 1; zmena();
  }
  $('nahNahoda').onclick = nahoda; $('nahZmaz').onclick = () => { sada.fill('0'); zmena(); };

  /* odkaz, v ktorom je celý návrh */
  const kod = () => nit + sada.join('');
  function nacitaj(s) {
    const zn = '0' + [...KORALKY, ...PRIVESKY].map(x => x[0]).join(''); if (!s || s.length !== N + 1 || !NITE.some(n => n[0] === s[0]) || [...s.slice(1)].some(x => !zn.includes(x))) return false;
    nit = s[0]; sada = [...s.slice(1)]; $('nahNit').value = nit; return true;
  }
  function sprava() {
    const poc = {}; sada.forEach(k => { if (k !== '0') poc[k] = (poc[k] || 0) + 1; });
    const zoz = [...KORALKY, ...PRIVESKY].filter(x => poc[x[0]]).map(x => `${poc[x[0]]}× ${T(x[1], x[2])}`).join(', '), n = NITE.find(x => x[0] === nit);
    return T('Ahoj Silvi! Na tvojej stránke mi vznikol náhrdelník, dal by sa vyrobiť?', 'Hi Silvia! I designed a necklace on your page, could you make it?') + '\n' + zoz + (zoz ? ', ' : '') + T(n[1], n[2]) + '\n' + location.href.split('#')[0] + '#n=' + kod();
  }
  $('nahPosli').onclick = async () => {
    if (sada.every(k => k === '0')) nahoda();
    const x = $('nahText'); x.value = sprava(); $('nahSprava').hidden = false;
    try { await navigator.clipboard.writeText(x.value); } catch (e) { x.select(); try { document.execCommand('copy'); } catch (e) {} }
  };
  $('nahUloz').onclick = () => {
    const k = document.createElement('canvas'); k.width = k.height = W; kresli(k.getContext('2d'), 0, true);
    const a = document.createElement('a'); a.download = 'moj-nahrdelnik.png'; a.href = k.toDataURL('image/png'); a.click();
  };
  zasuvky(); OBR_HOTOVE.then(zasuvky); addEventListener('jazyk', () => { zasuvky(); if (!$('nahSprava').hidden) $('nahText').value = sprava(); }); addEventListener('sedem', zasuvky);
  const zOdkazu = () => { const m = location.hash.match(/^#n=(\w+)$/); if (m && nacitaj(m[1])) { setTimeout(() => $('skladacka').scrollIntoView({ block: 'center' }), 400); return true; } return false; };
  addEventListener('hashchange', zOdkazu);
  if (!zOdkazu() && !nacitaj(store.get('nanaqmiNahrdelnik', ''))) nacitaj('r00ppspBpspspnKnpspspBpspp00');
})();
