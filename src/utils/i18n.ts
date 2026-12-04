import {
  IslamicEventId,
  LanguageOption,
  PrayerKey,
  SupportedLocale,
} from '../types.js';

export interface EventTranslations {
  default: string;
  ramadan: string;
  eid_al_fitr: string;
  hajj: string;
  arafah: string;
  eid_al_adha: string;
  islamic_new_year: string;
  muharram_ashura: string;
  ashura: string;
}

export interface CardTranslations {
  code: SupportedLocale;
  nativeName: string;
  isRtl: boolean;
  hijriEra: string;
  hijriMonths: readonly string[];
  prayers: Record<PrayerKey, string>;
  events: EventTranslations;
  ui: {
    nextPrayer: string;
    remaining: string;
    nextBadge: string;
    nowBadge: string;
    previewBadge: string;
    emptyTitle: string;
    emptySubtitle: string;
  };
}

const RTL_LANG_CODES = new Set([
  'ar',
  'ur',
  'fa',
  'he',
  'ps',
  'ku',
  'dv',
  'sd',
  'ug',
  'yi',
]);

export const SUPPORTED_LOCALES: readonly SupportedLocale[] = [
  'en',
  'ar',
  'tr',
  'ms',
  'id',
  'ur',
  'fr',
  'de',
] as const;

export const TRANSLATIONS: Record<SupportedLocale, CardTranslations> = {
  en: {
    code: 'en',
    nativeName: 'English',
    isRtl: false,
    hijriEra: 'AH',
    hijriMonths: [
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
    ],
    prayers: {
      fajr: 'Fajr',
      sunrise: 'Sunrise',
      dhuhr: 'Dhuhr',
      asr: 'Asr',
      maghrib: 'Maghrib',
      isha: 'Isha',
      midnight: 'Midnight',
    },
    events: {
      default: 'Everyday',
      ramadan: 'Ramadan Mubarak',
      eid_al_fitr: 'Eid al-Fitr',
      hajj: 'Days of Hajj',
      arafah: 'Day of Arafah',
      eid_al_adha: 'Eid al-Adha',
      islamic_new_year: 'Islamic New Year',
      muharram_ashura: 'Muharram & Ashura',
      ashura: 'Day of Ashura',
    },
    ui: {
      nextPrayer: 'Next Prayer',
      remaining: 'remaining',
      nextBadge: 'Next',
      nowBadge: 'Now',
      previewBadge: 'Preview',
      emptyTitle: 'Islamic Prayer Times entities not detected yet',
      emptySubtitle:
        "Install Home Assistant's built-in Islamic Prayer Times integration or map custom entities in the visual editor.",
    },
  },

  ar: {
    code: 'ar',
    nativeName: 'العربية (Arabic)',
    isRtl: true,
    hijriEra: 'هـ',
    hijriMonths: [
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
    ],
    prayers: {
      fajr: 'الفجر',
      sunrise: 'الشروق',
      dhuhr: 'الظهر',
      asr: 'العصر',
      maghrib: 'المغرب',
      isha: 'العشاء',
      midnight: 'منتصف الليل',
    },
    events: {
      default: 'الافتراضي',
      ramadan: 'رمضان مبارك',
      eid_al_fitr: 'عيد الفطر المبارك',
      hajj: 'أيام الحج',
      arafah: 'يوم عرفة',
      eid_al_adha: 'عيد الأضحى المبارك',
      islamic_new_year: 'العام الهجري الجديد',
      muharram_ashura: 'محرم وعاشوراء',
      ashura: 'يوم عاشوراء',
    },
    ui: {
      nextPrayer: 'الصلاة القادمة',
      remaining: 'الوقت المتبقي',
      nextBadge: 'القادمة',
      nowBadge: 'الحالية',
      previewBadge: 'معاينة',
      emptyTitle: 'لم يتم العثور على كيانات أوقات الصلاة',
      emptySubtitle:
        'قم بتثبيت تكامل Islamic Prayer Times في Home Assistant أو حدد الكيانات من المحرر المرئي.',
    },
  },

  tr: {
    code: 'tr',
    nativeName: 'Türkçe (Turkish)',
    isRtl: false,
    hijriEra: 'H',
    hijriMonths: [
      'Muharrem',
      'Safer',
      'Rebiülevvel',
      'Rebiülahir',
      'Cemaziyelevvel',
      'Cemaziyelahir',
      'Recep',
      'Şaban',
      'Ramazan',
      'Şevval',
      'Zilkade',
      'Zilhicce',
    ],
    prayers: {
      fajr: 'İmsak',
      sunrise: 'Güneş',
      dhuhr: 'Öğle',
      asr: 'İkindi',
      maghrib: 'Akşam',
      isha: 'Yatsı',
      midnight: 'Gece Yarısı',
    },
    events: {
      default: 'Günlük',
      ramadan: 'Ramazan Mübarek',
      eid_al_fitr: 'Ramazan Bayramı',
      hajj: 'Zilhicce Günleri',
      arafah: 'Arefe Günü',
      eid_al_adha: 'Kurban Bayramı',
      islamic_new_year: 'Hicri Yılbaşı',
      muharram_ashura: 'Muharrem & Aşure',
      ashura: 'Aşure Günü',
    },
    ui: {
      nextPrayer: 'Sonraki Vakit',
      remaining: 'kaldı',
      nextBadge: 'Sıradaki',
      nowBadge: 'Şimdi',
      previewBadge: 'Önizleme',
      emptyTitle: 'Namaz vakti sensörleri bulunamadı',
      emptySubtitle:
        'Home Assistant Islamic Prayer Times entegrasyonunu ekleyin veya görsel düzenleyiciden sensörleri seçin.',
    },
  },

  ms: {
    code: 'ms',
    nativeName: 'Bahasa Melayu (Malay)',
    isRtl: false,
    hijriEra: 'H',
    hijriMonths: [
      'Muharam',
      'Safar',
      'Rabiulawal',
      'Rabiulakhir',
      'Jamadilawal',
      'Jamadilakhir',
      'Rejab',
      'Syaaban',
      'Ramadan',
      'Syawal',
      'Zulkaedah',
      'Zulhijjah',
    ],
    prayers: {
      fajr: 'Subuh',
      sunrise: 'Syuruk',
      dhuhr: 'Zohor',
      asr: 'Asar',
      maghrib: 'Maghrib',
      isha: 'Isyak',
      midnight: 'Tengah Malam',
    },
    events: {
      default: 'Harian',
      ramadan: 'Salam Ramadan',
      eid_al_fitr: 'Hari Raya Aidilfitri',
      hajj: 'Hari-Hari Haji',
      arafah: 'Hari Arafah',
      eid_al_adha: 'Hari Raya Aidiladha',
      islamic_new_year: 'Awal Muharam',
      muharram_ashura: 'Muharam & Asyura',
      ashura: 'Hari Asyura',
    },
    ui: {
      nextPrayer: 'Waktu Seterusnya',
      remaining: 'lagi',
      nextBadge: 'Seterusnya',
      nowBadge: 'Kini',
      previewBadge: 'Pratonton',
      emptyTitle: 'Entiti waktu solat belum dikesan',
      emptySubtitle:
        'Pasang integrasi Islamic Prayer Times Home Assistant atau pilih entiti dalam editor visual.',
    },
  },

  id: {
    code: 'id',
    nativeName: 'Bahasa Indonesia',
    isRtl: false,
    hijriEra: 'H',
    hijriMonths: [
      'Muharram',
      'Safar',
      'Rabiul Awal',
      'Rabiul Akhir',
      'Jumadil Awal',
      'Jumadil Akhir',
      'Rajab',
      'Syaban',
      'Ramadan',
      'Syawal',
      'Dzulqadah',
      'Dzulhijjah',
    ],
    prayers: {
      fajr: 'Subuh',
      sunrise: 'Terbit',
      dhuhr: 'Dzuhur',
      asr: 'Ashar',
      maghrib: 'Maghrib',
      isha: 'Isya',
      midnight: 'Tengah Malam',
    },
    events: {
      default: 'Harian',
      ramadan: 'Ramadan Mubarak',
      eid_al_fitr: 'Idul Fitri',
      hajj: 'Hari-Hari Haji',
      arafah: 'Hari Arafah',
      eid_al_adha: 'Idul Adha',
      islamic_new_year: 'Tahun Baru Islam',
      muharram_ashura: 'Muharram & Asyura',
      ashura: 'Hari Asyura',
    },
    ui: {
      nextPrayer: 'Sholat Berikutnya',
      remaining: 'tersisa',
      nextBadge: 'Berikutnya',
      nowBadge: 'Sekarang',
      previewBadge: 'Pratinjau',
      emptyTitle: 'Entitas jadwal sholat belum terdeteksi',
      emptySubtitle:
        'Pasang integrasi Islamic Prayer Times Home Assistant atau atur entitas di editor visual.',
    },
  },

  ur: {
    code: 'ur',
    nativeName: 'اردو (Urdu)',
    isRtl: true,
    hijriEra: 'ھ',
    hijriMonths: [
      'محرم',
      'صفر',
      'ربیع الاول',
      'ربیع الثانی',
      'جمادی الاول',
      'جمادی الثانی',
      'رجب',
      'شعبان',
      'رمضان',
      'شوال',
      'ذوالقعدہ',
      'ذوالحجہ',
    ],
    prayers: {
      fajr: 'فجر',
      sunrise: 'طلوع آفتاب',
      dhuhr: 'ظہر',
      asr: 'عصر',
      maghrib: 'مغرب',
      isha: 'عشاء',
      midnight: 'نصف شب',
    },
    events: {
      default: 'معمول',
      ramadan: 'رمضان مبارک',
      eid_al_fitr: 'عید الفطر',
      hajj: 'ایامِ حج',
      arafah: 'یومِ عرفہ',
      eid_al_adha: 'عید الاضحیٰ',
      islamic_new_year: 'اسلامی نیا سال',
      muharram_ashura: 'محرم و عاشورہ',
      ashura: 'یومِ عاشورہ',
    },
    ui: {
      nextPrayer: 'اگلی نماز',
      remaining: 'باقی',
      nextBadge: 'اگلی',
      nowBadge: 'جاری',
      previewBadge: 'پیش نظارہ',
      emptyTitle: 'اوقاتِ نماز کے سینسرز نہیں ملے',
      emptySubtitle:
        'ہوم اسسٹنٹ میں Islamic Prayer Times انٹیگریشن شامل کریں یا ایڈیٹر میں سینسرز منتخب کریں۔',
    },
  },

  fr: {
    code: 'fr',
    nativeName: 'Français (French)',
    isRtl: false,
    hijriEra: 'H',
    hijriMonths: [
      'Mouharram',
      'Safar',
      'Rabia al-Awwal',
      'Rabia al-Thani',
      'Joumada al-Oula',
      'Joumada al-Thania',
      'Rajab',
      'Chaabane',
      'Ramadan',
      'Chawwal',
      'Dhou al-Qi`da',
      'Dhou al-Hijja',
    ],
    prayers: {
      fajr: 'Fajr',
      sunrise: 'Lever',
      dhuhr: 'Dhuhr',
      asr: 'Asr',
      maghrib: 'Maghrib',
      isha: 'Isha',
      midnight: 'Minuit',
    },
    events: {
      default: 'Quotidien',
      ramadan: 'Ramadan Moubarak',
      eid_al_fitr: 'Aïd el-Fitr',
      hajj: 'Jours du Hajj',
      arafah: "Jour d'Arafat",
      eid_al_adha: 'Aïd el-Adha',
      islamic_new_year: 'Nouvel An Hégirien',
      muharram_ashura: 'Mouharram & Achoura',
      ashura: "Jour d'Achoura",
    },
    ui: {
      nextPrayer: 'Prochaine prière',
      remaining: 'restant',
      nextBadge: 'Suivante',
      nowBadge: 'En cours',
      previewBadge: 'Aperçu',
      emptyTitle: 'Entités de prière non détectées',
      emptySubtitle:
        "Installez l'intégration Islamic Prayer Times de Home Assistant ou configurez vos entités dans l'éditeur.",
    },
  },

  de: {
    code: 'de',
    nativeName: 'Deutsch (German)',
    isRtl: false,
    hijriEra: 'n. H.',
    hijriMonths: [
      'Muharram',
      'Safar',
      'Rabi al-Awwal',
      'Rabi al-Thani',
      'Dschumada al-Ula',
      'Dschumada al-Achira',
      'Radschab',
      'Schaban',
      'Ramadan',
      'Schawwal',
      'Dhu l-Qada',
      'Dhu l-Hiddscha',
    ],
    prayers: {
      fajr: 'Fadschr',
      sunrise: 'Sonnenaufgang',
      dhuhr: 'Dhuhr',
      asr: 'Asr',
      maghrib: 'Maghrib',
      isha: 'Ischa',
      midnight: 'Mitternacht',
    },
    events: {
      default: 'Alltag',
      ramadan: 'Ramadan Mubarak',
      eid_al_fitr: 'Eid al-Fitr',
      hajj: 'Tage des Hadsch',
      arafah: 'Tag von Arafat',
      eid_al_adha: 'Eid al-Adha',
      islamic_new_year: 'Islamisches Neujahr',
      muharram_ashura: 'Muharram & Aschura',
      ashura: 'Tag von Aschura',
    },
    ui: {
      nextPrayer: 'Nächstes Gebet',
      remaining: 'verbleibend',
      nextBadge: 'Nächstes',
      nowBadge: 'Jetzt',
      previewBadge: 'Vorschau',
      emptyTitle: 'Keine Gebetszeiten-Entitäten gefunden',
      emptySubtitle:
        'Installiere die Home Assistant Islamic Prayer Times Integration oder wähle Entitäten im visuellen Editor.',
    },
  },
};

export interface ResolvedLanguage {
  /** Built-in translation dictionary to use */
  translations: CardTranslations;
  /** BCP-47 locale string for Intl date/time formatting */
  intlLocale: string;
  /** True when the UI should render right-to-left (Arabic, Urdu, Persian, etc.) */
  isRtl: boolean;
  /** True when the matched language uses non-Latin script (for typography tweaks) */
  isArabicScript: boolean;
}

export function extractBaseLanguage(rawLocale?: string): string {
  if (!rawLocale) return 'en';
  return rawLocale.trim().toLowerCase().split(/[-_]/)[0] || 'en';
}

export function isRtlLanguage(rawLocale?: string): boolean {
  const base = extractBaseLanguage(rawLocale);
  return RTL_LANG_CODES.has(base);
}

/**
 * Resolves the active language from:
 * 1. Explicit config.language ('en' | 'ar' | 'tr' | 'ms' | 'id' | 'ur' | 'fr' | 'de')
 * 2. Legacy config.use_arabic_names === true -> 'ar'
 * 3. Home Assistant's configured language (hass.locale.language || hass.language)
 * 4. Browser navigator.language fallback -> 'en'
 */
export function resolveLanguage(
  configLanguage?: LanguageOption,
  useArabicNames?: boolean,
  haLanguage?: string
): ResolvedLanguage {
  if (configLanguage && configLanguage !== 'auto') {
    const dict = TRANSLATIONS[configLanguage] ?? TRANSLATIONS.en;
    return {
      translations: dict,
      intlLocale: configLanguage,
      isRtl: dict.isRtl,
      isArabicScript: configLanguage === 'ar' || configLanguage === 'ur',
    };
  }

  if (useArabicNames) {
    return {
      translations: TRANSLATIONS.ar,
      intlLocale: 'ar',
      isRtl: true,
      isArabicScript: true,
    };
  }

  const rawLocale =
    haLanguage ||
    (typeof navigator !== 'undefined' ? navigator.language : undefined) ||
    'en';
  const base = extractBaseLanguage(rawLocale);
  const matched = (SUPPORTED_LOCALES as readonly string[]).includes(base)
    ? TRANSLATIONS[base as SupportedLocale]
    : TRANSLATIONS.en;
  const rtl = isRtlLanguage(rawLocale);

  return {
    translations: matched,
    intlLocale: rawLocale,
    isRtl: rtl,
    isArabicScript: base === 'ar' || base === 'ur' || base === 'fa',
  };
}

export function getLocalizedEventLabel(
  eventId: IslamicEventId,
  variant: keyof EventTranslations,
  translations: CardTranslations
): string {
  return translations.events[variant] ?? translations.events[eventId] ?? '';
}
