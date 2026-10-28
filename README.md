# 🌊 Pacifico — Next-Gen Oceanic Cinema & Stream Hub

**Pacifico** is a high-fidelity, ad-resistant cinema, TV series, and anime watcher designed with deep oceanic aesthetics and buttery glassmorphism. It is built as a **100% static client-side web application** — meaning zero backend servers, zero database costs, and zero user telemetry.

Reverse-engineered from UltraWatch / test6ult and rebuilt from the ground up to be **1000x faster, cleaner, and more feature-complete**.

---

## ✨ Why Pacifico is 1000x Better

| Feature | UltraWatch / test6ult | Pacifico 🌊 |
| :--- | :--- | :--- |
| **Aesthetic & Brand** | Generic pink/magenta neon | **Oceanic Obsidian**: Deep azure, bioluminescent aqua, cyan glow, frosted glassmorphism |
| **Streaming Sources** | 6 basic embeds | **8+ Multi-Cluster Mirrors**: Videasy, VidSuper (Ad-free), VidLink (4K), VidFun, CineSrc, VidFast, VidSrc, Vidnest (Anime) |
| **Anime Powerhouse** | Basic embed player | **AniList GraphQL Integration** with Sub & English Dub toggle, character voice actors, seasonal charts |
| **TV Episode Experience**| Clunky nested routes | **In-Player Season & Episode Drawer** with high-res episode thumbnails, air dates, runtimes, and overviews |
| **Search Experience** | Basic text search | **Universal Command Palette (`Ctrl+K` or `/`)** with debounced instant multi-search across Movies, TV, Anime, and Cast |
| **Bundle Efficiency** | 615 kB JS + 81 kB CSS | **307 kB JS + 43 kB CSS** (Half the bundle size, instant first contentful paint) |
| **The Pacific Vault** | Raw localStorage | **Vault Dashboard**: Watchlist, Favorites, Continue Watching with progress bars, hours streamed calculator, JSON export/import |
| **Deployment Mode** | Static build | **Pure Static**: Hash-based routing (`#/movie/123`), deployable anywhere (Vercel, Netlify, GitHub Pages, Cloudflare Pages, IPFS, local file) with zero 404s |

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

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Cmd + K` or `Ctrl + K` | Open Universal Command Search |
| `/` | Quick focus search (when not inside an input) |
| `Esc` | Close any active modal (Search, Trailer, Settings) |

---

## 🛠️ Tech Stack

- **Framework**: [React 18](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **Bundler**: [Vite 6](https://vitejs.dev/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) + Custom Glassmorphism
- **Icons**: [Lucide React](https://lucide.dev/)
- **Data APIs**: [TheMovieDatabase (TMDB) API](https://www.themoviedb.org/) & [AniList GraphQL API](https://anilist.gitbook.io/anilist-apiv2-docs)
- **Deployment**: 100% Static HTML / CSS / JS (dist folder)

---

## 💻 Getting Started Locally

### Prerequisites
- Node.js 18+ (tested on Node v24)
- npm or pnpm or yarn

### Installation

```bash
# Clone or navigate to the repository
cd Pacifico

# Install dependencies
npm install

# Start development server
npm run dev
```

Open your browser at `http://localhost:3000` (or the port Vite provides).

### Building for Production

```bash
npm run build
```

The production-ready static assets will be in the `dist/` directory.

---

## 🌐 Deploying

Because Pacifico uses hash-based client routing, you can deploy the `dist/` folder anywhere with **zero configuration**:

- **Vercel**: Run `vercel` or link repository. Output directory: `dist`.
- **Netlify**: Drag and drop the `dist/` folder or link repository. Publish directory: `dist`.
- **GitHub Pages**: Deploy `dist/` to your `gh-pages` branch.
- **Cloudflare Pages**: Link repository, build command `npm run build`, output directory `dist`.
