# 🎵 SoundWave — Music Player

A sleek, browser-based music player built with vanilla HTML, CSS, and JavaScript. No frameworks, no dependencies — just clean code and good music.

---

## ✨ Features

- **Web Audio Engine** — Procedurally generated music using the Web Audio API (chord pads, melody, bass, hi-hats, kick, and snare all synthesized in real time)
- **Full-screen Player** — Vinyl-spin album art, audio visualizer, progress scrubbing, and volume control
- **Mini Now-Playing Bar** — Persistent bottom bar with all playback controls
- **4 Pages** — Home, Discover, Artists, and Library — all routed client-side
- **Hero Carousel** — Auto-rotating featured tracks with manual dot navigation
- **Top Charts** — Songs ranked by play count
- **Genre Browser** — Filter the library by genre (Bollywood, Electronic, Synthwave, Pop)
- **Artist Profiles** — Click any artist to see their full song list
- **Search** — Live search across titles, artists, and genres
- **Shuffle & Repeat** — Full shuffle order + repeat off / all / one modes
- **Like / Queue** — Like songs and add them to queue
- **Dark / Light Theme** — Toggle with the moon icon in the header
- **Keyboard Shortcuts** — Space or K to play/pause, arrow keys to skip, M to mute, S to shuffle, R to repeat
- **Responsive** — Works on desktop and mobile with a collapsible sidebar

---

## 🚀 Getting Started

No build step needed. Just open `index.html` in your browser.

```bash
# Clone the repo
git clone https://github.com/your-username/soundwave-music-player.git

# Open in browser
cd soundwave-music-player
start index.html   # Windows
open index.html    # macOS
```

> **Note:** Some browsers block the Web Audio API on `file://` URLs. If you get no sound, serve it locally:
> ```bash
> npx serve .
> # or
> python -m http.server 8080
> ```

---

## 📁 Project Structure

```
soundwave-music-player/
├── index.html      # App shell, all pages, player overlay
├── style.css       # All styles — layout, components, animations
├── app.js          # Audio engine, routing, rendering, controls
├── hero.png        # Hero banner background
├── album1.png      # Neon Pulse — Synthwave Collective
├── album2.png      # Cosmic Drift — Nova Horizon
├── album3.png      # Golden Hour — Amber Waves
├── album4.png      # Cyber Rain — Ghost Protocol
├── album5.png      # Rose Quartz — Crystal Haze
├── bw1.png         # Kesariya — Arijit Singh
├── bw2.png         # Raataan Lambiyan — Jubin Nautiyal
├── bw3.png         # Tum Hi Ho — Arijit Singh
├── bw4.png         # Chaiyya Chaiyya — Sukhwinder Singh
└── bw5.png         # Kal Ho Naa Ho — Sonu Nigam
```

---

## 🎹 Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `Space` / `K` | Play / Pause |
| `→` | Next track |
| `←` | Previous track |
| `M` | Mute / Unmute |
| `S` | Toggle shuffle |
| `R` | Cycle repeat mode |
| `Escape` | Close full-screen player |

---

## 🛠 Tech Stack

- **HTML5** — Semantic markup, accessible ARIA labels
- **CSS3** — Custom properties, glassmorphism, keyframe animations, responsive grid
- **Vanilla JavaScript** — Web Audio API, client-side routing, DOM rendering
- **Google Fonts** — Inter (300–900)

---

## 📄 License

MIT — free to use, modify, and distribute.
