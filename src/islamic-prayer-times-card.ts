import { LitElement, PropertyValues, html, nothing } from 'lit';
import { property, state } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import { classMap } from 'lit/directives/class-map.js';
import {
  CARD_TAG,
  CARD_VERSION,
  DEFAULT_CONFIG,
  EDITOR_TAG,
  PRAYER_ORDER,
} from './const.js';
import './editor.js';
import { cardStyles } from './styles.js';
import {
  HomeAssistant,
  IslamicEventId,
  IslamicEventInfo,
  IslamicPrayerTimesCardConfig,
  LovelaceCardEditor,
  NormalizedCardConfig,
  PrayerKey,
  PrayerScheduleSummary,
} from './types.js';
import {
  buildFontSizeCssVars,
  isHassDarkMode,
  resolveEventBackground,
} from './utils/backgrounds.js';
import {
  extractNormalizedFontSizes,
  normalizeConfig,
} from './utils/config.js';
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
  resolvePrayerEntityId,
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

  private _norm: NormalizedCardConfig = normalizeConfig(DEFAULT_CONFIG);
  private _timerId?: number;
  private _darkMediaQuery?: MediaQueryList;
  private _resolvedEntityIds: Partial<Record<PrayerKey, string>> = {};

  private _handleMediaChange = (): void => {
    this.requestUpdate();
  };

  private _handleVisibilityChange = (): void => {
    if (typeof document !== 'undefined' && document.hidden) {
      this._stopTimer();
    } else {
      this._now = new Date();
      this._scheduleNextMinuteTick();
    }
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
      time_format: 'auto',
      sections: {
        header: { enabled: true },
        countdown: { enabled: true },
        prayers: { enabled: true },
        footer: { enabled: false },
      },
      theme: {
        overlay_style: 'auto',
        overlay_opacity: 0.55,
      },
    };
  }

  public setConfig(config: IslamicPrayerTimesCardConfig): void {
    if (!config) {
      throw new Error('Invalid Islamic Prayer Times Card configuration');
    }

    this._resolvedEntityIds = {};
    this._config = { ...config };
    this._norm = normalizeConfig(config);
  }

  public getCardSize(): number {
    const norm = this._norm;
    const showPrayers = norm.sections.prayers.enabled;
    const showCountdown = norm.sections.countdown.enabled;
    const hasFooter =
      norm.sections.footer.enabled &&
      (norm.sections.footer.show_sunrise || norm.sections.footer.show_midnight);

    if (norm.layout === 'horizontal') {
      if (!showPrayers) {
        return hasFooter ? 3 : 2;
      }
      if (!showCountdown) {
        return 2;
      }
      return norm.compact ? 3 : 4;
    }

    const base = showCountdown ? (norm.compact ? 3 : 4) : 1;
    const listSize = showPrayers ? 2 : 0;
    const footerSize = hasFooter ? 1 : 0;
    return Math.max(2, base + listSize + footerSize);
  }

  public getGridOptions(): {
    columns: number;
    min_columns: number;
    rows: number | 'auto';
    min_rows?: number;
  } {
    const norm = this._norm;
    if (norm.layout === 'horizontal') {
      return {
        columns: 12,
        min_columns: 6,
        rows: 'auto',
        min_rows:
          !norm.sections.prayers.enabled || !norm.sections.countdown.enabled
            ? 2
            : norm.compact
            ? 3
            : 4,
      };
    }

    return {
      columns: 12,
      min_columns: 6,
      rows: 'auto',
    };
  }

  private _getVisiblePrayerKeys(): PrayerKey[] {
    const footer = this._norm.sections.footer;
    const showSunrise = footer.enabled && footer.show_sunrise;
    const showMidnight = footer.enabled && footer.show_midnight;
    return PRAYER_ORDER.filter((key) => {
      if (key === 'sunrise' && !showSunrise) return false;
      if (key === 'midnight' && !showMidnight) return false;
      return true;
    });
  }

  protected shouldUpdate(changedProps: PropertyValues): boolean {
    if (!this.hasUpdated || changedProps.has('_config') || changedProps.has('_now')) {
      return true;
    }

    if (!changedProps.has('hass')) {
      return true;
    }

    const oldHass = changedProps.get('hass') as HomeAssistant | undefined;
    const newHass = this.hass;
    if (!oldHass || !newHass) {
      return true;
    }

    if (
      oldHass.themes?.darkMode !== newHass.themes?.darkMode ||
      oldHass.language !== newHass.language ||
      oldHass.locale?.language !== newHass.locale?.language ||
      oldHass.locale?.time_format !== newHass.locale?.time_format
    ) {
      return true;
    }

    for (const key of this._getVisiblePrayerKeys()) {
      const prevEntityId = this._resolvedEntityIds[key];
      let entityId = prevEntityId;
      if (!entityId || !newHass.states?.[entityId]) {
        entityId = resolvePrayerEntityId(key, newHass, this._config);
        this._resolvedEntityIds[key] = entityId;
      }
      if (prevEntityId && prevEntityId !== entityId) {
        return true;
      }
      if (!prevEntityId && !newHass.states?.[entityId]) {
        const oldEntityId = resolvePrayerEntityId(key, oldHass, this._config);
        if (oldEntityId !== entityId) {
          return true;
        }
      }
      const oldState = oldHass.states?.[entityId]?.state;
      const newState = newHass.states?.[entityId]?.state;
      if (oldState !== newState) {
        return true;
      }
    }

    return false;
  }

  public connectedCallback(): void {
    super.connectedCallback();
    this._now = new Date();
    this._scheduleNextMinuteTick();
    if (typeof document !== 'undefined') {
      document.addEventListener(
        'visibilitychange',
        this._handleVisibilityChange
      );
    }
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
    if (typeof document !== 'undefined') {
      document.removeEventListener(
        'visibilitychange',
        this._handleVisibilityChange
      );
    }
    this._darkMediaQuery?.removeEventListener?.(
      'change',
      this._handleMediaChange
    );
    this._darkMediaQuery = undefined;
  }

  private _scheduleNextMinuteTick(): void {
    this._stopTimer();
    if (typeof document !== 'undefined' && document.hidden) {
      return;
    }
    const msIntoMinute = Date.now() % 60_000;
    const delayMs = Math.max(250, 60_000 - msIntoMinute + 50);
    this._timerId = window.setTimeout(() => {
      this._now = new Date();
      this._scheduleNextMinuteTick();
    }, delayMs);
  }

  private _stopTimer(): void {
    if (this._timerId !== undefined) {
      window.clearTimeout(this._timerId);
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
    if (
      !eventInfo.isSpecial ||
      !this._norm.sections.header.show_event_badge
    ) {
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

  private _renderSunNightFooter(
    schedule: PrayerScheduleSummary,
    lang: ResolvedLanguage
  ) {
    const sunrise = schedule.sunrise;
    const midnight = schedule.midnight;
    if (!sunrise && !midnight) {
      return nothing;
    }

    const t = lang.translations;
    const timeFormat = this._norm.time_format;
    const showIcons = this._norm.sections.footer.show_icons;

    return html`
      <div class="sun-night-footer">
        ${sunrise
          ? html`
              <div class="sun-night-item sunrise">
                ${showIcons
                  ? html`<ha-icon .icon=${sunrise.icon}></ha-icon>`
                  : nothing}
                <span class="sun-night-label">${t.prayers.sunrise}</span>
                <span class="sun-night-time">
                  ${formatPrayerTime(sunrise.time, timeFormat, this.hass)}
                </span>
              </div>
            `
          : nothing}
        ${midnight
          ? html`
              <div class="sun-night-item midnight">
                ${showIcons
                  ? html`<ha-icon .icon=${midnight.icon}></ha-icon>`
                  : nothing}
                <span class="sun-night-label">${t.prayers.midnight}</span>
                <span class="sun-night-time">
                  ${formatPrayerTime(midnight.time, timeFormat, this.hass)}
                </span>
              </div>
            `
          : nothing}
      </div>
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
    const norm = this._norm;
    const { header, countdown, prayers } = norm.sections;
    const t = lang.translations;
    const timeFormat = norm.time_format;

    const nextPrayer = schedule.nextPrayer;
    const nextName = nextPrayer ? t.prayers[nextPrayer.key] : '';
    const nextTimeStr = nextPrayer
      ? formatPrayerTime(schedule.nextPrayerTime, timeFormat, this.hass)
      : '';

    const stripStyle = {
      '--ipt-cols': String(Math.max(1, schedule.items.length)),
    };

    const showHeaderTitle = header.enabled && Boolean(header.title);
    const showHeroBlock = countdown.enabled || showHeaderTitle;
    const showTopRow = showHeroBlock || header.enabled;
    const hasFooter = Boolean(schedule.sunrise || schedule.midnight);
    const showDivider =
      schedule.hasAnyEntity &&
      ((countdown.enabled &&
        countdown.show_progress_bar &&
        Boolean(nextPrayer)) ||
        (showTopRow && (prayers.enabled || hasFooter)));

    const heroAlignClass = countdown.alignment
      ? `align-${countdown.alignment}`
      : '';
    const metaAlignClass = header.alignment
      ? `align-${header.alignment}`
      : '';

    return html`
      ${showTopRow
        ? html`
            <div
              class=${classMap({
                'h-top': true,
                'only-meta': !showHeroBlock && header.enabled,
              })}
            >
              ${showHeroBlock
                ? html`
                    <div class=${`h-hero ${heroAlignClass}`.trim()}>
                      ${showHeaderTitle
                        ? html`<span class="h-eyebrow">${header.title}</span>`
                        : countdown.enabled &&
                          countdown.show_label &&
                          nextPrayer
                        ? html`<span class="h-eyebrow"
                            >${t.ui.nextPrayer}</span
                          >`
                        : nothing}
                      ${countdown.enabled && nextPrayer
                        ? html`
                            <div class="h-countdown">${countdownText}</div>
                            ${countdown.show_next_prayer
                              ? html`
                                  <div class="h-next-subtitle">
                                    <span>${nextName}</span>
                                    <span class="date-sep">·</span>
                                    <span class="h-next-time"
                                      >${nextTimeStr}</span
                                    >
                                  </div>
                                `
                              : nothing}
                          `
                        : nothing}
                    </div>
                  `
                : nothing}

              ${header.enabled
                ? html`
                    <div class=${`h-meta ${metaAlignClass}`.trim()}>
                      ${this._renderEventPill(eventInfo, lang)}
                      ${header.show_hijri || header.show_gregorian
                        ? html`
                            <div class="h-dates">
                              ${header.show_hijri
                                ? html`<span class="hijri-date"
                                    >${hijriStr}</span
                                  >`
                                : nothing}
                              ${header.show_gregorian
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
          `
        : nothing}

      ${schedule.hasAnyEntity
        ? html`
            ${showDivider
              ? html`
                  <div class="h-divider-wrap">
                    ${countdown.enabled &&
                    countdown.show_progress_bar &&
                    nextPrayer
                      ? html`
                          <div
                            class="h-progress-track"
                            role="progressbar"
                            aria-valuemin="0"
                            aria-valuemax="100"
                            aria-valuenow=${Math.round(
                              schedule.progressPercent
                            )}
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
                `
              : nothing}
            ${prayers.enabled
              ? html`
                  <div class="prayer-strip" style=${styleMap(stripStyle)}>
                    ${schedule.items.map((item) => {
                      const tileClasses = {
                        'prayer-tile': true,
                        passed:
                          item.isPassed && !item.isCurrent && !item.isNext,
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
                          ${item.isNext
                            ? html`<span class="tile-dot"></span>`
                            : nothing}
                          <div class="tile-header">
                            ${prayers.show_icons
                              ? html`<ha-icon .icon=${item.icon}></ha-icon>`
                              : nothing}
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
              : nothing}
            ${this._renderSunNightFooter(schedule, lang)}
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
    const norm = this._norm;
    const { header, countdown, prayers } = norm.sections;
    const t = lang.translations;
    const timeFormat = norm.time_format;

    const nextPrayer = schedule.nextPrayer;
    const currentPrayer = schedule.currentPrayer;
    const nextName = nextPrayer ? t.prayers[nextPrayer.key] : '';
    const currentName = currentPrayer ? t.prayers[currentPrayer.key] : '';

    const headerAlignClass = header.alignment
      ? `align-${header.alignment}`
      : '';
    const heroAlignClass = countdown.alignment
      ? `align-${countdown.alignment}`
      : '';

    return html`
      ${header.enabled
        ? html`
            <div class=${`header ${headerAlignClass}`.trim()}>
              <div class="header-main">
                ${header.title ||
                (eventInfo.isSpecial && header.show_event_badge)
                  ? html`
                      <div class="title-row">
                        ${header.title
                          ? html`<h2 class="card-title">${header.title}</h2>`
                          : nothing}
                        ${this._renderEventPill(eventInfo, lang)}
                      </div>
                    `
                  : nothing}
                ${header.show_hijri || header.show_gregorian
                  ? html`
                      <div class="dates">
                        ${header.show_hijri
                          ? html`<span class="hijri-date">${hijriStr}</span>`
                          : nothing}
                        ${header.show_hijri && header.show_gregorian
                          ? html`<span class="date-sep">•</span>`
                          : nothing}
                        ${header.show_gregorian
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

      ${countdown.enabled && nextPrayer
        ? html`
            <div class=${`hero ${heroAlignClass}`.trim()}>
              <div class="hero-top">
                <div class="hero-next-info">
                  ${countdown.show_label
                    ? html`<span class="hero-eyebrow"
                        >${t.ui.nextPrayer}</span
                      >`
                    : nothing}
                  ${countdown.show_next_prayer
                    ? html`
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
                      `
                    : nothing}
                </div>
                <div class="hero-countdown">
                  <div class="countdown-value">${countdownText}</div>
                  <div class="countdown-caption">${t.ui.remaining}</div>
                </div>
              </div>
              ${countdown.show_progress_bar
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
            ${prayers.enabled
              ? html`
                  <div class="prayer-list">
                    ${schedule.items.map((item) => {
                      const rowClasses = {
                        'prayer-row': true,
                        'no-icon': !prayers.show_icons,
                        passed:
                          item.isPassed && !item.isCurrent && !item.isNext,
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
                          ${prayers.show_icons
                            ? html`
                                <div class="prayer-icon">
                                  <ha-icon .icon=${item.icon}></ha-icon>
                                </div>
                              `
                            : nothing}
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
              : nothing}
            ${this._renderSunNightFooter(schedule, lang)}
          `
        : this._renderEmptyState(lang)}
    `;
  }

  protected render() {
    const norm = this._norm;
    const isDarkMode = isHassDarkMode(this.hass);

    const haLanguage = this.hass?.locale?.language || this.hass?.language;
    const lang = resolveLanguage(
      norm.language,
      norm.use_arabic_names,
      haLanguage
    );

    const hijriOffset = norm.sections.header.hijri_offset;
    const hijri = getHijriDate(this._now, hijriOffset);
    const eventInfo = detectIslamicEvent(hijri, norm.theme.preview_event);
    const background = resolveEventBackground(
      eventInfo.id,
      norm.theme.backgrounds,
      norm.theme.overlay_style,
      norm.theme.backgrounds_dark,
      isDarkMode
    );
    const effectiveOverlayStyle = background.effectiveOverlayStyle;
    const schedule = computePrayerSchedule(this.hass, this._config, this._now);

    const gregorianStr = formatGregorianDate(this._now, lang.intlLocale);
    const hijriStr = formatHijriDate(
      hijri,
      lang.translations,
      lang.intlLocale,
      this._now,
      hijriOffset
    );
    const countdownText = formatCountdown(schedule.remainingMs, 'hh:mm');

    const cardClasses = {
      'layout-horizontal': norm.layout === 'horizontal',
      'layout-vertical': norm.layout === 'vertical',
      'no-prayers': !norm.sections.prayers.enabled,
      'no-countdown': !norm.sections.countdown.enabled,
      'theme-native': background.isThemeNative,
      'has-media': !background.isThemeNative,
      'scrim-dark': !background.isThemeNative && effectiveOverlayStyle === 'dark',
      'scrim-light': !background.isThemeNative && effectiveOverlayStyle === 'light',
      compact: norm.compact,
    };

    const cardInlineStyles: Record<string, string> = {
      '--ipt-accent': background.accentColor,
      '--ipt-font-scale': String(norm.font_scale),
      ...buildFontSizeCssVars(extractNormalizedFontSizes(norm)),
    };

    const bgLayerStyles: Record<string, string> = {
      'background-image': background.backgroundImage,
    };

    const scrimStyles: Record<string, string> = background.isThemeNative
      ? {}
      : {
          background: this._buildScrimBackground(
            norm.theme.overlay_opacity,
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
          ${norm.layout === 'vertical'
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
