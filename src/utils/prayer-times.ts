import {
  DEFAULT_ENTITIES,
  ENTITY_SUFFIX_PATTERNS,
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

const MS_PER_DAY = 86_400_000;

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

  const sensorIds = Object.keys(hass.states).filter((id) =>
    id.startsWith('sensor.')
  );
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
  const timeOnlyMatch = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(trimmed);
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

/**
 * Computes the complete prayer schedule, active prayer, next prayer,
 * remaining countdown time, and progress bar percentage.
 */
export function computePrayerSchedule(
  hass: HomeAssistant | undefined,
  config: IslamicPrayerTimesCardConfig,
  now: Date
): PrayerScheduleSummary {
  const showSunrise = config.show_sunrise ?? false;
  const showMidnight = config.show_midnight ?? false;

  const visibleKeys = PRAYER_ORDER.filter((key) => {
    if (key === 'sunrise' && !showSunrise) return false;
    if (key === 'midnight' && !showMidnight) return false;
    return true;
  });

  let hasAnyEntity = false;

  const items: PrayerScheduleItem[] = visibleKeys.map((key) => {
    const meta = PRAYER_METADATA[key];
    const entityId = resolvePrayerEntityId(key, hass, config);
    const entity = hass?.states?.[entityId];
    if (entity) {
      hasAnyEntity = true;
    }
    const rawState = entity?.state ?? null;
    const time = parsePrayerTime(rawState, now);

    return {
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
    };
  });

  const nowMs = now.getTime();
  const validItems = items.filter(
    (item): item is PrayerScheduleItem & { time: Date } => item.time !== null
  );

  if (validItems.length === 0) {
    return {
      items,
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
      // using the latest prayer of the schedule shifted back by 24 hours.
      const lastScheduled = futureItems[futureItems.length - 1];
      const estimatedPrevMs = lastScheduled.time.getTime() - MS_PER_DAY;
      previousPrayerTime =
        estimatedPrevMs < nowMs
          ? new Date(estimatedPrevMs)
          : new Date(nextPrayerTime.getTime() - 6 * 3_600_000);
    }
  } else {
    // All scheduled prayers for today have passed (e.g. after Isha before midnight):
    // wrap next prayer to tomorrow's earliest prayer (Fajr).
    currentPrayer = pastItems[pastItems.length - 1];
    previousPrayerTime = currentPrayer.time;
    nextPrayer = pastItems[0];
    nextPrayerTime = new Date(pastItems[0].time.getTime() + MS_PER_DAY);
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

  try {
    return new Intl.DateTimeFormat(locale, options).format(time);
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
 * Formats remaining milliseconds into HH:MM:SS or HH:MM.
 */
export function formatCountdown(
  remainingMs: number,
  format: CountdownFormatOption = 'hh:mm:ss'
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
