"""Arma dist/: index.html con todo adentro (tipografías, iconos, código), manifest, service worker e iconos."""
import base64, hashlib, json, re, shutil, zipfile
from pathlib import Path
R = Path(__file__).parent; S = R/'src'; D = R/'dist'; rd = lambda n: (S/n).read_text()
js = '\n'.join(rd(f) for f in ['art.js','store.js','files.js','editor.js','fox.js','ideas.js','app.js'])
html = rd('index.html'); icons = {p.stem: p.read_text().strip() for p in (R/'icons').glob('*.svg')}
fonts = ''
for f, n, w, s in json.loads((R/'fonts/fonts.json').read_text()):
    fonts += f'@font-face{{font-family:"{n}";font-weight:{w};font-style:{s};font-display:swap;src:url(data:font/woff2;base64,{base64.b64encode((R/"fonts"/f).read_bytes()).decode()}) format("woff2")}}\n'
html = re.sub(r'\{\{([\w-]+)\}\}', lambda m: icons[m[1]], html)
html = html.replace('/*ICONS*/{}', json.dumps(icons)).replace('/*CSS*/', fonts + rd('app.css'))
a, b = html.split('/*JS*/'); boot = 'boot().catch('; i = js.rindex(boot)
tail, rest = b.split('</script>', 1)
html = a.replace('const ICONS=', '(()=>{"use strict";\nconst ICONS=') + js[:i] + tail + js[i:] + '\n})();</script>' + rest
pwa = '<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-180.png"><link rel="icon" href="icon-192.png"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Madriguera"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">'
html = html.replace('<!--PWA-->', pwa); D.mkdir(exist_ok=True); (D/'index.html').write_text(html)
(D/'sw.js').write_text(rd('sw.js').replace('__V__', hashlib.sha256(html.encode()).hexdigest()[:10]))
(D/'manifest.webmanifest').write_text(json.dumps(dict(name='Madriguera', short_name='Madriguera', description='Un hogar para escribir libros', lang='es', start_url='./', scope='./', display='standalone', background_color='#8a2a1a', theme_color='#8a2a1a', icons=[dict(src=f'icon-{n}.png', sizes=f'{n}x{n}', type='image/png', purpose=p) for n in (192,512) for p in ('any','maskable')]), ensure_ascii=False))
for p in (R/'public').iterdir(): shutil.copy(p, D)
shutil.copy(R/'fonts/LICENCIAS.txt', D/'licencias-tipografias.txt'); shutil.copy(R/'icons/LICENSE', D/'licencia-iconos.txt')
with zipfile.ZipFile(R/'Madriguera.zip', 'w', zipfile.ZIP_DEFLATED) as z:
    for p in sorted(D.iterdir()): z.write(p, p.name)
print(len(html)//1024, 'KB')
