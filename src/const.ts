import {
  IslamicEventId,
  IslamicPrayerTimesCardConfig,
  PrayerKey,
} from './types.js';

export const CARD_VERSION = '1.2.0';
export const CARD_TAG = 'islamic-prayer-times-card';
export const EDITOR_TAG = 'islamic-prayer-times-card-editor';

export const PRAYER_ORDER: readonly PrayerKey[] = [
  'fajr',
  'sunrise',
  'dhuhr',
  'asr',
  'maghrib',
  'isha',
  'midnight',
] as const;

export const DEFAULT_ENTITIES: Record<PrayerKey, string> = {
  fajr: 'sensor.islamic_prayer_times_fajr_prayer',
  sunrise: 'sensor.islamic_prayer_times_sunrise_time',
  dhuhr: 'sensor.islamic_prayer_times_dhuhr_prayer',
  asr: 'sensor.islamic_prayer_times_asr_prayer',
  maghrib: 'sensor.islamic_prayer_times_maghrib_prayer',
  isha: 'sensor.islamic_prayer_times_isha_prayer',
  midnight: 'sensor.islamic_prayer_times_midnight_time',
};

export const ENTITY_SUFFIX_PATTERNS: Record<PrayerKey, string[]> = {
  fajr: ['_fajr_prayer', 'fajr_prayer', '_fajr'],
  sunrise: ['_sunrise_time', 'sunrise_time', '_sunrise'],
  dhuhr: ['_dhuhr_prayer', 'dhuhr_prayer', '_dhuhr'],
  asr: ['_asr_prayer', 'asr_prayer', '_asr'],
  maghrib: ['_maghrib_prayer', 'maghrib_prayer', '_maghrib'],
  isha: ['_isha_prayer', 'isha_prayer', '_isha'],
  midnight: ['_midnight_time', 'midnight_time', '_midnight'],
};

export interface PrayerMetadata {
  nameEn: string;
  nameAr: string;
  icon: string;
  isOptional: boolean;
}

export const PRAYER_METADATA: Record<PrayerKey, PrayerMetadata> = {
  fajr: {
    nameEn: 'Fajr',
    nameAr: 'الفجر',
    icon: 'mdi:weather-sunset-up',
    isOptional: false,
  },
  sunrise: {
    nameEn: 'Sunrise',
    nameAr: 'الشروق',
    icon: 'mdi:weather-sunny',
    isOptional: true,
  },
  dhuhr: {
    nameEn: 'Dhuhr',
    nameAr: 'الظهر',
    icon: 'mdi:white-balance-sunny',
    isOptional: false,
  },
  asr: {
    nameEn: 'Asr',
    nameAr: 'العصر',
    icon: 'mdi:weather-partly-cloudy',
    isOptional: false,
  },
  maghrib: {
    nameEn: 'Maghrib',
    nameAr: 'المغرب',
    icon: 'mdi:weather-sunset-down',
    isOptional: false,
  },
  isha: {
    nameEn: 'Isha',
    nameAr: 'العشاء',
    icon: 'mdi:weather-night',
    isOptional: false,
  },
  midnight: {
    nameEn: 'Midnight',
    nameAr: 'منتصف الليل',
    icon: 'mdi:moon-waning-crescent',
    isOptional: true,
  },
};

export const HIJRI_MONTHS_EN: readonly string[] = [
  'Muharram',
  'Safar',
  "Rabi' al-Awwal",
  "Rabi' al-Thani",
  'Jumada al-Ula',
  'Jumada al-Akhirah',
  'Rajab',
  "Sha'ban",
  'Ramadan',
  'Shawwal',
  "Dhu al-Qi'dah",
  'Dhu al-Hijjah',
] as const;

export const HIJRI_MONTHS_AR: readonly string[] = [
  'محرم',
  'صفر',
  'ربيع الأول',
  'ربيع الآخر',
  'جمادى الأولى',
  'جمادى الآخرة',
  'رجب',
  'شعبان',
  'رمضان',
  'شوال',
  'ذو القعدة',
  'ذو الحجة',
] as const;

export const EVENT_LABELS: Record<
  IslamicEventId,
  { en: string; ar: string; description: string }
> = {
  default: {
    en: 'Everyday',
    ar: 'الافتراضي',
    description: 'Default everyday theme',
  },
  ramadan: {
    en: 'Ramadan Mubarak',
    ar: 'رمضان مبارك',
    description: 'Ramadan (1–30 Ramadan)',
  },
  eid_al_fitr: {
    en: 'Eid al-Fitr',
    ar: 'عيد الفطر المبارك',
    description: 'Eid al-Fitr (1–3 Shawwal)',
  },
  hajj: {
    en: 'Days of Hajj',
    ar: 'أيام الحج',
    description: 'Dhul Hijjah & Arafah (1–9 Dhu al-Hijjah)',
  },
  eid_al_adha: {
    en: 'Eid al-Adha',
    ar: 'عيد الأضحى المبارك',
    description: 'Eid al-Adha (10–13 Dhu al-Hijjah)',
  },
  islamic_new_year: {
    en: 'Muharram & Ashura',
    ar: 'العام الهجري الجديد',
    description: 'Islamic New Year & Ashura (1–10 Muharram)',
  },
};

export const ISLAMIC_EVENT_IDS: readonly IslamicEventId[] = [
  'default',
  'ramadan',
  'eid_al_fitr',
  'hajj',
  'eid_al_adha',
  'islamic_new_year',
] as const;

export interface DefaultBackgroundVariant {
  id: string;
  label: string;
  filename: string;
}

export const DEFAULT_BACKGROUND_VARIANTS: readonly DefaultBackgroundVariant[] = [
  { id: 'classic', label: 'Classic Mosque', filename: 'default.webp' },
  { id: 'arch', label: 'Courtyard Arch', filename: 'default_arch.webp' },
  { id: 'desert', label: 'Desert Oasis', filename: 'default_desert.webp' },
  { id: 'geometric', label: 'Geometric', filename: 'default_geometric.webp' },
] as const;

export const OBLIGATORY_PRAYER_ORDER: readonly PrayerKey[] = [
  'fajr',
  'dhuhr',
  'asr',
  'maghrib',
  'isha',
] as const;

export const FONT_SIZE_MIN_PCT = 60;
export const FONT_SIZE_MAX_PCT = 180;
export const FONT_SIZE_DEFAULT_PCT = 100;
export const FONT_SIZE_STEP_PCT = 5;

export const DEFAULT_CONFIG: IslamicPrayerTimesCardConfig = {
  type: `custom:${CARD_TAG}`,
  layout: 'horizontal',
  language: 'auto',
  time_format: 'auto',
  compact: false,
  font_scale: 1,
  sections: {
    header: {
      enabled: true,
      show_hijri: true,
      show_gregorian: true,
      show_event_badge: true,
      hijri_offset: 0,
    },
    countdown: {
      enabled: true,
      show_label: true,
      show_next_prayer: true,
      show_progress_bar: true,
    },
    prayers: {
      enabled: true,
      show_icons: true,
    },
    footer: {
      enabled: false,
      show_sunrise: true,
      show_midnight: true,
      show_icons: true,
    },
  },
  theme: {
    preview_event: 'auto',
    overlay_style: 'auto',
    overlay_opacity: 0.55,
  },
};
