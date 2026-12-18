# Portfolio for Sellers

A dark, 3D-animated storefront and portfolio website built for Discord sellers offering Nitro, server boosts, and aged accounts. Features a Three.js katana reveal, GSAP scroll-driven color transitions, a services & communities showcase, and a bento-style contact section.

## Features

- **3D Katana Intro & Studio Reflections:** Loads an FBX katana model with PBR textures (`BaseColor`, `Metallic`, `Normal`, `Roughness`) and a procedural studio environment map via `Three.js` (`PMREMGenerator`), paired with a diagonal slash reveal.
- **Smooth Scroll & Animations:** `GSAP` + `ScrollTrigger` section reveals, background color transitions across sections, 3D card tilt, and magnetic hover buttons.
- **Custom Cursor & Web Audio Synth:** Trailing cursor dot/ring and lightweight synthesized hover audio with a mute toggle (`#sound-toggle`).
- **Services & Communities Showcase:** Service cards, community server banners, and a bento contact grid with one-click Discord username copy and custom toast notifications.
- **Hardened Frontend:** Content Security Policy (`CSP`), `strict-origin-when-cross-origin` referrer policy, `rel="noopener noreferrer"` on external links, and XSS-safe notification rendering (`textContent`).

## Tech Stack

- **Bundler:** [Vite](https://vitejs.dev/)
- **3D Rendering:** [Three.js](https://threejs.org/) (`FBXLoader`, `PMREMGenerator`)
- **Animations:** [GSAP](https://gsap.com/) (`ScrollTrigger`)
- **Markup & Styling:** HTML5, CSS3, Vanilla ES Modules

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or newer recommended)
- `npm`

### Installation & Local Development

```bash
git clone https://github.com/calmyuki/Portfolio-for-Sellers.git
cd Portfolio-for-Sellers
npm install
npm run dev
```

### Production Build & Preview

```bash
npm run build
npm run preview
```

The static production bundle is output to `dist/`, ready to deploy on Vercel, Netlify, Cloudflare Pages, or GitHub Pages.

## Customization

Most content can be customized directly in `index.html`:

- **Brand & Metadata:** Update `<title>`, `<meta name="description">`, `.nav-logo`, `.hero-title`, and `.premium-title`.
- **Roles, Bio & Stats:** Edit `.hero-roles`, `.hero-stats`, `.premium-text`, and `.premium-skills`.
- **Avatar & Images:** Replace `public/superior_pic.png` (or update the `<img>` path in the `#about` section).
- **Services & Pricing Prompts:** Edit the cards inside `#projects` (`.project-card`) and their `data-notify` messages.
- **Communities & Contact Links:** Update the Discord server invite links (`discord.gg/...`), Instagram link, and `data-copy` Discord handle (`#copy-discord-btn`).
- **3D Model & Textures:** Replace the files in `public/model/` (`Sketchfab.fbx` and texture maps) if you want a different centerpiece model.

> **Note:** If you use the included 3D model (`public/model/Sketchfab.fbx`) in a commercial project, verify its licensing terms or swap in your own asset.

## Project Structure

```text
.
├── index.html          # Main markup, CSP/meta tags, sections, and links
├── main.js             # Three.js scene, GSAP animations, audio synth, and UI handlers
├── style.css           # Layout, glassmorphism navbar, bento grid, and responsive styles
├── cat.svg             # Animated navbar cat illustration
├── package.json        # Scripts and dependencies
└── public/
    ├── favicon.svg     # Site favicon
    ├── superior_pic.png# Profile avatar
    └── model/          # 3D katana FBX model and PBR textures
```

## License

This project is licensed under the [MIT License](LICENSE).
