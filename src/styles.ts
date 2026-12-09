import { css } from 'lit';

export const cardStyles = css`
  :host {
    display: block;
    width: 100%;
    height: 100%;
    container-type: inline-size;
    container-name: prayer-card;
    --ipt-radius: var(--ha-card-border-radius, 12px);
    --ipt-primary: var(--primary-color, #03a9f4);
    --ipt-card-bg: var(
      --ha-card-background,
      var(--card-background-color, #1c1c1c)
    );
    --ipt-font-scale: 1;
  }

  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  ha-card {
    position: relative;
    width: 100%;
    height: 100%;
    overflow: hidden;
    border-radius: var(--ipt-radius);
    background-color: var(--ipt-card-bg);
    color: var(--primary-text-color);
    transition: border-color 0.3s ease;
  }

  /* Dedicated background layer so RTL mode can mirror artwork cleanly without flipping text */
  .bg-layer {
    position: absolute;
    inset: 0;
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
    pointer-events: none;
    z-index: 0;
    transition: background-image 0.4s ease, transform 0.35s ease;
  }

  ha-card[dir='rtl'] .bg-layer {
    transform: scaleX(-1);
  }

  /* Scrim overlay for custom images and rich event artwork */
  .scrim {
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 1;
    transition: background 0.35s ease;
  }

  ha-card.has-media.scrim-dark {
    color: #ffffff;
    --ipt-text-primary: #ffffff;
    --ipt-text-secondary: rgba(255, 255, 255, 0.8);
    --ipt-text-muted: rgba(255, 255, 255, 0.6);
    --ipt-row-bg: rgba(12, 18, 32, 0.36);
    --ipt-row-border: rgba(255, 255, 255, 0.15);
    --ipt-row-active-bg: rgba(255, 255, 255, 0.2);
    --ipt-row-passed-opacity: 0.6;
    --ipt-progress-track: rgba(255, 255, 255, 0.22);
    --ipt-pill-bg: rgba(255, 255, 255, 0.15);
    --ipt-pill-border: rgba(255, 255, 255, 0.24);
  }

  ha-card.has-media.scrim-light {
    color: #111827;
    --ipt-text-primary: #111827;
    --ipt-text-secondary: rgba(17, 24, 39, 0.78);
    --ipt-text-muted: rgba(17, 24, 39, 0.58);
    --ipt-row-bg: rgba(255, 255, 255, 0.62);
    --ipt-row-border: rgba(17, 24, 39, 0.12);
    --ipt-row-active-bg: rgba(255, 255, 255, 0.86);
    --ipt-row-passed-opacity: 0.58;
    --ipt-progress-track: rgba(17, 24, 39, 0.18);
    --ipt-pill-bg: rgba(255, 255, 255, 0.76);
    --ipt-pill-border: rgba(17, 24, 39, 0.14);
  }

  ha-card.theme-native {
    color: var(--primary-text-color);
    --ipt-text-primary: var(--primary-text-color);
    --ipt-text-secondary: var(--secondary-text-color);
    --ipt-text-muted: var(--secondary-text-color);
    --ipt-row-bg: color-mix(in srgb, var(--primary-text-color) 5%, transparent);
    --ipt-row-border: var(--divider-color, rgba(127, 127, 127, 0.2));
    --ipt-row-active-bg: color-mix(in srgb, var(--ipt-primary) 14%, transparent);
    --ipt-row-passed-opacity: 0.56;
    --ipt-progress-track: var(--divider-color, rgba(127, 127, 127, 0.24));
    --ipt-pill-bg: color-mix(in srgb, var(--ipt-primary) 12%, transparent);
    --ipt-pill-border: color-mix(in srgb, var(--ipt-primary) 28%, transparent);
  }

  .card-content {
    position: relative;
    z-index: 2;
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
  }

  /* =========================================================
     HORIZONTAL (LANDSCAPE) LAYOUT — DEFAULT
     Compact proportions similar to energy-sky-card (~3:2)
     ========================================================= */
  ha-card.layout-horizontal .card-content {
    padding: 18px 20px 16px;
    gap: 14px;
    min-height: 205px;
    justify-content: space-between;
  }

  ha-card.layout-horizontal.compact .card-content {
    padding: 12px 14px 12px;
    gap: 10px;
    min-height: 168px;
  }

  ha-card.layout-horizontal.no-prayers .card-content {
    min-height: 0;
    justify-content: center;
  }

  ha-card.layout-horizontal.no-countdown .card-content {
    min-height: 0;
    justify-content: center;
  }

  .h-top {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 12px;
    min-width: 0;
  }

  .h-hero {
    display: flex;
    flex-direction: column;
    gap: 3px;
    min-width: 0;
    flex: 1 1 auto;
  }

  .h-hero.align-start {
    align-items: flex-start;
    text-align: start;
  }

  .h-hero.align-center {
    align-items: center;
    text-align: center;
  }

  .h-hero.align-center .h-countdown {
    align-self: center;
  }

  .h-hero.align-center .h-next-subtitle {
    justify-content: center;
  }

  .h-hero.align-end {
    align-items: flex-end;
    text-align: end;
  }

  .h-hero.align-end .h-countdown {
    align-self: flex-end;
  }

  .h-hero.align-end .h-next-subtitle {
    justify-content: flex-end;
  }

  .h-eyebrow {
    font-size: calc(
      clamp(0.76rem, 2.2cqi, 0.86rem) * var(--ipt-font-scale) *
        var(--ipt-fs-title, 1)
    );
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--ipt-accent, var(--ipt-primary));
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .h-countdown {
    font-size: calc(
      clamp(2.05rem, 8.2cqi, 3.2rem) * var(--ipt-font-scale) *
        var(--ipt-fs-countdown, 1)
    );
    font-weight: 300;
    line-height: 1.02;
    letter-spacing: -0.02em;
    font-variant-numeric: tabular-nums;
    direction: ltr;
    unicode-bidi: isolate;
    align-self: flex-start;
    white-space: nowrap;
    color: var(--ipt-text-primary);
  }

  ha-card.layout-horizontal.compact .h-countdown {
    font-size: calc(
      clamp(1.75rem, 7cqi, 2.5rem) * var(--ipt-font-scale) *
        var(--ipt-fs-countdown, 1)
    );
  }

  .h-next-subtitle {
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 4px 7px;
    margin-top: 3px;
    font-size: calc(
      clamp(1rem, 3.2cqi, 1.2rem) * var(--ipt-font-scale) *
        var(--ipt-fs-next-prayer, 1)
    );
    font-weight: 600;
    color: var(--ipt-text-primary);
  }

  .h-next-time {
    font-weight: 500;
    color: var(--ipt-text-secondary);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .h-meta {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    text-align: end;
    gap: 4px;
    min-width: 0;
    max-width: 52%;
    flex: 0 1 auto;
  }

  .h-meta.align-start,
  .h-meta.align-start .h-dates {
    align-items: flex-start;
    text-align: start;
  }

  .h-meta.align-center,
  .h-meta.align-center .h-dates {
    align-items: center;
    text-align: center;
  }

  .h-meta.align-end,
  .h-meta.align-end .h-dates {
    align-items: flex-end;
    text-align: end;
  }

  .h-top.only-meta .h-meta {
    max-width: 100%;
    flex: 1 1 auto;
  }

  .h-dates {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 3px;
    max-width: 100%;
    font-size: calc(clamp(0.82rem, 2.5cqi, 0.96rem) * var(--ipt-font-scale));
    line-height: 1.28;
    color: var(--ipt-text-secondary);
  }

  .h-dates .hijri-date,
  .h-dates .gregorian-date {
    max-width: 100%;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .h-dates .hijri-date {
    font-size: calc(
      clamp(0.82rem, 2.5cqi, 0.96rem) * var(--ipt-font-scale) *
        var(--ipt-fs-hijri-date, 1)
    );
  }

  .h-dates .gregorian-date {
    font-size: calc(
      clamp(0.82rem, 2.5cqi, 0.96rem) * var(--ipt-font-scale) *
        var(--ipt-fs-gregorian-date, 1)
    );
  }

  .h-divider-wrap {
    width: 100%;
  }

  .h-divider-line {
    height: 1px;
    width: 100%;
    background: var(--ipt-progress-track);
  }

  .h-progress-track {
    height: 3px;
    width: 100%;
    border-radius: 999px;
    background: var(--ipt-progress-track);
    overflow: hidden;
  }

  .h-progress-fill {
    height: 100%;
    border-radius: 999px;
    background: var(--ipt-accent, var(--ipt-primary));
    transition: width 0.8s linear;
  }

  /* Horizontal prayer strip — stays a clean single row across desktop & mobile */
  .prayer-strip {
    display: grid;
    grid-template-columns: repeat(var(--ipt-cols, 5), minmax(0, 1fr));
    gap: 8px;
    width: 100%;
  }

  ha-card.layout-horizontal.compact .prayer-strip {
    gap: 5px;
  }

  .prayer-tile {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    gap: 5px;
    padding: 10px 4px;
    border-radius: calc(var(--ipt-radius) * 0.72);
    background: var(--ipt-row-bg);
    border: 1px solid var(--ipt-row-border);
    min-width: 0;
    overflow: hidden;
    user-select: none;
    transition: background-color 0.2s ease, border-color 0.2s ease,
      opacity 0.2s ease;
  }

  ha-card.has-media .prayer-tile,
  ha-card.has-media .event-pill,
  ha-card.has-media .prayer-row {
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
  }

  ha-card.has-media .hero {
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
  }

  ha-card.layout-horizontal.compact .prayer-tile {
    padding: 7px 4px;
    gap: 3px;
  }

  .prayer-tile.passed {
    opacity: var(--ipt-row-passed-opacity);
  }

  .prayer-tile.current {
    opacity: 0.96;
    border-color: color-mix(
      in srgb,
      var(--ipt-accent, var(--ipt-primary)) 45%,
      transparent
    );
  }

  .prayer-tile.next {
    opacity: 1;
    background: var(--ipt-row-active-bg);
    border-color: var(--ipt-accent, var(--ipt-primary));
    box-shadow: 0 0 0 1px
      color-mix(in srgb, var(--ipt-accent, var(--ipt-primary)) 35%, transparent);
  }

  .tile-header {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 3px;
    max-width: 100%;
    color: var(--ipt-text-secondary);
  }

  .tile-header ha-icon {
    --mdc-icon-size: 14px;
    flex-shrink: 0;
  }

  .prayer-tile.next .tile-header,
  .prayer-tile.current .tile-header {
    color: var(--ipt-accent, var(--ipt-primary));
  }

  .tile-name {
    font-size: calc(
      clamp(0.66rem, 1.9cqi, 0.82rem) * var(--ipt-font-scale) *
        var(--ipt-fs-prayer-name, 1)
    );
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.015em;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 100%;
  }

  .tile-name.arabic {
    text-transform: none;
    letter-spacing: 0;
    font-size: calc(
      clamp(0.86rem, 2.6cqi, 1rem) * var(--ipt-font-scale) *
        var(--ipt-fs-prayer-name, 1)
    );
  }

  .tile-time {
    font-size: calc(
      clamp(0.88rem, 2.9cqi, 1.15rem) * var(--ipt-font-scale) *
        var(--ipt-fs-prayer-time, 1)
    );
    font-weight: 700;
    line-height: 1.15;
    font-variant-numeric: tabular-nums;
    color: var(--ipt-text-primary);
    white-space: nowrap;
    direction: ltr;
    unicode-bidi: isolate;
  }

  ha-card.layout-horizontal.compact .tile-time {
    font-size: calc(
      clamp(0.8rem, 2.6cqi, 1rem) * var(--ipt-font-scale) *
        var(--ipt-fs-prayer-time, 1)
    );
  }

  .tile-dot {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: var(--ipt-accent, var(--ipt-primary));
    position: absolute;
    top: 5px;
    inset-inline-end: 5px;
  }

  /* Optional Sunrise (left) & Midnight (right) footer bar beneath prayer boxes */
  .sun-night-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding-top: 2px;
    font-size: calc(
      clamp(0.76rem, 2.2cqi, 0.9rem) * var(--ipt-font-scale) *
        var(--ipt-fs-footer, 1)
    );
    color: var(--ipt-text-secondary);
  }

  .sun-night-item {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    min-width: 0;
    white-space: nowrap;
  }

  .sun-night-item.midnight {
    margin-inline-start: auto;
  }

  .sun-night-item ha-icon {
    --mdc-icon-size: 15px;
    color: var(--ipt-accent, var(--ipt-primary));
    flex-shrink: 0;
  }

  .sun-night-label {
    font-weight: 500;
    color: var(--ipt-text-secondary);
  }

  .sun-night-time {
    font-weight: 600;
    color: var(--ipt-text-primary);
    font-variant-numeric: tabular-nums;
    direction: ltr;
    unicode-bidi: isolate;
  }

  /* =========================================================
     VERTICAL (LIST) LAYOUT — OPTIONAL FLIP VIEW
     ========================================================= */
  ha-card.layout-vertical .card-content {
    padding: 16px;
    gap: 14px;
  }

  ha-card.layout-vertical.compact .card-content {
    padding: 12px;
    gap: 10px;
  }

  .header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 12px;
  }

  .header.align-center {
    justify-content: center;
    text-align: center;
  }

  .header.align-center .header-main,
  .header.align-center .title-row,
  .header.align-center .dates {
    align-items: center;
    justify-content: center;
  }

  .header.align-end {
    justify-content: flex-end;
    text-align: end;
  }

  .header.align-end .header-main,
  .header.align-end .title-row,
  .header.align-end .dates {
    align-items: flex-end;
    justify-content: flex-end;
  }

  .header-main {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
  }

  .title-row {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
  }

  .card-title {
    margin: 0;
    font-size: calc(1.2rem * var(--ipt-font-scale) * var(--ipt-fs-title, 1));
    font-weight: 600;
    line-height: 1.25;
    color: var(--ipt-text-primary);
    letter-spacing: 0.01em;
  }

  .event-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    max-width: 100%;
    padding: 3px 10px;
    border-radius: 999px;
    font-size: calc(
      clamp(0.74rem, 2.2cqi, 0.84rem) * var(--ipt-font-scale) *
        var(--ipt-fs-event-badge, 1)
    );
    font-weight: 600;
    letter-spacing: 0.02em;
    background: var(--ipt-pill-bg);
    border: 1px solid var(--ipt-pill-border);
    color: var(--ipt-accent, var(--ipt-primary));
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .event-pill ha-icon {
    --mdc-icon-size: 14px;
    flex-shrink: 0;
  }

  .preview-tag {
    font-size: 0.68rem;
    opacity: 0.78;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }

  .dates {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 8px;
    font-size: calc(0.94rem * var(--ipt-font-scale));
    line-height: 1.3;
    color: var(--ipt-text-secondary);
  }

  .dates .hijri-date {
    font-size: calc(
      0.94rem * var(--ipt-font-scale) * var(--ipt-fs-hijri-date, 1)
    );
  }

  .dates .gregorian-date {
    font-size: calc(
      0.94rem * var(--ipt-font-scale) * var(--ipt-fs-gregorian-date, 1)
    );
  }

  .hijri-date {
    font-weight: 600;
    color: var(--ipt-text-primary);
    opacity: 0.94;
  }

  .date-sep {
    opacity: 0.5;
  }

  /* Vertical Hero Countdown Banner */
  .hero {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 14px 16px;
    border-radius: calc(var(--ipt-radius) * 0.85);
    background: var(--ipt-row-bg);
    border: 1px solid var(--ipt-row-border);
  }

  ha-card.layout-vertical.compact .hero {
    padding: 10px 12px;
    gap: 8px;
  }

  .hero-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
  }

  .hero.align-center .hero-top {
    flex-direction: column;
    text-align: center;
    gap: 6px;
  }

  .hero.align-center .hero-next-info,
  .hero.align-center .hero-prayer-name,
  .hero.align-center .hero-countdown {
    align-items: center;
    justify-content: center;
    text-align: center;
  }

  .hero.align-end .hero-top {
    flex-direction: row-reverse;
  }

  .hero.align-end .hero-next-info {
    align-items: flex-end;
    text-align: end;
  }

  .hero.align-end .hero-prayer-name {
    justify-content: flex-end;
  }

  .hero.align-end .hero-countdown {
    text-align: start;
  }

  .hero-next-info {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .hero-eyebrow {
    font-size: calc(0.8rem * var(--ipt-font-scale) * var(--ipt-fs-title, 1));
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.07em;
    color: var(--ipt-accent, var(--ipt-primary));
  }

  .hero-prayer-name {
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 4px 8px;
    font-size: calc(
      clamp(1.25rem, 4.5cqi, 1.55rem) * var(--ipt-font-scale) *
        var(--ipt-fs-next-prayer, 1)
    );
    font-weight: 700;
    line-height: 1.2;
    color: var(--ipt-text-primary);
  }

  .hero-prayer-at {
    font-size: calc(
      0.98rem * var(--ipt-font-scale) * var(--ipt-fs-next-prayer, 1)
    );
    font-weight: 500;
    color: var(--ipt-text-secondary);
    font-variant-numeric: tabular-nums;
  }

  .hero-countdown {
    text-align: end;
    flex-shrink: 0;
  }

  .countdown-value {
    font-size: calc(
      clamp(1.55rem, 5.5cqi, 2rem) * var(--ipt-font-scale) *
        var(--ipt-fs-countdown, 1)
    );
    font-weight: 600;
    line-height: 1.08;
    letter-spacing: 0.01em;
    font-variant-numeric: tabular-nums;
    direction: ltr;
    unicode-bidi: isolate;
    color: var(--ipt-text-primary);
  }

  ha-card.layout-vertical.compact .countdown-value {
    font-size: calc(
      clamp(1.3rem, 4.5cqi, 1.6rem) * var(--ipt-font-scale) *
        var(--ipt-fs-countdown, 1)
    );
  }

  .countdown-caption {
    font-size: calc(0.78rem * var(--ipt-font-scale));
    color: var(--ipt-text-secondary);
    margin-top: 2px;
  }

  /* Vertical Progress Bar */
  .progress-wrap {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .progress-track {
    height: 5px;
    border-radius: 999px;
    background: var(--ipt-progress-track);
    overflow: hidden;
  }

  .progress-fill {
    height: 100%;
    border-radius: 999px;
    background: var(--ipt-accent, var(--ipt-primary));
    transition: width 0.8s linear;
  }

  .progress-labels {
    display: flex;
    justify-content: space-between;
    font-size: 0.68rem;
    color: var(--ipt-text-muted);
  }

  /* Vertical Prayer List */
  .prayer-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .prayer-row {
    display: grid;
    grid-template-columns: auto 1fr auto;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    border-radius: calc(var(--ipt-radius) * 0.7);
    background: var(--ipt-row-bg);
    border: 1px solid var(--ipt-row-border);
    user-select: none;
    transition: background-color 0.2s ease, border-color 0.2s ease,
      opacity 0.2s ease;
  }

  .prayer-row.no-icon {
    grid-template-columns: 1fr auto;
  }

  ha-card.layout-vertical.compact .prayer-row {
    padding: 7px 10px;
  }

  .prayer-row.passed {
    opacity: var(--ipt-row-passed-opacity);
  }

  .prayer-row.current {
    opacity: 0.96;
    border-color: color-mix(
      in srgb,
      var(--ipt-accent, var(--ipt-primary)) 45%,
      transparent
    );
  }

  .prayer-row.next {
    opacity: 1;
    background: var(--ipt-row-active-bg);
    border-color: var(--ipt-accent, var(--ipt-primary));
    box-shadow: 0 0 0 1px
      color-mix(in srgb, var(--ipt-accent, var(--ipt-primary)) 35%, transparent);
  }

  .prayer-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.08);
    color: var(--ipt-text-secondary);
  }

  .prayer-row.next .prayer-icon,
  .prayer-row.current .prayer-icon {
    color: var(--ipt-accent, var(--ipt-primary));
  }

  .prayer-icon ha-icon {
    --mdc-icon-size: 18px;
  }

  .prayer-name-wrap {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }

  .prayer-name {
    font-size: calc(
      1.04rem * var(--ipt-font-scale) * var(--ipt-fs-prayer-name, 1)
    );
    font-weight: 500;
    color: var(--ipt-text-primary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .prayer-row.next .prayer-name {
    font-weight: 700;
  }

  .prayer-status-badge {
    font-size: calc(0.7rem * var(--ipt-font-scale));
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    padding: 2px 7px;
    border-radius: 999px;
    background: var(--ipt-pill-bg);
    color: var(--ipt-accent, var(--ipt-primary));
    border: 1px solid var(--ipt-pill-border);
    white-space: nowrap;
  }

  .prayer-time {
    font-size: calc(
      1.08rem * var(--ipt-font-scale) * var(--ipt-fs-prayer-time, 1)
    );
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    color: var(--ipt-text-primary);
    white-space: nowrap;
    direction: ltr;
    unicode-bidi: isolate;
  }

  .prayer-row.next .prayer-time {
    font-weight: 700;
  }

  /* Empty / missing entities state */
  .empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 6px;
    padding: 18px 12px;
    border-radius: calc(var(--ipt-radius) * 0.75);
    background: var(--ipt-row-bg);
    border: 1px dashed var(--ipt-row-border);
    color: var(--ipt-text-secondary);
    font-size: 0.85rem;
  }

  .empty-state ha-icon {
    --mdc-icon-size: 28px;
    color: var(--ipt-accent, var(--ipt-primary));
  }

  /* =========================================================
     RESPONSIVE CONTAINER QUERIES (Adapts to actual card width
     on mobile phones, tablets, and narrow dashboard columns)
     ========================================================= */

  /* Standard mobile phones (~320px–440px card width):
     Keep the clean single horizontal row of 5 prayer tiles! */
  @container prayer-card (max-width: 440px) {
    ha-card.layout-horizontal .card-content {
      padding: 14px 12px 12px;
      gap: 10px;
      min-height: 175px;
    }

    .h-top {
      gap: 8px;
    }

    .prayer-strip {
      gap: 4px;
    }

    .prayer-tile {
      padding: 7px 2px;
      gap: 3px;
    }

    /* Stack icon cleanly above the prayer name so the label gets full tile width */
    .tile-header {
      flex-direction: column;
      gap: 2px;
    }

    .tile-header ha-icon {
      --mdc-icon-size: 15px;
    }

    .tile-name {
      letter-spacing: 0.01em;
    }

    .tile-time {
      font-size: calc(
        clamp(0.78rem, 2.6cqi, 0.98rem) * var(--ipt-font-scale) *
          var(--ipt-fs-prayer-time, 1)
      );
      letter-spacing: -0.02em;
    }

    .tile-dot {
      width: 4px;
      height: 4px;
      top: 4px;
      inset-inline-end: 4px;
    }
  }

  /* Ultra-narrow cards / half-width mobile grid cells (< 300px) */
  @container prayer-card (max-width: 300px) {
    .h-top {
      flex-direction: column;
      gap: 6px;
    }

    .h-meta,
    .h-dates {
      align-items: flex-start;
      text-align: start;
      max-width: 100%;
    }

    .prayer-strip {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 5px;
    }

    .hero-top,
    .hero.align-end .hero-top {
      flex-direction: column;
      align-items: flex-start;
      gap: 6px;
    }

    .hero.align-end .hero-next-info {
      align-items: flex-start;
      text-align: start;
    }

    .hero.align-end .hero-prayer-name {
      justify-content: flex-start;
    }

    .hero-countdown {
      text-align: start;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    ha-card,
    .bg-layer,
    .scrim,
    .h-progress-fill,
    .progress-fill,
    .prayer-tile,
    .prayer-row {
      transition: none;
    }
  }
`;
