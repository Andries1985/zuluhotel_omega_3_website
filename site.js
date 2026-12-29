/* One page with many views, chosen by the address: #home, #patch-notes (or #patch-3-2-3 for one patch), #record-book,
     #play-now #new-players #server-info #rules (DOCS), #classes, #class-mage, #suit-builder, #suits-mage and #gallery.
   Text pages:   pages/<name>.md, written like the patch notes. Every "## " line is a part of the page.
   Classes:      data/classes.json.   Gallery: data/gallery.json and img/gallery/.   Suit builder: everything in suits/.
   Two shards:   Zuluhotel Omega is #home, #rules and so on. Zuluhotel Classic has the same addresses with classic- in front: #classic-rules.
     SHARDS says where each one keeps its files and which pages it doesn't have. In index.html, data-on="omega" or "classic" shows a part for one of them only.
   Patch notes:  data/patches.json lists the patches; notes/<version>.md is the player note exactly as it's written in the game project.
   Record book:  RECORDS is the file the game writes. On the real site, use the address on the line below it. */
{
const RECORDS = 'data/records.json';      // made-up names
// const RECORDS = 'https://raw.githubusercontent.com/Andries1985/zuluhotel_omega_3_website/records-data/records.json';
const EXAMPLE = !RECORDS.startsWith('http');
const REFRESH = 5 * 60 * 1000;
const WIKI = 'https://wiki.zuluhotelomega.com/index.php';
const SHARDS = {
  omega: { name: 'Zuluhotel Omega', pre: '', data: 'data/', files: '', wiki: 'omega3', no: [], img: 'council', play: 'Download and play now' },
  classic: { name: 'Zuluhotel Classic', pre: 'classic-', data: 'classic/', files: 'classic/', wiki: 'omega25', no: ['new-players', 'suit-builder', 'record-book'], img: 'gallery/p-wallpaper3', play: 'Play now' }
};
let S = null;                    // the shard on the screen; it also keeps what was loaded for it
for (const s of Object.values(SHARDS)) Object.assign(s, { patches: [], notes: {}, texts: {}, classes: null });
const CLASSES = ['Bard', 'Bladesinger', 'Crafter', 'Mage', 'Mystic Archer', 'Paladin', 'Powerplayer', 'Ranger', 'Thief', 'Warrior'];

const $ = id => document.getElementById(id);
const list = x => Array.isArray(x) ? x : [];
const calm = matchMedia('(prefers-reduced-motion:reduce)');
// Text from files only ever goes in as text, never as HTML.
function el(tag, props, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) k in e ? e[k] = v : e.setAttribute(k, v);
  e.append(...kids.flat().filter(k => k !== null && k !== undefined));
  return e;
}
const press = (text, on, act, cls = '') => { const b = el('button', { type: 'button', className: cls, onclick: act }, text); if (on !== null) b.setAttribute('aria-pressed', on); return b; };
const get = async (file, as) => { const r = await fetch(file, { cache: 'no-cache' }); if (!r.ok) throw new Error(file + ' ' + r.status); return r[as](); };
const go = (node, flash) => { node.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'start' }); if (flash) { node.classList.remove('flash'); void node.offsetWidth; node.classList.add('flash'); } };
const pic = name => 'img/c-' + name.toLowerCase().replace(' ', '-') + '.jpg';
const slug = name => name.toLowerCase().replaceAll(' ', '-');
const idOf = v => S.pre + 'patch-' + v.replaceAll('.', '-');

/* ------------------------------------------------------------------ patch notes */
let shown = '', wanted = null;
const note = v => { const s = S; return s.notes[v] ??= get(s.files + 'notes/' + v + '.md', 'text').then(read).catch(e => { delete s.notes[v]; throw e; }); };

// a note becomes { lead, sections: [{ title, lines }] }
function read(text) {
  const out = { lead: '', sections: [] }; let cur = null, lead = false, first = '';
  for (let raw of text.replaceAll('\r', '').split('\n')) {
    if (/^#/.test(raw)) raw = raw.replace(/^(#+ )[\p{Extended_Pictographic}\uFE0F\uFFFD\s]+/u, '$1');   // no emoji in front of a title
    raw = raw.replace(/^✅\s*/, '- ');
    if (/^### Player Impact\s*$/.test(raw) || /^\*For full technical/.test(raw)) continue;
    const h = raw.match(/^## (.+)/);
    if (h) { lead = /^What Changed/i.test(h[1]); cur = lead ? null : { title: h[1].trim(), lines: [] }; if (cur) out.sections.push(cur); }
    else if (/^---\s*$/.test(raw) || /^# /.test(raw)) continue;
    else if (lead) out.lead += raw + '\n';
    else if (/^(\*\*)?Thank(s| you) for playing/.test(raw)) continue;
    else if (cur) cur.lines.push(raw);
    else if (!out.sections.length && !/^\*\*(Zuluhotel Omega|Date:)/.test(raw)) first += raw + '\n';
  }
  if (!out.lead.trim()) out.lead = first;      // Classic notes start with a welcome in place of "What Changed"
  out.sections = out.sections.filter(s => s.lines.some(l => l.trim()));
  return out;
}
function inline(text) {          // **bold**, *slanted*, `code` and [link](address)
  return text.split(/(`[^`]+`|\*\*.+?\*\*|(?<![\w*])\*[^\s*][^*]*\*(?![\w*])|\[[^\]]+\]\((?:https:\/\/|#)[^)\s]+\))/).filter(Boolean).map(p => {
    const a = /^\[(.+)\]\((.+)\)$/.exec(p); if (a) return el('a', { href: a[2] }, a[1]);
    return p.startsWith('`') && p.length > 2 ? el('code', null, p.slice(1, -1)) : p.startsWith('**') && p.length > 4 ? el('strong', null, inline(p.slice(2, -2))) : /^\*[^*]+\*$/.test(p) ? el('em', null, p.slice(1, -1)) : p; });
}
const cells = l => l.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
function blocks(lines) {
  const out = []; let i = 0;
  const item = /^(\s*)([-*]|\d+\.)\s+(.*)/;
  function items(depth) {
    const ol = /\d/.test(lines[i].match(item)[2]), box = el(ol ? 'ol' : 'ul');
    while (i < lines.length) {
      const m = lines[i].match(item);
      if (!m) { if (!lines[i].trim()) { let j = i; while (j < lines.length && !lines[j].trim()) j++; const n = lines[j]?.match(item); if (n && n[1].length >= depth) { i = j; continue; } } else if (/^\s+\S/.test(lines[i]) && box.lastChild) { box.lastChild.append(' ', ...inline(lines[i++].trim())); continue; } break; }
      if (m[1].length < depth) break;
      if (m[1].length > depth && box.lastChild) { box.lastChild.append(items(m[1].length)); continue; }
      box.append(el('li', null, inline(m[3]))); i++;
    }
    return box;
  }
  while (i < lines.length) {
    const l = lines[i], h = l.match(/^#{3,5} (.+)/);
    if (!l.trim()) i++;
    else if (h) { out.push(el('h4', null, inline(h[1]))); i++; }
    else if (item.test(l)) out.push(items(l.match(item)[1].length));
    else if (l.trim().startsWith('|') && /^\s*\|[\s:|-]+\|?\s*$/.test(lines[i + 1] || '')) {
      const head = cells(l); i += 2; const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) rows.push(cells(lines[i++]));
      out.push(el('div', { className: 'scroll' }, el('table', null, el('thead', null, el('tr', null, head.map(c => el('th', null, inline(c))))), el('tbody', null, rows.map(r => el('tr', null, r.map(c => el('td', null, inline(c)))))))));
    } else { const p = []; while (i < lines.length && lines[i].trim() && !item.test(lines[i]) && !/^(#{3,5} |\|)/.test(lines[i])) p.push(lines[i++].trim()); if (p.length) out.push(el('p', null, inline(p.join(' ')))); else i++; }
  }
  return out;
}
async function openPatch(v) {
  const patches = S.patches, p = patches.find(x => x.version === v) || patches[0]; if (!p) return;
  shown = p.version; $('patch-pick').value = shown;
  for (const a of $('patch-list').querySelectorAll('a')) a.toggleAttribute('aria-current', a.dataset.v === shown);
  let n; try { n = await note(shown); } catch { if (shown === p.version) $('note').replaceChildren(el('p', { className: 'empty' }, "These notes can't be opened right now. Please try again in a few minutes.")); return; }
  if (shown !== p.version) return;
  const secs = n.sections.map(s => el('section', null, el('h3', null, inline(s.title)), blocks(s.lines)));
  const at = patches.indexOf(p), newer = patches[at - 1], older = patches[at + 1];
  const toc = el('details', { className: 'toc', open: innerWidth > 820 }, el('summary', null, `In this patch: ${secs.length} parts`), el('div', null, n.sections.map((s, i) => press(s.title.replaceAll('`', ''), null, () => go(secs[i], true)))));
  $('note').replaceChildren(
    el('div', { className: 'slot banner' }, el('img', { src: 'img/' + p.image + '.jpg', alt: '' })),
    el('h2', null, p.title), el('time', null, `Patch ${p.version}, ${p.date}`),
    ...blocks(n.lead.split('\n').map(l => l.replace(/^\*\*(.*)\*\*\s*$/, '$1'))).map(b => (b.className = 'first', b)),
    toc, el('div', { className: 'md' }, secs),
    el('div', { className: 'turn' }, newer ? el('a', { className: 'btn2', href: '#' + idOf(newer.version) }, 'Newer: ' + newer.version) : el('span'), older ? el('a', { className: 'btn2', href: '#' + idOf(older.version) }, 'Older: ' + older.version) : el('span')));
  if (wanted !== null) { const s = secs[wanted]; wanted = null; if (s) setTimeout(() => go(s, true), 60); }
}
function mark(text, word) {
  const at = text.toLowerCase().indexOf(word.toLowerCase()), from = Math.max(0, at - 70), end = at + word.length + 110;
  return [from ? '…' : '', text.slice(from, at), el('mark', null, text.slice(at, at + word.length)), text.slice(at + word.length, end), end < text.length ? '…' : ''];
}
let ask = 0;
async function search(word) {
  const mine = ++ask, patches = S.patches;
  if (word.length < 2) return openPatch(shown);
  $('note').replaceChildren(el('p', { className: 'soft' }, 'Looking through every patch…'));
  const all = await Promise.allSettled(patches.map(p => note(p.version)));
  if (mine !== ask) return;
  const hits = []; let count = 0;
  all.forEach((r, i) => { if (r.status !== 'fulfilled') return;
    r.value.sections.forEach((s, k) => { if (/^Summary$/i.test(s.title)) return;
      const found = [s.title, ...s.lines].map(l => l.replace(/^\s*([-*]|#+|\d+\.)\s+/, '').replace(/\*\*|`/g, '').replace(/^\||\|$/g, '').replaceAll('|', ', ')).filter(l => l.toLowerCase().includes(word.toLowerCase()));
      if (!found.length) return; count += found.length;
      hits.push(el('a', { className: 'hit', href: '#' + idOf(patches[i].version), onclick: () => { wanted = k; $('note-find').value = ''; ask++; if (location.hash === '#' + idOf(patches[i].version)) openPatch(patches[i].version); } },
        el('b', null, s.title.replaceAll('`', '')), el('time', null, `Patch ${patches[i].version}, ${patches[i].date}`), found.slice(0, 2).map(l => el('span', null, mark(l, word))), found.length > 2 ? el('span', { className: 'soft' }, `and ${found.length - 2} more here`) : null)); }); });
  $('note').replaceChildren(el('h2', null, hits.length ? `${count} ${count === 1 ? 'line' : 'lines'} with "${word}"` : `Nothing about "${word}"`), hits.length ? el('div', null, hits.slice(0, 80)) : el('p', { className: 'first' }, 'Try a shorter word, or just the start of it.'));
}
function drawPatches() {
  const months = new Map(), patches = S.patches;
  for (const p of patches) { const m = p.date.replace(/ \d+,/, ''); if (!months.has(m)) months.set(m, []); months.get(m).push(p); }
  $('patch-list').replaceChildren(...[...months].flatMap(([m, ps]) => [el('h4', null, m), ...ps.map(p => { const a = el('a', { href: '#' + idOf(p.version) }, el('b', null, p.version), el('span', null, p.title)); a.dataset.v = p.version; return a; })]));
  $('patch-pick').replaceChildren(...patches.map(p => el('option', { value: p.version }, `${p.version}: ${p.title}`)));
  const art = (p, lead) => el('article', null, lead ? el('a', { className: 'slot', href: '#' + idOf(p.version) }, el('img', { src: 'img/' + p.image + '.jpg', alt: '' })) : null, el('h3', null, el('a', { href: '#' + idOf(p.version) }, p.title)), el('time', null, `Patch ${p.version}, ${p.date}`), el('p', null, p.summary));
  $('news').replaceChildren(el('div', { className: 'lead' }, art(patches[0], true)), el('div', { className: 'more' }, patches.slice(1, 4).map(p => art(p)), el('p', null, el('a', { href: '#' + S.pre + 'patch-notes' }, 'All patch notes'))));
}

/* ------------------------------------------------------------------ record book */
const SIDES = [['main', 'Everybody'], ['roleplayers', 'Role players'], ['beta', 'Beta legends']];
let book = null, side = 'main', classe = 'Paladin', find = '';
const part = () => (side === 'main' ? book : book[side]) || {};
const label = p => p.name + (p.roleplayer ? ' (role player)' : '');
const date = d => { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(d || ''); return m ? new Date(m[1], m[2] - 1, m[3]).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : d || ''; };
const row = (p, who, val) => el('li', null, el('span', { className: 'no' + (p.place < 4 ? ' m' + p.place : '') }, p.place), el('span', { className: 'who' }, who || label(p)), el('span', { className: 'val', title: p.value ? date(p.date) : '' }, val || p.value || date(p.date)));
const rows = people => el('ol', { className: 'people' }, people.map(p => row(p)));
function short(people, n) {
  const box = el('div', null, rows(people.slice(0, n)));
  if (people.length > n) box.append(press('Show all ' + people.length, null, () => box.replaceChildren(rows(people)), 'link'));
  return box;
}
const page = (title, about, ...kids) => { const w = el('section', { className: 'window' }, el('div', { className: 'in' }, el('h2', null, title), el('div', { className: 'rule' }), about ? el('p', { className: 'soft' }, about) : null, kids)); w.dataset.t = title; return w; };
function line(what, people, values) {        // opens to everybody on it
  const f = people[0], more = people.length - 1, val = (values && f.value) || date(f.date);
  const parts = [el('span', null, what), el('span', { className: 'who' }, f.place === 1 ? label(f) : '-'), el('span', { className: 'val' }, more ? `+${more} more` : val)];
  if (!more) return el('div', { className: 'row flat' }, parts);
  const d = el('details', { className: 'row' }, el('summary', null, parts));
  d.addEventListener('toggle', () => { if (d.open && d.children.length < 2) d.append(rows(people)); });
  return d;
}
function manyLines(ls, n) {                  // long groups start with the first n
  const box = el('div', { className: 'lines' }, ls.slice(0, n)), wrap = el('div', null, box);
  if (ls.length > n) { const b = press('Show all ' + ls.length, null, () => { box.append(...ls.slice(n)); b.remove(); }, 'link'); wrap.append(b); }
  return wrap;
}
function classPage(p) {
  const names = CLASSES.filter(c => p.classes?.[c]).concat(Object.keys(p.classes || {}).filter(c => !CLASSES.includes(c)));
  if (!names.length) return null;
  if (!names.includes(classe)) classe = names[0];
  const faces = el('div', { className: 'faces', role: 'group', 'aria-label': 'Class' }), grid = el('div', { className: 'grid' });
  const draw = () => { for (const b of faces.children) b.setAttribute('aria-pressed', b.dataset.c === classe);
    const lv = p.classes[classe]; grid.replaceChildren(...Object.keys(lv).sort((a, b) => b - a).map(l => el('div', null, el('h3', null, `${classe} level ${l}`), short(lv[l], 3)))); };
  for (const n of names) { const b = press('', false, () => { classe = n; draw(); }); b.replaceChildren(...[CLASSES.includes(n) ? el('img', { src: pic(n), alt: '' }) : null, el('span', null, n)].filter(Boolean)); b.dataset.c = n; faces.append(b); }
  draw(); return page('Class levels', 'Everyone who reached a level from training alone, in the order they got there.', faces, grid);
}
const tops = (title, about, all) => all.length ? page(title, about, el('div', { className: 'grid' }, all.map(r => el('div', null, el('h3', null, r.what), short(r.people, 3))))) : null;
function pages(p) {
  const best = list(p.best), kinds = best.filter(r => r.what.startsWith('Heaviest ')), groups = new Map();
  for (const l of list(p.lists)) { if (!groups.has(l.group)) groups.set(l.group, []); groups.get(l.group).push(l); }
  const firsts = list(p.firsts);
  return [classPage(p), tops('Right now', 'The ten who lead at this moment.', list(p.now)),
    firsts.length ? page('Shard firsts', 'These can only happen once.', manyLines(firsts.map(f => line(f.what, [{ place: 1, name: f.name, date: f.date }])), 20)) : null,
    ...[...groups].map(([g, ls]) => page(g, g === 'Boss slayers' ? 'Who brought them down, in the order it happened. Click a line to see everybody.' : 'Click a line to see everybody.', manyLines(ls.map(l => line(l.what, l.people)), 16))),
    tops('Best ever', 'These records can be beaten. On a tie, whoever got there first stays ahead.', best.filter(r => !kinds.includes(r))),
    kinds.length ? page('Heaviest of each kind', 'The biggest catch of every rare and legendary fish.', manyLines(kinds.map(r => line(r.what.slice(9), r.people, true)), 16)) : null].filter(Boolean);
}
function playerPages(p) {
  const want = find.toLowerCase(), by = new Map();
  const look = (what, people) => { for (const x of people) if (x.name.toLowerCase().includes(want)) { if (!by.has(x.name)) by.set(x.name, []); by.get(x.name).push([x, what]); } };
  for (const [c, ls] of Object.entries(p.classes || {})) for (const [l, people] of Object.entries(ls)) look(`${c} level ${l}`, people);
  for (const f of list(p.firsts)) look(f.what, [{ place: 1, name: f.name, date: f.date }]);
  for (const l of [...list(p.lists), ...list(p.now), ...list(p.best)]) look(l.what, l.people);
  if (!by.size) return [page('Nobody found', null, el('p', { className: 'empty' }, `No player with "${find}" in the name is on these lists.`))];
  return [...by].sort((a, b) => b[1].length - a[1].length).slice(0, 10).map(([n, hs]) => { const won = hs.filter(h => h[0].place === 1).length;
    return page(n, `In the book ${hs.length} ${hs.length === 1 ? 'time' : 'times'}, ${won} of them in first place.`, el('ol', { className: 'people lines' }, hs.sort((a, b) => a[0].place - b[0].place).map(([x, w]) => row(x, w)))); });
}
function drawBook() {
  $('rec-side').replaceChildren(...SIDES.map(([k, t]) => { const b = press(t, k === side, () => { side = k; drawBook(); $('rec-side').querySelector('[aria-pressed=true]').focus(); }); return b; }));
  let out = find.length > 1 ? playerPages(part()) : pages(part());
  if (!out.length) out = [page(side === 'beta' ? 'Beta legends' : 'The book is empty', null, el('p', { className: 'empty' }, side === 'beta' ? 'The beta legends appear here once the beta ends.' : side === 'roleplayers' ? 'No role player is in the book yet.' : 'Be the first in it!'))];
  $('rec-jump').replaceChildren(...(find.length > 1 ? [] : out.map(w => press(w.dataset.t, null, () => go(w)))));
  $('rec-lists').replaceChildren(...out);
  $('rec-when').textContent = `${EXAMPLE ? 'Example names and numbers. ' : ''}Last change: ${book.updated || 'unknown'} (server time).` + (!book.open && side !== 'beta' ? ' The book is closed: nothing new is recorded until it opens again.' : '');
}
async function loadBook() {
  try { const d = await get(RECORDS, 'json'); if (book && d.updated === book.updated) return; book = d; drawBook();
    $('home-ex').textContent = EXAMPLE ? 'Example names. ' : list(d.firsts).length ? '' : 'Nobody is in it yet. ';
    $('home-rec').replaceChildren(...list(d.firsts).slice(0, 5).map(f => el('div', null, el('dt', null, f.what), el('dd', null, f.name)))); }
  catch { if (!book) $('rec-when').textContent = "The Record Book can't be reached right now. Please try again in a few minutes."; }
}

/* ------------------------------------------------------------------ text pages */
const DOCS = {
  'play-now': { title: 'Play now', line: 'Five steps and you are in.', img: 'towers', at: '50% 45%' },
  'new-players': { title: 'New players', line: 'What to do on your first day.', img: 'camp', at: '50% 45%' },
  'server-info': { title: 'Server info', line: 'The shard in short, and the questions we get most.', img: 'castle', at: '50% 40%' },
  'rules': { title: 'Rules', line: 'Read them before you play.', img: 'warden', at: '50% 30%' }
};
let doc = '';
async function openDoc(name) {
  const d = DOCS[name], key = S.pre + name, s = S; if (doc === key && $('doc').children.length > 1) return; doc = key;
  $('doc-title').textContent = d.title; $('doc-line').textContent = d.line; $('doc-pic').style.background = `url(img/${d.img}.jpg) ${d.at}/cover`;
  $('doc-toc').replaceChildren(); $('doc').replaceChildren(el('p', { className: 'soft' }, 'Opening the page…'));
  let t; try { t = await (s.texts[name] ??= get(s.files + 'pages/' + name + '.md', 'text').then(read)); } catch { delete s.texts[name]; if (doc === key) $('doc').replaceChildren(el('p', { className: 'empty' }, "This page can't be opened right now. Please try again in a few minutes.")); return; }
  if (doc !== key) return;
  const secs = t.sections.map(s => el('section', null, el('h3', null, inline(s.title)), blocks(s.lines)));
  $('doc').replaceChildren(...secs);
  $('doc-toc').replaceChildren(...t.sections.map((s, i) => press(s.title, null, () => go(secs[i], true))));
}

/* ------------------------------------------------------------------ classes */
const wiki = (type, q = '') => `${WIKI}?title=Special:PolCatalog&shard=${S.wiki}&type=${type}&q=${encodeURIComponent(q)}`;
const table = rows => el('div', { className: 'scroll' }, el('table', null, el('thead', null, el('tr', null, rows[0].map(c => el('th', null, c)))), el('tbody', null, rows.slice(1).map(r => el('tr', null, r.map(c => el('td', null, c)))))));
const loadClasses = async () => { const s = S, d = s.classes ??= await get(s.data + 'classes.json', 'json'); if (s !== S) throw new Error('the other shard is open now'); return d; };
async function openClasses() {
  const s = S; let classes;
  $('ten').replaceChildren(...CLASSES.map(c => el('a', { className: 'slot', href: '#' + s.pre + 'class-' + slug(c) }, el('img', { src: pic(c), alt: '' }), el('b', null, c), el('span', { id: 'ten-' + slug(c) }))));
  try { classes = await loadClasses(); } catch { return; }
  for (const c of CLASSES) $('ten-' + slug(c)).textContent = classes[c].line;
  $('ten-levels').replaceChildren(...classes.Warrior.levels.slice(1).map(r => el('tr', null, r.slice(0, 4).map(x => el('td', null, x)))));
}
async function openClass(c) {
  const s = S; let classes;
  $('class-name').textContent = c; $('class-pic').style.background = `url(img/gallery/hero-${slug(c)}.webp) 50% 30%/cover`; $('class-line').textContent = ''; $('class').replaceChildren(el('p', { className: 'soft' }, 'Opening the page…'));
  try { classes = await loadClasses(); } catch { if (s === S) $('class').replaceChildren(el('p', { className: 'empty' }, "This page can't be opened right now. Please try again in a few minutes.")); return; }
  const d = classes[c], at = CLASSES.indexOf(c), before = CLASSES[(at + 9) % 10], after = CLASSES[(at + 1) % 10];
  $('class-line').textContent = d.line;
  $('class').replaceChildren(...[
    ...d.about.map(t => el('p', { className: 'first' }, t)),
    s === SHARDS.classic ? null : el('p', { className: 'does' }, el('a', { className: 'btn', href: '#suits-' + slug(c) }, `Build a ${c} suit`), el('a', { className: 'btn2', href: WIKI + '/Class:' + c.toLowerCase().replace(' ', '') }, 'More in the wiki')),
    el('div', { className: 'two' },
      el('section', null, el('h3', null, d.skills.length > 8 ? `All ${d.skills.length} skills` : 'Class skills'), el('ul', { className: d.skills.length > 8 ? 'skills many' : 'skills' }, d.skills.map(s => el('li', null, el('a', { href: wiki('skill', s) }, s))))),
      el('section', null, el('h3', null, `What a ${c} can't use`), d.cannot.length ? el('ul', null, d.cannot.map(s => el('li', null, s[0].toUpperCase() + s.slice(1)))) : el('p', null, 'No armor or shield is forbidden to this class.'))),
    d.good ? el('section', null, el('h3', null, 'Good to know'), el('ul', null, d.good.map(t => el('li', null, t)))) : null,
    el('section', null, el('h3', null, 'What each level gives'), table(d.levels), el('p', { className: 'soft' }, d.rule.join(' '))),
    el('div', { className: 'turn' }, el('a', { className: 'btn2', href: '#' + s.pre + 'class-' + slug(before) }, before), el('a', { className: 'btn2', href: '#' + s.pre + 'classes' }, 'All classes'), el('a', { className: 'btn2', href: '#' + s.pre + 'class-' + slug(after) }, after))].filter(Boolean));
}

/* ------------------------------------------------------------------ suit builder: 2 MB, so it only comes when asked for */
let wardrobe = null;
const script = src => new Promise((ok, no) => document.body.append(el('script', { src, onload: ok, onerror: no })));
function openBuilder(h) {
  if (window.openSuits) return openSuits(h);
  wardrobe ??= Promise.all([get('suits/page.txt', 'text'), get('suits/suits.css', 'text')]).then(async ([page, css]) => {
    const t = el('template', { id: 'suit-page', innerHTML: page }), s = el('style'); s.textContent = css; t.content.prepend(s); document.body.append(t);
    await script('suits/odds.js'); await script('suits/suits.js');
  }).catch(() => { wardrobe = null; $('suit-wait').textContent = "The suit builder can't be opened right now. Please try again in a few minutes."; });
}

/* ------------------------------------------------------------------ gallery */
let gallery = null, room = '', seen = 0;
async function openGallery() {
  if (!gallery) try { gallery = await get('data/gallery.json', 'json'); } catch { $('gal').replaceChildren(el('p', { className: 'empty' }, "The gallery can't be opened right now. Please try again in a few minutes.")); return; }
  room ||= Object.keys(gallery)[0]; drawGallery();
}
function drawGallery() {
  $('gal-pick').replaceChildren(...Object.keys(gallery).map(k => press(k, k === room, () => { room = k; drawGallery(); $('gal-pick').querySelector('[aria-pressed=true]').focus(); })));
  $('gal').className = 'gal' + (room === 'Houses' ? ' houses' : '');
  $('gal').replaceChildren(...gallery[room].map((g, i) => { const b = press('', null, () => show(i), 'slot'); b.append(el('img', { src: 'img/gallery/' + g.img, alt: '', loading: 'lazy', width: g.w, height: g.h }), el('b', null, g.name)); return b; }));
}
function show(i) {
  const all = gallery[room]; seen = (i + all.length) % all.length; const g = all[seen];
  $('big-img').src = 'img/gallery/' + g.img; $('big-img').alt = g.name; $('big-name').textContent = g.name; if (!$('big').open) $('big').showModal();
}
$('big-prev').onclick = () => show(seen - 1); $('big-next').onclick = () => show(seen + 1); $('big-close').onclick = () => $('big').close();
$('big').onclick = e => { if (e.target === $('big')) $('big').close(); };
$('big').onkeydown = e => { if (e.key === 'ArrowLeft') show(seen - 1); if (e.key === 'ArrowRight') show(seen + 1); };

/* ------------------------------------------------------------------ which view */
const VIEWS = ['home', 'patch', 'rec', 'doc', 'classes', 'class', 'suits', 'gallery'];
const NAMES = { patch: 'Patch notes', rec: 'Record book', classes: 'Classes', suits: 'Suit builder', gallery: 'Gallery' };
let last = null, lastHash = '';
const FAIL = "The patch notes can't be opened right now. Please try again in a few minutes.";
const loadPatches = s => get(s.data + 'patches.json', 'json').then(d => { s.patches = list(d); }).catch(() => { if (s === S) $('note').replaceChildren(el('p', { className: 'empty' }, FAIL)); });
function useShard(s) {           // everything on the page that isn't the same for both shards
  const boot = !S; S = s; const which = Object.keys(SHARDS).find(k => SHARDS[k] === s);
  try { localStorage.setItem('shard', which); } catch {}
  document.body.classList.toggle('classic', s === SHARDS.classic);
  for (const e of document.querySelectorAll('[data-on]')) e.hidden = e.dataset.on !== which;
  for (const k of Object.keys(SHARDS)) $('to-' + k).toggleAttribute('aria-current', k === which);
  for (const a of document.querySelectorAll('nav a[href^="#"], .foot a[href^="#"], a.go')) { const p = a.dataset.page ??= a.getAttribute('href').slice(1); a.href = '#' + s.pre + p; a.hidden = s.no.includes(p); }
  for (const a of document.querySelectorAll('.wiki-link')) a.href = s === SHARDS.classic ? wiki('overview') : 'https://wiki.zuluhotelomega.com/';
  for (const i of document.querySelectorAll('.metal')) i.src = i.getAttribute('src').replace('-steel', '').replace('.webp', s === SHARDS.classic ? '-steel.webp' : '.webp');
  $('home-title').textContent = s.name; document.querySelector('#v-home .btn').textContent = s.play; $('home-pic').style.backgroundImage = `url(img/${s === SHARDS.classic ? s.img + '.webp' : s.img + '.jpg'})`;
  $('home-classes').replaceChildren(...CLASSES.map(c => el('a', { className: 'slot', href: '#' + s.pre + 'class-' + slug(c) }, el('img', { src: pic(c), alt: '' }), el('b', null, c))));
  $('home-wiki').replaceChildren(...[['Items', 'item'], ['Monsters and townsfolk', 'npc'], ['Crafting', 'recipe'], ['Skills', 'skill'], ['Houses', 'house']].map(([t, k]) => el('a', { className: 'btn2', href: wiki(k) }, t)));
  if (s.patches.length) return drawPatches();
  for (const x of ['news', 'patch-list', 'patch-pick']) $(x).replaceChildren(); $('note').replaceChildren(el('p', { className: 'soft' }, 'Opening the notes…'));
  loadPatches(s).then(() => { if (s !== S || !s.patches.length) return; drawPatches(); if (boot) route(); else if (last === 'patch') openPatch((/^patch-(\d+-\d+-\d+)$/.exec(location.hash.slice(1 + s.pre.length)) || [])[1]?.replaceAll('-', '.')); });
}
function route() {
  let h = location.hash.slice(1), was = S, mine = null; try { mine = localStorage.getItem('shard'); } catch {}
  const s = h.startsWith('classic-') ? SHARDS.classic : h ? SHARDS.omega : SHARDS[mine] || SHARDS.omega;   // no address: the shard you looked at last
  h = h.slice(h.startsWith(s.pre) ? s.pre.length : 0); if (s.no.includes(h) || (s === SHARDS.classic && h.startsWith('suits-'))) h = 'home';
  if (s !== S) useShard(s);
  const patches = s.patches, m = /^patch-(\d+-\d+-\d+)$/.exec(h), c = CLASSES.find(x => h === 'class-' + slug(x));
  const view = m || h === 'patch-notes' ? 'patch' : h === 'record-book' ? 'rec' : DOCS[h] ? 'doc' : c ? 'class' : h === 'classes' || h === 'gallery' ? h : /^suit(-builder$|s-)/.test(h) ? 'suits' : 'home';
  for (const v of VIEWS) $('v-' + v).hidden = v !== view;
  for (const [k, o] of Object.entries(SHARDS)) $('to-' + k).href = '#' + o.pre + (o === s ? h || 'home' : m ? 'patch-notes' : view === 'home' || view === 'suits' || o.no.includes(h) ? 'home' : h);
  const main = { home: '#home', patch: '#patch-notes', rec: '#record-book', doc: '#' + h, classes: '#classes', class: '#classes', suits: '#suit-builder', gallery: '#gallery' }[view];
  document.querySelectorAll('nav a').forEach(a => a.dataset.page === main.slice(1) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  $('nav').classList.remove('open'); $('menu').setAttribute('aria-expanded', 'false');
  document.title = view === 'home' ? s.name : (NAMES[view] || c || DOCS[h].title) + ' - ' + s.name;
  if (view === 'patch' && patches.length) { $('note-find').value = ''; ask++; openPatch(m ? m[1].replaceAll('-', '.') : patches[0].version); }
  if (view === 'doc') openDoc(h); if (view === 'classes') openClasses(); if (view === 'class') openClass(c); if (view === 'gallery') openGallery(); if (view === 'suits') openBuilder(h);
  if (last !== null) { if (last !== view) { scrollTo(0, 0); $('v-' + view).querySelector('h1').focus({ preventScroll: true }); } else if (was !== s) scrollTo(0, 0); else if (view === 'patch' && wanted === null) go(document.querySelector('#v-patch .reader')); else if (view !== 'patch' && view !== 'suits' && h !== lastHash) scrollTo(0, 0); }
  last = view; lastHash = h;
}
$('menu').onclick = () => $('menu').setAttribute('aria-expanded', String($('nav').classList.toggle('open')));
$('skip').onclick = e => { e.preventDefault(); $('v-' + last).querySelector('h1').focus(); };
$('patch-pick').onchange = e => { location.hash = idOf(e.target.value); };
let wait; $('note-find').oninput = e => { clearTimeout(wait); wait = setTimeout(() => search(e.target.value.trim()), 200); };
$('rec-find').oninput = e => { find = e.target.value.trim(); if (book) drawBook(); };
addEventListener('hashchange', route);
route();
loadBook(); setInterval(loadBook, REFRESH);
}
