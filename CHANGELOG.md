# Changelog

All notable changes to the **Islamic Prayer Times Card** for Home Assistant are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.0] - 2026-12-08

### Added
- **Automatic Home Assistant Light/Dark Mode support**:
  - Reads `hass.themes.darkMode` (with `prefers-color-scheme: dark` fallback) so the card automatically switches when Home Assistant is set to **Theme mode: Auto**.
  - Added `overlay_style: auto` (now the default) alongside `dark` and `light`.
  - Added optional `backgrounds_dark` per-event background overrides. When omitted on a single custom image, dark mode keeps the main image and automatically switches the scrim, tiles, and text to dark mode.
- **Visual Editor presets & artwork picker**:
  - Added **Auto (Follow HA)** under *Readability Scrim Tone*.
  - Added **Auto Pack** preset to pair `/local/prayer-card/light/*.webp` with `/local/prayer-card/dark/*.webp` automatically.
  - Added one-click **Everyday Default Artwork** selector (`Classic Mosque`, `Courtyard Arch`, `Desert Oasis`, `Geometric`).
  - Added collapsible **Optional: Dark-Mode Background Overrides** drawer to keep the editor uncluttered.
- **3 new everyday default illustration pairs** (1000 × 500 px 2:1 WebP, Light & Dark Material Design 3 packs):
  - `default_arch.webp` (Courtyard Arch)
  - `default_desert.webp` (Desert Oasis)
  - `default_geometric.webp` (Geometric)

### Fixed
- Theme-native card background now respects `--ha-card-background` before falling back to `--card-background-color` for better compatibility with custom Home Assistant themes.
- Built-in special Islamic event SVG artwork (Ramadan, Eid, Hajj, Muharram) stays on dark scrim when `overlay_style: auto` is active so white text remains readable during daytime.

## [1.0.1] - 2026-12-04

### Fixed
- Prevented horizontal prayer tile labels (such as `MAGHRIB`) from truncating by refining tile horizontal padding, icon size, header gap, and label font size/letter-spacing.

### Changed
- Added English Horizontal, Arabic RTL Horizontal, and Vertical layout screenshots and Google AGY attribution to `README.md`.

## [1.0.0] - 2026-12-04

### Added
- Initial release of the **Islamic Prayer Times Card** for Home Assistant (HACS-ready).
- Horizontal (landscape) default layout and optional vertical list layout (`layout: horizontal | vertical`).
- Automatic entity detection for Home Assistant's built-in `islamic_prayer_times` integration with per-prayer entity overrides and optional Sunrise & Midnight toggles.
- Live `HH:MM:SS` / `HH:MM` countdown timer, active/next prayer highlighting, and inter-prayer progress bar.
- Native Hijri calendar (`Intl.DateTimeFormat` Umm al-Qura) with `-2` to `+2` day moon-sighting offset and automatic Islamic event detection (Ramadan, Eid al-Fitr, Hajj / Day of Arafah, Eid al-Adha, Islamic New Year / Ashura).
- Automatic Home Assistant language detection & full RTL layout/background mirroring (`en`, `ar`, `tr`, `ms`, `id`, `ur`, `fr`, `de`).
- Built-in lightweight SVG event artwork plus bundled Material Design 3 Light & Dark WebP background packs (`images/light/` and `images/dark/`).
- Full Visual UI Editor with live preview pills, scrim controls, font scaling, and compact mode.

[1.1.0]: https://github.com/wtmpx/ha-islamic-prayer-times-card/compare/v1.0.1...v1.1.0
[1.0.1]: https://github.com/wtmpx/ha-islamic-prayer-times-card/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/wtmpx/ha-islamic-prayer-times-card/releases/tag/v1.0.0
