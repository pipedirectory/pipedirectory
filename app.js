// The Pipe Directory: loads approved listings from the public Google Sheet and renders them.
{
const CONFIG = {
  sheetId: '1KSurk3_eJDZw1O4hpGONGfEOefvc1qIkWtgafBSMK0I',
  tab: 'Data',
  formUrl: 'https://forms.gle/gDBGNpLA7PXTUWm17',
  contact: 'entries@pipedirectory.org'
};

// Saved copy used only if the live list can't load (and in previews that block outside requests).
// Public emails are left out on purpose: this file and its history are permanent.
const SNAPSHOT_DATE = 'December 22, 2026';
const SNAPSHOT = [
  ["Bishop's Pipes","Restorer","facebook.com/bishopspipes","@bishopspipes","","","Bishops Pipes","New York","",46359.89042],
  ["come and take it pipe works","Restorer, Pipe Maker, Vendor, Vintage tobacco sales","https://www.facebook.com/share/1F3Mo4UQQz/","https://www.instagram.com/comeandtakeitpipeworks","https://comeandtakeitpipeworks.com/","","Come and take it pipe works","Austin Texas","Restored estate pipes, vintage tins and the occasional original pipe",46360.28292],
  ["Grandalf Pipes","Restorer, Vendor","https://www.facebook.com/grandalfpipes","@grandalfpipes","https://www.ebay.com/str/grandalfpipes","","Grandalf Pipes","Prineville, Oregon","Sale of new and restored estate pipes, pipe restoration and repair services, consignment, and trades.",46361.94424],
  ["Gum Leaf Pipes","Pipe Maker, Woodwork (tampers, caddies, etc...)","https://www.facebook.com/profile.php?id=61583457411757","gumleafpipes.au","https://gumleafpipes.au","","Ghostrider","Melbourne Australia","Pipes and tamper",46372.8526],
  ["Heritage Pipe Shop","Restorer, Vendor","https://www.facebook.com/share/14xqBpvxE5d/","@heritagepipeshop","https://www.heritagepipeshop.com","","","","Specializing in restored estate, unsmoked, and artisan pipes, and proud to be the U.S. home of Worobiec pipes.",46361.72923],
  ["Jdwolf Custom Tobacco Pipes LLC.","Pipe Maker","https://www.facebook.com/share/1JTh226U46/","https://www.instagram.com/jdwolfcustompipes","jdwolfcustompipes.com","","Jdwolf Pipes","Columbus OH","Custom Tobacco Pipes, Tobacco Leather Accessories and more.",46359.87812],
  ["JS Briars","Restorer, Pipe Maker","https://www.facebook.com/share/1CuNMn9TLt/","@jsbriars","www.jsbriars.com","","Jason js briars simkins","Texas","Estate sales / restoration, consignment, hand made artisan pipes",46360.13565],
  ["Julieta Pipes, LLC","Vendor","https://www.facebook.com/julietapipes","@julieta.pipes","https://julietapipes.com","","","San Antonio, Texas, USA","A curated selection of new, estate and artisan briar and meerschaum pipes from around the world, celebrating artistry, heritage and craftsmanship.",46361.61742],
  ["Lowland Briar","Restorer, Vendor","","","https://www.lowlandbriar.com","","","Hoofddorp, The Netherlands","Restoration, Restored and New old Stock",46373.35375],
  ["MadPipes","Pipe Maker, Restorer, Vendor","","@mad_pipes","https://madpipesllc.com/","","Richard Matthew Madley","Memphis, IN","Artisan pipe maker. And full time pipe restoration.",46361.7775],
  ["MainelyPipes","Restorer, Vendor","https://www.facebook.com/MainelyPipes","","https://ebay.com/usr/mainelypipes","","","","Estate restoration",46361.70523],
  ["NebraskaPeteGeek","Restorer, Restoration blogger","","","https://scimansays1787.com","","","Plattsmouth, Nebraska","Estate restorations, restoration commissions",46362.80415],
  ["On the go tobacco accessories","Pipe caddies and accessories","www.facebook.com/onthegotobaccoaccessories","@onthegotobacco2025","","","","Denver Colorado","We do custom pipe caddies and much more",46359.88088],
  ["OSTRO Pipes & Tobacco","Restorer, Tobacco sales (vintage and collectible)","https://facebook.com/ostro.pipes","","https://ebay.io/m/tluam5","","","Columbia, Missouri","I buy, clean, restore and resell tobacco pipes. Actively purchasing and selling vintage and collectible tobacco on TinBids and thru private sale.",46360.65578],
  ["Palermo's Pipes","Restorer, Vendor","https://www.facebook.com/share/1CfuzADhEd/","https://www.instagram.com/palermos_pipes","https://ebay.us/m/MxaHZS","","Palermo's Pipes","Staten Island, New York","Full restorations, cleaning, sales & trades",46359.8493],
  ["Redeemed Pipes","Vendor","https://www.facebook.com/redeemedestatepipes","@redeemedpipes","https://www.redeemedpipes.com","","","Gainesville, GA","BUY/SELL/TRADE Estate Pipes and Tobacco, also take on consignments. Specializing in Artisan pipes, but handle it all!",46361.62728],
  ["SederCraft Tobacco Pipes","Pipe Maker","https://www.facebook.com/KraigSeder","@kraigseder","https://sedercraft.com/","","","Sonora, California","",46363.51448],
  ["The Blind Briar’s Ember","Restorer, Vendor","https://www.facebook.com/theblindbriarsember","@theblindbriarsember","https://www.theblindbriarsember.com/","","","Springfield, IL","We specialize in artisan pipes from independent pipemakers worldwide, restored estate pipes, professional pipe restoration, handcrafted racks, tampers, and accessories.",46365.64431],
  ["The Happy Piper","Brick and Mortar","","","https://www.happypiperstore.com","","","Janesville Wisconsin","",46361.91363],
  ["The Small Manor Piper","Pipe Maker, Restorer, Vendor","","","https://www.thesmallmanorpiper.com","","","Ocala, Florida","Estate restorations & Sales",46362.11217]
];

// Category names in filter order, and the words that map to each.
const CATS = ['Pipe Maker','Restorer','Blender','Vendor','Brick & Mortar','Pipe Club','Content Creator','Metalwork','Leatherwork','Woodwork','Other'];
const ALIAS = {
  'pipe maker':'Pipe Maker','maker':'Pipe Maker','carver':'Pipe Maker','pipe carver':'Pipe Maker','carver/maker':'Pipe Maker','pipe carver / maker':'Pipe Maker','pipe carver/maker':'Pipe Maker',
  'restorer':'Restorer',
  'blender':'Blender','tobacco blender':'Blender',
  'vendor':'Vendor','retailer':'Vendor','vendor/retailer':'Vendor','vendor / retailer':'Vendor','tobacconist':'Vendor','tobacconist / vendor / retailer':'Vendor',
  'brick & mortar shop':'Brick & Mortar','brick & mortar':'Brick & Mortar','brick and mortar':'Brick & Mortar','brick and mortar shop':'Brick & Mortar','brick-and-mortar':'Brick & Mortar','b&m':'Brick & Mortar',
  'pipe club':'Pipe Club','club':'Pipe Club','pipe clubs':'Pipe Club','pipe club / society':'Pipe Club','pipe society':'Pipe Club','pipe smoking club':'Pipe Club',
  'content creator':'Content Creator','content creators':'Content Creator','creator':'Content Creator','influencer':'Content Creator',
  'metalwork':'Metalwork','tool maker':'Metalwork',
  'leatherwork':'Leatherwork',
  'woodwork':'Woodwork'
};

const $ = id => document.getElementById(id);
const state = { all: [], cat: 'All', q: '', sort: 'az', view: 'cards' };

$('addTop').href = CONFIG.formUrl;
$('addFoot').href = CONFIG.formUrl;

// Split on commas that aren't inside parentheses: "Metalwork (tampers, knives, etc...)" stays whole.
function splitTypes(s) {
  const out = []; let cur = '', depth = 0;
  for (const ch of String(s || '')) {
    if (ch === '(') depth++;
    if (ch === ')') depth = Math.max(0, depth - 1);
    if (ch === ',' && depth === 0) { out.push(cur); cur = ''; } else cur += ch;
  }
  out.push(cur);
  return out.map(t => t.trim()).filter(Boolean);
}

// Typed-in answers like "Restoration blogger" or "YouTube channel" count as creators.
const CREATOR = /\b(blog|blogs|blogger|blogging|vlog|vlogger|you ?tube|you ?tuber|podcasts?|podcaster|content creat(or|ors|ion))\b/i;

function parseTypes(s) {
  const cats = new Set(), tags = [];
  for (const tok of splitTypes(s)) {
    const key = tok.replace(/\([^)]*\)/g, '').trim().toLowerCase();
    const cat = ALIAS[key] || (CREATOR.test(key) ? 'Content Creator' : undefined);
    if (cat) { if (!cats.has(cat)) tags.push(cat); cats.add(cat); }
    else { cats.add('Other'); tags.push(tok); }
  }
  return { cats, tags };
}

// Links: only http(s) web addresses, mailto for emails. Anything else is shown as text.
function webUrl(raw) {
  let s = String(raw || '').trim();
  if (!s || /\s/.test(s)) return '';
  if (!/^https?:\/\//i.test(s)) {
    if (/^[a-z0-9.-]+\.[a-z]{2,}(\/|$)/i.test(s)) s = 'https://' + s; else return '';
  }
  try { const u = new URL(s); return /^https?:$/.test(u.protocol) ? u.href : ''; } catch (e) { return ''; }
}
function domainOf(url) { try { return new URL(url).hostname.replace(/^www\./, ''); } catch (e) { return ''; } }
function isEmail(s) { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(s || '').trim()); }
// Instagram answers come in as @handles, bare handles or pasted links (often with
// tracking codes). All of them become the same clean profile link.
function instaLink(raw) {
  const s = String(raw || '').trim();
  if (!s) return null;
  const isUrl = /instagram\.com\//i.test(s);
  let h = isUrl ? '' : s.replace(/^@/, '').replace(/\/+$/, '');
  if (isUrl) {
    const u = webUrl(s);
    if (!u) return null;
    const parts = new URL(u).pathname.split('/').filter(Boolean);
    if (parts.length !== 1) return { href: u, handle: '' }; // a post or story, not a profile
    h = parts[0].replace(/^@/, '');
  }
  if (!/^[A-Za-z0-9._]{1,30}$/.test(h)) return null;
  return { href: 'https://www.instagram.com/' + h + '/', handle: '@' + h };
}

// Website buttons show the shop's domain, or the marketplace's proper name.
function siteLabel(url) {
  const d = domainOf(url);
  if (/(^|\.)ebay\.[a-z.]+$/.test(d)) return 'eBay';
  if (/(^|\.)etsy\.com$/.test(d)) return 'Etsy';
  if (/(^|\.)(youtube\.com|youtu\.be)$/.test(d)) return 'YouTube';
  return d || 'Website';
}

// Locations: "Austin Texas" and "Columbus OH" get their missing comma. The words
// themselves are never changed, since IN, CA or DE can also be a country.
const STATES = { AL:'Alabama',AK:'Alaska',AZ:'Arizona',AR:'Arkansas',CA:'California',CO:'Colorado',CT:'Connecticut',DE:'Delaware',FL:'Florida',GA:'Georgia',HI:'Hawaii',ID:'Idaho',IL:'Illinois',IN:'Indiana',IA:'Iowa',KS:'Kansas',KY:'Kentucky',LA:'Louisiana',ME:'Maine',MD:'Maryland',MA:'Massachusetts',MI:'Michigan',MN:'Minnesota',MS:'Mississippi',MO:'Missouri',MT:'Montana',NE:'Nebraska',NV:'Nevada',NH:'New Hampshire',NJ:'New Jersey',NM:'New Mexico',NY:'New York',NC:'North Carolina',ND:'North Dakota',OH:'Ohio',OK:'Oklahoma',OR:'Oregon',PA:'Pennsylvania',RI:'Rhode Island',SC:'South Carolina',SD:'South Dakota',TN:'Tennessee',TX:'Texas',UT:'Utah',VT:'Vermont',VA:'Virginia',WA:'Washington',WV:'West Virginia',WI:'Wisconsin',WY:'Wyoming' };
const PLACES = Object.values(STATES).concat(['Australia','Austria','Belgium','Brazil','Bulgaria','Canada','China','Croatia','Czech Republic','Denmark','England','Finland','France','Germany','Greece','Hungary','Indonesia','Ireland','Israel','Italy','Japan','Moldova','Netherlands','New Zealand','Northern Ireland','Norway','Poland','Portugal','Romania','Russia','Scotland','Serbia','Slovakia','Slovenia','South Africa','South Korea','Spain','Sweden','Switzerland','Taiwan','Turkey','Ukraine','United Kingdom','Vietnam','Wales']);
const WHOLE = new RegExp('^(' + PLACES.join('|') + ')$', 'i');
const NO_COMMA_ABBR = new RegExp('^(.*[A-Za-z.]) (' + Object.keys(STATES).join('|') + '|DC|USA|UK)$');
const NOT_A_CITY = /(^|\s)(north|south|east|west|northern|southern|eastern|western|central|upstate|upper|lower|rural|new|the|of|in|near|and|or|&)$/i;
function placeText(raw) {
  const s = String(raw || '').replace(/\s+/g, ' ').trim();
  if (s.includes(',') || WHOLE.test(s)) return s;
  // Longest place name first, so "Wheeling West Virginia" splits before "West".
  const m = NO_COMMA_ABBR.exec(s) || PLACES.filter(p => s.toLowerCase().endsWith(' ' + p.toLowerCase()))
    .sort((a, b) => b.length - a.length).slice(0, 1).map(p => [s, s.slice(0, -p.length - 1), s.slice(-p.length)])[0];
  return m && !NOT_A_CITY.test(m[1]) ? m[1] + ', ' + m[2] : s;
}
// Lets a search for "Texas" find "Dallas, TX".
function stateNames(where) { return (where.match(/\b[A-Z]{2}\b/g) || []).map(a => STATES[a] || '').join(' '); }

// Dates: the sheet may send a Date, "Date(y,m,d,...)" text, or a spreadsheet serial number.
function toDate(v) {
  if (v instanceof Date) return v;
  if (typeof v === 'number') return new Date(Math.round((v - 25569) * 86400000));
  const m = /^Date\((\d+),(\d+),(\d+)(?:,(\d+),(\d+),(\d+))?\)$/.exec(String(v || ''));
  if (m) return new Date(Date.UTC(+m[1], +m[2], +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0)));
  return null;
}
function fmtDate(d) {
  if (!d || isNaN(d)) return '';
  const p = n => String(n).padStart(2, '0');
  return p(d.getUTCMonth() + 1) + '/' + p(d.getUTCDate()) + '/' + d.getUTCFullYear();
}

function toListing(r) {
  const cell = i => (r[i] === null || r[i] === undefined) ? '' : r[i];
  const name = String(cell(0)).trim();
  if (!name) return null;
  const { cats, tags } = parseTypes(cell(1));
  const L = {
    name, cats, tags,
    facebook: webUrl(cell(2)),
    insta: instaLink(cell(3)),
    site: webUrl(cell(4)),
    contact: String(cell(5)).trim(),
    formerly: String(cell(6)).trim(),
    where: placeText(cell(7)),
    offer: String(cell(8)).trim(),
    date: toDate(cell(9))
  };
  L.text = [L.name, L.tags.join(' '), L.where, stateNames(L.where), L.offer, L.formerly, L.insta ? L.insta.handle : ''].join(' ').toLowerCase();
  return L;
}

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}
function linkBtn(href, label) {
  const a = el('a', 'lk');
  a.href = href;
  if (/^https?:/.test(href)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
  a.appendChild(el('b', '', label));
  return a;
}

function linkRow(L) {
  const links = el('div', 'links');
  if (L.facebook) links.appendChild(linkBtn(L.facebook, 'Facebook'));
  if (L.insta) {
    const b = linkBtn(L.insta.href, 'Instagram');
    if (L.insta.handle) b.title = L.insta.handle;
    links.appendChild(b);
  }
  if (L.site) links.appendChild(linkBtn(L.site, siteLabel(L.site)));
  if (L.contact) {
    if (isEmail(L.contact)) links.appendChild(linkBtn('mailto:' + L.contact.trim(), 'Email'));
    else { const u = webUrl(L.contact); if (u) links.appendChild(linkBtn(u, 'Newsletter')); }
  }
  return links;
}

// Compact list row: name and categories, location, links.
function item(L) {
  const r = el('article', 'item');
  const main = el('div');
  main.appendChild(el('h2', '', L.name));
  if (L.tags.length) main.appendChild(el('div', 'kinds', L.tags.join(' · ')));
  r.appendChild(main);
  r.appendChild(el('div', 'where', L.where));
  r.appendChild(linkRow(L));
  r.id = 'shop-' + L.slug;
  return r;
}

function card(L) {
  const c = el('article', 'card');
  c.appendChild(el('h2', '', L.name));
  if (L.tags.length) {
    const t = el('div', 'tags');
    L.tags.forEach(x => t.appendChild(el('span', 'tag', x)));
    c.appendChild(t);
  }
  if (L.where) {
    const w = el('div', 'where');
    w.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>';
    w.appendChild(el('span', '', L.where));
    c.appendChild(w);
  }
  if (L.offer) c.appendChild(el('p', 'offer', L.offer));
  const links = linkRow(L);
  if (links.children.length) c.appendChild(links);
  const f = el('div', 'foot');
  const formerly = L.formerly && L.formerly.toLowerCase() !== L.name.toLowerCase() ? 'Formerly on Facebook as ' + L.formerly : (L.date ? 'Updated ' + fmtDate(L.date) : '');
  f.appendChild(el('span', '', formerly));
  const acts = el('span', 'acts');
  const share = el('button', 'share', 'Share');
  share.type = 'button';
  share.setAttribute('aria-label', 'Share a link to ' + L.name);
  share.addEventListener('click', () => shareListing(L, share));
  acts.appendChild(share);
  const rep = el('a', '', 'Report');
  rep.href = 'mailto:' + CONFIG.contact + '?subject=' + encodeURIComponent('Report: ' + L.name);
  acts.appendChild(rep);
  f.appendChild(acts);
  c.appendChild(f);
  c.id = 'shop-' + L.slug;
  return c;
}

// Share links: pipedirectory.org/#js-briars opens the directory on that shop.
function slugify(s) {
  return String(s).normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/&/g, ' and ').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'shop';
}
function shopUrl(L) { return location.origin + location.pathname + '#' + L.slug; }
function flash(btn, text) {
  const old = btn.dataset.label || btn.textContent;
  btn.dataset.label = old;
  btn.textContent = text;
  clearTimeout(btn._t);
  btn._t = setTimeout(() => { btn.textContent = old; }, 2200);
}
function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
  return new Promise((resolve, reject) => {
    const t = document.createElement('textarea');
    t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
    document.body.appendChild(t); t.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
    t.remove(); ok ? resolve() : reject(new Error('copy failed'));
  });
}
function shareListing(L, btn) {
  const url = shopUrl(L);
  if (navigator.share && matchMedia('(pointer:coarse)').matches) {
    navigator.share({ title: L.name + ' · The Pipe Directory', url }).catch(() => {});
    return;
  }
  copyText(url).then(() => flash(btn, 'Link copied'), () => {
    history.replaceState(null, '', '#' + L.slug);
    flash(btn, 'Link is in the address bar');
  });
}
function openHash() {
  const slug = decodeURIComponent(location.hash.slice(1)).toLowerCase();
  document.querySelectorAll('.hl').forEach(e => e.classList.remove('hl'));
  if (!slug) return;
  const L = state.all.find(x => x.slug === slug);
  if (!L) return;
  let target = document.getElementById('shop-' + slug);
  if (!target) {
    state.cat = 'All'; state.q = ''; $('q').value = '';
    renderChips(); render();
    target = document.getElementById('shop-' + slug);
  }
  if (!target) return;
  target.classList.add('hl');
  const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  target.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'center' });
}

function renderChips() {
  const counts = {};
  state.all.forEach(L => L.cats.forEach(k => counts[k] = (counts[k] || 0) + 1));
  const box = $('chips');
  box.textContent = '';
  ['All'].concat(CATS.filter(k => counts[k])).forEach(k => {
    const b = el('button', 'chip', k);
    b.type = 'button';
    b.setAttribute('aria-pressed', String(state.cat === k));
    b.appendChild(el('span', '', String(k === 'All' ? state.all.length : counts[k])));
    b.addEventListener('click', () => { state.cat = k; renderChips(); render(); });
    box.appendChild(b);
  });
}

// A to Z skips a leading "The", so The Happy Piper files under H.
function sortName(L) { return L.name.replace(/^the\s+(?=\S)/i, ''); }

function render() {
  const q = state.q.trim().toLowerCase();
  let list = state.all.filter(L => (state.cat === 'All' || L.cats.has(state.cat)) && (!q || q.split(/\s+/).every(w => L.text.includes(w))));
  if (state.sort === 'new') list.sort((a, b) => (b.date || 0) - (a.date || 0));
  else list.sort((a, b) => sortName(a).localeCompare(sortName(b), undefined, { sensitivity: 'base' }));
  const grid = $('grid');
  grid.textContent = '';
  const compact = state.view === 'list';
  grid.classList.toggle('list', compact);
  list.forEach(L => grid.appendChild(compact ? item(L) : card(L)));
  $('empty').hidden = list.length > 0;
  const n = state.all.length;
  $('count').textContent = n + (n === 1 ? ' shop listed' : ' shops listed');
}

function useRows(rows, fromSnapshot) {
  state.all = rows.map(toListing).filter(Boolean);
  const seen = {};
  state.all.forEach(L => {
    const base = slugify(L.name);
    seen[base] = (seen[base] || 0) + 1;
    L.slug = seen[base] > 1 ? base + '-' + seen[base] : base;
  });
  const note = $('note');
  if (fromSnapshot) {
    note.hidden = false;
    note.textContent = "Showing a saved copy of the list from " + SNAPSHOT_DATE + ". The live list couldn't load; try reloading in a minute.";
  } else note.hidden = true;
  renderChips();
  render();
  openHash();
}
window.addEventListener('hashchange', openHash);

// Live data from the Google Sheet, loaded as JSONP so no cross-site fetch permission is needed.
function loadLive() {
  return new Promise((resolve, reject) => {
    const cb = 'pipeDirData' + Date.now();
    const s = document.createElement('script');
    const timer = setTimeout(() => { done(); reject(new Error('timeout')); }, 10000);
    function done() { clearTimeout(timer); try { delete window[cb]; } catch (e) { window[cb] = undefined; } s.remove(); }
    window[cb] = res => {
      done();
      if (res && res.status === 'ok' && res.table) {
        resolve((res.table.rows || []).map(r => (r.c || []).map(c => c ? (c.v !== null && c.v !== undefined ? c.v : (c.f || '')) : '')));
      } else reject(new Error('bad response'));
    };
    s.onerror = () => { done(); reject(new Error('load failed')); };
    s.src = 'https://docs.google.com/spreadsheets/d/' + CONFIG.sheetId + '/gviz/tq?tqx=out:json;responseHandler:' + cb +
      '&sheet=' + encodeURIComponent(CONFIG.tab) + '&headers=0&_=' + Date.now();
    document.head.appendChild(s);
  });
}

$('q').addEventListener('input', e => { state.q = e.target.value; render(); });
$('sort').addEventListener('change', e => { state.sort = e.target.value; render(); });
$('clear').addEventListener('click', () => { state.q = ''; state.cat = 'All'; $('q').value = ''; renderChips(); render(); });

// Cards or List, remembered on this device when the browser allows it.
function setView(v, save) {
  state.view = v === 'list' ? 'list' : 'cards';
  $('vCards').setAttribute('aria-pressed', String(state.view === 'cards'));
  $('vList').setAttribute('aria-pressed', String(state.view === 'list'));
  if (save) { try { localStorage.setItem('pd-view', state.view); } catch (e) {} }
  render();
}
$('vCards').addEventListener('click', () => setView('cards', true));
$('vList').addEventListener('click', () => setView('list', true));
try { state.view = localStorage.getItem('pd-view') === 'list' ? 'list' : 'cards'; } catch (e) {}
$('vCards').setAttribute('aria-pressed', String(state.view !== 'list'));
$('vList').setAttribute('aria-pressed', String(state.view === 'list'));

loadLive().then(rows => useRows(rows, false)).catch(() => useRows(SNAPSHOT, true));
}
