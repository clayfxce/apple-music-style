# Apple Music Style (Stylus para Firefox)

Personalización de [Apple Music Web](https://music.apple.com) diseñada para **Stylus en Firefox (Windows)**, replicando el efecto **Liquid Glass** de la barra del reproductor únicamente con propiedades soportadas por Firefox (`backdrop-filter: blur() saturate()`, fondo semitransparente, borde interior claro y sombra suave — sin filtros SVG en `backdrop-filter`).

## Instalación directa desde GitHub (sin servidor local)

1. Instala la extensión **Stylus** en Firefox.
2. Abre el enlace directo del archivo UserCSS:
   https://raw.githubusercontent.com/clayfxce/apple-music-style/main/apple-music.user.css
3. Stylus detectará la cabecera `==UserStyle==` y te mostrará el botón **Instalar estilo**.

## Uso en desarrollo local (con recarga al instante)

1. Haz **doble clic** en `iniciar-servidor.bat` (o ejecuta `npm run serve` en la terminal).
   Esto levanta un servidor HTTP sin caché en `http://127.0.0.1:5500`.
2. En Stylus, crea un estilo para el dominio `music.apple.com` con esta única línea:
   ```css
   @import url("http://127.0.0.1:5500/apple-music.css");
   ```
3. Cada vez que guardes `apple-music.css`, recarga la pestaña de Apple Music (`F5`) para ver los cambios al instante.

## Generar `apple-music.user.css` y subir versión

```powershell
# Regenerar con la misma versión
npm run build

# Regenerar subiendo versión patch (0.1.0 -> 0.1.1)
npm run release:patch

# Regenerar subiendo versión minor (0.1.0 -> 0.2.0)
npm run release:minor
```
