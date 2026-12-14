# Extensión Enfócate

Bloquea los sitios que tú elijas (Instagram, TikTok, YouTube…) y en su lugar muestra una pausa tranquila para respirar.
Si de verdad necesitas entrar, primero respiras unos segundos, escribes para qué, y el sitio se abre por un rato.

## Probarla en Chrome o Edge

1. Abre `chrome://extensions` (en Edge: `edge://extensions`).
2. Activa el **Modo de desarrollador** (arriba a la derecha en Chrome, a la izquierda en Edge).
3. Pulsa **Cargar descomprimida** y elige esta carpeta `extension`.
4. Se abre la página de ajustes: añade un sitio, por ejemplo `youtube.com`, y entra a él.

## Probarla en Firefox

1. Abre `about:debugging#/runtime/this-firefox`.
2. Pulsa **Cargar complemento temporal…** y elige el archivo `extension/manifest.json`.
3. Firefox la quita al cerrarse; para dejarla fija hay que publicarla en addons.mozilla.org.

## Archivos

| Archivo                  | Qué hace                                                                  |
| ------------------------ | ------------------------------------------------------------------------- |
| `manifest.json`          | La "ficha" de la extensión: nombre, íconos y permisos.                    |
| `fondo.js`               | Trabaja sin ventana: le dice al navegador qué sitios desviar y cuándo.    |
| `comun.js`               | Funciones compartidas: leer ajustes, limpiar dominios, revisar horarios. |
| `pantallas/pausa.*`      | La pantalla que aparece en lugar del sitio bloqueado.                     |
| `pantallas/ventana.*`    | La ventanita que se abre al tocar el ícono.                               |
| `pantallas/ajustes.*`    | La página para elegir sitios, horario y pausa consciente.                 |
| `pantallas/estilos.css`  | Colores y letra de Enfócate, compartidos por las tres pantallas.          |

## Privacidad

Todo se guarda en el navegador (`chrome.storage`). La extensión no tiene servidor y no envía nada a ningún lado.
