# 🖼️ Museum Frame

**Turn your Samsung TV into a museum wall.** Museum Frame is a free, standalone art-gallery app for Samsung Tizen TVs. It shows public-domain masterpieces in elegant gallery frames and mats, with a museum plaque, an optional clock, and a slideshow — no computer, server, or subscription needed once it's installed.

<p align="center">
  <img src="docs/preview-art.png" alt="Museum Frame showing Hokusai's Fine Wind, Clear Morning with a gallery mat and museum plaque" width="860">
</p>
<p align="center">
  <img src="docs/preview-dark.png" alt="Museum Frame in Dark Mode: Seurat's La Grande Jatte in a dark wood frame on a pure black surround" width="860">
</p>
<p align="center">
  <img src="docs/preview-hud.png" alt="Museum Frame menu with mat, brightness, interval, collection, plaque, clock and warm tone controls" width="860">
</p>

## ✨ Features

- **52 curated masterpieces** from museum open-access collections, downloaded directly by the TV from the internet.
- **Discover More (Live):** pulls fresh public-domain and CC0 artworks from Wikimedia Commons on demand (only files marked public domain / CC0 are used).
- **5 mats & frames:** Classic Gallery, Warm Linen, Dark Museum, Modern Thin, and Full Bleed.
- **Brightness control** from 100% down to 40% for a soft, matte Art Mode look.
- **Warm tone** overlay for a cozy evening feel.
- **Dark Mode (Off / On):** turns the white/cream mat and background around the paintings into deep matte black (#000000), with low-glare dark frames and bevels, for minimal light in a dark room. Works with every mat & frame style; the painting itself stays untouched. The plaque and clock switch to a low-glare dark style too. Saved on the TV.
- **Slideshow timer:** 1 min, 5 min, 15 min, 30 min, 1 hour, or Off, with smooth crossfades. Pause/resume anytime.
- **Collections:** All Masterpieces, Impressionism, Landscapes, Classics, Japanese Prints, Discover More (Live); shuffle or in order.
- **Museum plaque** (Off / On Change for 6 s / Always Subtle) and a **subtle corner clock**.
- **Remembers your settings** on the TV and keeps the screen awake while the app is open.
- **Fully standalone:** after installation the TV needs only internet access — no PC or phone has to stay on.

## 📺 Compatibility

| | |
|---|---|
| **Minimum platform** | Samsung **Tizen 5.0** (`required_version="5.0"` in `config.xml`) |
| **Model years** | **2019 and newer** Samsung Smart TVs (Tizen 5.0, 5.5, 6.0, 6.5, 7.0, 8.0, 9.0, 10.0) |
| **Tested on** | Samsung 65" Mini LED, model UA65M80HAUXSA, **Tizen 10.0** (2026) |

Why Tizen 5.0 / 2019:

- The app declares `required_version="5.0"`, so TVs older than Tizen 5.0 will refuse to install it.
- The code is deliberately written in plain ES5-style JavaScript (`var`, `function`; no `async`/`await`, optional chaining, nullish coalescing, arrow functions, classes or template literals). It uses `fetch`, `Promise`, `localStorage` and `classList`, all supported on Tizen 5.0 (Chromium M63).
- The CSS uses prefixed flexbox, gradients, `object-fit`, `mix-blend-mode` and `-webkit-line-clamp`, which Samsung lists as supported from Tizen 3.0–5.0. It does **not** use CSS variables, grid, or `backdrop-filter`.

Caveats:

- 2019–2025 models meet the requirements on paper but have **not been tested**; only Tizen 10.0 has been tried on real hardware. Bug reports are welcome.
- 2015–2018 Samsung Tizen TVs (Tizen 2.3–4.0) are **not supported** as packaged.
- Non-Tizen Samsung TVs and other brands are not supported.
- The TV needs internet access to load the artwork.

## 📲 Install with Apps2Samsung

[Apps2Samsung](https://github.com/Apps2Samsung/Apps2Samsung) is a free installer for Windows, macOS, Linux and phones.

### 1. Prepare the TV (Developer Mode)

1. On the TV, press **Home → Apps**. On Tizen 10, scroll down to **App Settings** first.
2. Enter **1 2 3 4 5** (use the **123** button on remotes without number keys).
3. Turn **Developer Mode** on.
4. In **Host PC IP**, enter the local IP address of the computer or phone running Apps2Samsung, then press **OK**.
5. Restart the TV fully: hold the **Power** button on the remote until the Samsung logo appears, or unplug the TV for 30 seconds.

> ⚠️ **Arabic, Hebrew and other right-to-left TV menus:** some RTL TVs save the Host PC IP **backwards**. For example, if you type `192.168.1.20`, the TV may store `20.1.168.192`, and the install will fail. If that happens, turn Developer Mode off and on again and type the four numbers **in reverse order** (rightmost number first), so the TV ends up storing the correct address. Apps2Samsung also has **Settings → Language → "Reverse IP (for Arabic/Hebrew)"**.

### 2a. Add this repository as a source (recommended — easy updates)

1. Open Apps2Samsung and select your TV.
2. Go to **Settings → Installing → Your sources** and add:
   `https://github.com/azizinsaudi/museum-frame-tv`
3. Go back to the **Install** tab and refresh the catalog. **Museum Frame** appears there; select it and install.
4. If asked, sign in with your Samsung account once so Apps2Samsung can create the signing certificate for your TV.

### 2b. Or install the `MuseumFrame.wgt` file directly

1. Download **`MuseumFrame.wgt`** from the [latest release](https://github.com/azizinsaudi/museum-frame-tv/releases/latest).
2. In Apps2Samsung, on the **Install** tab choose **Install a file…** and pick `MuseumFrame.wgt`.
3. Install, then launch **Museum Frame** from the TV's Apps list.

## 🎮 Remote controls

| Button | While viewing art | In the menu |
|---|---|---|
| **◀ Left** | Previous artwork | Move to previous menu item |
| **▶ Right** | Next artwork | Move to next menu item |
| **▲ Up** | Next mat & frame | Adjust the selected item (previous value) |
| **▼ Down** | Dim brightness (cycles 100% → 40%) | Adjust the selected item (next value) |
| **OK / Enter** | Open the menu | Select / change the focused item |
| **Play/Pause** | Pause or resume the slideshow | Pause or resume the slideshow |
| **Info** | Show or hide the museum plaque | — |
| **Back / Return** | Exit the app | Close the menu |

The menu offers: Previous / Pause / Next, **Mat & Frame**, **Brightness**, **Interval**, **Collection**, **Order** (Shuffle / In Order), **Plaque**, **Clock**, **Dark Mode**, **Warm Tone**, and **Discover → Fetch Fresh**. It closes by itself after 8 seconds of inactivity.

## 🏛️ Art credits

All artworks are **public domain** or **CC0**. Museum Frame is not affiliated with or endorsed by any museum. Thanks to these open-access collections:

- [The Metropolitan Museum of Art — Open Access (CC0)](https://www.metmuseum.org/hubs/open-access)
- [Wikimedia Commons](https://commons.wikimedia.org/) — source of the Art Institute of Chicago, Musée d'Orsay and other reproductions, and of the live Discover More collection
- [Art Institute of Chicago — Open Access](https://www.artic.edu/open-access)
- [Musée d'Orsay](https://www.musee-orsay.fr/)
- [National Gallery of Art — Open Access](https://www.nga.gov/open-access-images.html)

## 🛠️ Build from source

```bash
git clone https://github.com/azizinsaudi/museum-frame-tv.git
cd museum-frame-tv
./build.sh          # creates MuseumFrame.wgt
```

`src/` contains the app: `config.xml`, `index.html`, `icon.png`, `css/style.css`, `js/app.js` and `js/catalog.js`. A `.wgt` is simply a zip of `src/` with `config.xml` at the root. To install on a TV, the package must be signed with a certificate for that TV (Apps2Samsung does this for you).

| File | Purpose |
|---|---|
| `src/config.xml` | Tizen app manifest (ID `MsmFrm0001.MuseumFrame`, version 1.0.0) |
| `src/js/app.js` | Slideshow, frames, menu and remote-control logic |
| `src/js/catalog.js` | Curated artwork catalog |
| `build.sh` | Packages `src/` into `MuseumFrame.wgt` |

## 📄 License

Code is released under the [MIT License](LICENSE). The artworks are public domain / CC0 and belong to their respective collections.
