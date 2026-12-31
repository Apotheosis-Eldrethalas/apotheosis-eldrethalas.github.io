#!/usr/bin/env python3
"""Is each addon download on the site the addon repo's current build?

    python3 tools/check_addons.py <path to a World-of-Warcraft checkout, branch konas-addon>
    ... --accept    after updating rotation-specs.js: remember the macros / Cooldown Manager lists as they are now

Compares addons/*.zip with "Custom Addon/Standalone", and that with a fresh build of the addon's
source. Also notices when the macros or Cooldown Manager lists behind rotation-specs.js changed.
Exit code: 0 all current, 1 something to do.
"""
import glob, hashlib, json, os, re, shutil, subprocess, sys, tempfile, zipfile

SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ADDON = os.path.join(sys.argv[1], 'Custom Addon')
STATE = os.path.join(SITE, 'tools', 'addon-specs.json')
norm = lambda b: b.replace(b'\r\n', b'\n')
code = lambda files: {k: re.sub(rb'^\s*--(?!\[).*\n', b'', v, flags=re.M) if k.endswith('.lua') and '/Libs/' not in k else v for k, v in files.items()}  # without comment lines
todo = False


def folder(path):
    out = {}
    for root, _, files in os.walk(path):
        for f in files:
            p = os.path.join(root, f)
            out[os.path.relpath(p, path).replace(os.sep, '/')] = norm(open(p, 'rb').read())
    return out


def diff(a, b):
    return sorted(k for k in a.keys() | b.keys() if a.get(k) != b.get(k))


with tempfile.TemporaryDirectory() as tmp:
    for d in ('KonasAddon', 'tools'):
        shutil.copytree(os.path.join(ADDON, d), os.path.join(tmp, d))
    subprocess.run([sys.executable, os.path.join(tmp, 'tools', 'build_standalone.py')], check=True, stdout=subprocess.DEVNULL)
    subprocess.run([sys.executable, os.path.join(tmp, 'tools', 'build_packages.py')], check=True, stdout=subprocess.DEVNULL)
    for z in sorted(glob.glob(os.path.join(SITE, 'addons', '*.zip'))):
        name = os.path.basename(z)[:-4]
        with zipfile.ZipFile(z) as f:
            inner = f.namelist()[0].split('/')[0]
            site = {n[len(inner) + 1:]: norm(f.read(n)) for n in f.namelist() if not n.endswith('/')}
        source = 'KonasRotation' if inner == 'Rotation' else inner  # (its folder in the repo still has the old name)
        built = folder(os.path.join(ADDON, 'Standalone', source))
        fresh = folder(os.path.join(tmp, 'Standalone', source))
        d = diff(site, built)
        print(f'{name}: ' + ('current' if not d else 'OUT OF DATE, differs in ' + ', '.join(d)))
        todo |= bool(d)
        d = diff(code(built), code(fresh))
        if d:
            print(f'{name}: note - the source is newer than its committed build: ' + ', '.join(d))
            todo = True

now = {'macros': hashlib.sha256(norm(open(os.path.join(ADDON, 'KonasAddon', 'Personal', 'MacroData.lua'), 'rb').read())).hexdigest()}
for p in sorted(glob.glob(os.path.join(ADDON, 'KonasAddon', 'Modules', '*Engine.lua'))):
    m = re.search(rb'^E\.NEEDS = \{.*?^\}', norm(open(p, 'rb').read()), re.S | re.M)
    now[os.path.basename(p)] = hashlib.sha256(m.group(0) if m else b'').hexdigest()
for p in sorted(glob.glob(os.path.join(ADDON, 'KonasAddon', 'Modules', '*Engines.lua'))):  # several specs per file
    text = norm(open(p, 'rb').read())
    parts = re.findall(rb'\bkey = "[A-Z]+_\d"', text) + re.findall(rb'^\s*needs = \{.*?\} \},?$', text, re.S | re.M)
    parts += re.findall(rb'\bids = \{[^}]*\}|Kit\.Row\([^)]*\)', text)  # optional rows
    now[os.path.basename(p)] = hashlib.sha256(b'\n'.join(parts)).hexdigest()
tuning = norm(open(os.path.join(ADDON, 'KonasAddon', 'Personal', 'Tuning.lua'), 'rb').read())
now['anchors'] = hashlib.sha256(b'\n'.join(re.findall(rb'anchor = \{[^}]*\}', tuning))).hexdigest()
if '--accept' in sys.argv:
    json.dump(now, open(STATE, 'w'), indent=1)
    print('Spec tiles: remembered')
else:
    d = diff(json.load(open(STATE)), now)
    print('Spec tiles: ' + ('current' if not d else 'REVIEW rotation-specs.js, changed: ' + ', '.join(d)))
    todo |= bool(d)
sys.exit(1 if todo else 0)
