/* Vykreslí šperky, šatník, galériu a „Práve teraz“ z obsah/obsah.js. */
(() => {
  const O = window.OBSAH || {}, IG = 'https://www.instagram.com/nanaqmi.art/', VT = 'https://www.vinted.sk/member/126997752-nanaqmi';
  const box = id => document.getElementById(id), zoz = x => Array.isArray(x) ? x : [];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const t = (sk, en) => `<span lang="sk">${esc(sk)}</span><span lang="en">${esc(en || sk)}</span>`;
  const poz = p => Array.isArray(p) ? `${+p[0] || 0}% ${+p[1] || 0}%` : '50% 50%';
  const web = (u, inak) => /^https:\/\//i.test(u || '') ? u : inak;
  const cena = c => c || c === 0 ? `${esc(Number.isInteger(+c) ? +c : (+c).toFixed(2).replace('.', ','))} €` : '';
  const skryty = k => `<button class="najdi n-${k}" data-ch="${k}" aria-label="skrytý prívesok"><img src="ozdoby/p-${k}.webp" alt=""></button>`;
  const prazdno = (sk, en) => `<p class="lead prazdno">${t(sk, en)}</p>`;
  const kam = (z, n) => Math.min(n, z.length - 1);        /* skrytý prívesok ostane aj keď sa kúsky vymenia */

  const S = zoz(O.sperky);
  box('vitrina').innerHTML = S.map((x, i) => `<article class="niche${x.predane ? ' predane' : ''}">
    <div class="niche-arch"><img src="${esc(x.foto)}" alt="${esc(x.sk)}" loading="lazy" style="object-position:${poz(x.poz)}"></div>${i === kam(S, 1) ? skryty('slza') : ''}
    ${x.predane ? `<span class="tag">${t('predané', 'sold')}</span>` : cena(x.cena) && `<span class="tag">${cena(x.cena)}</span>`}
    <h3>${t(x.sk, x.en)}</h3>${x.popisSk ? `<p>${t(x.popisSk, x.popisEn)}</p>` : ''}
    ${x.predane ? '' : `<a class="link" href="${IG}" target="_blank" rel="noopener">${t('Objednať cez Instagram', 'Order on Instagram')}</a>`}</article>`).join('')
    || prazdno('Vitrína je práve prázdna, nové kúsky už vznikajú.', 'The cabinet is empty right now, new pieces are on the way.') + skryty('slza');

  const V = zoz(O.satnik);
  box('snura').innerHTML = V.map((x, i) => `<article class="peg${x.predane ? ' predane' : ''}">
    <a ${x.predane ? '' : `href="${esc(web(x.odkaz, VT))}" target="_blank" rel="noopener"`}><img src="${esc(x.foto)}" alt="${esc(x.sk)}" loading="lazy" style="object-position:${poz(x.poz)}">
    <h3>${t(x.sk, x.en)}</h3><p>${[x.velkost && t(`veľ. ${x.velkost}`, `size ${x.velkost}`), x.predane ? `<strong>${t('predané', 'sold')}</strong>` : cena(x.cena) && `<strong>${cena(x.cena)}</strong>`].filter(Boolean).join(', ')}</p></a>${i === kam(V, 2) ? skryty('masla') : ''}</article>`).join('')
    || prazdno('Šnúra je práve prázdna.', 'The line is empty right now.') + skryty('masla');

  box('album').innerHTML = zoz(O.galeria).map(x => `<figure><button><img src="${esc(x.foto)}" width="${+x.w || 3}" height="${+x.h || 4}" alt="${esc(x.sk)}" loading="lazy"></button><figcaption>${t(x.sk, x.en)}</figcaption></figure>`).join('');

  const CO = { nalada: ['nálada', 'mood'], vyrabam: ['vyrábam', 'making'], citam: ['čítam', 'reading'], pocuvam: ['počúvam', 'listening to'] };
  box('teraz').innerHTML = zoz(O.teraz).filter(x => CO[x.co] && x.sk).map(x => `<dt>${t(...CO[x.co])}</dt><dd>${x.co === 'pocuvam' ? `<a href="#hudba">${t(x.sk, x.en)}</a>` : t(x.sk, x.en)}</dd>`).join('');
  const d = new Date(O.verzia); if (!isNaN(d)) box('upravene').innerHTML = t('naposledy zmenené ' + d.toLocaleDateString('sk-SK', { day: 'numeric', month: 'long' }), 'last changed ' + d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }));
})();
