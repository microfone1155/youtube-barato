# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Static, single-page promotional site (Portuguese, pt-BR) for an independent reseller of YouTube Premium at R$ 6,99. Plain HTML/CSS/JS: no build step, no package manager, no tests, no linter. Hosted from the `main` branch of https://github.com/microfone1155/youtube-barato (GitHub Pages, root folder). Talk to the user in Portuguese.

Files: `index.html` (all markup), `css/style.css`, `js/main.js`, `assets/` (images, music).

## Running and checking

- Open `index.html` directly in a browser; everything works from `file://`.
- Visual check without a browser window: headless Edge screenshot (Edge path: `C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`), e.g.
  `msedge --headless=new --disable-gpu --hide-scrollbars --force-prefers-reduced-motion --user-data-dir=<scratch>\p --window-size=1366,4600 --virtual-time-budget=3000 --screenshot=<scratch>\out.png file:///.../index.html`
  - Use `--force-prefers-reduced-motion` so scroll-reveal elements render in their final state (otherwise screenshots catch them mid-transition).
  - The hero is `min-height: 100svh`, so in a tall window it fills the whole shot; inject `<style>.hero{min-height:auto!important}</style>` into a temporary copy for full-page captures.
  - With `--disable-gpu` and a very tall window (~4000px+), headless Edge sometimes paints the `.frame` images blank even though they loaded. That is a screenshot artifact: drop `--disable-gpu` or use a shorter window before blaming the CSS.
  - Headless Edge can't go below ~500px wide. For a real 390px mobile view, put the page in an `<iframe style="width:390px">` inside a temporary HTML file. Delete temporary files before committing.
- Python has no PIL and Node has no sharp. Image conversion (e.g. to WebP) was done through headless Edge with `canvas.toDataURL('image/webp')` plus `--dump-dom`.

## Things that must be kept in sync

- **Cache busting:** `index.html` loads `css/style.css?v=N` and `js/main.js?v=N`. Increment `N` on both whenever either file changes. Stale cached CSS on GitHub Pages once made the background disappear.
- **WhatsApp:** every CTA has class `js-whats`. Its `href` is set at runtime from `WHATSAPP_NUMERO` / `WHATSAPP_MENSAGEM` at the top of `js/main.js`; don't hardcode links in HTML.
- **Images:** served through `<picture>` with WebP (`assets/hero.webp`, `assets/oferta.webp`, resized) and the original JPEGs as fallback. If an original art changes, regenerate its WebP too. The hero WebP is also `<link rel="preload">`ed.
- **Editable offer text:** `#vagas` (slots left) and `#expira` (expiry date) in `index.html`.

## Architecture notes (js/main.js + css/style.css)

- **Look:** "night lofi" over the red/black/white palette of the art in `assets/`. CSS variables at the top of `style.css`. Fixed background layers: `.sky` (gradient, moon, haze, `#stars` canvas), `.grain`, `.vignette`. `main` and `.footer` are `position: relative; z-index: 1` to sit above `.sky` (z-index 0).
- **Scroll reveal:** add class `reveal`. An IntersectionObserver adds `visible`, staggered by sibling index. Hero `.reveal`s use a fixed CSS delay instead. The reveal moves with the individual `translate`/`scale` properties, never `transform`, so hover effects (`transform`) and parallax (inline `transform`) still work. `.title.visible .red::after` draws the underline.
- **Visual identity:** the user asked to avoid a "generic AI site" look. The site leans on the vinyl/lofi theme instead: sections are "lado A–D", benefits are a record tracklist (`.tracklist` / `.track`, A1–A4, small equalizer on hover and on track A1 while music plays), steps are big outlined numbers without boxes, buttons have a solid "pressable" bottom edge instead of pulsing/shine. Don't bring back glow orbs, a cursor spotlight, icon-in-rounded-square card grids, ✦ sparkles, gradient shimmer text, price count-ups or word-by-word title reveals.
- **Glass (Apple style), used sparingly:** class `glass` = translucent gradient + `backdrop-filter` + a thin light rim on `::after`. Used on the offer boxes, the now-playing pill and the stickers (stickers without real blur). The nav turns into a floating glass pill when `.scrolled`; `.mobile-bar` (`glass-rim`), `.btn-ghost` and the music button are also glass. On mobile the boxes use faux glass (`--glass-bg-solid`).
- **Scroll handler:** rAF-throttled `onScroll()` reads cached measurements from `measure()`. Call `measure()` again after anything that changes page height (the FAQ does this). It drives the nav `.scrolled` state, the top progress bar, the mobile buy bar (`#mobileBar.show`), the scroll hint fade (`body.has-scrolled`), and desktop-only parallax (`[data-parallax]`).
- **Sky canvas:** 30 fps cap, pre-rendered firefly sprite, paused when the tab is hidden, drawn once under reduced motion.
- **Background music:** `#bgm` (`assets/lofi musica.m4a`, `preload="none"`, loop). Browsers block autoplay, so it starts on the first `pointerdown`/`keydown` unless `localStorage["lofi-musica"] === "off"`. Toggles have class `js-music`. `body.music-on` drives the button and equalizer state.
- **Mobile (≤860px):** full-screen menu (`body.menu-open`, clip-path reveal), sticky bottom buy bar replaces the floating WhatsApp button, float/bob animations disabled.

## Performance and mobile constraints (learned the hard way)

- Avoid `backdrop-filter`, `filter: blur()`, `mix-blend-mode`, and animated filters on large or many elements. They were removed for performance. Real backdrop blur is kept on `.nav.scrolled`, `.mobile-bar`, `.btn-ghost`, the now-playing pill and, on desktop only, the offer boxes. Don't put real blur on the full-screen mobile menu.
- Nothing may make the page wider than the viewport on mobile. An oversized fixed grain layer caused the screen to shake. `html`/`body`/`.hero` use `overflow-x: clip`; keep decorative elements (vinyl, glow ring, marquee) clipped.
- `.nav` must not get `transform` or `filter`: the mobile menu (`.nav-links`, `position: fixed`) lives inside it and would be trapped. `.menu-open .nav` removes the backdrop-filter for the same reason.
- Every animation must respect `prefers-reduced-motion` (block at the end of `style.css`).

## Content constraints

Keep the footer disclaimer stating the site is an independent reseller not affiliated with YouTube/Google. Don't add fabricated testimonials or reviews.

## Git

Commit identity is set locally (`microfone1155`). Commit and push to `origin main` only when the user asks; messages are written in Portuguese.
