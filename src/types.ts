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

export interface IslamicPrayerTimesCardConfig {
  type: string;
  title?: string;
  layout?: CardLayoutOption;
  entities?: PrayerEntitiesConfig;
  show_sunrise?: boolean;
  show_midnight?: boolean;
  show_header?: boolean;
  show_hijri_date?: boolean;
  show_gregorian_date?: boolean;
  show_progress_bar?: boolean;
  time_format?: TimeFormatOption;
  countdown_format?: CountdownFormatOption;
  language?: LanguageOption;
  /** @deprecated Prefer `language: 'ar'`; still supported for backwards compatibility */
  use_arabic_names?: boolean;
  hijri_offset?: number;
  preview_event?: PreviewEventOption;
  overlay_opacity?: number;
  overlay_style?: OverlayStyleOption;
  font_scale?: number;
  backgrounds?: EventBackgroundsConfig;
  backgrounds_dark?: EventBackgroundsConfig;
  compact?: boolean;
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
  items: PrayerScheduleItem[];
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
