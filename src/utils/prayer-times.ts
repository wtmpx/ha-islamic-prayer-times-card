import {
  DEFAULT_ENTITIES,
  ENTITY_SUFFIX_PATTERNS,
  OBLIGATORY_PRAYER_ORDER,
  PRAYER_METADATA,
  PRAYER_ORDER,
} from '../const.js';
import {
  CountdownFormatOption,
  HomeAssistant,
  IslamicPrayerTimesCardConfig,
  PrayerKey,
  PrayerScheduleItem,
  PrayerScheduleSummary,
  TimeFormatOption,
} from '../types.js';
import { normalizeConfig } from './config.js';

const TIME_ONLY_PATTERN = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/;

const sensorIdsCache = new WeakMap<object, string[]>();
const timeFormatterCache = new Map<string, Intl.DateTimeFormat>();
const MAX_TIME_FORMATTER_CACHE = 32;

function getSensorEntityIds(states: HomeAssistant['states']): string[] {
  const cached = sensorIdsCache.get(states);
  if (cached) {
    return cached;
  }
  const sensorIds = Object.keys(states).filter((id) =>
    id.startsWith('sensor.')
  );
  sensorIdsCache.set(states, sensorIds);
  return sensorIds;
}

/**
 * Shifts a Date by a number of calendar days while preserving local wall-clock
 * time across Daylight Saving Time transitions.
 */
function shiftLocalDays(date: Date, days: number): Date {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() + days,
    date.getHours(),
    date.getMinutes(),
    date.getSeconds(),
    date.getMilliseconds()
  );
}

/**
 * Resolves the Home Assistant entity ID for a given prayer key:
 * 1. Explicit user override in config.entities[key]
 * 2. Standard HA islamic_prayer_times entity ID if present in hass.states
 * 3. Smart auto-detection across sensor.* entities matching known suffixes
 * 4. Fallback to the standard HA entity ID
 */
export function resolvePrayerEntityId(
  key: PrayerKey,
  hass: HomeAssistant | undefined,
  config: IslamicPrayerTimesCardConfig
): string {
  const configured = config.entities?.[key]?.trim();
  if (configured) {
    return configured;
  }

  const defaultId = DEFAULT_ENTITIES[key];
  if (!hass?.states) {
    return defaultId;
  }

  if (hass.states[defaultId]) {
    return defaultId;
  }

  const sensorIds = getSensorEntityIds(hass.states);
  const patterns = ENTITY_SUFFIX_PATTERNS[key];

  // Prefer entities whose ID contains islamic_prayer_times
  for (const suffix of patterns) {
    const preferred = sensorIds.find(
      (id) => id.includes('islamic_prayer_times') && id.endsWith(suffix)
    );
    if (preferred) {
      return preferred;
    }
  }

  // Fallback to any sensor ending with the expected prayer suffix
  for (const suffix of patterns) {
    const match = sensorIds.find((id) => id.endsWith(suffix));
    if (match) {
      return match;
    }
  }

  return defaultId;
}

/**
 * Auto-detects available prayer entities from hass.states for stub config or editor defaults.
 */
export function detectPrayerEntities(
  hass?: HomeAssistant
): Partial<Record<PrayerKey, string>> {
  const result: Partial<Record<PrayerKey, string>> = {};
  if (!hass?.states) {
    return result;
  }
  const emptyConfig: IslamicPrayerTimesCardConfig = {
    type: 'custom:islamic-prayer-times-card',
  };
  for (const key of PRAYER_ORDER) {
    const resolved = resolvePrayerEntityId(key, hass, emptyConfig);
    if (hass.states[resolved]) {
      result[key] = resolved;
    }
  }
  return result;
}

/**
 * Parses a prayer time state string into a Date object.
 * Supports ISO-8601 timestamps (standard HA islamic_prayer_times) as well as
 * plain HH:MM / HH:MM:SS strings from custom template sensors.
 */
export function parsePrayerTime(
  rawState: string | undefined | null,
  referenceNow: Date
): Date | null {
  if (!rawState) {
    return null;
  }

  const trimmed = rawState.trim();
  if (
    !trimmed ||
    trimmed === 'unknown' ||
    trimmed === 'unavailable' ||
    trimmed === 'none'
  ) {
    return null;
  }

  // Plain time string: HH:MM or HH:MM:SS
  const timeOnlyMatch = TIME_ONLY_PATTERN.exec(trimmed);
  if (timeOnlyMatch) {
    const hours = Number(timeOnlyMatch[1]);
    const minutes = Number(timeOnlyMatch[2]);
    const seconds = timeOnlyMatch[3] ? Number(timeOnlyMatch[3]) : 0;
    if (
      hours >= 0 &&
      hours <= 23 &&
      minutes >= 0 &&
      minutes <= 59 &&
      seconds >= 0 &&
      seconds <= 59
    ) {
      return new Date(
        referenceNow.getFullYear(),
        referenceNow.getMonth(),
        referenceNow.getDate(),
        hours,
        minutes,
        seconds,
        0
      );
    }
    return null;
  }

  // ISO-8601 or standard parseable date string
  const parsedMs = Date.parse(trimmed);
  if (Number.isNaN(parsedMs)) {
    return null;
  }

  return new Date(parsedMs);
}

function buildScheduleItem(
  key: PrayerKey,
  hass: HomeAssistant | undefined,
  config: IslamicPrayerTimesCardConfig,
  now: Date
): { item: PrayerScheduleItem; hasEntity: boolean } {
  const meta = PRAYER_METADATA[key];
  const entityId = resolvePrayerEntityId(key, hass, config);
  const entity = hass?.states?.[entityId];
  const rawState = entity?.state ?? null;
  const time = parsePrayerTime(rawState, now);

  return {
    hasEntity: Boolean(entity),
    item: {
      key,
      entityId,
      nameEn: meta.nameEn,
      nameAr: meta.nameAr,
      icon: meta.icon,
      time,
      rawState,
      isOptional: meta.isOptional,
      isPassed: false,
      isCurrent: false,
      isNext: false,
    },
  };
}

/**
 * Computes the complete prayer schedule for the 5 obligatory prayers, active/next
 * prayer, remaining countdown time, progress percentage, and optional Sunrise /
 * Midnight footer markers.
 */
export function computePrayerSchedule(
  hass: HomeAssistant | undefined,
  config: IslamicPrayerTimesCardConfig,
  now: Date
): PrayerScheduleSummary {
  const norm = normalizeConfig(config);
  const showSunrise =
    norm.sections.footer.enabled && norm.sections.footer.show_sunrise;
  const showMidnight =
    norm.sections.footer.enabled && norm.sections.footer.show_midnight;

  let hasAnyEntity = false;

  const items: PrayerScheduleItem[] = OBLIGATORY_PRAYER_ORDER.map((key) => {
    const built = buildScheduleItem(key, hass, config, now);
    if (built.hasEntity) {
      hasAnyEntity = true;
    }
    return built.item;
  });

  const nowMs = now.getTime();
  const fajrItem = items.find((item) => item.key === 'fajr' && item.time);

  let sunrise: PrayerScheduleItem | null = null;
  if (showSunrise) {
    const built = buildScheduleItem('sunrise', hass, config, now);
    if (built.hasEntity) {
      hasAnyEntity = true;
    }
    if (built.item.time) {
      built.item.isPassed = built.item.time.getTime() <= nowMs;
    }
    sunrise = built.item;
  }

  let midnight: PrayerScheduleItem | null = null;
  if (showMidnight) {
    const built = buildScheduleItem('midnight', hass, config, now);
    if (built.hasEntity) {
      hasAnyEntity = true;
    }
    // If Islamic Midnight is supplied as a plain post-midnight time string (e.g. "00:15")
    // that falls before Fajr, anchor it to tonight (tomorrow's 00:xx) once Fajr has passed.
    if (
      fajrItem?.time &&
      built.item.time &&
      built.item.rawState &&
      TIME_ONLY_PATTERN.test(built.item.rawState.trim()) &&
      built.item.time.getTime() < fajrItem.time.getTime() &&
      nowMs >= fajrItem.time.getTime()
    ) {
      built.item.time = shiftLocalDays(built.item.time, 1);
    }
    if (built.item.time) {
      built.item.isPassed = built.item.time.getTime() <= nowMs;
    }
    midnight = built.item;
  }

  const validItems = items.filter(
    (item): item is PrayerScheduleItem & { time: Date } => item.time !== null
  );

  if (validItems.length === 0) {
    return {
      items,
      sunrise,
      midnight,
      currentPrayer: null,
      nextPrayer: null,
      previousPrayerTime: null,
      nextPrayerTime: null,
      remainingMs: 0,
      progressPercent: 0,
      hasAnyEntity,
    };
  }

  const pastItems = validItems
    .filter((item) => item.time.getTime() <= nowMs)
    .sort((a, b) => a.time.getTime() - b.time.getTime());

  const futureItems = validItems
    .filter((item) => item.time.getTime() > nowMs)
    .sort((a, b) => a.time.getTime() - b.time.getTime());

  let currentPrayer: PrayerScheduleItem | null = null;
  let nextPrayer: PrayerScheduleItem | null = null;
  let previousPrayerTime: Date | null = null;
  let nextPrayerTime: Date | null = null;

  if (futureItems.length > 0) {
    nextPrayer = futureItems[0];
    nextPrayerTime = futureItems[0].time;

    if (pastItems.length > 0) {
      currentPrayer = pastItems[pastItems.length - 1];
      previousPrayerTime = currentPrayer.time;
    } else {
      // Before first prayer of the day (e.g. before Fajr): estimate previous prayer
      // using the latest prayer of the schedule shifted back by 1 local day (DST-safe).
      const lastScheduled = futureItems[futureItems.length - 1];
      const estimatedPrev = shiftLocalDays(lastScheduled.time, -1);
      previousPrayerTime =
        estimatedPrev.getTime() < nowMs
          ? estimatedPrev
          : new Date(nextPrayerTime.getTime() - 6 * 3_600_000);
    }
  } else {
    // All scheduled prayers for today have passed (e.g. after Isha before midnight):
    // wrap next prayer to tomorrow's earliest obligatory prayer (Fajr), DST-safe.
    currentPrayer = pastItems[pastItems.length - 1];
    previousPrayerTime = currentPrayer.time;
    nextPrayer = pastItems[0];
    nextPrayerTime = shiftLocalDays(pastItems[0].time, 1);
  }

  for (const item of items) {
    if (item.time) {
      item.isPassed = item.time.getTime() <= nowMs;
    }
    if (currentPrayer && item.key === currentPrayer.key) {
      item.isCurrent = true;
    }
    if (nextPrayer && item.key === nextPrayer.key) {
      item.isNext = true;
    }
  }

  const remainingMs = nextPrayerTime
    ? Math.max(0, nextPrayerTime.getTime() - nowMs)
    : 0;

  let progressPercent = 0;
  if (previousPrayerTime && nextPrayerTime) {
    const spanMs = nextPrayerTime.getTime() - previousPrayerTime.getTime();
    if (spanMs > 0) {
      const elapsedMs = nowMs - previousPrayerTime.getTime();
      progressPercent = Math.max(
        0,
        Math.min(100, (elapsedMs / spanMs) * 100)
      );
    }
  }

  return {
    items,
    sunrise,
    midnight,
    currentPrayer,
    nextPrayer,
    previousPrayerTime,
    nextPrayerTime,
    remainingMs,
    progressPercent,
    hasAnyEntity,
  };
}

/**
 * Formats a prayer timestamp according to the user's configured time_format
 * ('12h', '24h', or 'auto' using Home Assistant's locale settings).
 */
export function formatPrayerTime(
  time: Date | null,
  timeFormat: TimeFormatOption = 'auto',
  hass?: HomeAssistant
): string {
  if (!time) {
    return '--:--';
  }

  const locale = hass?.locale?.language || hass?.language || undefined;
  const options: Intl.DateTimeFormatOptions = {
    hour: '2-digit',
    minute: '2-digit',
  };

  if (timeFormat === '12h') {
    options.hour12 = true;
    options.hour = 'numeric';
  } else if (timeFormat === '24h') {
    options.hour12 = false;
  } else {
    const haFormat = hass?.locale?.time_format;
    if (haFormat === '12') {
      options.hour12 = true;
      options.hour = 'numeric';
    } else if (haFormat === '24') {
      options.hour12 = false;
    }
  }

  const cacheKey = `${locale ?? ''}|${String(options.hour12 ?? 'auto')}|${options.hour}`;
  let formatter = timeFormatterCache.get(cacheKey);
  if (!formatter) {
    try {
      if (timeFormatterCache.size >= MAX_TIME_FORMATTER_CACHE) {
        timeFormatterCache.clear();
      }
      formatter = new Intl.DateTimeFormat(locale, options);
      timeFormatterCache.set(cacheKey, formatter);
    } catch {
      const h = String(time.getHours()).padStart(2, '0');
      const m = String(time.getMinutes()).padStart(2, '0');
      return `${h}:${m}`;
    }
  }

  try {
    return formatter.format(time);
  } catch {
    const h = String(time.getHours()).padStart(2, '0');
    const m = String(time.getMinutes()).padStart(2, '0');
    return `${h}:${m}`;
  }
}

function pad2(value: number): string {
  return String(Math.max(0, Math.floor(value))).padStart(2, '0');
}

/**
 * Formats remaining milliseconds into HH:MM (default) or HH:MM:SS.
 */
export function formatCountdown(
  remainingMs: number,
  format: CountdownFormatOption = 'hh:mm'
): string {
  const safeMs = Math.max(0, remainingMs);

  if (format === 'hh:mm') {
    const totalMinutes = safeMs === 0 ? 0 : Math.ceil(safeMs / 60_000);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return `${pad2(hours)}:${pad2(minutes)}`;
  }

  const totalSeconds = safeMs === 0 ? 0 : Math.ceil(safeMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`;
}
