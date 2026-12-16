// Sito dello store dei moduli di LightWebVTT: elenco, pagina del modulo, pubblicazione.
// Legge solo index.json (generato da tools/build.py). Nessuna libreria, nessun tracciamento.
'use strict';

(() => {
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // repository dello store: dal sito GitHub Pages (utente.github.io/repository/)
  const REPO = location.hostname.endsWith('.github.io')
    ? location.hostname.split('.')[0] + '/' + (location.pathname.split('/')[1] || '')
    : 'froll0/LightWebVTT-modules';
  const GH = 'https://github.com/' + REPO;
  const DOCS = 'https://github.com/froll0/LightWebVTT/blob/HEAD/docs/SVILUPPARE-MODULI.md';

  // ---------------- Testi ----------------
  const T = {
    it: {
      title: 'Moduli', browse: 'Sfoglia', publish: 'Pubblica un modulo', back: '← Tutti i moduli',
      lead: 'Sistemi di gioco per <a href="https://github.com/froll0/LightWebVTT">LightWebVTT</a>, gratuiti e liberi, scritti dalla comunità. Il modulo SRD 5.2 (quinta edizione 2024) è già incluso nel programma.',
      search: 'Cerca un gioco, un autore…', allLangs: 'Tutte le lingue', allCats: 'Tutti i generi',
      sortName: 'Nome', sortNew: 'Aggiornati di recente', none: 'Nessun modulo corrisponde alla ricerca.', empty: 'Ancora nessun modulo: pubblica il primo!',
      loading: 'Carico l\'elenco…', loadErr: 'Non riesco a leggere l\'elenco dei moduli.',
      cat: { fantasy: 'Fantasy', scifi: 'Fantascienza', horror: 'Horror', historical: 'Storico', modern: 'Contemporaneo', generic: 'Generico', other: 'Altro' },
      lang: { it: 'Italiano', en: 'English', fr: 'Français', de: 'Deutsch', es: 'Español', pt: 'Português' },
      forLvtt: 'per LightWebVTT {v} o successivi', anyLvtt: 'per qualsiasi versione di LightWebVTT',
      versions: 'Versioni', version: 'Versione', date: 'Data', size: 'Dimensione', requires: 'Richiede',
      install: 'Installa sul tuo server', yourServer: 'Indirizzo del tuo LightWebVTT', open: 'Apri e installa',
      openHint: 'Si apre la pagina Moduli del server del tuo LightWebVTT, su questo modulo: lì confermi con la password per creare partite, se c\'è.',
      badAddr: 'Scrivi l\'indirizzo del tuo server, per esempio http://192.168.1.10:8080',
      download: 'Scarica .zip', project: 'Pagina del progetto', report: 'Segnala un problema',
      notFound: 'Modulo non trovato.',
      pubLead: 'Pubblicare è gratuito. Il modulo resta tuo: lo store conserva solo il link al tuo file .zip e la sua impronta. Basta un account GitHub.',
      pUrl: 'Link al file .zip del modulo (per esempio un rilascio su GitHub)', pRead: 'Leggi il file',
      pReading: 'Leggo il file…', pReadOk: 'Letto: {id} {v}, sha256 {sha}.',
      pReadFail: 'Il browser non riesce a leggere il file da qui (succede con molti siti): compila i campi sotto.',
      pManual: 'Ricava id, versione e impronta con LightWebVTT: <code>lightwebvtt -check-module modulo.zip</code>. L\'ultima riga che stampa contiene tutto.',
      pVer: 'Versione', pCat: 'Genere', pHome: 'Pagina del progetto (facoltativa)',
      pChecks: 'Dopo l\'invio una verifica automatica scarica il file e controlla che l\'impronta corrisponda, che il modulo sia valido per LightWebVTT (schede, formule, compendio) e che la licenza sia dichiarata. Poi un revisore della comunità approva la richiesta e il modulo compare qui e in ogni server.',
      pGo: 'Prepara la richiesta su GitHub',
      pNew: 'Ecco il file del tuo modulo. Il pulsante apre GitHub con il file già scritto: conferma con "Propose new file" e poi "Create pull request".',
      pUpd: '{id} è già nello store: questa è la versione nuova del suo file. Il pulsante apre il file su GitHub: sostituisci tutto il contenuto con questo e conferma con "Propose changes".',
      pDup: 'La versione {v} di {id} è già nello store: per una nuova versione cambia il numero nel module.json.',
      pBad: 'Controlla i campi: id (minuscole, cifre e trattini), versione (1.2.3) e sha256 (64 cifre esadecimali).',
      ghNew: 'Apri su GitHub', ghEdit: 'Modifica su GitHub', copy: 'Copia', copied: 'Copiato',
      pRights: 'Pubblica solo contenuti che hai il diritto di distribuire. <a href="' + DOCS + '">Come scrivere un modulo</a>.',
      footer: 'Lo store è un <a href="' + GH + '">repository pubblico</a>: elenco e sito sono generati da lì. Nessun account, nessun pagamento, nessun tracciamento.',
    },
    en: {
      title: 'Modules', browse: 'Browse', publish: 'Publish a module', back: '← All modules',
      lead: 'Game systems for <a href="https://github.com/froll0/LightWebVTT">LightWebVTT</a>, free and open, written by the community. The SRD 5.2 module (fifth edition 2024) is already built into the program.',
      search: 'Search a game, an author…', allLangs: 'All languages', allCats: 'All genres',
      sortName: 'Name', sortNew: 'Recently updated', none: 'No module matches the search.', empty: 'No modules yet: publish the first one!',
      loading: 'Loading the list…', loadErr: 'Cannot read the module list.',
      cat: { fantasy: 'Fantasy', scifi: 'Science fiction', horror: 'Horror', historical: 'Historical', modern: 'Modern', generic: 'Generic', other: 'Other' },
      lang: { it: 'Italiano', en: 'English', fr: 'Français', de: 'Deutsch', es: 'Español', pt: 'Português' },
      forLvtt: 'for LightWebVTT {v} or later', anyLvtt: 'for any LightWebVTT version',
      versions: 'Versions', version: 'Version', date: 'Date', size: 'Size', requires: 'Needs',
      install: 'Install on your server', yourServer: 'Address of your LightWebVTT', open: 'Open and install',
      openHint: 'This opens the Server modules page of your LightWebVTT on this module: confirm there with the game creation password, if any.',
      badAddr: 'Enter your server address, for example http://192.168.1.10:8080',
      download: 'Download .zip', project: 'Project page', report: 'Report a problem',
      notFound: 'Module not found.',
      pubLead: 'Publishing is free. The module stays yours: the store only keeps the link to your .zip file and its fingerprint. A GitHub account is all you need.',
      pUrl: 'Link to the module .zip file (for example a GitHub release)', pRead: 'Read the file',
      pReading: 'Reading the file…', pReadOk: 'Read: {id} {v}, sha256 {sha}.',
      pReadFail: 'The browser cannot read the file from here (many sites do not allow it): fill in the fields below.',
      pManual: 'Get id, version and fingerprint with LightWebVTT: <code>lightwebvtt -check-module module.zip</code>. The last line it prints has all of them.',
      pVer: 'Version', pCat: 'Genre', pHome: 'Project page (optional)',
      pChecks: 'After you submit, an automatic check downloads the file and verifies the fingerprint, that the module is valid for LightWebVTT (sheets, formulas, compendium) and that the license is declared. Then a community reviewer approves the request and the module shows up here and on every server.',
      pGo: 'Prepare the request on GitHub',
      pNew: 'Here is your module file. The button opens GitHub with the file already written: confirm with "Propose new file", then "Create pull request".',
      pUpd: '{id} is already in the store: this is the new version of its file. The button opens the file on GitHub: replace all of its content with this and confirm with "Propose changes".',
      pDup: 'Version {v} of {id} is already in the store: for a new version, change the number in module.json.',
      pBad: 'Check the fields: id (lowercase letters, digits and hyphens), version (1.2.3) and sha256 (64 hex digits).',
      ghNew: 'Open on GitHub', ghEdit: 'Edit on GitHub', copy: 'Copy', copied: 'Copied',
      pRights: 'Only publish content you have the right to distribute. <a href="' + DOCS + '">How to write a module</a> (Italian).',
      footer: 'The store is a <a href="' + GH + '">public repository</a>: the list and the site are built from it. No accounts, no payments, no tracking.',
    },
  };
  let lang = localStorage.getItem('lvtt-store:lang') || ((navigator.language || '').startsWith('it') ? 'it' : 'en');
  if (!T[lang]) lang = 'en';
  const t = (k, v) => String(T[lang][k] ?? T.it[k] ?? k).replace(/\{(\w+)\}/g, (_, x) => v?.[x] ?? '');
  const loc = o => !o ? '' : typeof o === 'string' ? o : o[lang] || o.en || o.it || Object.values(o)[0] || '';
  const langName = l => T[lang].lang[l] || l;
  const catName = c => T[lang].cat[c] || c || '';

  function applyTexts() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-t]').forEach(el => { el.textContent = t(el.dataset.t); });
    document.querySelectorAll('[data-t-html]').forEach(el => { el.innerHTML = t(el.dataset.tHtml); });
    document.querySelectorAll('[data-t-ph]').forEach(el => { el.placeholder = t(el.dataset.tPh); });
  }

  // ---------------- Dati ----------------
  let index = null, loadErr = false;
  const latest = m => m.versions[0];
  const sizeOf = n => n > 1 << 20 ? (n / (1 << 20)).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
  const lvttMin = v => (v.lvtt || '').replace(/^>=\s*/, '');

  function icon(m, cls = 'ic') {
    const words = loc(m.name).replace(/[^\p{L}\p{N} ]/gu, ' ').trim().split(/\s+/);
    const ini = (words.length > 1 ? words.slice(0, 3).map(w => w[0]).join('') : (words[0] || m.id).slice(0, 3)).toUpperCase();
    let h = 0;
    for (const c of m.id) h = (h * 31 + c.charCodeAt(0)) % 360;
    return `<span class="${cls}" style="background:hsl(${h} 55% 62%)">${esc(ini)}</span>`;
  }
  const meta = m => `<div class="meta">${[(m.authors || []).join(', '), m.license, (m.languages || []).map(langName).join(' · '), catName(m.category)]
    .filter(Boolean).map(x => `<span>${esc(x)}</span>`).join('')}</div>`;

  // ---------------- Elenco ----------------
  function fillFilters() {
    const langs = [...new Set((index?.modules || []).flatMap(m => m.languages || []))].sort();
    const keep = id => $(id).value;
    const fl = keep('#f-lang'), fc = keep('#f-cat'), fs = keep('#f-sort');
    $('#f-lang').innerHTML = `<option value="">${esc(t('allLangs'))}</option>` + langs.map(l => `<option value="${esc(l)}">${esc(langName(l))}</option>`).join('');
    $('#f-cat').innerHTML = `<option value="">${esc(t('allCats'))}</option>` + Object.keys(T.it.cat).map(c => `<option value="${c}">${esc(catName(c))}</option>`).join('');
    $('#f-sort').innerHTML = `<option value="name">${esc(t('sortName'))}</option><option value="new">${esc(t('sortNew'))}</option>`;
    $('#f-lang').value = fl; $('#f-cat').value = fc; $('#f-sort').value = fs || 'name';
  }
  function renderList() {
    const grid = $('#grid');
    if (!index) { grid.innerHTML = `<p class="empty">${esc(t(loadErr ? 'loadErr' : 'loading'))}</p>`; return; }
    const q = $('#q').value.trim().toLowerCase(), fl = $('#f-lang').value, fc = $('#f-cat').value;
    let list = index.modules.filter(m => (!fl || (m.languages || []).includes(fl)) && (!fc || m.category === fc) &&
      (!q || [loc(m.name), loc(m.description), (m.authors || []).join(' '), m.id].join(' ').toLowerCase().includes(q)));
    list.sort($('#f-sort').value === 'new' ? (a, b) => (latest(b).date || '').localeCompare(latest(a).date || '') : (a, b) => loc(a.name).localeCompare(loc(b.name)));
    grid.innerHTML = list.map(m => `<a class="card" href="#/m/${encodeURIComponent(m.id)}">${icon(m)}<b>${esc(loc(m.name))}</b>
      <small>v${esc(latest(m).version)} · ${esc(lvttMin(latest(m)) ? t('forLvtt', { v: lvttMin(latest(m)) }) : t('anyLvtt'))}</small>
      <p>${esc(loc(m.description))}</p>${meta(m)}</a>`).join('') || `<p class="empty">${esc(t(index.modules.length ? 'none' : 'empty'))}</p>`;
  }

  // ---------------- Pagina del modulo ----------------
  function renderModule(id) {
    const m = index?.modules.find(x => x.id === id);
    if (!m) { $('#detail').innerHTML = `<p>${esc(t(index ? 'notFound' : loadErr ? 'loadErr' : 'loading'))}</p>`; return; }
    const v = latest(m);
    const server = localStorage.getItem('lvtt-store:server') || '';
    $('#detail').innerHTML = `<div>
        <div class="head">${icon(m)}<div><h2>${esc(loc(m.name))}</h2><small>v${esc(v.version)} · ${esc(lvttMin(v) ? t('forLvtt', { v: lvttMin(v) }) : t('anyLvtt'))}</small></div></div>
        <p>${esc(loc(m.description))}</p>${meta(m)}
        <h3>${esc(t('versions'))}</h3>
        <table><tr><th>${esc(t('version'))}</th><th>${esc(t('date'))}</th><th>${esc(t('requires'))}</th><th>${esc(t('size'))}</th><th></th></tr>
        ${m.versions.map(x => `<tr><td>${esc(x.version)}</td><td>${esc(x.date || '')}</td><td>${esc(lvttMin(x) ? 'LightWebVTT ' + lvttMin(x) : '')}</td><td>${esc(sizeOf(x.size))}</td><td><a href="${esc(x.url)}">.zip</a></td></tr>`).join('')}</table>
        ${m.attribution ? `<p class="attr">${esc(m.attribution)}</p>` : ''}
      </div>
      <form class="box" id="inst">
        <b>${esc(t('install'))}</b>
        <label for="srv">${esc(t('yourServer'))}</label>
        <input id="srv" value="${esc(server)}" placeholder="http://192.168.1.10:8080" autocomplete="url">
        <button class="primary">${esc(t('open'))}</button>
        <small id="inst-msg">${esc(t('openHint'))}</small>
        <hr>
        <a class="btn" href="${esc(v.url)}">${esc(t('download'))}</a>
        <span class="sha">sha256 ${esc(v.sha256)}</span>
        ${m.homepage ? `<a href="${esc(m.homepage)}">${esc(t('project'))}</a>` : ''}
        <a href="${esc(GH)}/issues/new?title=${encodeURIComponent(m.id + ': ')}">${esc(t('report'))}</a>
      </form>`;
    $('#inst').onsubmit = e => {
      e.preventDefault();
      let a = $('#srv').value.trim().replace(/\/+$/, '');
      if (a && !/^https?:\/\//i.test(a)) a = 'http://' + a;
      let u;
      try { u = new URL(a); } catch (er) { u = null; }
      if (!u || !u.host) { $('#inst-msg').textContent = t('badAddr'); return; }
      localStorage.setItem('lvtt-store:server', u.origin + u.pathname.replace(/\/+$/, ''));
      location.href = u.origin + u.pathname.replace(/\/+$/, '') + '/admin?installa=' + encodeURIComponent(m.id);
    };
  }

  // ---------------- Pubblicazione ----------------
  // Legge module.json e l'impronta dallo .zip, se il sito che lo ospita lo permette al browser.
  async function readZip(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error('http ' + res.status);
    const buf = await res.arrayBuffer();
    if (buf.byteLength > 32 << 20) throw new Error('too big');
    const sha = [...new Uint8Array(await crypto.subtle.digest('SHA-256', buf))].map(b => b.toString(16).padStart(2, '0')).join('');
    const dv = new DataView(buf), u8 = new Uint8Array(buf), dec = new TextDecoder();
    let eocd = -1;
    for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 65557); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    if (eocd < 0) throw new Error('not a zip');
    const n = dv.getUint16(eocd + 10, true);
    let p = dv.getUint32(eocd + 16, true);
    const files = [];
    for (let i = 0; i < n; i++) {
      if (dv.getUint32(p, true) !== 0x02014b50) throw new Error('bad zip');
      const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true);
      const nl = dv.getUint16(p + 28, true), el = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
      files.push({ name: dec.decode(u8.subarray(p + 46, p + 46 + nl)), method, csize, off });
      p += 46 + nl + el + cl;
    }
    const ok = files.filter(f => !f.name.startsWith('__MACOSX/'));
    const f = ok.find(x => x.name === 'module.json') || (c => c.length === 1 ? c[0] : null)(ok.filter(x => /^[^/]+\/module\.json$/.test(x.name)));
    if (!f) throw new Error('no module.json');
    const start = f.off + 30 + dv.getUint16(f.off + 26, true) + dv.getUint16(f.off + 28, true);
    let data = u8.subarray(start, start + f.csize);
    if (f.method === 8) data = new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
    else if (f.method !== 0) throw new Error('compression');
    const man = JSON.parse(dec.decode(data));
    return { id: man.id, version: man.version, sha256: sha };
  }

  function setupPublish() {
    $('#p-cat').innerHTML = Object.keys(T.it.cat).map(c => `<option value="${c}">${esc(catName(c))}</option>`).join('');
    // un modulo già nello store riparte da genere e pagina che ha
    const known = () => {
      const m = index?.modules.find(x => x.id === $('#p-id').value.trim());
      if (!m) return;
      if (m.category) $('#p-cat').value = m.category;
      if (m.homepage && !$('#p-home').value) $('#p-home').value = m.homepage;
    };
    $('#p-id').onchange = known;
    $('#p-read').onclick = async () => {
      const url = $('#p-url').value.trim(), msg = $('#p-read-msg');
      if (!/^https:\/\//.test(url)) { $('#p-url').reportValidity(); return; }
      msg.className = 'hint';
      msg.textContent = t('pReading');
      try {
        const r = await readZip(url);
        $('#p-id').value = r.id || ''; $('#p-ver').value = r.version || ''; $('#p-sha').value = r.sha256;
        known();
        msg.className = 'hint ok';
        msg.textContent = t('pReadOk', { id: r.id, v: r.version, sha: r.sha256.slice(0, 12) + '…' });
      } catch (e) {
        msg.className = 'hint bad';
        msg.textContent = t('pReadFail');
      }
      $('#p-manual').hidden = false;
    };
    $('#pub').onsubmit = e => {
      e.preventDefault();
      $('#p-manual').hidden = false;
      const id = $('#p-id').value.trim(), ver = $('#p-ver').value.trim(), sha = $('#p-sha').value.trim().toLowerCase();
      const url = $('#p-url').value.trim(), home = $('#p-home').value.trim(), out = $('#p-out'), msg = $('#p-out-msg');
      out.hidden = false;
      if (!/^[a-z0-9][a-z0-9-]{0,39}$/.test(id) || !/^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/.test(ver) || !/^[0-9a-f]{64}$/.test(sha) || !/^https:\/\//.test(url)) {
        msg.className = 'hint bad'; msg.textContent = t('pBad'); $('#p-json').hidden = true; $('#p-gh').hidden = true; $('#p-copy').hidden = true; return;
      }
      const today = new Date().toISOString().slice(0, 10);
      const existing = index?.modules.find(m => m.id === id);
      if (existing?.versions.some(v => v.version === ver)) {
        msg.className = 'hint bad'; msg.textContent = t('pDup', { id, v: ver }); $('#p-json').hidden = true; $('#p-gh').hidden = true; $('#p-copy').hidden = true; return;
      }
      const prev = existing ? existing.versions.map(v => ({ version: v.version, url: v.url, sha256: v.sha256, date: v.date || undefined })) : [];
      const entry = { id, category: $('#p-cat').value, ...(home || existing?.homepage ? { homepage: home || existing.homepage } : {}),
        versions: [{ version: ver, url, sha256: sha, date: today }, ...prev] };
      const json = JSON.stringify(entry, null, 2) + '\n';
      $('#p-json').textContent = json;
      msg.className = 'hint';
      msg.textContent = existing ? t('pUpd', { id }) : t('pNew');
      const gh = $('#p-gh');
      gh.textContent = existing ? t('ghEdit') : t('ghNew');
      gh.href = existing ? `${GH}/edit/main/modules/${id}.json`
        : `${GH}/new/main/modules?filename=${encodeURIComponent(id + '.json')}&value=${encodeURIComponent(json)}`;
      [$('#p-json'), gh, $('#p-copy')].forEach(x => { x.hidden = false; });
      out.scrollIntoView({ block: 'nearest' });
    };
    $('#p-copy').onclick = async () => {
      try { await navigator.clipboard.writeText($('#p-json').textContent); $('#p-copy').textContent = t('copied'); } catch (e) { /* niente appunti */ }
      setTimeout(() => { $('#p-copy').textContent = t('copy'); }, 1500);
    };
  }

  // ---------------- Navigazione ----------------
  function route() {
    const h = location.hash.replace(/^#\/?/, '');
    const view = h.startsWith('m/') ? 'mod' : h === 'pubblica' ? 'pub' : 'list';
    ['list', 'mod', 'pub'].forEach(v => { $('#v-' + v).hidden = v !== view; });
    if (view === 'mod') renderModule(decodeURIComponent(h.slice(2)));
    else if (view === 'list') renderList();
    scrollTo(0, 0);
  }
  addEventListener('hashchange', route);
  ['#q', '#f-lang', '#f-cat', '#f-sort'].forEach(s => $(s).addEventListener('input', renderList));
  $('#lang').value = lang;
  $('#lang').onchange = e => {
    lang = e.target.value;
    localStorage.setItem('lvtt-store:lang', lang);
    applyTexts(); fillFilters(); setupPublish(); route();
  };

  applyTexts();
  fillFilters();
  setupPublish();
  route();
  fetch('index.json', { cache: 'no-cache' }).then(r => r.json()).then(j => { index = j; }, () => { loadErr = true; })
    .then(() => { fillFilters(); route(); });
})();
