<p align="center">
  <img src="public/banner.svg" alt="Pacifico Banner" width="100%" />
</p>

<p align="center">
  <strong>🌊 Pacifico — Next-Gen Oceanic Cinema & Stream Hub</strong><br>
  <em>High-fidelity, ad-resistant cinema, TV series, and anime streaming web app. 100% static, client-side, and optimized for 1-3 MB/s Wi-Fi and universal viewports.</em>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/status-active-0ea5e9?style=flat-square" alt="Status" />
  <img src="https://img.shields.io/badge/static-100%25-10b981?style=flat-square" alt="Static" />
  <img src="https://img.shields.io/badge/optimized-1--3_MB%2Fs-38bdf8?style=flat-square" alt="1-3MB/s" />
  <img src="https://img.shields.io/badge/viewports-Mobile_%7C_Tablet_%7C_Desktop_%7C_Smart_TV-818cf8?style=flat-square" alt="Universal Viewports" />
  <img src="https://img.shields.io/badge/license-MIT-blue?style=flat-square" alt="License" />
</p>

---

## ⚡ 1-3 MB/s Wi-Fi Optimization Engine

Pacifico is specifically tuned to run smoothly and look gorgeous even on slow **1-3 MB/s (8-24 Mbps) networks**:

- **Smart Bandwidth Adapter (`Eco Mode`)**:
  - Automatically activates when low connection speeds (`downlink <= 3.0 Mbps` or `saveData`) are detected via `navigator.connection`, or toggled with a single click.
  - Dynamically downscales poster image sizes from heavy `w500` (~180KB) to lightweight `w342` (~30KB) — **reducing card payload by 80%**.
  - Serves compressed `w780` hero backdrops (~85KB) instead of heavy `original` backdrops (2-3MB) — **saving 95% bandwidth on page load**.
  - Progressive skeleton shimmering and `decoding="async"` prevent layout shift and UI freezing.
- **Adaptive Bitrate HLS Streamers**:
  - Automatically identifies and tags streaming mirrors equipped with adaptive HLS buffering (`Videasy`, `VidLink Pro`, `VidFast`) that dynamically adjust resolution (1080p ➔ 720p ➔ 480p) without stalling.
- **Zero-Bandwidth In-Memory & Local Cache**:
  - Caches API payloads and AniList queries locally with intelligent TTL so browsing, category switching, and revisiting titles uses **0 network requests**.

---

## 📺 Universal Viewports & Smart TV 10-Foot UI

Pacifico is custom-built to deliver a first-class experience on any screen size or input method:

- **Smart TVs & 10-Foot Sofa Experience**:
  - **TV Mode**: Toggle with one click or keypress for sofa viewing. Increases typography size and applies vivid high-visibility glowing focus rings (`outline: 4px solid #38bdf8`).
  - **D-Pad / Keyboard Navigation**: Full directional navigation with `ArrowUp`, `ArrowDown`, `ArrowLeft`, `ArrowRight`, and `Enter` to open or play.
  - **Quick Jump Remote Keys**:
    - `1` or `H`: Home
    - `2` or `M`: Movies
    - `3` or `T`: TV Series
    - `4` or `A`: Anime Realm
    - `5` or `D`: Discover Matrix
    - `6` or `V`: The Pacific Vault
    - `Cmd/Ctrl + K` or `/`: Universal Search
    - `Esc`: Close any active modal
- **Mobile Phones**:
  - Ergonomic bottom floating frosted-glass dock with native thumb reachability and safe-area inset support (`env(safe-area-inset-bottom)`).
  - Touch-optimized swipe carousels with CSS snap-scrolling (`snap-x snap-mandatory`).
  - Mobile episode sheet drawer so mobile users don't have to scroll through dozens of episodes.
  - PWA installable on iOS and Android home screens as a standalone fullscreen app.
- **Tablets & Foldables**:
  - Adaptive responsive grid (`grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6`).
  - Touch-and-pointer hybrid support.
- **Desktop & Ultrawide**:
  - Ambient backdrops with cinema glow.
  - Theater Mode and OLED Lights Out mode.

---

## ✨ Reverse-Engineered Upgrades over UltraWatch

| Feature | UltraWatch (`test6ult.vercel.app`) | Pacifico 🌊 |
| :--- | :--- | :--- |
| **Brand Identity** | Generic magenta/pink, heavy glow | **Oceanic Obsidian**: Deep sapphire, electric cyan, bioluminescent aqua, frosted glassmorphism |
| **Bundle Size** | **615 kB JS** & 81 kB CSS | **307 kB JS** & 43 kB CSS *(50% smaller, 2x faster load time)* |
| **Streaming Sources** | 6 basic embeds | **8+ Multi-Cluster Mirrors**: Videasy, VidSuper (Ad-free), VidLink (4K), VidFun, CineSrc, VidFast, VidSrc, Vidnest (Anime) |
| **Low-Bandwidth (1-3 MB/s)** | None (loads 3MB original backdrops) | **Built-in Smart Eco Mode** (Adaptive 80% lighter assets, fast HLS mirrors) |
| **Anime Experience** | Single generic embed | **AniList GraphQL Client**: Sub & English Dub toggle, character voice actors, seasonal rankings |
| **TV Episode Drawer** | Basic nested routes | **Interactive In-Player Drawer**: Episode screenshots, air dates, runtimes, overviews, and auto-next |
| **Search Experience** | Standard text input | **Universal Command Palette (`Cmd/Ctrl+K` or `/`)**: Debounced fuzzy multi-search across Movies, TV, Anime, and Cast |
| **The Vault (User Data)** | Bare localStorage strings | **Pacific Vault**: Watchlist, Favorites, Continue Watching with progress bars, hours streamed calculator, JSON export/import |
| **Deployment Mode** | Vite SPA requiring server rewrites | **Pure Static**: Hash-based routing (`#/movie/123`), deployable anywhere (Vercel, Netlify, GitHub Pages, Cloudflare Pages, S3) with zero 404s |

---

## 🚀 Key Features

- **Cinematic Hero Showcase**: Rotating featured masterworks with high-res backdrops, official trailers modal, ratings, and instant playback.
- **Cinema Player Controls**:
  - Direct server switcher pills (`Videasy`, `VidSuper`, `VidLink 4K`, `VidFun`, `CineSrc`, `VidFast`, `VidSrc`, `Vidnest Anime`).
  - **Lights Out Mode**: Dims the entire screen to pitch black for an OLED cinema experience.
  - **Theater Mode & Native Fullscreen**: Expands player viewport width on demand.
  - **Auto-Progress & Continue Watching**: Saves progress and allows seamless resumption right where you left off.
  - **Anime Sub / Dub Toggle**: Direct switcher between original Japanese audio with subtitles and English dubbing.
- **Discover Matrix**: Filter across millions of titles by genre, release era (2026, 2025, 2020s, classics), TMDB rating slider, and sorting algorithms.
- **Actor & Crew Profiles**: Biographies, birthdays, birthplaces, and full filmographies for thousands of actors and directors.
- **The Pacific Vault**:
  - Full Watchlist & Favorites manager.
  - Estimated hours watched analytics.
  - **Offline JSON Portability**: Download a backup of your Vault and restore it anytime on any browser without creating an account.
- **Themes & Aesthetics**:
  - Deep Pacific (Default Cyan & Obsidian Navy)
  - Bioluminescent Aqua (Tropical Teal & Emerald)
  - Sunset Coral (Twilight Rose & Amber)
  - Emerald Abyss (Marine Trench Deep Green)
  - Obsidian Void (Pure OLED Slate)

---

## 🛠️ Tech Stack

- **Framework**: [React 18](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **Bundler**: [Vite 6](https://vitejs.dev/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) + Custom Glassmorphism
- **Icons**: [Lucide React](https://lucide.dev/) + Custom Pacifico SVG Vectors
- **Data APIs**: [TheMovieDatabase (TMDB) API](https://www.themoviedb.org/) & [AniList GraphQL API](https://anilist.gitbook.io/anilist-apiv2-docs)
- **Deployment**: 100% Static HTML / CSS / JS (dist folder)

---

## 💻 Getting Started Locally

```bash
# Clone the repository
git clone https://github.com/HahaAhhDev/Pacifico.git
cd Pacifico

# Install dependencies
npm install

# Start development server
npm run dev
```

Open your browser at `http://localhost:3000`.

### Production Build

```bash
npm run build
```

Output is bundled into `dist/`.

---

## 🌐 Deploying

Because Pacifico uses hash-based client routing, you can deploy the `dist/` folder anywhere with zero server rewrites:

- **Vercel**: Deploy directly or connect repository. Output directory: `dist`.
- **Netlify**: Drag & drop `dist/` or link repository. Publish directory: `dist`.
- **GitHub Pages**: Deploy `dist/` to your `gh-pages` branch.
- **Cloudflare Pages**: Connect repository, build command `npm run build`, output directory `dist`.
