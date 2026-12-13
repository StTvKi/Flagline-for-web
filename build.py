"""Build an offline, self-contained copy with Python 3.10+ and no packages."""
import base64
import hashlib
import json
import struct
import zipfile
from pathlib import Path

root = Path(__file__).resolve().parent
src = root / 'src'


def read(path):
    return path.read_text(encoding='utf-8')


def encode(data):
    return base64.b64encode(data).decode('ascii')


def json_js(value):
    return json.dumps(value, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')


items = json.loads(read(root / 'catalog.json'))
previews = json.loads(read(src / 'previews.json'))
inventory = [{k: v for k, v in f.items() if k not in ('credit', 'attribution')} for f in items]
digest = hashlib.sha256(json.dumps(inventory, sort_keys=True, ensure_ascii=False,
                                   separators=(',', ':')).encode()).hexdigest()
if digest != 'c454b249d4c9b86dbb6534b6c6f9d8b97d57a0dd8ac1ce74cec9cd1ddb30723a':
    raise ValueError('Inventory changed. Refresh grids, previews, edition and draw fixtures.')
if hashlib.sha256((src / 'previews.json').read_bytes()).hexdigest() != 'f061466624206a41e63c5bfe834b4593ea61d1b48fed315f9172e8d6e03e208f':
    raise ValueError('Unexpected preview or colour grid data')
with zipfile.ZipFile(root / 'assets/flagpedia.zip') as archive:
    for f in items:
        code = f['code']
        data = (archive.read(code+'.png') if f['image'].startswith('flagpedia.zip/')
                else (root / 'assets' / f['image']).read_bytes())
        if (hashlib.sha256(data).hexdigest() != f['sha256'] or
                struct.unpack('>II', data[16:24]) != (f['width'], f['height'])):
            raise ValueError('Unexpected artwork for ' + code)
        f.update(previews[code], image=encode(data))

notices = read(root / 'LICENSE') + '\nSelected variants' + read(root / 'FLAGS.md').split('## Selected variants')[1]
scripts = ['game', 'round', 'app', 'screens', 'play', 'results', 'scores', 'events']
code = '\n'.join(read(src / (name + '.js')) for name in scripts)
if '</script' in code.lower():
    raise ValueError('Unescaped script end tag')
icon = encode((src / 'icon.png').read_bytes())
html = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#f9fafc">
<title>Flagline</title>
<link rel="icon" type="image/png" href="data:image/png;base64,{icon}">
<style>{read(src / 'style.css')}</style>
</head>
<body>
<main><noscript>Please enable JavaScript to play Flagline.</noscript></main>
<button type="button" id="notice" role="alert" hidden></button>
<div id="toast" role="status"></div>
<script>
(() => {{
'use strict';
const edition='25461E31', notices={json_js(notices)}, catalog={json_js(items)};
{code}
}})();
</script>
</body>
</html>
"""
(root / 'index.html').write_text(html, encoding='utf-8')
print(f'Built index.html with {len(items)} flags ({len(html.encode()) / 1e6:.2f} MB).')
