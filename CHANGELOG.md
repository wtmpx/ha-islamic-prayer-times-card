# Changelog

All notable changes to the **Islamic Prayer Times Card** for Home Assistant are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.2.1] - 2026-12-15

### Added
- Added custom brand icon assets (`brand/icon.png` 256×256 and `brand/icon@2x.png` 512×512) and centered icon header in `README.md`.

### Changed
- Updated HACS / Marketplace installation instructions for the default repository catalog.

### Fixed
- Pruned empty `theme.backgrounds` and `theme.backgrounds_dark` objects from generated YAML when resetting back to built-in artwork in the Visual Editor.

## [1.2.0] - 2026-12-09

### Added
- **Structured `sections:` & `theme:` configuration**:
  - Reorganized card configuration into `sections.header`, `sections.countdown`, `sections.prayers`, `sections.footer`, and `theme` while keeping legacy flat `v1.0.x`/`v1.1.0` YAML keys fully supported with lossless Visual Editor migration.
  - Added independent section enable/disable switches, allowing **Next Prayer Only** mode when `sections.prayers.enabled: false`.
  - Added a dedicated **Sunrise & Midnight Footer** bar (`sections.footer`) beneath the 5 obligatory prayers (Sunrise on start, Midnight on end) with independent toggles, icon toggle, and font size control.
  - Added text alignment controls (`start` / `center` / `end`) for Header and Countdown sections.
  - Added per-element percentage font size overrides (`60%–180%`, default `100%`) across all card sections.
- **Redesigned Visual Editor**:
  - Unified accordion sections with inline enable/disable switches, live summaries, alignment pills, and collapsible element font size sliders.
- **Documentation**:
  - Added 3 new screenshots to `README.md` showcasing the Arabic RTL Sunrise & Midnight footer, Next Prayer Only mode, and theme-native Vertical layout.

### Changed
- **Battery-friendly `HH:MM` countdown**: Updated countdown rendering to `HH:MM` synced to minute boundaries and paused automatically while the browser tab is hidden.
- **Performance optimizations**: Added targeted `shouldUpdate()` entity/theme checks, cached `Intl.DateTimeFormat` formatters, and `WeakMap`-cached sensor entity lookups.
- Main prayer strip and vertical list now focus on the 5 obligatory prayers (`Fajr`, `Dhuhr`, `Asr`, `Maghrib`, `Isha`), with optional Sunrise & Midnight moved to the footer bar.

### Fixed
- Applied `hijri_offset` consistently when formatting Hijri month names via `Intl` for additional Home Assistant locales.
- Made midnight/next-day prayer time calculations DST-safe using local calendar day shifting.
- Hardened custom background URL/gradient sanitization against unsafe schemes and CSS breakouts.
- Fixed Visual Editor keyboard accessibility on section switches, space handling in title/gradient inputs, vertical `align-end` text alignment, and horizontal title visibility when `sections.header.enabled` is `false`.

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

[1.2.0]: https://github.com/wtmpx/ha-islamic-prayer-times-card/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/wtmpx/ha-islamic-prayer-times-card/compare/v1.0.1...v1.1.0
[1.0.1]: https://github.com/wtmpx/ha-islamic-prayer-times-card/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/wtmpx/ha-islamic-prayer-times-card/releases/tag/v1.0.0
