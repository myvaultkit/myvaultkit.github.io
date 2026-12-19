# My Vault Kit

The GitHub Pages site for My Vault Kit is published from the repository root at
<https://myvaultkit.github.io/>.

## Publishing

In the repository's GitHub Pages settings, select the `main` branch and `/ (root)`
as the publishing source. The site consists of `index.html`, `manifest.webmanifest`,
and `sw.js`.

## Local processing dependencies

The app's built-in tools run in the browser. Strict local mode is enabled by default;
optional processing libraries are not bundled in this repository. Add the pinned
bundles under `libs/` for local-only use, or explicitly enable CDN fallback in the
app's Privacy controls. The service worker caches the app shell and same-origin
libraries after they are requested; it does not make missing libraries available.
