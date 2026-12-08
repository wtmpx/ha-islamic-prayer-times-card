import { LitElement, html, nothing } from 'lit';
import { property, state } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import { classMap } from 'lit/directives/class-map.js';
import {
  CARD_TAG,
  CARD_VERSION,
  DEFAULT_CONFIG,
  EDITOR_TAG,
} from './const.js';
import './editor.js';
import { cardStyles } from './styles.js';
import {
  HomeAssistant,
  IslamicEventId,
  IslamicEventInfo,
  IslamicPrayerTimesCardConfig,
  LovelaceCardEditor,
  PrayerScheduleSummary,
} from './types.js';
import {
  clampFontScale,
  clampOverlayOpacity,
  isHassDarkMode,
  resolveEventBackground,
} from './utils/backgrounds.js';
import {
  detectIslamicEvent,
  formatGregorianDate,
  formatHijriDate,
  getHijriDate,
} from './utils/hijri.js';
import {
  getLocalizedEventLabel,
  ResolvedLanguage,
  resolveLanguage,
} from './utils/i18n.js';
import {
  computePrayerSchedule,
  formatCountdown,
  formatPrayerTime,
} from './utils/prayer-times.js';

const EVENT_ICONS: Record<IslamicEventId, string> = {
  default: 'mdi:mosque',
  ramadan: 'mdi:moon-waning-crescent',
  eid_al_fitr: 'mdi:star-crescent',
  hajj: 'mdi:compass-rose',
  eid_al_adha: 'mdi:star-four-points',
  islamic_new_year: 'mdi:moon-new',
};

export class IslamicPrayerTimesCard extends LitElement {
  @property({ attribute: false }) public hass?: HomeAssistant;
  @state() private _config: IslamicPrayerTimesCardConfig = { ...DEFAULT_CONFIG };
  @state() private _now: Date = new Date();

  private _timerId?: number;
  private _darkMediaQuery?: MediaQueryList;
  private _handleMediaChange = (): void => {
    this.requestUpdate();
  };

  static styles = cardStyles;

  public static getConfigElement(): LovelaceCardEditor {
    return document.createElement(EDITOR_TAG) as LovelaceCardEditor;
  }

  public static getStubConfig(): IslamicPrayerTimesCardConfig {
    return {
      type: `custom:${CARD_TAG}`,
      layout: 'horizontal',
      language: 'auto',
      show_sunrise: false,
      show_midnight: false,
      time_format: 'auto',
      countdown_format: 'hh:mm:ss',
      hijri_offset: 0,
      preview_event: 'auto',
      overlay_opacity: 0.55,
      overlay_style: 'auto',
    };
  }

  public setConfig(config: IslamicPrayerTimesCardConfig): void {
    if (!config) {
      throw new Error('Invalid Islamic Prayer Times Card configuration');
    }

    this._config = {
      ...DEFAULT_CONFIG,
      ...config,
      entities: { ...(config.entities ?? {}) },
      backgrounds: { ...(config.backgrounds ?? {}) },
      backgrounds_dark: { ...(config.backgrounds_dark ?? {}) },
    };
  }

  public getCardSize(): number {
    const layout = this._config.layout ?? 'horizontal';
    if (layout === 'horizontal') {
      return this._config.compact ? 3 : 4;
    }

    let rows = 5;
    if (this._config.show_sunrise ?? false) rows += 1;
    if (this._config.show_midnight ?? false) rows += 1;
    const base = this._config.compact ? 4 : 5;
    return base + Math.ceil(rows / 3);
  }

  public getGridOptions(): {
    columns: number;
    min_columns: number;
    rows: number | 'auto';
    min_rows?: number;
  } {
    const layout = this._config.layout ?? 'horizontal';
    if (layout === 'horizontal') {
      return {
        columns: 12,
        min_columns: 6,
        rows: 'auto',
        min_rows: this._config.compact ? 3 : 4,
      };
    }

    return {
      columns: 12,
      min_columns: 6,
      rows: 'auto',
    };
  }

  public connectedCallback(): void {
    super.connectedCallback();
    this._now = new Date();
    this._startTimer();
    if (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function'
    ) {
      this._darkMediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      this._darkMediaQuery.addEventListener?.('change', this._handleMediaChange);
    }
  }

  public disconnectedCallback(): void {
    super.disconnectedCallback();
    this._stopTimer();
    this._darkMediaQuery?.removeEventListener?.(
      'change',
      this._handleMediaChange
    );
    this._darkMediaQuery = undefined;
  }

  private _startTimer(): void {
    this._stopTimer();
    this._timerId = window.setInterval(() => {
      this._now = new Date();
    }, 1000);
  }

  private _stopTimer(): void {
    if (this._timerId !== undefined) {
      window.clearInterval(this._timerId);
      this._timerId = undefined;
    }
  }

  private _buildScrimBackground(
    opacity: number,
    style: 'dark' | 'light'
  ): string {
    const topAlpha = Math.max(0, Math.min(1, opacity * 0.85));
    const midAlpha = Math.max(0, Math.min(1, opacity));
    const botAlpha = Math.max(0, Math.min(1, opacity * 1.15));

    if (style === 'light') {
      return `linear-gradient(180deg, rgba(255,255,255,${topAlpha.toFixed(
        2
      )}) 0%, rgba(248,250,252,${midAlpha.toFixed(
        2
      )}) 55%, rgba(241,245,249,${botAlpha.toFixed(2)}) 100%)`;
    }

    return `linear-gradient(180deg, rgba(8,12,24,${topAlpha.toFixed(
      2
    )}) 0%, rgba(10,14,26,${midAlpha.toFixed(
      2
    )}) 55%, rgba(6,9,18,${botAlpha.toFixed(2)}) 100%)`;
  }

  private _renderEventPill(
    eventInfo: IslamicEventInfo,
    lang: ResolvedLanguage
  ) {
    if (!eventInfo.isSpecial) {
      return nothing;
    }
    const eventLabel = getLocalizedEventLabel(
      eventInfo.id,
      eventInfo.variant,
      lang.translations
    );
    return html`
      <span class="event-pill">
        <ha-icon .icon=${EVENT_ICONS[eventInfo.id]}></ha-icon>
        <span>${eventLabel}</span>
        ${eventInfo.isPreview
          ? html`<span class="preview-tag"
              >${lang.translations.ui.previewBadge}</span
            >`
          : nothing}
      </span>
    `;
  }

  private _renderEmptyState(lang: ResolvedLanguage) {
    return html`
      <div class="empty-state">
        <ha-icon icon="mdi:mosque"></ha-icon>
        <strong>${lang.translations.ui.emptyTitle}</strong>
        <span>${lang.translations.ui.emptySubtitle}</span>
      </div>
    `;
  }

  private _renderHorizontalContent(
    schedule: PrayerScheduleSummary,
    eventInfo: IslamicEventInfo,
    hijriStr: string,
    gregorianStr: string,
    countdownText: string,
    lang: ResolvedLanguage
  ) {
    const config = this._config;
    const t = lang.translations;
    const timeFormat = config.time_format ?? 'auto';
    const showHeader = config.show_header ?? true;
    const showHijri = config.show_hijri_date ?? true;
    const showGregorian = config.show_gregorian_date ?? true;
    const showProgress = config.show_progress_bar ?? true;

    const nextPrayer = schedule.nextPrayer;
    const nextName = nextPrayer ? t.prayers[nextPrayer.key] : '';
    const nextTimeStr = nextPrayer
      ? formatPrayerTime(schedule.nextPrayerTime, timeFormat, this.hass)
      : '';

    const stripStyle = {
      '--ipt-cols': String(Math.max(1, schedule.items.length)),
    };

    return html`
      <div class="h-top">
        <div class="h-hero">
          ${config.title
            ? html`<span class="h-eyebrow">${config.title}</span>`
            : nextPrayer
            ? html`<span class="h-eyebrow">${t.ui.nextPrayer}</span>`
            : nothing}
          ${nextPrayer
            ? html`
                <div class="h-countdown">${countdownText}</div>
                <div class="h-next-subtitle">
                  <span>${nextName}</span>
                  <span class="date-sep">·</span>
                  <span class="h-next-time">${nextTimeStr}</span>
                </div>
              `
            : nothing}
        </div>

        ${showHeader
          ? html`
              <div class="h-meta">
                ${this._renderEventPill(eventInfo, lang)}
                ${showHijri || showGregorian
                  ? html`
                      <div class="h-dates">
                        ${showHijri
                          ? html`<span class="hijri-date">${hijriStr}</span>`
                          : nothing}
                        ${showGregorian
                          ? html`<span class="gregorian-date"
                              >${gregorianStr}</span
                            >`
                          : nothing}
                      </div>
                    `
                  : nothing}
              </div>
            `
          : nothing}
      </div>

      ${schedule.hasAnyEntity
        ? html`
            <div class="h-divider-wrap">
              ${showProgress && nextPrayer
                ? html`
                    <div
                      class="h-progress-track"
                      role="progressbar"
                      aria-valuemin="0"
                      aria-valuemax="100"
                      aria-valuenow=${Math.round(schedule.progressPercent)}
                    >
                      <div
                        class="h-progress-fill"
                        style=${styleMap({
                          width: `${schedule.progressPercent.toFixed(1)}%`,
                        })}
                      ></div>
                    </div>
                  `
                : html`<div class="h-divider-line"></div>`}
            </div>

            <div
              class=${classMap({
                'prayer-strip': true,
                'many-items': schedule.items.length > 5,
              })}
              style=${styleMap(stripStyle)}
            >
              ${schedule.items.map((item) => {
                const tileClasses = {
                  'prayer-tile': true,
                  passed: item.isPassed && !item.isCurrent && !item.isNext,
                  current: item.isCurrent && !item.isNext,
                  next: item.isNext,
                };
                const label = t.prayers[item.key];
                const formattedTime = formatPrayerTime(
                  item.time,
                  timeFormat,
                  this.hass
                );

                return html`
                  <div
                    class=${classMap(tileClasses)}
                    title=${`${label}: ${formattedTime}`}
                  >
                    ${item.isNext ? html`<span class="tile-dot"></span>` : nothing}
                    <div class="tile-header">
                      <ha-icon .icon=${item.icon}></ha-icon>
                      <span
                        class=${classMap({
                          'tile-name': true,
                          arabic: lang.isArabicScript,
                        })}
                        >${label}</span
                      >
                    </div>
                    <span class="tile-time">${formattedTime}</span>
                  </div>
                `;
              })}
            </div>
          `
        : this._renderEmptyState(lang)}
    `;
  }

  private _renderVerticalContent(
    schedule: PrayerScheduleSummary,
    eventInfo: IslamicEventInfo,
    hijriStr: string,
    gregorianStr: string,
    countdownText: string,
    lang: ResolvedLanguage
  ) {
    const config = this._config;
    const t = lang.translations;
    const timeFormat = config.time_format ?? 'auto';
    const showHeader = config.show_header ?? true;
    const showHijri = config.show_hijri_date ?? true;
    const showGregorian = config.show_gregorian_date ?? true;
    const showProgress = config.show_progress_bar ?? true;

    const nextPrayer = schedule.nextPrayer;
    const currentPrayer = schedule.currentPrayer;
    const nextName = nextPrayer ? t.prayers[nextPrayer.key] : '';
    const currentName = currentPrayer ? t.prayers[currentPrayer.key] : '';

    return html`
      ${showHeader
        ? html`
            <div class="header">
              <div class="header-main">
                ${config.title || eventInfo.isSpecial
                  ? html`
                      <div class="title-row">
                        ${config.title
                          ? html`<h2 class="card-title">${config.title}</h2>`
                          : nothing}
                        ${this._renderEventPill(eventInfo, lang)}
                      </div>
                    `
                  : nothing}
                ${showHijri || showGregorian
                  ? html`
                      <div class="dates">
                        ${showHijri
                          ? html`<span class="hijri-date">${hijriStr}</span>`
                          : nothing}
                        ${showHijri && showGregorian
                          ? html`<span class="date-sep">•</span>`
                          : nothing}
                        ${showGregorian
                          ? html`<span class="gregorian-date"
                              >${gregorianStr}</span
                            >`
                          : nothing}
                      </div>
                    `
                  : nothing}
              </div>
            </div>
          `
        : nothing}

      ${nextPrayer
        ? html`
            <div class="hero">
              <div class="hero-top">
                <div class="hero-next-info">
                  <span class="hero-eyebrow">${t.ui.nextPrayer}</span>
                  <div class="hero-prayer-name">
                    <span>${nextName}</span>
                    <span class="hero-prayer-at">
                      ${formatPrayerTime(
                        schedule.nextPrayerTime,
                        timeFormat,
                        this.hass
                      )}
                    </span>
                  </div>
                </div>
                <div class="hero-countdown">
                  <div class="countdown-value">${countdownText}</div>
                  <div class="countdown-caption">${t.ui.remaining}</div>
                </div>
              </div>
              ${showProgress
                ? html`
                    <div class="progress-wrap">
                      <div
                        class="progress-track"
                        role="progressbar"
                        aria-valuemin="0"
                        aria-valuemax="100"
                        aria-valuenow=${Math.round(schedule.progressPercent)}
                      >
                        <div
                          class="progress-fill"
                          style=${styleMap({
                            width: `${schedule.progressPercent.toFixed(1)}%`,
                          })}
                        ></div>
                      </div>
                      ${currentName
                        ? html`
                            <div class="progress-labels">
                              <span>${currentName}</span>
                              <span>${nextName}</span>
                            </div>
                          `
                        : nothing}
                    </div>
                  `
                : nothing}
            </div>
          `
        : nothing}

      ${schedule.hasAnyEntity
        ? html`
            <div class="prayer-list">
              ${schedule.items.map((item) => {
                const rowClasses = {
                  'prayer-row': true,
                  passed: item.isPassed && !item.isCurrent && !item.isNext,
                  current: item.isCurrent && !item.isNext,
                  next: item.isNext,
                };
                const label = t.prayers[item.key];
                const formattedTime = formatPrayerTime(
                  item.time,
                  timeFormat,
                  this.hass
                );

                return html`
                  <div class=${classMap(rowClasses)}>
                    <div class="prayer-icon">
                      <ha-icon .icon=${item.icon}></ha-icon>
                    </div>
                    <div class="prayer-name-wrap">
                      <span class="prayer-name">${label}</span>
                      ${item.isNext
                        ? html`<span class="prayer-status-badge"
                            >${t.ui.nextBadge}</span
                          >`
                        : item.isCurrent
                        ? html`<span class="prayer-status-badge"
                            >${t.ui.nowBadge}</span
                          >`
                        : nothing}
                    </div>
                    <span class="prayer-time">${formattedTime}</span>
                  </div>
                `;
              })}
            </div>
          `
        : this._renderEmptyState(lang)}
    `;
  }

  protected render() {
    const config = this._config;
    const layout = config.layout ?? 'horizontal';
    const countdownFormat = config.countdown_format ?? 'hh:mm:ss';
    const overlayOpacity = clampOverlayOpacity(config.overlay_opacity);
    const overlayStyle = config.overlay_style ?? 'auto';
    const isDarkMode = isHassDarkMode(this.hass);
    const fontScale = clampFontScale(config.font_scale);

    const haLanguage = this.hass?.locale?.language || this.hass?.language;
    const lang = resolveLanguage(
      config.language,
      config.use_arabic_names,
      haLanguage
    );

    const hijri = getHijriDate(this._now, config.hijri_offset ?? 0);
    const eventInfo = detectIslamicEvent(hijri, config.preview_event ?? 'auto');
    const background = resolveEventBackground(
      eventInfo.id,
      config.backgrounds,
      overlayStyle,
      config.backgrounds_dark,
      isDarkMode
    );
    const effectiveOverlayStyle = background.effectiveOverlayStyle;
    const schedule = computePrayerSchedule(this.hass, config, this._now);

    const gregorianStr = formatGregorianDate(this._now, lang.intlLocale);
    const hijriStr = formatHijriDate(
      hijri,
      lang.translations,
      lang.intlLocale,
      this._now
    );
    const countdownText = formatCountdown(
      schedule.remainingMs,
      countdownFormat
    );

    const cardClasses = {
      'layout-horizontal': layout === 'horizontal',
      'layout-vertical': layout === 'vertical',
      'theme-native': background.isThemeNative,
      'has-media': !background.isThemeNative,
      'scrim-dark': !background.isThemeNative && effectiveOverlayStyle === 'dark',
      'scrim-light': !background.isThemeNative && effectiveOverlayStyle === 'light',
      compact: Boolean(config.compact),
    };

    const cardInlineStyles: Record<string, string> = {
      '--ipt-accent': background.accentColor,
      '--ipt-font-scale': String(fontScale),
    };

    const bgLayerStyles: Record<string, string> = {
      'background-image': background.backgroundImage,
    };

    const scrimStyles: Record<string, string> = background.isThemeNative
      ? {}
      : {
          background: this._buildScrimBackground(
            overlayOpacity,
            effectiveOverlayStyle
          ),
        };

    return html`
      <ha-card
        dir=${lang.isRtl ? 'rtl' : 'ltr'}
        class=${classMap(cardClasses)}
        style=${styleMap(cardInlineStyles)}
      >
        <div class="bg-layer" style=${styleMap(bgLayerStyles)}></div>

        ${!background.isThemeNative
          ? html`<div class="scrim" style=${styleMap(scrimStyles)}></div>`
          : nothing}

        <div class="card-content">
          ${layout === 'vertical'
            ? this._renderVerticalContent(
                schedule,
                eventInfo,
                hijriStr,
                gregorianStr,
                countdownText,
                lang
              )
            : this._renderHorizontalContent(
                schedule,
                eventInfo,
                hijriStr,
                gregorianStr,
                countdownText,
                lang
              )}
        </div>
      </ha-card>
    `;
  }
}

if (!customElements.get(CARD_TAG)) {
  customElements.define(CARD_TAG, IslamicPrayerTimesCard);
}

// Register card in Home Assistant's Lovelace card picker
declare global {
  interface Window {
    customCards?: Array<{
      type: string;
      name: string;
      description: string;
      preview?: boolean;
      documentationURL?: string;
    }>;
  }
}

window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === CARD_TAG)) {
  window.customCards.push({
    type: CARD_TAG,
    name: 'Islamic Prayer Times Card',
    description:
      'Horizontal or vertical prayer times card with live countdown, Hijri calendar, automatic HA language & RTL support, Islamic event themes, and custom backgrounds.',
    preview: true,
    documentationURL:
      'https://github.com/wtmpx/ha-islamic-prayer-times-card',
  });
}

// Console version banner (Home Assistant custom card convention)
console.info(
  `%c ISLAMIC-PRAYER-TIMES-CARD %c v${CARD_VERSION} `,
  'color: #ffffff; background: #1c2541; font-weight: 700; padding: 2px 6px; border-radius: 4px 0 0 4px;',
  'color: #1c2541; background: #f6d365; font-weight: 700; padding: 2px 6px; border-radius: 0 4px 4px 0;'
);
