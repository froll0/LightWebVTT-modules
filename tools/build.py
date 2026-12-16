#!/usr/bin/env python3
"""Costruisce lo store dei moduli di LightWebVTT.

Legge modules/<id>.json, scarica ogni .zip, controlla impronta sha256, id e
versione, fa controllare il modulo da LightWebVTT (lightwebvtt -check-module)
e scrive il sito in _site/ con index.json, l'elenco che leggono il sito e
ogni server LightWebVTT.

Uso: python3 tools/build.py --site-url https://utente.github.io/LightWebVTT-modules/ --lvtt ./lightwebvtt
Solo la libreria standard di Python 3.
"""
import argparse, hashlib, io, json, os, re, shutil, subprocess, sys, tempfile, urllib.request, zipfile
from datetime import datetime, timezone

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ID_RE = re.compile(r'^[a-z0-9][a-z0-9-]{0,39}$')
VER_RE = re.compile(r'^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$')
SHA_RE = re.compile(r'^[0-9a-f]{64}$')
DATE_RE = re.compile(r'^\d{4}-\d{2}-\d{2}$')
CATEGORIES = {'fantasy', 'scifi', 'horror', 'historical', 'modern', 'generic', 'other'}
BUILTIN = {'srd52'}  # moduli inclusi in LightWebVTT: non vanno nello store
MAX_ZIP = 32 << 20
ENTRY_KEYS = {'id', 'category', 'homepage', 'versions'}
VERSION_KEYS = {'version', 'url', 'file', 'sha256', 'date'}

errors = []


def err(where, msg):
    errors.append(f'{where}: {msg}')


def semver_key(v):
    m = re.match(r'^(\d+)\.(\d+)\.(\d+)', v)
    return tuple(int(x) for x in m.groups()) if m else (0, 0, 0)


def fetch(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'LightWebVTT-store-build'})
    with urllib.request.urlopen(req, timeout=60) as r:
        b = r.read(MAX_ZIP + 1)
    if len(b) > MAX_ZIP:
        raise ValueError('file troppo grande (al massimo 32 MB)')
    return b


def manifest(zb):
    """module.json dello zip: nella radice o in un'unica cartella."""
    z = zipfile.ZipFile(io.BytesIO(zb))
    names = [n for n in z.namelist() if not n.startswith('__MACOSX/')]
    if 'module.json' in names:
        return json.loads(z.read('module.json'))
    cand = [n for n in names if n.count('/') == 1 and n.endswith('/module.json')]
    if len(cand) != 1:
        raise ValueError('module.json non trovato (o più di uno)')
    return json.loads(z.read(cand[0]))


def check_with_lvtt(lvtt, zb, where):
    if not lvtt:
        return
    with tempfile.NamedTemporaryFile(suffix='.zip', delete=False) as f:
        f.write(zb)
        p = f.name
    try:
        r = subprocess.run([lvtt, '-check-module', p], capture_output=True, text=True, timeout=120)
        if r.returncode != 0:
            err(where, 'LightWebVTT rifiuta il modulo: ' + (r.stdout + r.stderr).strip())
    finally:
        os.unlink(p)


def build(site_url, lvtt, out):
    site_url = site_url.rstrip('/') + '/'
    mods = []
    ids = set()
    for fn in sorted(os.listdir(os.path.join(ROOT, 'modules'))):
        if not fn.endswith('.json'):
            continue
        where = 'modules/' + fn
        try:
            e = json.load(open(os.path.join(ROOT, 'modules', fn), encoding='utf-8'))
        except Exception as x:
            err(where, f'JSON non valido: {x}')
            continue
        unknown = set(e) - ENTRY_KEYS
        if unknown:
            err(where, f'chiavi sconosciute: {sorted(unknown)}')
        mid = e.get('id', '')
        if not ID_RE.match(mid) or fn != mid + '.json':
            err(where, f'id {mid!r} non valido o diverso dal nome del file')
            continue
        if mid in BUILTIN:
            err(where, f'{mid} è incluso in LightWebVTT')
            continue
        ids.add(mid)
        if e.get('category') not in CATEGORIES:
            err(where, f'category deve essere una di {sorted(CATEGORIES)}')
        home = e.get('homepage', '')
        if home and not home.startswith('https://'):
            err(where, 'homepage deve iniziare con https://')
        versions, best, seen = [], None, set()
        for v in e.get('versions') or []:
            vw = f"{where} versione {v.get('version')}"
            if set(v) - VERSION_KEYS:
                err(vw, f'chiavi sconosciute: {sorted(set(v) - VERSION_KEYS)}')
            ver = v.get('version', '')
            if not VER_RE.match(ver) or ver in seen:
                err(vw, 'version non valida o ripetuta')
                continue
            seen.add(ver)
            if not SHA_RE.match(v.get('sha256', '')):
                err(vw, 'sha256 mancante o non valido (64 cifre esadecimali minuscole)')
                continue
            if v.get('date') and not DATE_RE.match(v['date']):
                err(vw, 'date deve essere AAAA-MM-GG')
            if 'file' in v:  # zip ospitato in questo repository (solo moduli della comunità senza un altro posto)
                path = os.path.normpath(os.path.join(ROOT, v['file']))
                if not path.startswith(os.path.join(ROOT, 'files') + os.sep):
                    err(vw, 'file deve stare nella cartella files/')
                    continue
                zb, url = open(path, 'rb').read(), site_url + v['file']
            elif str(v.get('url', '')).startswith('https://'):
                url = v['url']
                try:
                    zb = fetch(url)
                except Exception as x:
                    err(vw, f'non riesco a scaricare {url}: {x}')
                    continue
            else:
                err(vw, 'serve url (https://…) oppure file')
                continue
            sha = hashlib.sha256(zb).hexdigest()
            if sha != v['sha256']:
                err(vw, f'impronta diversa: il file ha sha256 {sha}')
                continue
            try:
                m = manifest(zb)
            except Exception as x:
                err(vw, f'zip non valido: {x}')
                continue
            if m.get('id') != mid or m.get('version') != ver:
                err(vw, f"lo zip contiene {m.get('id')} {m.get('version')}")
                continue
            check_with_lvtt(lvtt, zb, vw)
            versions.append({'version': ver, 'lvtt': m.get('lvtt', ''), 'url': url, 'sha256': sha,
                             'size': len(zb), 'date': v.get('date', '')})
            if best is None or semver_key(ver) > semver_key(best[0]):
                best = (ver, m)
        if not best:
            err(where, 'nessuna versione valida')
            continue
        m = best[1]
        versions.sort(key=lambda x: semver_key(x['version']), reverse=True)
        mods.append({'id': mid, 'name': m.get('name', {}), 'description': m.get('description', {}),
                     'authors': m.get('authors', []), 'license': m.get('license', ''),
                     'attribution': m.get('attribution', ''), 'languages': m.get('languages', []),
                     'homepage': home or m.get('homepage', ''), 'category': e.get('category'),
                     'versions': versions})
    if errors:
        return None
    if out:
        if os.path.exists(out):
            shutil.rmtree(out)
        shutil.copytree(os.path.join(ROOT, 'site'), out)
        if os.path.isdir(os.path.join(ROOT, 'files')):
            shutil.copytree(os.path.join(ROOT, 'files'), os.path.join(out, 'files'))
        index = {'format': 1, 'updated': datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'), 'modules': mods}
        with open(os.path.join(out, 'index.json'), 'w', encoding='utf-8') as f:
            json.dump(index, f, ensure_ascii=False, separators=(',', ':'))
    return mods


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--site-url', required=True, help="indirizzo del sito, es. https://utente.github.io/LightWebVTT-modules/")
    ap.add_argument('--lvtt', default='', help='programma lightwebvtt per controllare i moduli (consigliato)')
    ap.add_argument('--out', default=os.path.join(ROOT, '_site'))
    a = ap.parse_args()
    mods = build(a.site_url, a.lvtt, a.out)
    if mods is None:
        print('Lo store non è stato costruito:', file=sys.stderr)
        for e in errors:
            print('  - ' + e, file=sys.stderr)
        sys.exit(1)
    print(f'OK: {len(mods)} moduli in {a.out}/index.json')


if __name__ == '__main__':
    main()
