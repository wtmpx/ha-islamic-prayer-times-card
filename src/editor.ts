import { LitElement, css, html, nothing } from 'lit';
import { property, state } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import {
  DEFAULT_BACKGROUND_VARIANTS,
  DEFAULT_CONFIG,
  DEFAULT_ENTITIES,
  EDITOR_TAG,
  EVENT_LABELS,
  ISLAMIC_EVENT_IDS,
  PRAYER_METADATA,
  PRAYER_ORDER,
} from './const.js';
import {
  CardLayoutOption,
  CountdownFormatOption,
  EventBackgroundsConfig,
  HomeAssistant,
  IslamicEventId,
  IslamicPrayerTimesCardConfig,
  OverlayStyleOption,
  PrayerEntitiesConfig,
  PrayerKey,
  PreviewEventOption,
} from './types.js';
import {
  clampFontScale,
  clampOverlayOpacity,
  isHassDarkMode,
  resolveEventBackground,
} from './utils/backgrounds.js';
import {
  resolveLanguage,
  SUPPORTED_LOCALES,
  TRANSLATIONS,
} from './utils/i18n.js';
import { detectPrayerEntities } from './utils/prayer-times.js';

type EditorSectionKey = 'header' | 'countdown' | 'prayers' | 'themes';

interface HaFormSchemaItem {
  name: string;
  label?: string;
  selector?: Record<string, unknown>;
  type?: string;
  schema?: HaFormSchemaItem[];
}

const TITLE_SCHEMA: HaFormSchemaItem[] = [
  {
    name: 'title',
    label: 'Card Title (optional)',
    selector: { text: {} },
  },
];

const HEADER_SCHEMA: HaFormSchemaItem[] = [
  {
    type: 'grid',
    name: '',
    schema: [
      {
        name: 'show_hijri_date',
        label: 'Show Hijri Date',
        selector: { boolean: {} },
      },
      {
        name: 'show_gregorian_date',
        label: 'Show Gregorian Date',
        selector: { boolean: {} },
      },
    ],
  },
  {
    name: 'hijri_offset',
    label: 'Hijri Date Offset (moon sighting)',
    selector: {
      number: {
        min: -2,
        max: 2,
        step: 1,
        mode: 'slider',
        unit_of_measurement: 'days',
      },
    },
  },
];

const COUNTDOWN_SCHEMA: HaFormSchemaItem[] = [
  {
    type: 'grid',
    name: '',
    schema: [
      {
        name: 'show_progress_bar',
        label: 'Show Progress Bar',
        selector: { boolean: {} },
      },
      {
        name: 'compact',
        label: 'Compact Spacing',
        selector: { boolean: {} },
      },
    ],
  },
  {
    name: 'font_scale',
    label: 'Font Size Scale',
    selector: {
      number: {
        min: 0.8,
        max: 1.4,
        step: 0.05,
        mode: 'slider',
        unit_of_measurement: '×',
      },
    },
  },
];

const PRAYERS_SCHEMA: HaFormSchemaItem[] = [
  {
    type: 'grid',
    name: '',
    schema: [
      {
        name: 'show_sunrise',
        label: 'Include Sunrise (Optional)',
        selector: { boolean: {} },
      },
      {
        name: 'show_midnight',
        label: 'Include Midnight (Optional)',
        selector: { boolean: {} },
      },
    ],
  },
];

const OVERLAY_OPACITY_SCHEMA: HaFormSchemaItem[] = [
  {
    name: 'overlay_opacity',
    label: 'Scrim Overlay Opacity',
    selector: {
      number: {
        min: 0,
        max: 1,
        step: 0.05,
        mode: 'slider',
      },
    },
  },
];

const REGION_SCHEMA: HaFormSchemaItem[] = [
  {
    type: 'grid',
    name: '',
    schema: [
      {
        name: 'language',
        label: 'Card Language (auto-switches RTL)',
        selector: {
          select: {
            mode: 'dropdown',
            options: [
              { value: 'auto', label: 'Auto (Follow Home Assistant)' },
              ...SUPPORTED_LOCALES.map((code) => ({
                value: code,
                label: TRANSLATIONS[code].nativeName,
              })),
            ],
          },
        },
      },
      {
        name: 'time_format',
        label: 'Clock Format',
        selector: {
          select: {
            mode: 'dropdown',
            options: [
              { value: 'auto', label: 'Auto (Home Assistant Locale)' },
              { value: '12h', label: '12-hour (AM/PM)' },
              { value: '24h', label: '24-hour' },
            ],
          },
        },
      },
    ],
  },
];

const ENTITIES_SCHEMA: HaFormSchemaItem[] = PRAYER_ORDER.map((key) => ({
  name: key,
  label: `${PRAYER_METADATA[key].nameEn} (${DEFAULT_ENTITIES[key]})`,
  selector: {
    entity: {
      domain: 'sensor',
    },
  },
}));

const PREVIEW_PILLS: Array<{ value: PreviewEventOption; label: string }> = [
  { value: 'auto', label: 'Auto' },
  { value: 'default', label: 'Everyday' },
  { value: 'ramadan', label: 'Ramadan' },
  { value: 'eid_al_fitr', label: 'Eid al-Fitr' },
  { value: 'hajj', label: 'Hajj' },
  { value: 'eid_al_adha', label: 'Eid al-Adha' },
  { value: 'islamic_new_year', label: 'Muharram' },
];

export class IslamicPrayerTimesCardEditor extends LitElement {
  @property({ attribute: false }) public hass?: HomeAssistant;
  @state() private _config?: IslamicPrayerTimesCardConfig;
  @state() private _openSection?: EditorSectionKey;

  public setConfig(config: IslamicPrayerTimesCardConfig): void {
    this._config = {
      ...DEFAULT_CONFIG,
      ...config,
      entities: { ...(config.entities ?? {}) },
      backgrounds: { ...(config.backgrounds ?? {}) },
      backgrounds_dark: { ...(config.backgrounds_dark ?? {}) },
    };
  }

  private _updateConfig(patch: Partial<IslamicPrayerTimesCardConfig>): void {
    if (!this._config) return;
    const next: IslamicPrayerTimesCardConfig = {
      ...this._config,
      ...patch,
    };

    if (!next.title || !String(next.title).trim()) {
      delete next.title;
    }

    if ('language' in patch) {
      delete next.use_arabic_names;
    }

    if (next.entities && Object.keys(next.entities).length === 0) {
      delete next.entities;
    }

    if (next.backgrounds && Object.keys(next.backgrounds).length === 0) {
      delete next.backgrounds;
    }

    if (
      next.backgrounds_dark &&
      Object.keys(next.backgrounds_dark).length === 0
    ) {
      delete next.backgrounds_dark;
    }

    this._config = next;
    this.dispatchEvent(
      new CustomEvent('config-changed', {
        detail: { config: next },
        bubbles: true,
        composed: true,
      })
    );
  }

  private _computeLabel = (schema: HaFormSchemaItem): string => {
    return schema.label ?? schema.name;
  };

  private _toggleSection(key: EditorSectionKey, disabled = false): void {
    if (disabled) return;
    this._openSection = this._openSection === key ? undefined : key;
  }

  private _setLayout(layout: CardLayoutOption): void {
    this._updateConfig({ layout });
  }

  private _setCountdownFormat(countdown_format: CountdownFormatOption): void {
    this._updateConfig({ countdown_format });
  }

  private _setPreviewEvent(preview_event: PreviewEventOption): void {
    this._updateConfig({ preview_event });
  }

  private _setOverlayStyle(overlay_style: OverlayStyleOption): void {
    this._updateConfig({ overlay_style });
  }

  private _buildPackUrls(
    folder: 'dark' | 'light',
    defaultFilename = 'default.webp'
  ): EventBackgroundsConfig {
    const base = `/local/prayer-card/${folder}`;
    return {
      default: `${base}/${defaultFilename}`,
      ramadan: `${base}/ramadan.webp`,
      eid_al_fitr: `${base}/eid_al_fitr.webp`,
      hajj: `${base}/hajj.webp`,
      eid_al_adha: `${base}/eid_al_adha.webp`,
      islamic_new_year: `${base}/islamic_new_year.webp`,
    };
  }

  private _getSelectedDefaultFilename(): string | undefined {
    const current = this._config?.backgrounds?.default?.trim() ?? '';
    for (const variant of DEFAULT_BACKGROUND_VARIANTS) {
      if (current.endsWith(`/${variant.filename}`)) {
        return variant.filename;
      }
    }
    return undefined;
  }

  private _applyBackgroundPack(
    mode: 'auto' | 'dark' | 'light' | 'builtin'
  ): void {
    if (mode === 'builtin') {
      this._updateConfig({
        backgrounds: {},
        backgrounds_dark: {},
        overlay_style: 'auto',
        overlay_opacity: 0.55,
      });
      return;
    }

    const defaultFilename = this._getSelectedDefaultFilename() ?? 'default.webp';

    if (mode === 'auto') {
      this._updateConfig({
        backgrounds: this._buildPackUrls('light', defaultFilename),
        backgrounds_dark: this._buildPackUrls('dark', defaultFilename),
        overlay_style: 'auto',
        overlay_opacity: 0.3,
      });
      return;
    }

    this._updateConfig({
      backgrounds: this._buildPackUrls(mode, defaultFilename),
      backgrounds_dark: {},
      overlay_style: mode,
      overlay_opacity: mode === 'light' ? 0.25 : 0.35,
    });
  }

  private _selectDefaultVariant(filename: string): void {
    if (!this._config) return;
    const nextBg: EventBackgroundsConfig = {
      ...(this._config.backgrounds ?? {}),
    };
    const nextDarkBg: EventBackgroundsConfig = {
      ...(this._config.backgrounds_dark ?? {}),
    };
    const hasDarkPack = Object.values(nextDarkBg).some((v) =>
      Boolean(v?.trim())
    );
    const currentDefault = nextBg.default?.trim() ?? '';

    if (hasDarkPack || (this._config.overlay_style ?? 'auto') === 'auto') {
      nextBg.default = `/local/prayer-card/light/${filename}`;
      nextDarkBg.default = `/local/prayer-card/dark/${filename}`;
      this._updateConfig({
        backgrounds: nextBg,
        backgrounds_dark: nextDarkBg,
        overlay_style: 'auto',
      });
      return;
    }

    const folder: 'dark' | 'light' =
      currentDefault.includes('/dark/') || this._config.overlay_style === 'dark'
        ? 'dark'
        : 'light';
    nextBg.default = `/local/prayer-card/${folder}/${filename}`;
    this._updateConfig({ backgrounds: nextBg });
  }

  private _handleBackgroundInput(
    id: IslamicEventId,
    value: string,
    target: 'default' | 'dark' = 'default'
  ): void {
    if (!this._config) return;
    const source =
      target === 'dark'
        ? this._config.backgrounds_dark
        : this._config.backgrounds;
    const nextBg: EventBackgroundsConfig = { ...(source ?? {}) };
    const trimmed = value.trim();
    if (trimmed) {
      nextBg[id] = trimmed;
    } else {
      delete nextBg[id];
    }
    this._updateConfig(
      target === 'dark' ? { backgrounds_dark: nextBg } : { backgrounds: nextBg }
    );
  }

  private _handleEntitiesChanged(
    ev: CustomEvent<{ value: Record<string, string | undefined> }>
  ): void {
    if (!this._config) return;
    const cleaned: PrayerEntitiesConfig = {};
    for (const key of PRAYER_ORDER) {
      const val = ev.detail.value[key]?.trim();
      if (val) {
        cleaned[key as PrayerKey] = val;
      }
    }
    this._updateConfig({ entities: cleaned });
  }

  private _headerSummary(): string {
    if (!this._config) return '';
    if (!(this._config.show_header ?? true)) return 'Hidden';
    const parts: string[] = [];
    if (this._config.show_hijri_date ?? true) parts.push('Hijri');
    if (this._config.show_gregorian_date ?? true) parts.push('Gregorian');
    const offset = this._config.hijri_offset ?? 0;
    if (offset !== 0) {
      parts.push(`Offset ${offset > 0 ? `+${offset}` : offset}d`);
    }
    return parts.length > 0 ? parts.join(' · ') : 'Event badge only';
  }

  private _countdownSummary(): string {
    if (!this._config) return '';
    const fmt = (this._config.countdown_format ?? 'hh:mm:ss').toUpperCase();
    const bar = (this._config.show_progress_bar ?? true) ? 'Progress bar' : 'Divider';
    const scale = `${clampFontScale(this._config.font_scale)}× font`;
    return [fmt, bar, scale].join(' · ');
  }

  private _prayersSummary(): string {
    if (!this._config) return '';
    const extras: string[] = [];
    if (this._config.show_sunrise ?? false) extras.push('Sunrise');
    if (this._config.show_midnight ?? false) extras.push('Midnight');
    return extras.length > 0
      ? `5 main prayers + ${extras.join(' + ')}`
      : '5 main prayers only';
  }

  private _themesSummary(): string {
    if (!this._config) return '';
    const preview = this._config.preview_event ?? 'auto';
    const modeLabel =
      preview === 'auto'
        ? 'Auto event'
        : `Preview: ${EVENT_LABELS[preview].en}`;
    const customCount = Object.values(this._config.backgrounds ?? {}).filter(
      (v) => Boolean(v?.trim())
    ).length;
    const darkCount = Object.values(this._config.backgrounds_dark ?? {}).filter(
      (v) => Boolean(v?.trim())
    ).length;
    const bgLabel =
      customCount > 0 && darkCount > 0
        ? 'Auto light/dark pack'
        : customCount > 0
        ? `${customCount} custom`
        : darkCount > 0
        ? `${darkCount} dark custom`
        : 'Built-in artwork';
    const overlayStyle = this._config.overlay_style ?? 'auto';
    const scrim =
      overlayStyle === 'auto'
        ? 'Auto scrim'
        : overlayStyle === 'light'
        ? 'Light scrim'
        : 'Dark scrim';
    const opacity = `${Math.round(
      clampOverlayOpacity(this._config.overlay_opacity) * 100
    )}%`;
    return [modeLabel, bgLabel, `${scrim} ${opacity}`].join(' · ');
  }

  private _regionSummary(): string {
    if (!this._config) return '';
    const haLang = this.hass?.locale?.language || this.hass?.language;
    const resolved = resolveLanguage(
      this._config.language,
      this._config.use_arabic_names,
      haLang
    );
    const langLabel =
      !this._config.language || this._config.language === 'auto'
        ? `Auto (${resolved.translations.code.toUpperCase()})`
        : resolved.translations.nativeName;
    const timeFmt = this._config.time_format ?? 'auto';
    const clockLabel =
      timeFmt === 'auto' ? 'Auto clock' : timeFmt === '12h' ? '12h' : '24h';
    return `${langLabel}${resolved.isRtl ? ' · RTL' : ''} · ${clockLabel}`;
  }

  private _entitiesSummary(): string {
    if (!this._config) return '';
    const overrides = Object.values(this._config.entities ?? {}).filter((v) =>
      Boolean(v?.trim())
    ).length;
    if (overrides > 0) {
      return `${overrides} custom override${overrides === 1 ? '' : 's'}`;
    }
    const detected = detectPrayerEntities(this.hass);
    const coreCount = (['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const).filter(
      (k) => Boolean(detected[k])
    ).length;
    return coreCount > 0
      ? `${coreCount}/5 main sensors auto-detected`
      : 'Auto-detect standard sensors';
  }

  private _renderSectionHead(options: {
    key: EditorSectionKey;
    icon: string;
    title: string;
    summary: string;
    hidden?: boolean;
    toggleChecked?: boolean;
    onToggle?: (checked: boolean) => void;
  }) {
    const isHidden = Boolean(options.hidden);
    const isOpen = this._openSection === options.key && !isHidden;

    return html`
      <div
        class="section-head"
        role="button"
        tabindex="0"
        aria-expanded=${isOpen}
        @click=${() => this._toggleSection(options.key, isHidden)}
        @keydown=${(e: KeyboardEvent) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            this._toggleSection(options.key, isHidden);
          }
        }}
      >
        <div class="section-icon">
          <ha-icon icon=${options.icon}></ha-icon>
        </div>
        <div class="section-titles">
          <div class="section-name">${options.title}</div>
          <div class="section-summary">${options.summary}</div>
        </div>
        ${options.onToggle
          ? html`
              <ha-switch
                .checked=${Boolean(options.toggleChecked)}
                aria-label=${`Toggle ${options.title}`}
                @click=${(e: Event) => e.stopPropagation()}
                @change=${(e: Event) =>
                  options.onToggle?.((e.target as HTMLInputElement).checked)}
              ></ha-switch>
            `
          : nothing}
        <ha-icon class="chevron" icon="mdi:chevron-down"></ha-icon>
      </div>
    `;
  }

  protected render() {
    if (!this.hass || !this._config) {
      return nothing;
    }

    const config = this._config;
    const layout = config.layout ?? DEFAULT_CONFIG.layout;
    const showHeader = config.show_header ?? DEFAULT_CONFIG.show_header;
    const countdownFormat =
      config.countdown_format ?? DEFAULT_CONFIG.countdown_format;
    const previewEvent = config.preview_event ?? DEFAULT_CONFIG.preview_event;
    const overlayStyle = config.overlay_style ?? DEFAULT_CONFIG.overlay_style;
    const fontScale = clampFontScale(config.font_scale);

    const effectiveLanguage =
      config.language && config.language !== 'auto'
        ? config.language
        : config.use_arabic_names
        ? 'ar'
        : DEFAULT_CONFIG.language;

    const entitiesData: Record<string, string> = {};
    for (const key of PRAYER_ORDER) {
      entitiesData[key] = config.entities?.[key] ?? '';
    }

    return html`
      <div class="editor-root">
        <!-- Quick Layout Switcher + Optional Title -->
        <div class="essentials">
          <div class="field-label">Card Orientation</div>
          <div class="segmented-grid two-col">
            <button
              type="button"
              class="seg-card ${layout === 'horizontal' ? 'active' : ''}"
              @click=${() => this._setLayout('horizontal')}
            >
              <ha-icon icon="mdi:view-column-outline"></ha-icon>
              <div class="seg-text">
                <span class="seg-title">Horizontal</span>
                <span class="seg-sub">Compact landscape</span>
              </div>
            </button>
            <button
              type="button"
              class="seg-card ${layout === 'vertical' ? 'active' : ''}"
              @click=${() => this._setLayout('vertical')}
            >
              <ha-icon icon="mdi:view-agenda-outline"></ha-icon>
              <div class="seg-text">
                <span class="seg-title">Vertical</span>
                <span class="seg-sub">Stacked list</span>
              </div>
            </button>
          </div>

          <ha-form
            .hass=${this.hass}
            .data=${{ title: config.title ?? '' }}
            .schema=${TITLE_SCHEMA}
            .computeLabel=${this._computeLabel}
            @value-changed=${(
              ev: CustomEvent<{ value: Record<string, unknown> }>
            ) => this._updateConfig(ev.detail.value)}
          ></ha-form>
        </div>

        <!-- Unified Accordion Sections (clock-weather-card inspired) -->
        <div class="sections">
          <!-- 1. Header & Dates -->
          <div
            class="section ${!showHeader ? 'hidden' : ''} ${this._openSection ===
              'header' && showHeader
              ? 'open'
              : ''}"
          >
            ${this._renderSectionHead({
              key: 'header',
              icon: 'mdi:calendar-month-outline',
              title: 'Header & Dates',
              summary: this._headerSummary(),
              hidden: !showHeader,
              toggleChecked: showHeader,
              onToggle: (checked) => {
                this._updateConfig({ show_header: checked });
                if (!checked && this._openSection === 'header') {
                  this._openSection = undefined;
                }
              },
            })}
            ${this._openSection === 'header' && showHeader
              ? html`
                  <div class="section-body">
                    <ha-form
                      .hass=${this.hass}
                      .data=${{
                        show_hijri_date: config.show_hijri_date ?? true,
                        show_gregorian_date: config.show_gregorian_date ?? true,
                        hijri_offset: config.hijri_offset ?? 0,
                      }}
                      .schema=${HEADER_SCHEMA}
                      .computeLabel=${this._computeLabel}
                      @value-changed=${(
                        ev: CustomEvent<{ value: Record<string, unknown> }>
                      ) => this._updateConfig(ev.detail.value)}
                    ></ha-form>
                  </div>
                `
              : nothing}
          </div>

          <!-- 2. Countdown & Typography -->
          <div
            class="section ${this._openSection === 'countdown' ? 'open' : ''}"
          >
            ${this._renderSectionHead({
              key: 'countdown',
              icon: 'mdi:timer-outline',
              title: 'Countdown & Typography',
              summary: this._countdownSummary(),
            })}
            ${this._openSection === 'countdown'
              ? html`
                  <div class="section-body">
                    <div class="sub-group">
                      <div class="field-label">Countdown Format</div>
                      <div class="pill-row">
                        <button
                          type="button"
                          class="pill-btn ${countdownFormat === 'hh:mm:ss'
                            ? 'active'
                            : ''}"
                          @click=${() => this._setCountdownFormat('hh:mm:ss')}
                        >
                          HH:MM:SS (with seconds)
                        </button>
                        <button
                          type="button"
                          class="pill-btn ${countdownFormat === 'hh:mm'
                            ? 'active'
                            : ''}"
                          @click=${() => this._setCountdownFormat('hh:mm')}
                        >
                          HH:MM (minutes)
                        </button>
                      </div>
                    </div>

                    <ha-form
                      .hass=${this.hass}
                      .data=${{
                        show_progress_bar: config.show_progress_bar ?? true,
                        compact: config.compact ?? false,
                        font_scale: fontScale,
                      }}
                      .schema=${COUNTDOWN_SCHEMA}
                      .computeLabel=${this._computeLabel}
                      @value-changed=${(
                        ev: CustomEvent<{ value: Record<string, unknown> }>
                      ) => this._updateConfig(ev.detail.value)}
                    ></ha-form>

                    ${fontScale !== 1
                      ? html`
                          <div class="inline-actions">
                            <button
                              type="button"
                              class="text-btn"
                              @click=${() =>
                                this._updateConfig({ font_scale: 1 })}
                            >
                              <ha-icon icon="mdi:restore"></ha-icon>
                              Reset font scale to 1.0×
                            </button>
                          </div>
                        `
                      : nothing}
                  </div>
                `
              : nothing}
          </div>

          <!-- 3. Prayer Times -->
          <div class="section ${this._openSection === 'prayers' ? 'open' : ''}">
            ${this._renderSectionHead({
              key: 'prayers',
              icon: 'mdi:mosque',
              title: 'Prayer Times',
              summary: this._prayersSummary(),
            })}
            ${this._openSection === 'prayers'
              ? html`
                  <div class="section-body">
                    <p class="helper-text">
                      The 5 obligatory prayers (Fajr, Dhuhr, Asr, Maghrib, Isha)
                      are always displayed. Toggle optional sun/night times
                      below:
                    </p>
                    <ha-form
                      .hass=${this.hass}
                      .data=${{
                        show_sunrise: config.show_sunrise ?? false,
                        show_midnight: config.show_midnight ?? false,
                      }}
                      .schema=${PRAYERS_SCHEMA}
                      .computeLabel=${this._computeLabel}
                      @value-changed=${(
                        ev: CustomEvent<{ value: Record<string, unknown> }>
                      ) => this._updateConfig(ev.detail.value)}
                    ></ha-form>
                  </div>
                `
              : nothing}
          </div>

          <!-- 4. Event Themes & Backgrounds -->
          <div class="section ${this._openSection === 'themes' ? 'open' : ''}">
            ${this._renderSectionHead({
              key: 'themes',
              icon: 'mdi:image-multiple-outline',
              title: 'Event Themes & Backgrounds',
              summary: this._themesSummary(),
            })}
            ${this._openSection === 'themes'
              ? html`
                  <div class="section-body">
                    <div class="sub-group">
                      <div class="field-label">Preview Islamic Event Theme</div>
                      <div class="pill-row">
                        ${PREVIEW_PILLS.map(
                          (pill) => html`
                            <button
                              type="button"
                              class="pill-btn ${previewEvent === pill.value
                                ? 'active'
                                : ''}"
                              @click=${() => this._setPreviewEvent(pill.value)}
                            >
                              ${pill.label}
                            </button>
                          `
                        )}
                      </div>
                    </div>

                    <div class="sub-group">
                      <div class="field-label">Readability Scrim Tone</div>
                      <div class="pill-row">
                        <button
                          type="button"
                          class="pill-btn ${overlayStyle === 'auto'
                            ? 'active'
                            : ''}"
                          @click=${() => this._setOverlayStyle('auto')}
                        >
                          <ha-icon icon="mdi:theme-light-dark"></ha-icon>
                          Auto (Follow HA)
                        </button>
                        <button
                          type="button"
                          class="pill-btn ${overlayStyle === 'dark'
                            ? 'active'
                            : ''}"
                          @click=${() => this._setOverlayStyle('dark')}
                        >
                          <ha-icon icon="mdi:weather-night"></ha-icon>
                          Dark
                        </button>
                        <button
                          type="button"
                          class="pill-btn ${overlayStyle === 'light'
                            ? 'active'
                            : ''}"
                          @click=${() => this._setOverlayStyle('light')}
                        >
                          <ha-icon icon="mdi:weather-sunny"></ha-icon>
                          Light
                        </button>
                      </div>
                    </div>

                    <ha-form
                      .hass=${this.hass}
                      .data=${{
                        overlay_opacity: clampOverlayOpacity(
                          config.overlay_opacity
                        ),
                      }}
                      .schema=${OVERLAY_OPACITY_SCHEMA}
                      .computeLabel=${this._computeLabel}
                      @value-changed=${(
                        ev: CustomEvent<{ value: Record<string, unknown> }>
                      ) => this._updateConfig(ev.detail.value)}
                    ></ha-form>

                    <div class="sub-group">
                      <div class="field-label">Quick Background Presets</div>
                      <div class="pill-row">
                        <button
                          type="button"
                          class="pill-btn"
                          @click=${() => this._applyBackgroundPack('auto')}
                        >
                          <ha-icon icon="mdi:theme-light-dark"></ha-icon>
                          Auto Pack
                        </button>
                        <button
                          type="button"
                          class="pill-btn"
                          @click=${() => this._applyBackgroundPack('dark')}
                        >
                          <ha-icon icon="mdi:moon-waning-crescent"></ha-icon>
                          Dark Pack
                        </button>
                        <button
                          type="button"
                          class="pill-btn"
                          @click=${() => this._applyBackgroundPack('light')}
                        >
                          <ha-icon icon="mdi:white-balance-sunny"></ha-icon>
                          Light Pack
                        </button>
                        <button
                          type="button"
                          class="pill-btn"
                          @click=${() => this._applyBackgroundPack('builtin')}
                        >
                          <ha-icon icon="mdi:restore"></ha-icon>
                          Built-in
                        </button>
                      </div>
                      <p class="helper-text">
                        <strong>Auto Pack</strong> switches between
                        <code>/local/prayer-card/light/*.webp</code> and
                        <code>/dark/*.webp</code> with Home Assistant's theme.
                      </p>
                    </div>

                    <div class="sub-group">
                      <div class="field-label">Everyday Default Artwork</div>
                      <div class="pill-row">
                        ${DEFAULT_BACKGROUND_VARIANTS.map((variant) => {
                          const isSelected =
                            this._getSelectedDefaultFilename() ===
                            variant.filename;
                          return html`
                            <button
                              type="button"
                              class="pill-btn ${isSelected ? 'active' : ''}"
                              @click=${() =>
                                this._selectDefaultVariant(variant.filename)}
                            >
                              ${variant.label}
                            </button>
                          `;
                        })}
                      </div>
                    </div>

                    <div class="bg-list">
                      ${ISLAMIC_EVENT_IDS.map((id) => {
                        const val = config.backgrounds?.[id] ?? '';
                        const resolved = resolveEventBackground(
                          id,
                          config.backgrounds,
                          overlayStyle,
                          config.backgrounds_dark,
                          isHassDarkMode(this.hass)
                        );
                        return html`
                          <div class="bg-row">
                            <div
                              class="bg-swatch"
                              title=${EVENT_LABELS[id].description}
                              style=${styleMap({
                                'background-image': resolved.backgroundImage,
                              })}
                            ></div>
                            <ha-form
                              class="bg-input"
                              .hass=${this.hass}
                              .data=${{ url: val }}
                              .schema=${[
                                {
                                  name: 'url',
                                  label: EVENT_LABELS[id].description,
                                  selector: { text: {} },
                                },
                              ]}
                              .computeLabel=${this._computeLabel}
                              @value-changed=${(
                                ev: CustomEvent<{ value: { url?: string } }>
                              ) =>
                                this._handleBackgroundInput(
                                  id,
                                  ev.detail.value.url ?? '',
                                  'default'
                                )}
                            ></ha-form>
                          </div>
                        `;
                      })}
                    </div>

                    <details class="dark-bg-details">
                      <summary class="dark-bg-summary">
                        <span>Optional: Dark-Mode Background Overrides</span>
                        ${Object.values(config.backgrounds_dark ?? {}).filter(
                          (v) => Boolean(v?.trim())
                        ).length > 0
                          ? html`<span class="dark-bg-badge">
                              ${Object.values(
                                config.backgrounds_dark ?? {}
                              ).filter((v) => Boolean(v?.trim())).length}
                              set
                            </span>`
                          : nothing}
                      </summary>
                      <p class="helper-text">
                        Only needed if you want different images when Home
                        Assistant is in dark mode. Leave blank to reuse the main
                        image above with a dark scrim.
                      </p>
                      <div class="bg-list dark-bg-list">
                        ${ISLAMIC_EVENT_IDS.map((id) => {
                          const val = config.backgrounds_dark?.[id] ?? '';
                          const resolved = resolveEventBackground(
                            id,
                            config.backgrounds_dark,
                            'dark',
                            undefined,
                            true
                          );
                          return html`
                            <div class="bg-row">
                              <div
                                class="bg-swatch"
                                title=${`${EVENT_LABELS[id].description} (Dark)`}
                                style=${styleMap({
                                  'background-image': resolved.backgroundImage,
                                })}
                              ></div>
                              <ha-form
                                class="bg-input"
                                .hass=${this.hass}
                                .data=${{ url: val }}
                                .schema=${[
                                  {
                                    name: 'url',
                                    label: `${EVENT_LABELS[id].description} (Dark)`,
                                    selector: { text: {} },
                                  },
                                ]}
                                .computeLabel=${this._computeLabel}
                                @value-changed=${(
                                  ev: CustomEvent<{ value: { url?: string } }>
                                ) =>
                                  this._handleBackgroundInput(
                                    id,
                                    ev.detail.value.url ?? '',
                                    'dark'
                                  )}
                              ></ha-form>
                            </div>
                          `;
                        })}
                      </div>
                    </details>
                  </div>
                `
              : nothing}
          </div>
        </div>

        <!-- Secondary Outlined Groups -->
        <ha-expansion-panel outlined class="group">
          <div slot="header" class="panel-header">
            <ha-icon icon="mdi:earth"></ha-icon>
            <div class="panel-titles">
              <div class="panel-name">Language &amp; Region</div>
              <div class="panel-summary">${this._regionSummary()}</div>
            </div>
          </div>
          <div class="panel-body">
            <ha-form
              .hass=${this.hass}
              .data=${{
                language: effectiveLanguage,
                time_format: config.time_format ?? DEFAULT_CONFIG.time_format,
              }}
              .schema=${REGION_SCHEMA}
              .computeLabel=${this._computeLabel}
              @value-changed=${(
                ev: CustomEvent<{ value: Record<string, unknown> }>
              ) => this._updateConfig(ev.detail.value)}
            ></ha-form>
          </div>
        </ha-expansion-panel>

        <ha-expansion-panel outlined class="group">
          <div slot="header" class="panel-header">
            <ha-icon icon="mdi:tune-variant"></ha-icon>
            <div class="panel-titles">
              <div class="panel-name">Prayer Entities (Optional)</div>
              <div class="panel-summary">${this._entitiesSummary()}</div>
            </div>
          </div>
          <div class="panel-body">
            <p class="helper-text">
              Home Assistant's built-in <code>islamic_prayer_times</code>
              sensors are mapped automatically. Select any sensor below only if
              you want to override the default entity.
            </p>
            <ha-form
              .hass=${this.hass}
              .data=${entitiesData}
              .schema=${ENTITIES_SCHEMA}
              .computeLabel=${this._computeLabel}
              @value-changed=${this._handleEntitiesChanged}
            ></ha-form>
          </div>
        </ha-expansion-panel>
      </div>
    `;
  }

  static styles = css`
    :host {
      display: block;
    }

    .editor-root {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .essentials {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .field-label {
      font-size: 0.82rem;
      font-weight: 500;
      color: var(--secondary-text-color);
      margin-bottom: 6px;
    }

    /* Visual Segmented Cards (Layout Switcher) */
    .segmented-grid {
      display: grid;
      gap: 8px;
    }

    .segmented-grid.two-col {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .seg-card {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 12px;
      border-radius: var(--ha-card-border-radius, 12px);
      border: 1px solid var(--divider-color);
      background: var(--card-background-color, transparent);
      color: var(--primary-text-color);
      font-family: inherit;
      text-align: start;
      cursor: pointer;
      transition: border-color 140ms ease, background-color 140ms ease;
    }

    .seg-card:hover {
      background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.06);
    }

    .seg-card.active {
      border-color: var(--primary-color);
      background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.12);
    }

    .seg-card ha-icon {
      color: var(--secondary-text-color);
      flex: none;
    }

    .seg-card.active ha-icon {
      color: var(--primary-color);
    }

    .seg-text {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }

    .seg-title {
      font-size: 0.9rem;
      font-weight: 600;
      line-height: 1.2;
    }

    .seg-sub {
      font-size: 0.76rem;
      color: var(--secondary-text-color);
      line-height: 1.2;
    }

    /* Unified Accordion Sections Container */
    .sections {
      border: 1px solid var(--divider-color);
      border-radius: var(--ha-card-border-radius, 12px);
      overflow: hidden;
    }

    .section + .section {
      border-top: 1px solid var(--divider-color);
    }

    .section-head {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 12px 12px 16px;
      cursor: pointer;
      outline: none;
      transition: background-color 120ms ease;
    }

    .section-head:hover,
    .section-head:focus-visible {
      background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.06);
    }

    .section.hidden .section-head {
      cursor: default;
    }

    .section-icon {
      display: grid;
      place-items: center;
      flex: none;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      color: var(--primary-color);
      background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.12);
      transition: color 120ms ease, background-color 120ms ease;
    }

    .section.hidden .section-icon {
      color: var(--disabled-text-color, #bdbdbd);
      background: var(--secondary-background-color);
    }

    .section-titles {
      flex: 1;
      min-width: 0;
    }

    .section-name {
      font-size: 0.95rem;
      font-weight: 500;
      color: var(--primary-text-color);
    }

    .section.hidden .section-name {
      color: var(--secondary-text-color);
    }

    .section-summary {
      color: var(--secondary-text-color);
      font-size: 0.82rem;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      margin-top: 1px;
    }

    .chevron {
      color: var(--secondary-text-color);
      transition: transform 150ms ease;
      flex: none;
    }

    .section.open .chevron {
      transform: rotate(180deg);
    }

    .section.hidden .chevron {
      visibility: hidden;
    }

    .section-body {
      display: flex;
      flex-direction: column;
      gap: 14px;
      padding: 6px 16px 16px;
    }

    .sub-group {
      display: flex;
      flex-direction: column;
    }

    /* Interactive Pills */
    .pill-row {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }

    .pill-btn {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 6px 11px;
      border-radius: 999px;
      border: 1px solid var(--divider-color);
      background: var(--card-background-color, transparent);
      color: var(--primary-text-color);
      font-family: inherit;
      font-size: 0.8rem;
      font-weight: 500;
      cursor: pointer;
      transition: border-color 120ms ease, background-color 120ms ease,
        color 120ms ease;
    }

    .pill-btn ha-icon {
      --mdc-icon-size: 15px;
    }

    .pill-btn:hover {
      background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.08);
    }

    .pill-btn.active {
      border-color: var(--primary-color);
      background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.16);
      color: var(--primary-color);
      font-weight: 600;
    }

    .inline-actions {
      display: flex;
      justify-content: flex-end;
      margin-top: -6px;
    }

    .text-btn {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      border: none;
      background: transparent;
      color: var(--primary-color);
      font-family: inherit;
      font-size: 0.8rem;
      font-weight: 500;
      cursor: pointer;
      padding: 4px 6px;
      border-radius: 6px;
    }

    .text-btn ha-icon {
      --mdc-icon-size: 16px;
    }

    .text-btn:hover {
      background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.08);
    }

    /* Background Rows with Live 2:1 Swatch Previews */
    .bg-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .bg-row {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .bg-swatch {
      width: 56px;
      height: 28px;
      flex: none;
      border-radius: 6px;
      border: 1px solid var(--divider-color);
      background-color: var(--card-background-color, #1c1c1c);
      background-size: cover;
      background-position: center;
    }

    .bg-input {
      flex: 1;
      width: 100%;
    }

    .dark-bg-details {
      border: 1px solid var(--divider-color);
      border-radius: 10px;
      padding: 8px 12px;
      background: var(--secondary-background-color, transparent);
    }

    .dark-bg-summary {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      cursor: pointer;
      font-size: 0.84rem;
      font-weight: 500;
      color: var(--primary-text-color);
      user-select: none;
    }

    .dark-bg-badge {
      font-size: 0.72rem;
      font-weight: 600;
      padding: 2px 8px;
      border-radius: 999px;
      color: var(--primary-color);
      background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.14);
    }

    .dark-bg-list {
      margin-top: 10px;
    }

    /* Outlined Expansion Panels */
    .panel-header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 4px 0;
    }

    .panel-header ha-icon {
      color: var(--secondary-text-color);
      flex: none;
    }

    .panel-titles {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }

    .panel-name {
      font-weight: 500;
      line-height: 1.25;
    }

    .panel-summary {
      font-size: 0.8rem;
      color: var(--secondary-text-color);
      line-height: 1.25;
    }

    .panel-body {
      padding: 8px 4px 12px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .helper-text {
      margin: 4px 0 0;
      font-size: 0.8rem;
      line-height: 1.45;
      color: var(--secondary-text-color);
    }

    code {
      font-family: var(--code-font-family, monospace);
      font-size: 0.82em;
      padding: 1px 4px;
      border-radius: 4px;
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.15));
    }
  `;
}

if (!customElements.get(EDITOR_TAG)) {
  customElements.define(EDITOR_TAG, IslamicPrayerTimesCardEditor);
}
