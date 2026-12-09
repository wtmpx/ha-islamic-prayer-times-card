import {
  EVENT_LABELS,
  HIJRI_MONTHS_AR,
  HIJRI_MONTHS_EN,
} from '../const.js';
import {
  HijriDateInfo,
  IslamicEventId,
  IslamicEventInfo,
  PreviewEventOption,
} from '../types.js';
import { CardTranslations, extractBaseLanguage } from './i18n.js';

const HIJRI_CALENDAR_LOCALES = [
  'en-u-ca-islamic-umalqura',
  'en-u-ca-islamic-civil',
  'en-u-ca-islamic',
] as const;

let cachedFormatter: Intl.DateTimeFormat | null | undefined;
const gregorianFormatterCache = new Map<string, Intl.DateTimeFormat>();
const hijriMonthFormatterCache = new Map<string, Intl.DateTimeFormat | null>();
const MAX_FORMATTER_CACHE = 32;

function getCachedGregorianFormatter(localeKey: string): Intl.DateTimeFormat {
  const existing = gregorianFormatterCache.get(localeKey);
  if (existing) {
    return existing;
  }
  if (gregorianFormatterCache.size >= MAX_FORMATTER_CACHE) {
    gregorianFormatterCache.clear();
  }
  const formatter = new Intl.DateTimeFormat(localeKey || undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  gregorianFormatterCache.set(localeKey, formatter);
  return formatter;
}

function getCachedHijriMonthFormatter(
  intlLocale: string
): Intl.DateTimeFormat | null {
  if (hijriMonthFormatterCache.has(intlLocale)) {
    return hijriMonthFormatterCache.get(intlLocale) ?? null;
  }
  if (hijriMonthFormatterCache.size >= MAX_FORMATTER_CACHE) {
    hijriMonthFormatterCache.clear();
  }
  try {
    const formatter = new Intl.DateTimeFormat(
      `${intlLocale}-u-ca-islamic-umalqura`,
      { month: 'long' }
    );
    const resolved = formatter.resolvedOptions();
    if (resolved.calendar && resolved.calendar.startsWith('islamic')) {
      hijriMonthFormatterCache.set(intlLocale, formatter);
      return formatter;
    }
  } catch {
    // Fall through to cache null
  }
  hijriMonthFormatterCache.set(intlLocale, null);
  return null;
}

function getHijriFormatter(): Intl.DateTimeFormat | null {
  if (cachedFormatter !== undefined) {
    return cachedFormatter;
  }

  for (const locale of HIJRI_CALENDAR_LOCALES) {
    try {
      const formatter = new Intl.DateTimeFormat(locale, {
        day: 'numeric',
        month: 'numeric',
        year: 'numeric',
        numberingSystem: 'latn',
      });
      const resolved = formatter.resolvedOptions();
      if (resolved.calendar && resolved.calendar.startsWith('islamic')) {
        cachedFormatter = formatter;
        return cachedFormatter;
      }
    } catch {
      // Try next calendar identifier
    }
  }

  cachedFormatter = null;
  return null;
}

/**
 * Lightweight tabular (Kuwaiti) Hijri fallback used only if the browser's
 * Intl engine does not support any Islamic calendar.
 */
function gregorianToHijriFallback(date: Date): {
  day: number;
  month: number;
  year: number;
} {
  let day = date.getDate();
  let month = date.getMonth() + 1;
  let year = date.getFullYear();

  if (month < 3) {
    year -= 1;
    month += 12;
  }

  const a = Math.floor(year / 100);
  const b = 2 - a + Math.floor(a / 4);
  const jd =
    Math.floor(365.25 * (year + 4716)) +
    Math.floor(30.6001 * (month + 1)) +
    day +
    b -
    1524;

  const l = jd - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  const l2 = l - 10631 * n + 354;
  const j =
    Math.floor((10985 - l2) / 5316) * Math.floor((50 * l2) / 17719) +
    Math.floor(l2 / 5670) * Math.floor((43 * l2) / 15238);
  const l3 =
    l2 -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;

  const hMonth = Math.floor((24 * l3) / 709);
  const hDay = l3 - Math.floor((709 * hMonth) / 24);
  const hYear = 30 * n + j - 30;

  return {
    day: Math.max(1, Math.min(30, hDay)),
    month: Math.max(1, Math.min(12, hMonth)),
    year: hYear,
  };
}

export function clampHijriOffset(offset?: number): number {
  if (typeof offset !== 'number' || Number.isNaN(offset)) {
    return 0;
  }
  return Math.max(-2, Math.min(2, Math.round(offset)));
}

/**
 * Calculates the Hijri date for a given Gregorian Date using the native
 * Intl.DateTimeFormat('en-u-ca-islamic-umalqura') API with optional moon-sighting
 * day offset (-2 to +2).
 */
export function getHijriDate(date: Date, offsetDays = 0): HijriDateInfo {
  const clampedOffset = clampHijriOffset(offsetDays);
  // Use local noon to avoid DST transitions shifting the calendar date
  const shifted = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() + clampedOffset,
    12,
    0,
    0
  );

  let day = 1;
  let month = 1;
  let year = 1446;

  const formatter = getHijriFormatter();
  if (formatter) {
    const parts = formatter.formatToParts(shifted);
    const parsedDay = Number(parts.find((p) => p.type === 'day')?.value);
    const parsedMonth = Number(parts.find((p) => p.type === 'month')?.value);
    const parsedYear = Number(parts.find((p) => p.type === 'year')?.value);

    if (
      Number.isFinite(parsedDay) &&
      Number.isFinite(parsedMonth) &&
      Number.isFinite(parsedYear) &&
      parsedMonth >= 1 &&
      parsedMonth <= 12
    ) {
      day = parsedDay;
      month = parsedMonth;
      year = parsedYear;
    } else {
      ({ day, month, year } = gregorianToHijriFallback(shifted));
    }
  } else {
    ({ day, month, year } = gregorianToHijriFallback(shifted));
  }

  const monthNameEn = HIJRI_MONTHS_EN[month - 1] ?? HIJRI_MONTHS_EN[0];
  const monthNameAr = HIJRI_MONTHS_AR[month - 1] ?? HIJRI_MONTHS_AR[0];

  return {
    day,
    month,
    year,
    monthNameEn,
    monthNameAr,
    formattedEn: `${day} ${monthNameEn} ${year} AH`,
    formattedAr: `${day} ${monthNameAr} ${year} هـ`,
  };
}

/**
 * Detects the active Islamic season/event from a Hijri date, or returns the
 * manually selected preview_event when previewing themes.
 */
export function detectIslamicEvent(
  hijri: HijriDateInfo,
  previewEvent: PreviewEventOption = 'auto'
): IslamicEventInfo {
  if (previewEvent && previewEvent !== 'auto') {
    const id: IslamicEventId = previewEvent;
    const labels = EVENT_LABELS[id] ?? EVENT_LABELS.default;
    return {
      id,
      variant: id === 'islamic_new_year' ? 'muharram_ashura' : id,
      labelEn: labels.en,
      labelAr: labels.ar,
      isSpecial: id !== 'default',
      isPreview: true,
    };
  }

  // 1. Ramadan (9th month, days 1–30)
  if (hijri.month === 9 && hijri.day >= 1 && hijri.day <= 30) {
    return {
      id: 'ramadan',
      variant: 'ramadan',
      labelEn: EVENT_LABELS.ramadan.en,
      labelAr: EVENT_LABELS.ramadan.ar,
      isSpecial: true,
    };
  }

  // 2. Eid al-Fitr (Shawwal 1–3)
  if (hijri.month === 10 && hijri.day >= 1 && hijri.day <= 3) {
    return {
      id: 'eid_al_fitr',
      variant: 'eid_al_fitr',
      labelEn: EVENT_LABELS.eid_al_fitr.en,
      labelAr: EVENT_LABELS.eid_al_fitr.ar,
      isSpecial: true,
    };
  }

  // 3. Hajj & Dhul Hijjah (Dhul Hijjah 1–9, including Day of Arafah on day 9)
  if (hijri.month === 12 && hijri.day >= 1 && hijri.day <= 9) {
    const isArafah = hijri.day === 9;
    return {
      id: 'hajj',
      variant: isArafah ? 'arafah' : 'hajj',
      labelEn: isArafah ? 'Day of Arafah' : EVENT_LABELS.hajj.en,
      labelAr: isArafah ? 'يوم عرفة' : EVENT_LABELS.hajj.ar,
      isSpecial: true,
    };
  }

  // 4. Eid al-Adha (Dhul Hijjah 10–13)
  if (hijri.month === 12 && hijri.day >= 10 && hijri.day <= 13) {
    return {
      id: 'eid_al_adha',
      variant: 'eid_al_adha',
      labelEn: EVENT_LABELS.eid_al_adha.en,
      labelAr: EVENT_LABELS.eid_al_adha.ar,
      isSpecial: true,
    };
  }

  // 5. Islamic New Year / Muharram & Ashura (Muharram 1–10)
  if (hijri.month === 1 && hijri.day >= 1 && hijri.day <= 10) {
    let variant: IslamicEventInfo['variant'] = 'muharram_ashura';
    let labelEn = EVENT_LABELS.islamic_new_year.en;
    let labelAr = EVENT_LABELS.islamic_new_year.ar;
    if (hijri.day === 1) {
      variant = 'islamic_new_year';
      labelEn = 'Islamic New Year';
      labelAr = 'العام الهجري الجديد';
    } else if (hijri.day === 10) {
      variant = 'ashura';
      labelEn = 'Day of Ashura';
      labelAr = 'يوم عاشوراء';
    }
    return {
      id: 'islamic_new_year',
      variant,
      labelEn,
      labelAr,
      isSpecial: true,
    };
  }

  // Default / Everyday
  return {
    id: 'default',
    variant: 'default',
    labelEn: EVENT_LABELS.default.en,
    labelAr: EVENT_LABELS.default.ar,
    isSpecial: false,
  };
}

/**
 * Formats a Hijri date using the active language's curated month names,
 * falling back to native Intl Islamic month names for additional HA locales.
 */
export function formatHijriDate(
  hijri: HijriDateInfo,
  translations: CardTranslations,
  intlLocale?: string,
  referenceDate?: Date,
  offsetDays = 0
): string {
  const baseLang = extractBaseLanguage(intlLocale);

  // If the HA locale matches our built-in dictionary, use our curated month names
  if (baseLang === translations.code) {
    const monthName =
      translations.hijriMonths[hijri.month - 1] ?? hijri.monthNameEn;
    return `${hijri.day} ${monthName} ${hijri.year} ${translations.hijriEra}`;
  }

  // For other HA locales (e.g. fa, bs, bn, es), try native Intl month name
  // applying the same hijri_offset so month boundaries stay aligned
  if (intlLocale && referenceDate) {
    const monthFmt = getCachedHijriMonthFormatter(intlLocale);
    if (monthFmt) {
      try {
        const clampedOffset = clampHijriOffset(offsetDays);
        const shiftedDate = new Date(
          referenceDate.getFullYear(),
          referenceDate.getMonth(),
          referenceDate.getDate() + clampedOffset,
          12,
          0,
          0
        );
        const localizedMonth = monthFmt.format(shiftedDate);
        if (localizedMonth && !/^\d+$/.test(localizedMonth)) {
          return `${hijri.day} ${localizedMonth} ${hijri.year} ${translations.hijriEra}`;
        }
      } catch {
        // Fall through to dictionary
      }
    }
  }

  const fallbackMonth =
    translations.hijriMonths[hijri.month - 1] ?? hijri.monthNameEn;
  return `${hijri.day} ${fallbackMonth} ${hijri.year} ${translations.hijriEra}`;
}

export function formatGregorianDate(date: Date, locale?: string): string {
  try {
    return getCachedGregorianFormatter(locale || '').format(date);
  } catch {
    return date.toDateString();
  }
}
