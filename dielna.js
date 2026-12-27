/* ================================================================
   DIELŇA: pridávanie obsahu bez kódu.
   Zmeny sa najprv ukladajú len v tomto zariadení. „Zverejniť na web“
   ich naraz uloží do repozitára a GitHub web o chvíľu prerobí.
================================================================ */
const REPO = 'Zacharko/nanaqmi', VETVA = 'main', SUBOR = 'obsah/obsah.js';
const HLAVA = '/* Obsah stránky. Mení ho Dielňa (dielna.html), ručne sem netreba siahať. */\nwindow.OBSAH = ';

const $ = id => document.getElementById(id);
const el = (tag, attr = {}, ...deti) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attr)) { if (k.startsWith('on')) e[k] = v; else if (v === true) e.setAttribute(k, ''); else if (v !== false && v != null) e.setAttribute(k, v); }
  e.append(...deti.filter(d => d != null && d !== false)); return e;
};
const kopia = o => JSON.parse(JSON.stringify(o));
const CASTI = {
  sperky: { nadpis: 'šperky', pridaj: 'Pridať šperk', uprav: 'upraviť šperk', max: 1200, ram: 'obluk' },
  satnik: { nadpis: 'šatník', pridaj: 'Pridať kúsok', uprav: 'upraviť kúsok', max: 1200, ram: 'stipec' },
  galeria: { nadpis: 'kresby', pridaj: 'Pridať kresbu', uprav: 'upraviť kresbu', max: 1800, ram: 'cele' },
  teraz: { nadpis: 'práve teraz' }
};
const TERAZ = { nalada: 'Nálada', vyrabam: 'Vyrábam', citam: 'Čítam', pocuvam: 'Počúvam' };

let kluc = '', skuska = false, obsah = null, povodny = null, zaklad = '', cast = 'sperky', zaneprazdnene = false;
const fotky = new Map();       /* cesta -> Blob, ktorý ešte nie je na webe */
const adresy = new Map();      /* cesta -> blob: adresa na náhľad */

/* ---------- pamäť zariadenia ---------- */
const pamat = {
  get(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } },
  set(k, v) { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch (e) {} }
};
const db = () => new Promise((ok, zle) => { const r = indexedDB.open('dielna', 1); r.onupgradeneeded = () => r.result.createObjectStore('n'); r.onsuccess = () => ok(r.result); r.onerror = () => zle(r.error); });
async function sklad(akcia, hodnota) {
  try { const d = await db(); return await new Promise((ok, zle) => { const t = d.transaction('n', akcia === 'get' ? 'readonly' : 'readwrite').objectStore('n'); const r = akcia === 'get' ? t.get('navrh') : akcia === 'put' ? t.put(hodnota, 'navrh') : t.delete('navrh'); r.onsuccess = () => ok(r.result); r.onerror = () => zle(r.error); }); } catch (e) { return undefined; }
}

/* ---------- GitHub ---------- */
class Chyba extends Error { constructor(m, kod) { super(m); this.kod = kod; } }
async function api(cesta, metoda = 'GET', telo) {
  let r;
  try { r = await fetch(`https://api.github.com/repos/${REPO}${cesta}`, { method: metoda, cache: 'no-store', headers: { Authorization: `Bearer ${kluc}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }, body: telo ? JSON.stringify(telo) : undefined }); }
  catch (e) { throw new Chyba('Nejde internet. Skús to znova, tvoje zmeny ostali uložené v tomto zariadení.', 0); }
  if (r.ok) return r.status === 204 ? null : r.json();
  if (r.status === 401) throw new Chyba('Tento kľúč neplatí alebo mu vypršal čas. Popros kamoša o nový.', 401);
  if ((r.status === 403 || r.status === 429) && r.headers.get('x-ratelimit-remaining') === '0') throw new Chyba('GitHub si potrebuje oddýchnuť. Skús to o chvíľu.', 429);
  if (r.status === 403 || r.status === 404) throw new Chyba('Tento kľúč nemá právo meniť web. Popros kamoša, nech ho skontroluje.', r.status);
  throw new Chyba(`GitHub hlási chybu ${r.status}. Skús to znova o chvíľu.`, r.status);
}
const zB64 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt(0)));
const naB64 = blob => new Promise((ok, zle) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = () => zle(r.error); r.readAsDataURL(blob); });
function citaj(text) {
  const o = JSON.parse(text.slice(text.indexOf('{', text.indexOf('OBSAH')), text.lastIndexOf('}') + 1));
  for (const k of ['sperky', 'satnik', 'galeria', 'teraz']) if (!Array.isArray(o[k])) o[k] = []; return o;
}
const zapis = o => HLAVA + JSON.stringify(o, null, 1) + ';\n';
async function stiahni(ref = VETVA) { const r = await api(`/contents/${SUBOR}?ref=${ref}`); return { obsah: citaj(zB64(r.content)), sha: r.sha }; }

/* ---------- vstup ---------- */
async function odomkni(k, ticho) {
  kluc = k.trim(); $('vstupChyba').textContent = '';
  if (!kluc) { $('vstupChyba').textContent = 'Najprv vlož kľúč.'; return; }
  if (/[^\x21-\x7e]/.test(kluc)) { $('vstupChyba').textContent = 'V kľúči je medzera alebo zvláštny znak. Skopíruj ho ešte raz celý.'; return; }
  const b = $('vstupForm').querySelector('.hlavne'); b.disabled = true; b.textContent = 'Skúšam kľúč…';
  try {
    if (!ticho) await api('/git/blobs', 'POST', { content: 'kontrola práva zapisovať', encoding: 'utf-8' });
    const s = await stiahni(); pamat.set('dielnaKluc', kluc); $('kluc').value = ''; skuska = false; await zacni(s);
  } catch (e) {
    if (e.kod === 401) pamat.set('dielnaKluc', ''); $('vstup').hidden = false; $('praca').hidden = true; $('vstupChyba').textContent = e.message; if (ticho && e.kod !== 401) $('kluc').value = kluc;
  } finally { b.disabled = false; b.textContent = 'Odomknúť'; }
}
$('vstupForm').onsubmit = e => { e.preventDefault(); odomkni($('kluc').value); };
$('skuska').onclick = async () => {
  try { const r = await fetch(`${SUBOR}?v=${Date.now()}`, { cache: 'no-store' }); skuska = true; kluc = ''; await zacni({ obsah: citaj(await r.text()), sha: '' }); }
  catch (e) { $('vstupChyba').textContent = 'Obsah sa nepodarilo načítať. Obnov stránku a skús to znova.'; }
};
async function zacni(s) {
  povodny = kopia(s.obsah); obsah = s.obsah; zaklad = s.sha; fotky.clear();
  const n = skuska ? null : await sklad('get'); let stary = false;
  if (n && n.obsah) { obsah = n.obsah; n.fotky.forEach(([c, b]) => { fotky.set(c, b); adresy.set(c, URL.createObjectURL(b)); }); stary = n.zaklad !== s.sha; zaklad = n.zaklad; }
  $('vstup').hidden = true; $('praca').hidden = false; $('historia').hidden = skuska;
  $('odhlas').textContent = skuska ? 'Skončiť skúšanie' : 'Zabudnúť kľúč v tomto zariadení';
  $('lista').hidden = !skuska; $('lista').textContent = 'Toto je skúška. Môžeš meniť čokoľvek, na web sa nič nedostane.';
  if (n && n.obsah) hlaska(stary ? 'Našla sa rozrobená práca. Web sa však medzitým zmenil, pri zverejnení si vyberieš, čo ostane.' : 'Pokračuješ v rozrobenej práci.');
  kresli();
}
$('odhlas').onclick = async () => {
  if (zmeny() && !skuska && !await otazka('Máš nezverejnené zmeny', 'Ak kľúč zabudneš, rozrobené zmeny sa z tohto zariadenia vymažú.', 'Aj tak zabudnúť')) return;
  if (!skuska) { pamat.set('dielnaKluc', ''); await sklad('del'); } kluc = ''; obsah = povodny = null; location.reload();
};

/* ---------- zmeny ---------- */
const bezVerzie = o => { const { verzia, ...z } = o; return z; };
const rovnake = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function zmeny() {
  if (!obsah) return 0; let n = 0;
  for (const k of ['sperky', 'satnik', 'galeria']) {
    const p = new Map(povodny[k].map(x => [x.id, x])), t = new Map(obsah[k].map(x => [x.id, x]));
    for (const [id, x] of t) if (!p.has(id) || !rovnake(p.get(id), x)) n++;
    for (const id of p.keys()) if (!t.has(id)) n++;
    const a = povodny[k].map(x => x.id).filter(i => t.has(i)), b = obsah[k].map(x => x.id).filter(i => p.has(i)); if (!rovnake(a, b)) n++;
  }
  return n + obsah.teraz.filter(x => !povodny.teraz.some(y => rovnake(x, y))).length;
}
function sklon(n) { return n === 1 ? '1 zmena čaká' : n < 5 ? `${n} zmeny čakajú` : `${n} zmien čaká`; }
function uloz() {
  const pouzite = new Set([...obsah.sperky, ...obsah.satnik, ...obsah.galeria].map(x => x.foto)), n = zmeny();
  if (!skuska) n ? sklad('put', { obsah, zaklad, fotky: [...fotky].filter(([c]) => pouzite.has(c)) }) : sklad('del');
  spodok();
}
function spodok() { const n = zmeny(); $('spodok').hidden = !n; $('kolko').textContent = sklon(n); }
addEventListener('beforeunload', e => { if (zaneprazdnene || (skuska ? false : zmeny() && !window.indexedDB)) e.preventDefault(); });
$('zahod').onclick = async () => { if (await otazka('Zahodiť všetky zmeny?', 'Vráti sa to, čo je teraz na webe.', 'Zahodiť')) { obsah = kopia(povodny); fotky.clear(); await sklad('del'); if (!skuska) { try { const s = await stiahni(); povodny = kopia(s.obsah); obsah = s.obsah; zaklad = s.sha; } catch (e) {} } kresli(); } };

/* ---------- hlášky a otázky ---------- */
let hlaskaT = 0;
function hlaska(text, tlacidlo, akcia, dlho) {
  const h = $('hlaska'); h.replaceChildren(el('span', {}, text)); if (tlacidlo) h.append(typeof akcia === 'string' ? el('a', { href: akcia, target: '_blank' }, tlacidlo) : el('button', { onclick: () => { h.classList.remove('je'); akcia(); } }, tlacidlo));
  h.classList.add('je'); clearTimeout(hlaskaT); if (!dlho) hlaskaT = setTimeout(() => h.classList.remove('je'), tlacidlo ? 8000 : 5000);
}
function otazka(nadpis, text, ano, nie = 'Nechať tak') {
  return new Promise(ok => { const d = $('okno'); let v = false;
    $('oknoTelo').replaceChildren(el('h2', {}, nadpis), el('p', {}, text), el('div', { class: 'konce' }, el('button', { class: 'hlavne', onclick: () => { v = true; d.close(); } }, ano), el('button', { class: 'tiche', onclick: () => d.close() }, nie)));
    d.onclose = () => { d.onclose = null; ok(v); }; d.showModal(); });
}

/* ---------- zoznam ---------- */
const obr = c => adresy.get(c) || c;
document.querySelectorAll('nav button').forEach(b => b.onclick = () => { cast = b.dataset.cast; kresli(); });
function kresli() {
  document.querySelectorAll('nav button').forEach(b => b.setAttribute('aria-current', b.dataset.cast === cast));
  const c = $('cast'), C = CASTI[cast]; spodok();
  if (cast === 'teraz') return kresliTeraz(c);
  const z = obsah[cast], stare = new Map(povodny[cast].map(x => [x.id, x]));
  c.replaceChildren(
    el('div', { class: 'hore' }, el('h2', {}, C.nadpis), el('button', { class: 'hlavne', onclick: () => uprav(null) }, C.pridaj)),
    z.length ? el('ul', { class: 'kusy' }, ...z.map((x, i) => el('li', { class: `kus${x.predane ? ' predane' : ''}${rovnake(stare.get(x.id), x) ? '' : ' nove'}` },
      fotka(x), el('div', {}, el('h3', {}, x.sk), el('p', {}, popis(x))),
      el('div', { class: 'ako' },
        el('button', { onclick: () => uprav(x) }, 'Upraviť'),
        cast !== 'galeria' && el('button', { onclick: () => { x.predane = !x.predane; uloz(); kresli(); } }, x.predane ? 'Znova v ponuke' : 'Predané'),
        el('button', { class: 'sip', disabled: !i, 'aria-label': `${x.sk}: posunúť vyššie`, onclick: () => posun(i, -1) }, '↑'),
        el('button', { class: 'sip', disabled: i === z.length - 1, 'aria-label': `${x.sk}: posunúť nižšie`, onclick: () => posun(i, 1) }, '↓'),
        el('button', { onclick: () => zmaz(i) }, 'Odstrániť')))))
      : el('p', {}, `Zatiaľ tu nič nie je. Začni tlačidlom ${C.pridaj}.`));
}
function fotka(x) { const i = el('img', { src: obr(x.foto), alt: '', loading: 'lazy' }); if (x.poz) i.style.objectPosition = `${x.poz[0]}% ${x.poz[1]}%`; return i; }
function popis(x) { return [cast === 'satnik' && x.velkost && `veľ. ${x.velkost}`, cast === 'sperky' && x.popisSk, x.predane ? 'predané' : cast !== 'galeria' && (x.cena || x.cena === 0 ? `${Number.isInteger(x.cena) ? x.cena : x.cena.toFixed(2).replace('.', ',')} €` : 'bez ceny')].filter(Boolean).join(', '); }
function posun(i, o) { const z = obsah[cast]; [z[i], z[i + o]] = [z[i + o], z[i]]; uloz(); kresli(); }
function zmaz(i) { const k = cast, [x] = obsah[k].splice(i, 1); uloz(); kresli(); hlaska(`Odstránené: ${x.sk}`, 'Vrátiť späť', () => { obsah[k].splice(i, 0, x); uloz(); kresli(); }); }

function kresliTeraz(c) {
  const vstup = (x, jazyk, nazov) => { const i = el('input', { id: `t-${x.co}-${jazyk}`, value: x[jazyk] || '', maxlength: 80 }); i.oninput = () => { x[jazyk] = i.value; uloz(); }; return [el('label', { for: i.id }, nazov), i]; };
  for (const k in TERAZ) if (!obsah.teraz.some(x => x.co === k)) { const n = { co: k, sk: '', en: '' }; obsah.teraz.push(n); povodny.teraz.push(kopia(n)); }
  c.replaceChildren(el('h2', {}, CASTI.teraz.nadpis), el('p', {}, 'Lístok vedľa „O mne“. Prázdny riadok sa na webe neukáže.'),
    ...obsah.teraz.flatMap(x => vstup(x, 'sk', TERAZ[x.co])),
    el('details', {}, el('summary', {}, 'Po anglicky (nepovinné)'), ...obsah.teraz.flatMap(x => vstup(x, 'en', TERAZ[x.co]))));
}

/* ---------- fotka: zmenšiť, otočiť, zbaviť údajov o polohe ---------- */
async function pripravFotku(subor, max) {
  const u = URL.createObjectURL(subor), i = new Image(); i.src = u;
  try { await i.decode(); } catch (e) { URL.revokeObjectURL(u); throw new Chyba('Túto fotku neviem otvoriť. Ulož ju ako JPG alebo ju odfoť znova.'); }
  const m = Math.min(1, max / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(i.naturalWidth * m); c.height = Math.round(i.naturalHeight * m);
  const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, c.width, c.height);
  let b = await new Promise(ok => c.toBlob(ok, 'image/webp', .86));
  if (!b || b.type !== 'image/webp') { g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); b = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .87)); }
  URL.revokeObjectURL(u); if (!b) throw new Chyba('Fotka je príliš veľká pre toto zariadenie. Skús menšiu.');
  return { blob: b, w: c.width, h: c.height };
}

/* ---------- pridať / upraviť ---------- */
function uprav(x) {
  const k = cast, C = CASTI[k], n = x ? kopia(x) : { id: Date.now().toString(36), foto: '', sk: '', en: '', ...(k !== 'galeria' && { cena: '', predane: false, poz: [50, 50] }), ...(k === 'sperky' && { popisSk: '', popisEn: '' }), ...(k === 'satnik' && { velkost: '', odkaz: '' }) };
  const f = $('upravaForm'), d = $('uprava'); let nova = null, novaUrl = '', pracujem = false;
  const pole = (kl, nazov, attr = {}, pozn) => { const i = el('input', { id: `u-${kl}`, value: kl === 'cena' ? String(n[kl] ?? '').replace('.', ',') : n[kl] ?? '', maxlength: 120, ...attr }); i.oninput = () => n[kl] = i.value; return el('div', {}, el('label', { for: i.id }, nazov, pozn ? el('small', {}, ` ${pozn}`) : ''), i); };
  const chyba = el('p', { class: 'chyba', role: 'alert' }), nahlad = el('div', { class: 'nahlad' });
  const subor = velky => { const i = el('input', { type: 'file', accept: 'image/*' }), l = el('label', { class: `subor${velky ? ' velky' : ''}` }, velky ? 'Vybrať alebo odfotiť' : 'Iná fotka', i);
    i.onchange = async () => { if (!i.files[0]) return; pracujem = true; chyba.textContent = ''; l.firstChild.textContent = 'Pripravujem fotku…'; try { nova = await pripravFotku(i.files[0], C.max); if (novaUrl) URL.revokeObjectURL(novaUrl); novaUrl = URL.createObjectURL(nova.blob); if (n.poz) n.poz = [50, 50]; } catch (e) { chyba.textContent = e.message; } pracujem = false; ukaz(); }; return l; };
  function ukaz() {
    const src = novaUrl || (n.foto && obr(n.foto)); if (!src) return nahlad.replaceChildren(subor(true));
    const i = el('img', { src, alt: 'náhľad' }), r = el('div', { class: `ram ${C.ram}` }, i);
    if (n.poz) {
      const daj = () => i.style.objectPosition = `${n.poz[0]}% ${n.poz[1]}%`; daj(); r.tabIndex = 0; r.setAttribute('role', 'group'); r.setAttribute('aria-label', 'Posun výrezu fotky šípkami');
      let s = null; r.onpointerdown = e => { s = [e.clientX, e.clientY, ...n.poz]; try { r.setPointerCapture(e.pointerId); } catch (x) {} };
      const orez = v => Math.round(Math.max(0, Math.min(100, v)));
      r.onpointermove = e => { if (!s) return; const m = Math.max(r.clientWidth / i.naturalWidth, r.clientHeight / i.naturalHeight), vx = i.naturalWidth * m - r.clientWidth, vy = i.naturalHeight * m - r.clientHeight; n.poz = [vx > 1 ? orez(s[2] - (e.clientX - s[0]) / vx * 100) : 50, vy > 1 ? orez(s[3] - (e.clientY - s[1]) / vy * 100) : 50]; daj(); };
      r.onpointerup = r.onpointercancel = () => s = null;
      r.onkeydown = e => { const o = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] }[e.key]; if (o) { e.preventDefault(); n.poz = [orez(n.poz[0] + o[0]), orez(n.poz[1] + o[1])]; daj(); } };
    }
    nahlad.replaceChildren(r, n.poz ? el('small', {}, 'Takto to bude na webe. Fotku môžeš potiahnuť.') : '', subor(false));
  }
  const pred = n.predane !== undefined && el('label', { class: 'zaskrt' }, el('input', { type: 'checkbox', checked: n.predane, onchange: e => n.predane = e.target.checked }), 'Už je predané');
  const cislo = { type: 'text', inputmode: 'decimal', maxlength: 8 };
  f.replaceChildren(...[el('h2', {}, x ? C.uprav : C.pridaj), nahlad,
    pole('sk', k === 'galeria' ? 'Popisok' : 'Názov'),
    k === 'sperky' && pole('popisSk', 'Z čoho je', {}, '(nepovinné)'),
    k === 'sperky' && pole('cena', 'Cena v eurách', cislo, '(nepovinné)'),
    k === 'satnik' && el('div', { class: 'dva' }, pole('velkost', 'Veľkosť', { maxlength: 12 }), pole('cena', 'Cena v eurách', cislo)),
    k === 'satnik' && pole('odkaz', 'Odkaz na inzerát', { type: 'url', maxlength: 400, placeholder: 'https://www.vinted.sk/…' }, '(nepovinné)'),
    pred, el('details', {}, el('summary', {}, 'Po anglicky (nepovinné)'), pole('en', k === 'galeria' ? 'Popisok po anglicky' : 'Názov po anglicky'), k === 'sperky' && pole('popisEn', 'Z čoho je, po anglicky')),
    chyba, el('div', { class: 'konce' }, el('button', { class: 'hlavne', type: 'submit' }, x ? 'Uložiť' : C.pridaj), el('button', { class: 'tiche', type: 'button', onclick: () => d.close() }, 'Zrušiť'))].filter(Boolean));
  f.onsubmit = e => {
    e.preventDefault(); if (pracujem) return chyba.textContent = 'Fotka sa ešte pripravuje, moment.';
    for (const p of ['sk', 'en', 'popisSk', 'popisEn', 'velkost', 'odkaz']) if (typeof n[p] === 'string') n[p] = n[p].trim();
    if (!nova && !n.foto) return chyba.textContent = 'Ešte chýba fotka.';
    if (!n.sk) { chyba.textContent = k === 'galeria' ? 'Napíš krátky popisok.' : 'Napíš názov.'; return $('u-sk').focus(); }
    if (n.cena !== undefined && n.cena !== '') { const v = Number(String(n.cena).replace(/[\s€]/g, '').replace(',', '.')); if (!isFinite(v) || v < 0) { chyba.textContent = 'Cena má byť číslo, napríklad 12 alebo 12,50.'; return $('u-cena').focus(); } n.cena = Math.round(v * 100) / 100; }
    if (n.odkaz && !/^https:\/\/\S+$/i.test(n.odkaz)) { chyba.textContent = 'Odkaz má začínať https://. Skopíruj ho celý z Vinted.'; return $('u-odkaz').focus(); }
    if (nova) { const c = `obsah/foto/${n.id}-${Date.now().toString(36)}.${nova.blob.type === 'image/webp' ? 'webp' : 'jpg'}`; n.foto = c; fotky.set(c, nova.blob); adresy.set(c, novaUrl); if (k === 'galeria') { n.w = nova.w; n.h = nova.h; } }
    const z = obsah[k], i = z.findIndex(y => y.id === n.id); i < 0 ? z.unshift(n) : z[i] = n; uloz(); d.close(); kresli();
  };
  ukaz(); d.showModal(); d.scrollTop = 0;
}

/* ---------- zverejniť ---------- */
async function odosli(znova) {
  const hlava = (await api(`/git/ref/heads/${VETVA}`)).object.sha, teraz = await stiahni(hlava);
  if (teraz.sha !== zaklad) {
    if (!await otazka('Web sa medzitým zmenil', 'Niekto ho upravil z iného zariadenia. Môžeš zverejniť svoju verziu, tá druhá ostane v starších verziách.', 'Zverejniť moju', 'Ešte nie')) return null;
    zaklad = teraz.sha;
  }
  const strom = (await api(`/git/commits/${hlava}`)).tree.sha, novy = { ...bezVerzie(obsah), verzia: new Date().toISOString() }, pouzite = new Set([...novy.sperky, ...novy.satnik, ...novy.galeria].map(x => x.foto)), tree = [];
  const nahrat = [...fotky].filter(([c]) => pouzite.has(c)); let i = 0;
  for (const [cesta, blob] of nahrat) { $('zverejni').textContent = `Fotka ${++i} z ${nahrat.length}…`; tree.push({ path: cesta, mode: '100644', type: 'blob', sha: (await api('/git/blobs', 'POST', { content: await naB64(blob), encoding: 'base64' })).sha }); }
  $('zverejni').textContent = 'Zverejňujem…';
  const text = (await api('/git/blobs', 'POST', { content: zapis(novy), encoding: 'utf-8' })).sha; tree.push({ path: SUBOR, mode: '100644', type: 'blob', sha: text });
  const t = await api('/git/trees', 'POST', { base_tree: strom, tree }), k = await api('/git/commits', 'POST', { message: 'Nový obsah z Dielne', tree: t.sha, parents: [hlava] });
  try { await api(`/git/refs/heads/${VETVA}`, 'PATCH', { sha: k.sha, force: false }); }
  catch (e) { if ((e.kod === 422 || e.kod === 409) && !znova) return odosli(true); throw e; }
  return { novy, sha: text };
}
$('zverejni').onclick = async () => {
  if (skuska) return hlaska('V skúške sa nič nezverejní. S kľúčom to už pôjde naozaj.');
  if (zaneprazdnene) return; zaneprazdnene = true; const b = $('zverejni'), z = $('zahod'); b.disabled = z.disabled = true; b.textContent = 'Zverejňujem…';
  try {
    const v = await odosli(); if (!v) return;
    obsah = v.novy; povodny = kopia(v.novy); zaklad = v.sha; fotky.clear(); await sklad('del'); kresli(); hlaska('Uložené. Web sa prerába, trvá to minútu či dve.', null, null, true); cakaj(v.novy.verzia);
  } catch (e) { hlaska(e.message || 'Niečo sa pokazilo. Skús to znova, zmeny ostali uložené.'); }
  finally { zaneprazdnene = false; b.disabled = z.disabled = false; b.textContent = 'Zverejniť na web'; }
};
async function cakaj(verzia) {
  for (let i = 0; i < 40; i++) {
    await new Promise(r => setTimeout(r, 6000)); if (!povodny || povodny.verzia !== verzia) return;
    try { const r = await fetch(`${SUBOR}?v=${Date.now()}`, { cache: 'no-store' }); if (r.ok && (await r.text()).includes(verzia)) return hlaska('Hotovo, je to na webe.', 'Pozrieť', './'); } catch (e) {}
  }
  hlaska('Uložené to je, ale web sa prerába dlhšie než zvyčajne. Pozri sa naň o chvíľu.', 'Pozrieť', './');
}

/* ---------- staršie verzie ---------- */
$('historia').onclick = async () => {
  try {
    const v = await api(`/commits?path=${encodeURIComponent(SUBOR)}&sha=${VETVA}&per_page=12`), d = $('okno');
    $('oknoTelo').replaceChildren(el('h2', {}, 'staršie verzie'), el('p', {}, 'Vyber, ku ktorej sa chceš vrátiť. Na webe sa to zmení, až keď to zverejníš.'),
      v.length > 1 ? el('ul', { class: 'verzie' }, ...v.slice(1).map(k => el('li', {}, new Date(k.commit.author.date).toLocaleString('sk-SK', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }),
        el('button', { class: 'tiche', onclick: async e => { e.target.disabled = true; try { obsah = (await stiahni(k.sha)).obsah; d.close(); uloz(); kresli(); hlaska('Staršia verzia je načítaná. Pozri si ju a zverejni.'); } catch (x) { d.close(); hlaska(x.message); } } }, 'Vrátiť')))) : el('p', {}, 'Žiadna staršia verzia zatiaľ nie je.'),
      el('button', { class: 'tiche', onclick: () => d.close() }, 'Zavrieť')); d.showModal();
  } catch (e) { hlaska(e.message); }
};

/* ---------- štart ---------- */
(async () => { const k = pamat.get('dielnaKluc'); if (k) await odomkni(k, true); else $('vstup').hidden = false; })();
