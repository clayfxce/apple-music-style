# AGENTS.md — Reglas del proyecto `apple-music-style`

Este repositorio contiene el estilo personalizado para Apple Music Web (`https://music.apple.com`) pensado para usarse con la extensión **Stylus en Firefox (Windows)**.

## Reglas obligatorias de trabajo

1. **Repositorio público en GitHub**: `https://github.com/clayfxce/apple-music-style` (rama principal `main`).
2. **Inspección real antes de escribir CSS**:
   - Inspecciona siempre la página real (`https://music.apple.com`) en el navegador antes de escribir o modificar reglas CSS.
   - Si una vista requiere sesión (Biblioteca, playlists propias, reproductor activo con cola/letras), pídele al usuario que inicie sesión antes de asumir selectores.
   - Revisa variables CSS nativas (`--*`), Shadow DOM y `::part`.
   - **Nunca inventes selectores** y **nunca uses clases con hash** (como `.svelte-xxxx`) porque cambian entre despliegues. Prioriza `data-testid`, IDs, roles ARIA, elementos personalizados y clases semánticas estables.
3. **Estructura de `apple-music.css`**:
   - Mantén todo el estilo editable en `apple-music.css`.
   - Ordénalo por secciones comentadas claras (variables, tipografía, barra lateral, reproductor, tarjetas/portadas, listas, etc.).
   - Declara colores, transparencias, radios, medidas y blurs como variables CSS (`--am-*`) al inicio del archivo.
4. **Compatibilidad estricta con Firefox**:
   - El efecto *Liquid Glass* debe construirse **solo con propiedades soportadas por Firefox**: `backdrop-filter` con `blur()` y `saturate()`, fondo semitransparente con degradado sutil, borde interior claro (`box-shadow: inset ...`) y sombra suave.
   - **Prohibido usar filtros SVG (`url(#...)`) dentro de `backdrop-filter`**.
   - Mantén `backdrop-filter` en `[data-testid="chrome-player"]::before` (no en el contenedor padre) para no romper popovers ni menús con `position: fixed`.
5. **Servidor local en puerto 5500 sin caché**:
   - El servidor (`scripts/serve.mjs`, arrancable con doble clic desde `iniciar-servidor.bat`) escucha en `http://127.0.0.1:5500` y envía cabeceras estrictas sin caché (`Cache-Control: no-store, no-cache, must-revalidate`).
   - **Nota importante de CSP en Firefox**: `https://music.apple.com` envía `style-src 'self' https://*.apple.com ... 'unsafe-inline'` y `block-all-mixed-content`, por lo que Firefox bloquea `@import url("http://127.0.0.1:5500/apple-music.css")`. Para probar cambios en vivo en Firefox, instala `http://127.0.0.1:5500/apple-music.user.css` en Stylus con **Recarga automática tras la instalación** activa.
6. **Generación de `apple-music.user.css`**:
   - Usa `npm run build` (o `npm run release:patch` / `npm run release:minor`) para generar `apple-music.user.css` desde `apple-music.css` con la cabecera `==UserStyle==`, `@-moz-document domain("music.apple.com")` y `@version`.
   - No edites `apple-music.user.css` a mano; edita siempre `apple-music.css` y regenera.
7. **Verificación visual obligatoria**:
   - Antes de dar un cambio por terminado, verifica en el navegador que los estilos cargan y se ven correctamente sobre `https://music.apple.com`.
8. **Publicación y control de versiones**:
   - Haz `commit` y `push` después de cada cambio aprobado por el usuario.
   - Al publicar un cambio, regenera `apple-music.user.css` y sube `@version` (`npm run release:patch` o `minor`).

## Notas técnicas verificadas en `music.apple.com`

- **Light DOM vs Shadow DOM**: El shell, barra lateral (`[data-testid="navigation"]`), scroll principal (`#scrollable-page`), tarjetas y listas (`.songs-list` / `.songs-list-row`) viven en Light DOM. Los controles `amp-playback-controls-*`, `amp-icon` y `amp-contextual-menu-button` usan Shadow DOM abierto sin atributos `part` (`::part()` no está disponible), pero heredan variables CSS.
- **Selectores estables clave**:
  - Contenedor raíz: `[data-testid="app-container"]` (`.is-dark-theme`, `.is-light-theme`, `.has-theme-override`)
  - Scroll principal: `#scrollable-page`
  - Barra lateral: `[data-testid="header"]`, `nav[data-testid="navigation"]`, `[data-testid="navigation-item"]`
  - Buscador: `[data-testid="search-input"]`, `#search-input__text-field`
  - Reproductor flotante: `[data-testid="player-bar"]`, `[data-testid="chrome-player"]` (`::before` y `::after`), `[data-testid="player-lcd"]`, `[data-testid="playback-controls"]`, `[data-testid="chrome-volume"]`
  - Listas: `[data-testid="tracklist"]`, `[data-testid="track-list-item"]`
