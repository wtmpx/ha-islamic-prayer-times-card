# Islamic Prayer Times Card for Home Assistant

[![HACS Custom](https://img.shields.io/badge/HACS-Custom-41BDF5.svg)](https://github.com/hacs/integration)
[![GitHub Release](https://img.shields.io/github/v/release/wtmpx/ha-islamic-prayer-times-card)](https://github.com/wtmpx/ha-islamic-prayer-times-card/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

> **Note:** This card was created by **Google AGY (Google Antigravity)**.

A production-ready custom Home Assistant Lovelace card built with **TypeScript + Lit** featuring a sleek **horizontal landscape layout** (with a one-click toggle to flip to a vertical list), live countdown timer, progress bar, native Hijri calendar, automatic Islamic season/event themes, customizable event backgrounds, and a full Visual UI Editor.

---

## Screenshots

| Horizontal Layout (English) | Horizontal Layout (Arabic · RTL) |
| :---: | :---: |
| ![Horizontal English Light](images/screenshots/horizontal-en-light.png) | ![Horizontal Arabic RTL Light](images/screenshots/horizontal-ar-rtl-light.png) |

<p align="center">
  <strong>Vertical Layout</strong><br>
  <img src="images/screenshots/vertical-en-light.png" alt="Vertical English Light" width="460" />
</p>

---

## Features

- **Horizontal Landscape Layout (Default) + Vertical Flip Option**: Displays prayer times in a compact horizontal strip beneath a clean atmospheric hero countdown (similar in footprint to landscape dashboard cards like `energy-sky-card`), with a `layout: horizontal | vertical` option in both YAML and the Visual Editor.
- **Zero-Config Entity Auto-Detection**: Automatically maps sensors from Home Assistant's built-in **Islamic Prayer Times** (`islamic_prayer_times`) integration (`fajr_prayer`, `sunrise_time`, `dhuhr_prayer`, `asr_prayer`, `maghrib_prayer`, `isha_prayer`, and optional `midnight_time`), while letting you override any entity ID.
- **Live Countdown & Progress Bar**: Highlights the currently active and next upcoming prayer with a ticking `HH:MM:SS` or `HH:MM` countdown, sleek progress bar divider between prayers, and `12h`, `24h`, or automatic Home Assistant locale clock formatting.
- **Optional Sunrise & Midnight Toggles**: Only the **5 main obligatory prayers** (Fajr, Dhuhr, Asr, Maghrib, Isha) are shown in the card tiles by default; Sunrise and Islamic Midnight can be toggled on anytime.
- **Automatic Home Assistant Language & Full RTL Support**: Automatically follows your Home Assistant language (`language: auto`) with built-in translations for **English (`en`)**, **Arabic (`ar`)**, **Turkish (`tr`)**, **Malay (`ms`)**, **Indonesian (`id`)**, **Urdu (`ur`)**, **French (`fr`)**, and **German (`de`)** — plus native `Intl` Hijri month localization for other locales. Right-to-left languages (Arabic, Urdu, Persian, etc.) automatically flip the entire card layout to `dir="rtl"` and mirror the background artwork so the open sky stays behind the countdown.
- **Native Hijri Calendar & Moon-Sighting Offset**: Uses the browser's built-in `Intl.DateTimeFormat('en-u-ca-islamic-umalqura')` API (zero external calendar libraries) with localized Hijri month names and a configurable `hijri_offset` (`-2` to `+2` days).
- **Automatic Islamic Event Detection & Themes**: Detects 5 key Islamic seasons/events from the Hijri date, displays a subtle header event pill, and switches the card artwork automatically:
  | Event Key | Hijri Dates | Header Badge |
  | :--- | :--- | :--- |
  | `ramadan` | 1–30 Ramadan | Ramadan Mubarak |
  | `eid_al_fitr` | 1–3 Shawwal | Eid al-Fitr |
  | `hajj` | 1–9 Dhu al-Hijjah | Days of Hajj / Day of Arafah (9th) |
  | `eid_al_adha` | 10–13 Dhu al-Hijjah | Eid al-Adha |
  | `islamic_new_year` | 1–10 Muharram | Islamic New Year / Muharram & Ashura / Day of Ashura (10th) |
  | `default` | All other days | *(No badge — theme-native by default)* |
- **Built-in SVG Artwork + Custom Photo/Gradient Backgrounds**: Ships with lightweight inline SVG artwork for all 5 Islamic events plus a Home Assistant theme-native everyday look (`--ha-card-border-radius`, `--primary-color`, `--card-background-color`). Assign your own image URLs or CSS gradients per event, layered behind a configurable dark/light gradient scrim (`overlay_opacity`) and glassmorphism prayer tiles.
- **Full Visual UI Editor**: Configure layout orientation, toggles, `hijri_offset`, `preview_event` dropdown, custom background paths, and entity overrides directly in the Home Assistant UI without writing YAML.

---

## Prerequisites

Install Home Assistant's built-in **Islamic Prayer Times** integration:

1. Go to **Settings → Devices & Services → Add Integration**.
2. Search for **Islamic Prayer Times** and complete setup.

*(Alternatively, you can map any custom `sensor.*` entities providing ISO-8601 timestamps or `HH:MM` times in the card configuration.)*

---

## Installation

### Option 1: HACS (Recommended)

[![Open your Home Assistant instance and open a repository inside the Home Assistant Community Store.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=wtmpx&repository=ha-islamic-prayer-times-card&category=plugin)

Or add it manually in HACS:

1. Open **HACS** in Home Assistant.
2. Click the three dots (**⋮**) in the top-right corner and select **Custom repositories**.
3. Add `https://github.com/wtmpx/ha-islamic-prayer-times-card` and choose category **Dashboard** (or **Lovelace**).
4. Search for **Islamic Prayer Times Card** in HACS and click **Download**.
5. Reload your browser when prompted.

### Option 2: Manual Installation

1. Download `islamic-prayer-times-card.js` from the [latest release](https://github.com/wtmpx/ha-islamic-prayer-times-card/releases/latest) (or build it locally with `pnpm build`).
2. Copy `islamic-prayer-times-card.js` to your Home Assistant `config/www/` directory.
3. Add the resource in Home Assistant under **Settings → Dashboards → (⋮) Resources**:
   - **URL**: `/local/islamic-prayer-times-card.js`
   - **Resource type**: `JavaScript Module`

---

## Quick Start

### Visual Editor (No YAML Required)

1. Edit any Home Assistant dashboard and click **+ Add Card**.
2. Search for **Islamic Prayer Times Card** — it loads immediately in the horizontal layout with working defaults.
3. Use the visual editor to flip between **Horizontal (Landscape)** and **Vertical (List)**, toggle Sunrise/Midnight/Arabic names, adjust `hijri_offset`, preview any Islamic event via the **Preview Islamic Event Theme** dropdown, or paste custom background URLs.

### Minimal YAML Configuration

```yaml
type: custom:islamic-prayer-times-card
```

### Full YAML Configuration Example

```yaml
type: custom:islamic-prayer-times-card
title: Prayer Times
layout: horizontal # horizontal (default) | vertical
show_sunrise: false # optional (only the 5 main prayers are shown by default)
show_midnight: false # optional
show_header: true
show_hijri_date: true
show_gregorian_date: true
show_progress_bar: true
time_format: auto # auto | 12h | 24h
countdown_format: hh:mm:ss # hh:mm:ss | hh:mm
language: auto # auto (follows HA) | en | ar | tr | ms | id | ur | fr | de
hijri_offset: 0 # -2 to +2 days
preview_event: auto # auto | default | ramadan | eid_al_fitr | hajj | eid_al_adha | islamic_new_year
overlay_opacity: 0.30 # 0.0 to 1.0 (0.25–0.35 recommended for the bundled Material Design packs)
overlay_style: auto # auto (follows HA light/dark) | dark | light
font_scale: 1 # 0.8 to 1.4 (font size multiplier)
compact: false

# Optional: Custom image URLs or CSS gradients for each Islamic event
# Copy `images/light/` and `images/dark/` into `config/www/prayer-card/`
# For automatic light/dark switching, put light paths in `backgrounds` and dark paths in `backgrounds_dark`
backgrounds:
  default: /local/prayer-card/light/default.webp # or default_arch.webp | default_desert.webp | default_geometric.webp
  ramadan: /local/prayer-card/light/ramadan.webp
  eid_al_fitr: /local/prayer-card/light/eid_al_fitr.webp
  hajj: /local/prayer-card/light/hajj.webp
  eid_al_adha: /local/prayer-card/light/eid_al_adha.webp
  islamic_new_year: /local/prayer-card/light/islamic_new_year.webp

# Optional: Dark-mode background overrides (only needed if you want different images in HA Dark Mode;
# if omitted, `overlay_style: auto` reuses `backgrounds` with a dark scrim and white text)
backgrounds_dark:
  default: /local/prayer-card/dark/default.webp
  ramadan: /local/prayer-card/dark/ramadan.webp
  eid_al_fitr: /local/prayer-card/dark/eid_al_fitr.webp
  hajj: /local/prayer-card/dark/hajj.webp
  eid_al_adha: /local/prayer-card/dark/eid_al_adha.webp
  islamic_new_year: /local/prayer-card/dark/islamic_new_year.webp

# Optional: Override any auto-detected entity ID
entities:
  fajr: sensor.islamic_prayer_times_fajr_prayer
  sunrise: sensor.islamic_prayer_times_sunrise_time
  dhuhr: sensor.islamic_prayer_times_dhuhr_prayer
  asr: sensor.islamic_prayer_times_asr_prayer
  maghrib: sensor.islamic_prayer_times_maghrib_prayer
  isha: sensor.islamic_prayer_times_isha_prayer
  midnight: sensor.islamic_prayer_times_midnight_time
```

---

## Configuration Options

| Option | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `type` | `string` | **Required** | `custom:islamic-prayer-times-card` |
| `title` | `string` | *(none)* | Optional card heading shown in the header. |
| `layout` | `string` | `horizontal` | Card orientation: `horizontal` (compact landscape) or `vertical` (stacked list). |
| `entities` | `object` | *(auto)* | Optional map of entity ID overrides (`fajr`, `sunrise`, `dhuhr`, `asr`, `maghrib`, `isha`, `midnight`). |
| `show_sunrise` | `boolean` | `false` | Optional toggle to include the Sunrise tile/row alongside the 5 main prayers. |
| `show_midnight` | `boolean` | `false` | Optional toggle to include the Islamic Midnight tile/row alongside the 5 main prayers. |
| `show_header` | `boolean` | `true` | Show or hide the Hijri/Gregorian dates and event badge. |
| `show_hijri_date` | `boolean` | `true` | Display the Hijri date in the header. |
| `show_gregorian_date` | `boolean` | `true` | Display the Gregorian date alongside the Hijri date. |
| `show_progress_bar` | `boolean` | `true` | Show elapsed progress bar between the current and next prayer. |
| `time_format` | `string` | `auto` | Clock format: `auto` (HA locale), `12h`, or `24h`. |
| `countdown_format` | `string` | `hh:mm:ss` | Live countdown timer format: `hh:mm:ss` or `hh:mm`. |
| `language` | `string` | `auto` | UI, prayer, Hijri month & event language (`auto` follows Home Assistant, or `en`, `ar`, `tr`, `ms`, `id`, `ur`, `fr`, `de`). Automatically enables full RTL mirroring for Arabic/Urdu/RTL locales. |
| `use_arabic_names` | `boolean` | `false` | Legacy shorthand for `language: ar` (kept for backwards compatibility). |
| `hijri_offset` | `number` | `0` | Shift the calculated Hijri date by `-2` to `+2` days for local moon sightings. |
| `preview_event` | `string` | `auto` | Preview any event theme at any time: `auto`, `default`, `ramadan`, `eid_al_fitr`, `hajj`, `eid_al_adha`, `islamic_new_year`. |
| `overlay_opacity` | `number` | `0.55` | Opacity (`0`–`1`) of the readability scrim layered over event/custom backgrounds. |
| `overlay_style` | `string` | `auto` | Scrim tone: `auto` (follows Home Assistant Light/Dark mode), `dark` (dark gradient with white text), or `light` (light gradient with dark text). |
| `font_scale` | `number` | `1` | Font size multiplier (`0.8`–`1.4`, step `0.05`) scaling all text proportionally. |
| `backgrounds` | `object` | `{}` | Custom image URL or CSS gradient per event key (`default`, `ramadan`, `eid_al_fitr`, `hajj`, `eid_al_adha`, `islamic_new_year`). |
| `backgrounds_dark` | `object` | `{}` | Optional dark-mode image URL or CSS gradient overrides used when Home Assistant is in Dark Mode (falls back to `backgrounds` with a dark scrim when omitted). |
| `compact` | `boolean` | `false` | Reduced padding and tighter spacing for compact dashboards. |

---

## Included Material Design Event Background Packs (Dark & Light)

This repository includes **two matching sets** of **9 custom Google Material Design 3** flat-layered illustrations — one tailored for **Dark Mode** ([`images/dark/`](images/dark/)) and one tailored for **Light / White Mode** ([`images/light/`](images/light/)) — all pre-optimized to **1000 × 500 px (2:1) WebP** with an uncluttered left sky for the horizontal countdown layout (including **4 everyday default styles** + **5 Islamic events**):

| Event / Style Key | Dark Theme (`images/dark/`) | Light Theme (`images/light/`) |
| :--- | :---: | :---: |
| **`default`** (Classic Mosque) | ![Default Dark](images/dark/default.webp) | ![Default Light](images/light/default.webp) |
| **`default_arch`** (Courtyard Arch) | ![Courtyard Arch Dark](images/dark/default_arch.webp) | ![Courtyard Arch Light](images/light/default_arch.webp) |
| **`default_desert`** (Desert Oasis) | ![Desert Oasis Dark](images/dark/default_desert.webp) | ![Desert Oasis Light](images/light/default_desert.webp) |
| **`default_geometric`** (Geometric) | ![Geometric Dark](images/dark/default_geometric.webp) | ![Geometric Light](images/light/default_geometric.webp) |
| **`ramadan`** (1–30 Ramadan) | ![Ramadan Dark](images/dark/ramadan.webp) | ![Ramadan Light](images/light/ramadan.webp) |
| **`eid_al_fitr`** (1–3 Shawwal) | ![Eid al-Fitr Dark](images/dark/eid_al_fitr.webp) | ![Eid al-Fitr Light](images/light/eid_al_fitr.webp) |
| **`hajj`** (1–9 Dhu al-Hijjah) | ![Hajj Dark](images/dark/hajj.webp) | ![Hajj Light](images/light/hajj.webp) |
| **`eid_al_adha`** (10–13 Dhu al-Hijjah) | ![Eid al-Adha Dark](images/dark/eid_al_adha.webp) | ![Eid al-Adha Light](images/light/eid_al_adha.webp) |
| **`islamic_new_year`** (1–10 Muharram) | ![Islamic New Year Dark](images/dark/islamic_new_year.webp) | ![Islamic New Year Light](images/light/islamic_new_year.webp) |

### Using the Included Backgrounds

- **For Home Assistant Auto Theme (Recommended)**: Copy both `images/light/` and `images/dark/` to `config/www/prayer-card/` and click **Auto Pack** in the Visual Editor (and pick any of the 4 everyday styles under **Everyday Default Artwork**). The card automatically swaps images, scrim, and text tone when Home Assistant switches between Light and Dark mode.
- **For Home Assistant Dark Theme only**: Copy `images/dark/` to `config/www/prayer-card/dark/`, select **Dark Pack** (`overlay_style: dark`, `overlay_opacity: 0.30`–`0.45`).
- **For Home Assistant Light / White Theme only**: Copy `images/light/` to `config/www/prayer-card/light/`, select **Light Pack** (`overlay_style: light`, `overlay_opacity: 0.20`–`0.35`).

### Bring Your Own Custom Images

- **Recommended dimensions**: `1000 × 500 px` (**2:1 aspect ratio**) or `900 × 600 px` (**3:2**).
- **Recommended format**: **WebP** (target `< 120 KB` per image).
- **Composition tip**: Choose wide landscape artwork with a calmer upper-left sky so the hero countdown stays legible with `overlay_opacity: 0.45–0.60`.
- **Free Stock Inspiration**: [Mosque at Night](https://unsplash.com/s/photos/mosque-at-night) · [Ramadan Lantern](https://unsplash.com/s/photos/ramadan-lantern) · [Eid Mubarak](https://unsplash.com/s/photos/eid-mubarak) · [Mecca Kaaba](https://unsplash.com/s/photos/mecca-kaaba) · [Medina Mosque](https://unsplash.com/s/photos/medina-mosque) · [Crescent Moon Night Sky](https://unsplash.com/s/photos/crescent-moon-night-sky)

---

## Development

```bash
# Install dependencies
pnpm install

# Type-check TypeScript
pnpm typecheck

# Run unit tests
pnpm test

# Build single ES module bundle -> dist/islamic-prayer-times-card.js
pnpm build

# Watch mode during development
pnpm watch
```

---

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for the full release history.

---

## License

MIT License — see [LICENSE](LICENSE) for details.
