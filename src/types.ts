export type PrayerKey =
  | 'fajr'
  | 'sunrise'
  | 'dhuhr'
  | 'asr'
  | 'maghrib'
  | 'isha'
  | 'midnight';

export type IslamicEventId =
  | 'default'
  | 'ramadan'
  | 'eid_al_fitr'
  | 'hajj'
  | 'eid_al_adha'
  | 'islamic_new_year';

export type CardLayoutOption = 'horizontal' | 'vertical';
export type SupportedLocale =
  | 'en'
  | 'ar'
  | 'tr'
  | 'ms'
  | 'id'
  | 'ur'
  | 'fr'
  | 'de';
export type LanguageOption = 'auto' | SupportedLocale;
export type PreviewEventOption = 'auto' | IslamicEventId;
export type TimeFormatOption = 'auto' | '12h' | '24h';
export type CountdownFormatOption = 'hh:mm:ss' | 'hh:mm';
export type OverlayStyleOption = 'auto' | 'dark' | 'light';
export type ResolvedOverlayStyle = 'dark' | 'light';

export interface PrayerEntitiesConfig {
  fajr?: string;
  sunrise?: string;
  dhuhr?: string;
  asr?: string;
  maghrib?: string;
  isha?: string;
  midnight?: string;
}

export interface EventBackgroundsConfig {
  default?: string;
  ramadan?: string;
  eid_al_fitr?: string;
  hajj?: string;
  eid_al_adha?: string;
  islamic_new_year?: string;
}

export type TextAlignmentOption = 'start' | 'center' | 'end';

export interface HeaderFontSizesConfig {
  /** Title / eyebrow size in % (60–180, default 100) */
  title?: number;
  /** Hijri date size in % (60–180, default 100) */
  hijri_date?: number;
  /** Gregorian date size in % (60–180, default 100) */
  gregorian_date?: number;
  /** Islamic event badge size in % (60–180, default 100) */
  event_badge?: number;
}

export interface CountdownFontSizesConfig {
  /** Main HH:MM countdown size in % (60–180, default 100) */
  countdown?: number;
  /** Next prayer name & time subtitle size in % (60–180, default 100) */
  next_prayer?: number;
}

export interface PrayersFontSizesConfig {
  /** Prayer tile / row name size in % (60–180, default 100) */
  name?: number;
  /** Prayer tile / row time size in % (60–180, default 100) */
  time?: number;
}

export interface HeaderSectionConfig {
  enabled?: boolean;
  title?: string;
  alignment?: TextAlignmentOption;
  show_hijri?: boolean;
  show_gregorian?: boolean;
  show_event_badge?: boolean;
  hijri_offset?: number;
  font_sizes?: HeaderFontSizesConfig;
}

export interface CountdownSectionConfig {
  enabled?: boolean;
  alignment?: TextAlignmentOption;
  show_label?: boolean;
  show_next_prayer?: boolean;
  show_progress_bar?: boolean;
  font_sizes?: CountdownFontSizesConfig;
}

export interface PrayersSectionConfig {
  enabled?: boolean;
  show_icons?: boolean;
  font_sizes?: PrayersFontSizesConfig;
}

export interface FooterSectionConfig {
  enabled?: boolean;
  show_sunrise?: boolean;
  show_midnight?: boolean;
  show_icons?: boolean;
  /** Sunrise & Midnight footer size in % (60–180, default 100) */
  font_size?: number;
}

export interface CardSectionsConfig {
  header?: HeaderSectionConfig;
  countdown?: CountdownSectionConfig;
  prayers?: PrayersSectionConfig;
  footer?: FooterSectionConfig;
}

export interface CardThemeConfig {
  preview_event?: PreviewEventOption;
  overlay_style?: OverlayStyleOption;
  overlay_opacity?: number;
  backgrounds?: EventBackgroundsConfig;
  backgrounds_dark?: EventBackgroundsConfig;
}

/** Flat font size map (percentage 60–180, default 100) used internally and for legacy overrides */
export interface FontSizesConfig {
  title?: number;
  countdown?: number;
  next_prayer?: number;
  hijri_date?: number;
  gregorian_date?: number;
  event_badge?: number;
  prayer_name?: number;
  prayer_time?: number;
  footer?: number;
}

export interface IslamicPrayerTimesCardConfig {
  type: string;
  layout?: CardLayoutOption;
  language?: LanguageOption;
  time_format?: TimeFormatOption;
  compact?: boolean;
  font_scale?: number;
  /** Structured section configuration (clock-weather-card style) */
  sections?: CardSectionsConfig;
  /** Structured theme & backgrounds configuration */
  theme?: CardThemeConfig;
  entities?: PrayerEntitiesConfig;

  /* --- Legacy flat keys (still fully supported for backwards compatibility) --- */
  title?: string;
  show_prayers?: boolean;
  show_prayer_icons?: boolean;
  show_sunrise?: boolean;
  show_midnight?: boolean;
  show_header?: boolean;
  show_event_badge?: boolean;
  show_hijri_date?: boolean;
  show_gregorian_date?: boolean;
  show_countdown?: boolean;
  show_next_prayer_label?: boolean;
  show_next_prayer_time?: boolean;
  show_progress_bar?: boolean;
  /** @deprecated Ignored; the card always renders a battery-friendly HH:MM countdown */
  countdown_format?: CountdownFormatOption;
  /** @deprecated Prefer `language: 'ar'`; still supported for backwards compatibility */
  use_arabic_names?: boolean;
  hijri_offset?: number;
  preview_event?: PreviewEventOption;
  overlay_opacity?: number;
  overlay_style?: OverlayStyleOption;
  font_sizes?: FontSizesConfig;
  backgrounds?: EventBackgroundsConfig;
  backgrounds_dark?: EventBackgroundsConfig;
}

export interface NormalizedCardConfig {
  type: string;
  layout: CardLayoutOption;
  language: LanguageOption;
  use_arabic_names: boolean;
  time_format: TimeFormatOption;
  compact: boolean;
  font_scale: number;
  entities: PrayerEntitiesConfig;
  sections: {
    header: {
      enabled: boolean;
      title?: string;
      alignment?: TextAlignmentOption;
      show_hijri: boolean;
      show_gregorian: boolean;
      show_event_badge: boolean;
      hijri_offset: number;
      font_sizes: HeaderFontSizesConfig;
    };
    countdown: {
      enabled: boolean;
      alignment?: TextAlignmentOption;
      show_label: boolean;
      show_next_prayer: boolean;
      show_progress_bar: boolean;
      font_sizes: CountdownFontSizesConfig;
    };
    prayers: {
      enabled: boolean;
      show_icons: boolean;
      font_sizes: PrayersFontSizesConfig;
    };
    footer: {
      enabled: boolean;
      show_sunrise: boolean;
      show_midnight: boolean;
      show_icons: boolean;
      font_size?: number;
    };
  };
  theme: {
    preview_event: PreviewEventOption;
    overlay_style: OverlayStyleOption;
    overlay_opacity: number;
    backgrounds: EventBackgroundsConfig;
    backgrounds_dark: EventBackgroundsConfig;
  };
}

export interface HassEntity {
  entity_id: string;
  state: string;
  attributes: Record<string, unknown>;
  last_changed?: string;
  last_updated?: string;
}

export interface HassLocale {
  language?: string;
  time_format?: '12' | '24' | 'language' | 'system';
  first_weekday?: string;
}

export interface HassConfig {
  latitude?: number;
  longitude?: number;
  location_name?: string;
  time_zone?: string;
}

export interface HassThemes {
  darkMode?: boolean;
  default_theme?: string;
  default_dark_theme?: string;
}

export interface HomeAssistant {
  states: Record<string, HassEntity | undefined>;
  config: HassConfig;
  locale?: HassLocale;
  language?: string;
  themes?: HassThemes;
  callService?: (
    domain: string,
    service: string,
    serviceData?: Record<string, unknown>
  ) => Promise<void>;
  formatEntityState?: (stateObj: HassEntity) => string;
}

export interface HijriDateInfo {
  day: number;
  month: number; // 1-12
  year: number;
  monthNameEn: string;
  monthNameAr: string;
  formattedEn: string;
  formattedAr: string;
}

export interface IslamicEventInfo {
  id: IslamicEventId;
  variant:
    | 'default'
    | 'ramadan'
    | 'eid_al_fitr'
    | 'hajj'
    | 'arafah'
    | 'eid_al_adha'
    | 'islamic_new_year'
    | 'muharram_ashura'
    | 'ashura';
  labelEn: string;
  labelAr: string;
  isSpecial: boolean;
  isPreview?: boolean;
}

export interface PrayerScheduleItem {
  key: PrayerKey;
  entityId: string;
  nameEn: string;
  nameAr: string;
  icon: string;
  time: Date | null;
  rawState: string | null;
  isOptional: boolean;
  isPassed: boolean;
  isCurrent: boolean;
  isNext: boolean;
}

export interface PrayerScheduleSummary {
  /** The 5 obligatory daily prayers (Fajr, Dhuhr, Asr, Maghrib, Isha) */
  items: PrayerScheduleItem[];
  /** Optional Sunrise marker displayed in the bottom-left footer when enabled */
  sunrise: PrayerScheduleItem | null;
  /** Optional Islamic Midnight marker displayed in the bottom-right footer when enabled */
  midnight: PrayerScheduleItem | null;
  currentPrayer: PrayerScheduleItem | null;
  nextPrayer: PrayerScheduleItem | null;
  previousPrayerTime: Date | null;
  nextPrayerTime: Date | null;
  remainingMs: number;
  progressPercent: number;
  hasAnyEntity: boolean;
}

export interface LovelaceCardEditor extends HTMLElement {
  hass?: HomeAssistant;
  setConfig(config: IslamicPrayerTimesCardConfig): void;
}
