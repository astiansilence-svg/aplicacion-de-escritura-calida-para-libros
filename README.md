# aplicacion-de-escritura-calida-para-libros

**Madriguera**: un hogar para escribir libros, con un zorrito que ayuda. App web instalable que funciona sin conexión y guarda todo en el dispositivo.

![Vista previa](vista-previa.png)

## Armarla

```
python3 build.py
```

Solo necesita Python 3. Deja la app lista para publicar en `dist/` y la misma carpeta comprimida en `Madriguera.zip`. Se sube tal cual a cualquier alojamiento web con HTTPS.

## Publicarla en GitHub Pages

```
./publicar.sh
```

Sube la app armada a la rama `gh-pages`. En Settings, Pages, la fuente es esa rama y la carpeta `/ (root)`.

## Qué hay en cada lugar

- `src/`: el código. `store.js` (guardado), `editor.js` (editor y stickers), `fox.js` (asistente y ChatGPT), `ideas.js` (dictado), `files.js` (Word y copias), `app.js` (pantallas), `art.js` (dibujos), `sw.js` (uso sin conexión).
- `fonts/`, `icons/`, `public/`: tipografías, iconos de la interfaz e ícono de la app.
- `tests/`: pruebas de punta a punta con Playwright.

## Probarla

```
python3 -m http.server 8123 -d dist
node tests/escritorio.js
node tests/celular.js
```

La clave de OpenAI es opcional: se carga en Ajustes, queda en el dispositivo y nunca va en el código.

Las tipografías tienen licencia OFL (`fonts/LICENCIAS.txt`) y los iconos son de Lucide (`icons/LICENSE`).
