# Vedant Balapurkar, portfolio

A static site built with Vite, Three.js and GSAP. No backend, database, paid API or paid hosting.

## Run it locally

Needs Node 20.19 or newer.

    npm install
    npm run dev

`npm run build` writes the finished site to `dist/`. `npm run preview` serves that build.

## Deploy to GitHub Pages (free)

1. Create a **public** repository on GitHub.
   - Name it `vedantbalapurkar.github.io` to get `https://vedantbalapurkar.github.io/`.
   - Any other name also works and gives `https://vedantbalapurkar.github.io/<name>/`.
2. In the repository, open **Settings > Pages** and set **Source** to **GitHub Actions**.
3. Push this folder to the `main` branch:

       git init -b main
       git add .
       git commit -m "Portfolio"
       git remote add origin https://github.com/Vedantbalapurkar/<name>.git
       git push -u origin main

4. Open the **Actions** tab. The site is live when "Deploy to GitHub Pages" turns green.

Every later push to `main` redeploys. All asset paths are relative, so nothing needs changing for the repository name.

## Change the content

| What | Where |
| --- | --- |
| Projects, skills, experience, metrics, links | `src/content.js` |
| Agent and n8n case studies | `src/blueprints.js` |
| Hero, About and Contact text, page title | `index.html` |
| Colours, type, layout | `src/style.css` (dark values in `:root`, light values in `:root[data-theme=light]`) |
| Project text colours | `accent` in `src/content.js`, one for dark and one for light |
| Resume | edit the Word file in the local `resume` folder (not in this repository), save it as PDF over `public/Vedant-Balapurkar-Resume.pdf` |
| Motion graphics (Expertise and current role) | drawings in `src/motion.js`, movement in `src/motion-play.js` |
| Case study depth (status, my part, system, decisions, scale, limits) | `src/deep.js` |
| Link preview image | `public/og.jpg` (1200 x 630) |
| Learn page (`learn.html`) | words in `src/story.js`, 3D shapes in `src/shapes.js`, layout in `src/learn.css` |
| Lab page (`lab.html`) | demos in `src/lab.js`, models in `src/lab-worker.js`, anomaly methods in `src/anomaly.js`, layout in `src/lab.css` |
| Chat helper (every page) | answers in `src/faq.js`, matching in `src/brain.js`, window in `src/chat.js` and `src/chat.css`, moving logo in `src/orb.js` |
| Lens shader and network | `src/gl.js`, `src/formations.js` |

## How it adapts

- The lens lowers its own resolution if a device can't keep up, and uses a simpler shader on touch screens.
- With reduced motion turned on, the lens is still and nothing animates in.
- Without WebGL, the site shows a static background. Without JavaScript, all content is still readable.

© 2026 Vedant Balapurkar. All rights reserved.

The Albert Sans font is self-hosted under the SIL Open Font License (`src/fonts/OFL-LICENSE.txt`).
