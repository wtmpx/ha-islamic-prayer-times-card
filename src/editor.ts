import { LitElement, css, html, nothing } from 'lit';
import { property, state } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import {
  DEFAULT_BACKGROUND_VARIANTS,
  DEFAULT_CONFIG,
  DEFAULT_ENTITIES,
  EDITOR_TAG,
  EVENT_LABELS,
  FONT_SIZE_DEFAULT_PCT,
  FONT_SIZE_MAX_PCT,
  FONT_SIZE_MIN_PCT,
  FONT_SIZE_STEP_PCT,
  ISLAMIC_EVENT_IDS,
  PRAYER_METADATA,
  PRAYER_ORDER,
} from './const.js';
import {
  CardLayoutOption,
  CardThemeConfig,
  CountdownSectionConfig,
  EventBackgroundsConfig,
  FooterSectionConfig,
  HeaderSectionConfig,
  HomeAssistant,
  IslamicEventId,
  IslamicPrayerTimesCardConfig,
  NormalizedCardConfig,
  OverlayStyleOption,
  PrayerEntitiesConfig,
  PrayerKey,
  PrayersSectionConfig,
  PreviewEventOption,
  TextAlignmentOption,
} from './types.js';
import {
  clampFontScale,
  clampOverlayOpacity,
  clampPercentFontSize,
  isHassDarkMode,
  resolveEventBackground,
} from './utils/backgrounds.js';
import {
  normalizeConfig,
  patchCountdownSection,
  patchFooterSection,
  patchHeaderSection,
  patchPrayersSection,
  patchThemeConfig,
} from './utils/config.js';
import {
  resolveLanguage,
  SUPPORTED_LOCALES,
  TRANSLATIONS,
} from './utils/i18n.js';
import { detectPrayerEntities } from './utils/prayer-times.js';

type EditorSectionKey = 'header' | 'countdown' | 'prayers' | 'footer' | 'themes';

interface HaFormSchemaItem {
  name: string;
  label?: string;
  selector?: Record<string, unknown>;
  type?: string;
  schema?: HaFormSchemaItem[];
}

function makePercentSlider(name: string, label: string): HaFormSchemaItem {
  return {
    name,
    label,
    selector: {
      number: {
        min: FONT_SIZE_MIN_PCT,
        max: FONT_SIZE_MAX_PCT,
        step: FONT_SIZE_STEP_PCT,
        mode: 'slider',
        unit_of_measurement: '%',
      },
    },
  };
}

const GENERAL_SCHEMA: HaFormSchemaItem[] = [
  {
    name: 'compact',
    label: 'Compact Spacing',
    selector: { boolean: {} },
  },
  {
    name: 'font_scale',
    label: 'Global Font Scale',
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

const HEADER_SCHEMA: HaFormSchemaItem[] = [
  {
    name: 'title',
    label: 'Card Title (optional)',
    selector: { text: {} },
  },
  {
    type: 'grid',
    name: '',
    schema: [
      {
        name: 'show_hijri',
        label: 'Show Hijri Date',
        selector: { boolean: {} },
      },
      {
        name: 'show_gregorian',
        label: 'Show Gregorian Date',
        selector: { boolean: {} },
      },
      {
        name: 'show_event_badge',
        label: 'Show Islamic Event Badge',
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

const HEADER_FONT_SCHEMA: HaFormSchemaItem[] = [
  makePercentSlider('title', 'Title / Eyebrow'),
  makePercentSlider('hijri_date', 'Hijri Date'),
  makePercentSlider('gregorian_date', 'Gregorian Date'),
  makePercentSlider('event_badge', 'Event Badge'),
];

const COUNTDOWN_SCHEMA: HaFormSchemaItem[] = [
  {
    type: 'grid',
    name: '',
    schema: [
      {
        name: 'show_label',
        label: 'Show "Next Prayer" Label',
        selector: { boolean: {} },
      },
      {
        name: 'show_next_prayer',
        label: 'Show Next Prayer Name & Time',
        selector: { boolean: {} },
      },
      {
        name: 'show_progress_bar',
        label: 'Show Progress Bar',
        selector: { boolean: {} },
      },
    ],
  },
];

const COUNTDOWN_FONT_SCHEMA: HaFormSchemaItem[] = [
  makePercentSlider('countdown', 'Countdown Timer'),
  makePercentSlider('next_prayer', 'Next Prayer Subtitle'),
];

const PRAYERS_SCHEMA: HaFormSchemaItem[] = [
  {
    name: 'show_icons',
    label: 'Show Prayer Icons',
    selector: { boolean: {} },
  },
];

const PRAYERS_FONT_SCHEMA: HaFormSchemaItem[] = [
  makePercentSlider('name', 'Prayer Name'),
  makePercentSlider('time', 'Prayer Time'),
];

const FOOTER_SCHEMA: HaFormSchemaItem[] = [
  {
    type: 'grid',
    name: '',
    schema: [
      {
        name: 'show_sunrise',
        label: 'Show Sunrise (Left)',
        selector: { boolean: {} },
      },
      {
        name: 'show_midnight',
        label: 'Show Midnight (Right)',
        selector: { boolean: {} },
      },
      {
        name: 'show_icons',
        label: 'Show Footer Icons',
        selector: { boolean: {} },
      },
    ],
  },
  makePercentSlider('font_size', 'Footer Font Size'),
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

const ALIGNMENT_PILLS: Array<{
  value: TextAlignmentOption | undefined;
  label: string;
  icon: string;
}> = [
  { value: undefined, label: 'Auto', icon: 'mdi:auto-fix' },
  { value: 'start', label: 'Start', icon: 'mdi:format-align-left' },
  { value: 'center', label: 'Center', icon: 'mdi:format-align-center' },
  { value: 'end', label: 'End', icon: 'mdi:format-align-right' },
];

function buildBgSchemas(
  suffix = ''
): Record<IslamicEventId, HaFormSchemaItem[]> {
  const schemas = {} as Record<IslamicEventId, HaFormSchemaItem[]>;
  for (const id of ISLAMIC_EVENT_IDS) {
    schemas[id] = [
      {
        name: 'url',
        label: `${EVENT_LABELS[id].description}${suffix}`,
        selector: { text: {} },
      },
    ];
  }
  return schemas;
}

const MAIN_BG_SCHEMAS = buildBgSchemas();
const DARK_BG_SCHEMAS = buildBgSchemas(' (Dark)');

export class IslamicPrayerTimesCardEditor extends LitElement {
  @property({ attribute: false }) public hass?: HomeAssistant;
  @state() private _config?: IslamicPrayerTimesCardConfig;
  @state() private _openSection?: EditorSectionKey;

  private _norm: NormalizedCardConfig = normalizeConfig(DEFAULT_CONFIG);

  public setConfig(config: IslamicPrayerTimesCardConfig): void {
    this._config = { ...config };
    this._norm = normalizeConfig(config);
  }

  private _emitConfig(next: IslamicPrayerTimesCardConfig): void {
    if (next.entities && Object.keys(next.entities).length === 0) {
      delete next.entities;
    }

    if (next.sections) {
      const s = next.sections;
      if (s.header && Object.keys(s.header).length === 0) delete s.header;
      if (s.countdown && Object.keys(s.countdown).length === 0)
        delete s.countdown;
      if (s.prayers && Object.keys(s.prayers).length === 0) delete s.prayers;
      if (s.footer && Object.keys(s.footer).length === 0) delete s.footer;
      if (Object.keys(s).length === 0) delete next.sections;
    }

    if (next.theme) {
      if (
        next.theme.backgrounds &&
        Object.keys(next.theme.backgrounds).length === 0
      ) {
        delete next.theme.backgrounds;
      }
      if (
        next.theme.backgrounds_dark &&
        Object.keys(next.theme.backgrounds_dark).length === 0
      ) {
        delete next.theme.backgrounds_dark;
      }
      if (Object.keys(next.theme).length === 0) {
        delete next.theme;
      }
    }

    this._config = next;
    this._norm = normalizeConfig(next);
    this.dispatchEvent(
      new CustomEvent('config-changed', {
        detail: { config: next },
        bubbles: true,
        composed: true,
      })
    );
  }

  private _updateTopLevel(
    patch: Partial<IslamicPrayerTimesCardConfig>
  ): void {
    if (!this._config) return;
    const next: IslamicPrayerTimesCardConfig = {
      ...this._config,
      ...patch,
    };
    if ('language' in patch) {
      delete next.use_arabic_names;
    }
    if (next.font_scale === 1) {
      delete next.font_scale;
    }
    this._emitConfig(next);
  }

  private _updateHeader(patch: Partial<HeaderSectionConfig>): void {
    if (!this._config) return;
    this._emitConfig(patchHeaderSection(this._config, patch));
  }

  private _updateCountdown(patch: Partial<CountdownSectionConfig>): void {
    if (!this._config) return;
    this._emitConfig(patchCountdownSection(this._config, patch));
  }

  private _updatePrayers(patch: Partial<PrayersSectionConfig>): void {
    if (!this._config) return;
    this._emitConfig(patchPrayersSection(this._config, patch));
  }

  private _updateFooter(patch: Partial<FooterSectionConfig>): void {
    if (!this._config) return;
    this._emitConfig(patchFooterSection(this._config, patch));
  }

  private _updateTheme(patch: Partial<CardThemeConfig>): void {
    if (!this._config) return;
    this._emitConfig(patchThemeConfig(this._config, patch));
  }

  private _computeLabel = (schema: HaFormSchemaItem): string => {
    return schema.label ?? schema.name;
  };

  private _toggleSection(key: EditorSectionKey, disabled = false): void {
    if (disabled) return;
    this._openSection = this._openSection === key ? undefined : key;
  }

  private _setLayout(layout: CardLayoutOption): void {
    this._updateTopLevel({ layout });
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
    const current = this._norm.theme.backgrounds.default?.trim() ?? '';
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
      this._updateTheme({
        backgrounds: {},
        backgrounds_dark: {},
        overlay_style: 'auto',
        overlay_opacity: 0.55,
      });
      return;
    }

    const defaultFilename = this._getSelectedDefaultFilename() ?? 'default.webp';

    if (mode === 'auto') {
      this._updateTheme({
        backgrounds: this._buildPackUrls('light', defaultFilename),
        backgrounds_dark: this._buildPackUrls('dark', defaultFilename),
        overlay_style: 'auto',
        overlay_opacity: 0.3,
      });
      return;
    }

    this._updateTheme({
      backgrounds: this._buildPackUrls(mode, defaultFilename),
      backgrounds_dark: {},
      overlay_style: mode,
      overlay_opacity: mode === 'light' ? 0.25 : 0.35,
    });
  }

  private _selectDefaultVariant(filename: string): void {
    const theme = this._norm.theme;
    const nextBg: EventBackgroundsConfig = { ...theme.backgrounds };
    const nextDarkBg: EventBackgroundsConfig = { ...theme.backgrounds_dark };
    const hasDarkPack = Object.values(nextDarkBg).some((v) =>
      Boolean(v?.trim())
    );
    const currentDefault = nextBg.default?.trim() ?? '';

    if (hasDarkPack || theme.overlay_style === 'auto') {
      nextBg.default = `/local/prayer-card/light/${filename}`;
      nextDarkBg.default = `/local/prayer-card/dark/${filename}`;
      this._updateTheme({
        backgrounds: nextBg,
        backgrounds_dark: nextDarkBg,
        overlay_style: 'auto',
      });
      return;
    }

    const folder: 'dark' | 'light' =
      currentDefault.includes('/dark/') || theme.overlay_style === 'dark'
        ? 'dark'
        : 'light';
    nextBg.default = `/local/prayer-card/${folder}/${filename}`;
    this._updateTheme({ backgrounds: nextBg });
  }

  private _handleBackgroundInput(
    id: IslamicEventId,
    value: string,
    target: 'default' | 'dark' = 'default'
  ): void {
    const source =
      target === 'dark'
        ? this._norm.theme.backgrounds_dark
        : this._norm.theme.backgrounds;
    const nextBg: EventBackgroundsConfig = { ...source };
    if (value.trim()) {
      nextBg[id] = value;
    } else {
      delete nextBg[id];
    }
    this._updateTheme(
      target === 'dark' ? { backgrounds_dark: nextBg } : { backgrounds: nextBg }
    );
  }

  private _handleEntitiesChanged(
    ev: CustomEvent<{ value: Record<string, string | undefined> }>
  ): void {
    const cleaned: PrayerEntitiesConfig = {};
    for (const key of PRAYER_ORDER) {
      const val = ev.detail.value[key]?.trim();
      if (val) {
        cleaned[key as PrayerKey] = val;
      }
    }
    this._updateTopLevel({ entities: cleaned });
  }

  private _renderAlignmentPicker(
    current: TextAlignmentOption | undefined,
    onSelect: (alignment: TextAlignmentOption | undefined) => void
  ) {
    return html`
      <div class="sub-group">
        <div class="field-label">Alignment</div>
        <div class="pill-row">
          ${ALIGNMENT_PILLS.map(
            (pill) => html`
              <button
                type="button"
                class="pill-btn ${current === pill.value ? 'active' : ''}"
                @click=${() => onSelect(pill.value)}
              >
                <ha-icon icon=${pill.icon}></ha-icon>
                ${pill.label}
              </button>
            `
          )}
        </div>
      </div>
    `;
  }

  private _renderPercentFontGroup(
    currentMap: Record<string, number | undefined>,
    keys: readonly string[],
    schema: HaFormSchemaItem[],
    onChange: (next: Record<string, number | undefined>) => void,
    onReset: () => void
  ) {
    const data: Record<string, number> = {};
    let customCount = 0;
    for (const k of keys) {
      const val = currentMap[k];
      if (val !== undefined && val !== FONT_SIZE_DEFAULT_PCT) {
        customCount += 1;
        data[k] = val;
      } else {
        data[k] = FONT_SIZE_DEFAULT_PCT;
      }
    }

    return html`
      <details class="dark-bg-details">
        <summary class="dark-bg-summary">
          <span>Element Font Sizes (%)</span>
          ${customCount > 0
            ? html`<span class="dark-bg-badge">${customCount} custom</span>`
            : nothing}
        </summary>
        <div class="font-size-body">
          <ha-form
            .hass=${this.hass}
            .data=${data}
            .schema=${schema}
            .computeLabel=${this._computeLabel}
            @value-changed=${(
              ev: CustomEvent<{ value: Record<string, unknown> }>
            ) => {
              const next: Record<string, number | undefined> = {
                ...currentMap,
              };
              for (const k of keys) {
                const raw = ev.detail.value[k];
                if (typeof raw === 'number' && Number.isFinite(raw)) {
                  const pct = clampPercentFontSize(raw);
                  next[k] =
                    pct === undefined || pct === FONT_SIZE_DEFAULT_PCT
                      ? undefined
                      : pct;
                }
              }
              onChange(next);
            }}
          ></ha-form>
          ${customCount > 0
            ? html`
                <div class="inline-actions">
                  <button type="button" class="text-btn" @click=${onReset}>
                    <ha-icon icon="mdi:restore"></ha-icon>
                    Reset to 100%
                  </button>
                </div>
              `
            : nothing}
        </div>
      </details>
    `;
  }

  private _headerSummary(): string {
    const h = this._norm.sections.header;
    if (!h.enabled) return 'Hidden';
    const parts: string[] = [];
    if (h.title) parts.push(`"${h.title}"`);
    if (h.show_hijri) parts.push('Hijri');
    if (h.show_gregorian) parts.push('Gregorian');
    if (h.show_event_badge) parts.push('Badge');
    if (h.hijri_offset !== 0) {
      parts.push(`${h.hijri_offset > 0 ? `+${h.hijri_offset}` : h.hijri_offset}d`);
    }
    return parts.length > 0 ? parts.join(' · ') : 'Minimal';
  }

  private _countdownSummary(): string {
    const c = this._norm.sections.countdown;
    if (!c.enabled) return 'Hidden';
    const parts: string[] = [];
    parts.push(c.show_progress_bar ? 'Progress bar' : 'Divider');
    if (c.alignment) parts.push(`Align ${c.alignment}`);
    return parts.join(' · ');
  }

  private _prayersSummary(): string {
    const p = this._norm.sections.prayers;
    if (!p.enabled) return 'Hidden (Next Prayer only)';
    return p.show_icons ? '5 prayers · Icons on' : '5 prayers · Text only';
  }

  private _footerSummary(): string {
    const f = this._norm.sections.footer;
    if (!f.enabled) return 'Hidden';
    const items: string[] = [];
    if (f.show_sunrise) items.push('Sunrise (left)');
    if (f.show_midnight) items.push('Midnight (right)');
    return items.length > 0 ? items.join(' · ') : 'Enabled (none selected)';
  }

  private _themesSummary(): string {
    const t = this._norm.theme;
    const modeLabel =
      t.preview_event === 'auto'
        ? 'Auto event'
        : `Preview: ${EVENT_LABELS[t.preview_event].en}`;
    const customCount = Object.values(t.backgrounds).filter((v) =>
      Boolean(v?.trim())
    ).length;
    const darkCount = Object.values(t.backgrounds_dark).filter((v) =>
      Boolean(v?.trim())
    ).length;
    const bgLabel =
      customCount > 0 && darkCount > 0
        ? 'Auto light/dark pack'
        : customCount > 0
        ? `${customCount} custom`
        : darkCount > 0
        ? `${darkCount} dark custom`
        : 'Built-in artwork';
    const scrim =
      t.overlay_style === 'auto'
        ? 'Auto scrim'
        : t.overlay_style === 'light'
        ? 'Light scrim'
        : 'Dark scrim';
    const opacity = `${Math.round(clampOverlayOpacity(t.overlay_opacity) * 100)}%`;
    return [modeLabel, bgLabel, `${scrim} ${opacity}`].join(' · ');
  }

  private _regionSummary(): string {
    const haLang = this.hass?.locale?.language || this.hass?.language;
    const resolved = resolveLanguage(
      this._norm.language,
      this._norm.use_arabic_names,
      haLang
    );
    const langLabel =
      this._norm.language === 'auto'
        ? `Auto (${resolved.translations.code.toUpperCase()})`
        : resolved.translations.nativeName;
    const clockLabel =
      this._norm.time_format === 'auto'
        ? 'Auto clock'
        : this._norm.time_format === '12h'
        ? '12h'
        : '24h';
    return `${langLabel}${resolved.isRtl ? ' · RTL' : ''} · ${clockLabel}`;
  }

  private _entitiesSummary(): string {
    const overrides = Object.values(this._norm.entities).filter((v) =>
      Boolean(v?.trim())
    ).length;
    if (overrides > 0) {
      return `${overrides} custom override${overrides === 1 ? '' : 's'}`;
    }
    const detected = detectPrayerEntities(this.hass);
    const coreCount = (
      ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const
    ).filter((k) => Boolean(detected[k])).length;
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
        tabindex=${isHidden ? -1 : 0}
        aria-expanded=${isOpen}
        aria-disabled=${isHidden}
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
                @keydown=${(e: Event) => e.stopPropagation()}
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

    const norm = this._norm;
    const { header, countdown, prayers, footer } = norm.sections;
    const theme = norm.theme;
    const fontScale = clampFontScale(norm.font_scale);

    const effectiveLanguage =
      norm.language !== 'auto'
        ? norm.language
        : norm.use_arabic_names
        ? 'ar'
        : 'auto';

    const entitiesData: Record<string, string> = {};
    for (const key of PRAYER_ORDER) {
      entitiesData[key] = norm.entities[key] ?? '';
    }

    return html`
      <div class="editor-root">
        <!-- Quick Layout Switcher + Global Density/Scale -->
        <div class="essentials">
          <div class="field-label">Card Orientation</div>
          <div class="segmented-grid two-col">
            <button
              type="button"
              class="seg-card ${norm.layout === 'horizontal' ? 'active' : ''}"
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
              class="seg-card ${norm.layout === 'vertical' ? 'active' : ''}"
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
            .data=${{
              compact: norm.compact,
              font_scale: fontScale,
            }}
            .schema=${GENERAL_SCHEMA}
            .computeLabel=${this._computeLabel}
            @value-changed=${(
              ev: CustomEvent<{ value: Record<string, unknown> }>
            ) => this._updateTopLevel(ev.detail.value)}
          ></ha-form>
        </div>

        <!-- Structured Sections (clock-weather-card style) -->
        <div class="sections">
          <!-- 1. Header & Dates -->
          <div
            class="section ${!header.enabled ? 'hidden' : ''} ${this
              ._openSection === 'header' && header.enabled
              ? 'open'
              : ''}"
          >
            ${this._renderSectionHead({
              key: 'header',
              icon: 'mdi:calendar-month-outline',
              title: 'Header & Dates',
              summary: this._headerSummary(),
              hidden: !header.enabled,
              toggleChecked: header.enabled,
              onToggle: (checked) => {
                this._updateHeader({ enabled: checked });
                if (!checked && this._openSection === 'header') {
                  this._openSection = undefined;
                }
              },
            })}
            ${this._openSection === 'header' && header.enabled
              ? html`
                  <div class="section-body">
                    ${this._renderAlignmentPicker(header.alignment, (alignment) =>
                      this._updateHeader({ alignment })
                    )}

                    <ha-form
                      .hass=${this.hass}
                      .data=${{
                        title:
                          this._config.sections?.header?.title ??
                          this._config.title ??
                          '',
                        show_hijri: header.show_hijri,
                        show_gregorian: header.show_gregorian,
                        show_event_badge: header.show_event_badge,
                        hijri_offset: header.hijri_offset,
                      }}
                      .schema=${HEADER_SCHEMA}
                      .computeLabel=${this._computeLabel}
                      @value-changed=${(
                        ev: CustomEvent<{
                          value: Partial<HeaderSectionConfig>;
                        }>
                      ) => this._updateHeader(ev.detail.value)}
                    ></ha-form>

                    ${this._renderPercentFontGroup(
                      header.font_sizes as Record<string, number | undefined>,
                      ['title', 'hijri_date', 'gregorian_date', 'event_badge'],
                      HEADER_FONT_SCHEMA,
                      (font_sizes) => this._updateHeader({ font_sizes }),
                      () => this._updateHeader({ font_sizes: {} })
                    )}
                  </div>
                `
              : nothing}
          </div>

          <!-- 2. Next Prayer & Countdown -->
          <div
            class="section ${!countdown.enabled ? 'hidden' : ''} ${this
              ._openSection === 'countdown' && countdown.enabled
              ? 'open'
              : ''}"
          >
            ${this._renderSectionHead({
              key: 'countdown',
              icon: 'mdi:timer-outline',
              title: 'Next Prayer & Countdown',
              summary: this._countdownSummary(),
              hidden: !countdown.enabled,
              toggleChecked: countdown.enabled,
              onToggle: (checked) => {
                this._updateCountdown({ enabled: checked });
                if (!checked && this._openSection === 'countdown') {
                  this._openSection = undefined;
                }
              },
            })}
            ${this._openSection === 'countdown' && countdown.enabled
              ? html`
                  <div class="section-body">
                    ${this._renderAlignmentPicker(
                      countdown.alignment,
                      (alignment) => this._updateCountdown({ alignment })
                    )}

                    <ha-form
                      .hass=${this.hass}
                      .data=${{
                        show_label: countdown.show_label,
                        show_next_prayer: countdown.show_next_prayer,
                        show_progress_bar: countdown.show_progress_bar,
                      }}
                      .schema=${COUNTDOWN_SCHEMA}
                      .computeLabel=${this._computeLabel}
                      @value-changed=${(
                        ev: CustomEvent<{
                          value: Partial<CountdownSectionConfig>;
                        }>
                      ) => this._updateCountdown(ev.detail.value)}
                    ></ha-form>

                    ${this._renderPercentFontGroup(
                      countdown.font_sizes as Record<
                        string,
                        number | undefined
                      >,
                      ['countdown', 'next_prayer'],
                      COUNTDOWN_FONT_SCHEMA,
                      (font_sizes) => this._updateCountdown({ font_sizes }),
                      () => this._updateCountdown({ font_sizes: {} })
                    )}
                  </div>
                `
              : nothing}
          </div>

          <!-- 3. Prayer Times -->
          <div
            class="section ${!prayers.enabled ? 'hidden' : ''} ${this
              ._openSection === 'prayers' && prayers.enabled
              ? 'open'
              : ''}"
          >
            ${this._renderSectionHead({
              key: 'prayers',
              icon: 'mdi:mosque',
              title: 'Prayer Times',
              summary: this._prayersSummary(),
              hidden: !prayers.enabled,
              toggleChecked: prayers.enabled,
              onToggle: (checked) => {
                this._updatePrayers({ enabled: checked });
                if (!checked && this._openSection === 'prayers') {
                  this._openSection = undefined;
                }
              },
            })}
            ${this._openSection === 'prayers' && prayers.enabled
              ? html`
                  <div class="section-body">
                    <ha-form
                      .hass=${this.hass}
                      .data=${{
                        show_icons: prayers.show_icons,
                      }}
                      .schema=${PRAYERS_SCHEMA}
                      .computeLabel=${this._computeLabel}
                      @value-changed=${(
                        ev: CustomEvent<{
                          value: Partial<PrayersSectionConfig>;
                        }>
                      ) => this._updatePrayers(ev.detail.value)}
                    ></ha-form>

                    ${this._renderPercentFontGroup(
                      prayers.font_sizes as Record<string, number | undefined>,
                      ['name', 'time'],
                      PRAYERS_FONT_SCHEMA,
                      (font_sizes) => this._updatePrayers({ font_sizes }),
                      () => this._updatePrayers({ font_sizes: {} })
                    )}
                  </div>
                `
              : nothing}
          </div>

          <!-- 4. Sunrise & Midnight Footer -->
          <div
            class="section ${!footer.enabled ? 'hidden' : ''} ${this
              ._openSection === 'footer' && footer.enabled
              ? 'open'
              : ''}"
          >
            ${this._renderSectionHead({
              key: 'footer',
              icon: 'mdi:weather-sunset',
              title: 'Sunrise & Midnight Footer',
              summary: this._footerSummary(),
              hidden: !footer.enabled,
              toggleChecked: footer.enabled,
              onToggle: (checked) => {
                this._updateFooter({ enabled: checked });
                if (!checked && this._openSection === 'footer') {
                  this._openSection = undefined;
                }
              },
            })}
            ${this._openSection === 'footer' && footer.enabled
              ? html`
                  <div class="section-body">
                    <ha-form
                      .hass=${this.hass}
                      .data=${{
                        show_sunrise: footer.show_sunrise,
                        show_midnight: footer.show_midnight,
                        show_icons: footer.show_icons,
                        font_size: footer.font_size ?? FONT_SIZE_DEFAULT_PCT,
                      }}
                      .schema=${FOOTER_SCHEMA}
                      .computeLabel=${this._computeLabel}
                      @value-changed=${(
                        ev: CustomEvent<{
                          value: Partial<FooterSectionConfig>;
                        }>
                      ) => this._updateFooter(ev.detail.value)}
                    ></ha-form>
                  </div>
                `
              : nothing}
          </div>

          <!-- 5. Event Themes & Backgrounds -->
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
                              class="pill-btn ${theme.preview_event ===
                              pill.value
                                ? 'active'
                                : ''}"
                              @click=${() =>
                                this._updateTheme({
                                  preview_event: pill.value,
                                })}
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
                          class="pill-btn ${theme.overlay_style === 'auto'
                            ? 'active'
                            : ''}"
                          @click=${() =>
                            this._updateTheme({
                              overlay_style: 'auto' as OverlayStyleOption,
                            })}
                        >
                          <ha-icon icon="mdi:theme-light-dark"></ha-icon>
                          Auto (Follow HA)
                        </button>
                        <button
                          type="button"
                          class="pill-btn ${theme.overlay_style === 'dark'
                            ? 'active'
                            : ''}"
                          @click=${() =>
                            this._updateTheme({ overlay_style: 'dark' })}
                        >
                          <ha-icon icon="mdi:weather-night"></ha-icon>
                          Dark
                        </button>
                        <button
                          type="button"
                          class="pill-btn ${theme.overlay_style === 'light'
                            ? 'active'
                            : ''}"
                          @click=${() =>
                            this._updateTheme({ overlay_style: 'light' })}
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
                          theme.overlay_opacity
                        ),
                      }}
                      .schema=${OVERLAY_OPACITY_SCHEMA}
                      .computeLabel=${this._computeLabel}
                      @value-changed=${(
                        ev: CustomEvent<{ value: Partial<CardThemeConfig> }>
                      ) => this._updateTheme(ev.detail.value)}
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
                        const val = theme.backgrounds[id] ?? '';
                        const resolved = resolveEventBackground(
                          id,
                          theme.backgrounds,
                          theme.overlay_style,
                          theme.backgrounds_dark,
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
                              .schema=${MAIN_BG_SCHEMAS[id]}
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
                        ${Object.values(theme.backgrounds_dark).filter((v) =>
                          Boolean(v?.trim())
                        ).length > 0
                          ? html`<span class="dark-bg-badge">
                              ${Object.values(theme.backgrounds_dark).filter(
                                (v) => Boolean(v?.trim())
                              ).length}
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
                          const val = theme.backgrounds_dark[id] ?? '';
                          const resolved = resolveEventBackground(
                            id,
                            theme.backgrounds,
                            'dark',
                            theme.backgrounds_dark,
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
                                .schema=${DARK_BG_SCHEMAS[id]}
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
                time_format: norm.time_format,
              }}
              .schema=${REGION_SCHEMA}
              .computeLabel=${this._computeLabel}
              @value-changed=${(
                ev: CustomEvent<{ value: Record<string, unknown> }>
              ) => this._updateTopLevel(ev.detail.value)}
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

    .font-size-body {
      display: flex;
      flex-direction: column;
      gap: 10px;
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
