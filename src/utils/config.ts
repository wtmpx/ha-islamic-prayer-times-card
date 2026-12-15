import { CARD_TAG, FONT_SIZE_DEFAULT_PCT } from '../const.js';
import {
  CardThemeConfig,
  CountdownSectionConfig,
  FontSizesConfig,
  FooterSectionConfig,
  HeaderSectionConfig,
  IslamicPrayerTimesCardConfig,
  NormalizedCardConfig,
  PrayersSectionConfig,
} from '../types.js';
import {
  clampFontScale,
  clampOverlayOpacity,
  clampPercentFontSize,
} from './backgrounds.js';
import { clampHijriOffset } from './hijri.js';

/**
 * Normalizes both the structured `sections:` / `theme:` config and legacy flat
 * keys into a single consistent structure without breaking older YAML configs.
 */
export function normalizeConfig(
  raw?: IslamicPrayerTimesCardConfig
): NormalizedCardConfig {
  const cfg = raw ?? { type: `custom:${CARD_TAG}` };
  const s = cfg.sections ?? {};
  const t = cfg.theme ?? {};

  const legacyShowSunrise = cfg.show_sunrise;
  const legacyShowMidnight = cfg.show_midnight;
  const hasAnyLegacyFooterEnabled =
    Boolean(legacyShowSunrise) || Boolean(legacyShowMidnight);

  const footerEnabled = s.footer?.enabled ?? hasAnyLegacyFooterEnabled;

  const footerShowSunrise =
    s.footer?.show_sunrise ??
    (hasAnyLegacyFooterEnabled ? Boolean(legacyShowSunrise) : true);

  const footerShowMidnight =
    s.footer?.show_midnight ??
    (hasAnyLegacyFooterEnabled ? Boolean(legacyShowMidnight) : true);

  const rawTitle = s.header?.title ?? cfg.title;
  const trimmedTitle =
    typeof rawTitle === 'string' && rawTitle.trim() ? rawTitle.trim() : undefined;

  return {
    type: cfg.type || `custom:${CARD_TAG}`,
    layout: cfg.layout ?? 'horizontal',
    language: cfg.language ?? 'auto',
    use_arabic_names: Boolean(cfg.use_arabic_names),
    time_format: cfg.time_format ?? 'auto',
    compact: Boolean(cfg.compact),
    font_scale: clampFontScale(cfg.font_scale),
    entities: { ...(cfg.entities ?? {}) },
    sections: {
      header: {
        enabled: s.header?.enabled ?? cfg.show_header ?? true,
        title: trimmedTitle,
        alignment: s.header?.alignment,
        show_hijri: s.header?.show_hijri ?? cfg.show_hijri_date ?? true,
        show_gregorian:
          s.header?.show_gregorian ?? cfg.show_gregorian_date ?? true,
        show_event_badge:
          s.header?.show_event_badge ?? cfg.show_event_badge ?? true,
        hijri_offset: clampHijriOffset(
          s.header?.hijri_offset ?? cfg.hijri_offset
        ),
        font_sizes: {
          title: clampPercentFontSize(
            s.header?.font_sizes?.title ?? cfg.font_sizes?.title
          ),
          hijri_date: clampPercentFontSize(
            s.header?.font_sizes?.hijri_date ?? cfg.font_sizes?.hijri_date
          ),
          gregorian_date: clampPercentFontSize(
            s.header?.font_sizes?.gregorian_date ??
              cfg.font_sizes?.gregorian_date
          ),
          event_badge: clampPercentFontSize(
            s.header?.font_sizes?.event_badge ?? cfg.font_sizes?.event_badge
          ),
        },
      },
      countdown: {
        enabled: s.countdown?.enabled ?? cfg.show_countdown ?? true,
        alignment: s.countdown?.alignment,
        show_label:
          s.countdown?.show_label ?? cfg.show_next_prayer_label ?? true,
        show_next_prayer:
          s.countdown?.show_next_prayer ?? cfg.show_next_prayer_time ?? true,
        show_progress_bar:
          s.countdown?.show_progress_bar ?? cfg.show_progress_bar ?? true,
        font_sizes: {
          countdown: clampPercentFontSize(
            s.countdown?.font_sizes?.countdown ?? cfg.font_sizes?.countdown
          ),
          next_prayer: clampPercentFontSize(
            s.countdown?.font_sizes?.next_prayer ?? cfg.font_sizes?.next_prayer
          ),
        },
      },
      prayers: {
        enabled: s.prayers?.enabled ?? cfg.show_prayers ?? true,
        show_icons: s.prayers?.show_icons ?? cfg.show_prayer_icons ?? true,
        font_sizes: {
          name: clampPercentFontSize(
            s.prayers?.font_sizes?.name ?? cfg.font_sizes?.prayer_name
          ),
          time: clampPercentFontSize(
            s.prayers?.font_sizes?.time ?? cfg.font_sizes?.prayer_time
          ),
        },
      },
      footer: {
        enabled: footerEnabled,
        show_sunrise: footerShowSunrise,
        show_midnight: footerShowMidnight,
        show_icons: s.footer?.show_icons ?? cfg.show_prayer_icons ?? true,
        font_size: clampPercentFontSize(
          s.footer?.font_size ?? cfg.font_sizes?.footer
        ),
      },
    },
    theme: {
      preview_event: t.preview_event ?? cfg.preview_event ?? 'auto',
      overlay_style: t.overlay_style ?? cfg.overlay_style ?? 'auto',
      overlay_opacity: clampOverlayOpacity(
        t.overlay_opacity ?? cfg.overlay_opacity
      ),
      backgrounds: { ...(t.backgrounds ?? cfg.backgrounds ?? {}) },
      backgrounds_dark: {
        ...(t.backgrounds_dark ?? cfg.backgrounds_dark ?? {}),
      },
    },
  };
}

function cleanFontSizeMap<T extends Record<string, number | undefined>>(
  map: T
): Partial<T> | undefined {
  const cleaned: Record<string, number> = {};
  for (const [k, v] of Object.entries(map)) {
    const pct = clampPercentFontSize(v);
    if (pct !== undefined && pct !== FONT_SIZE_DEFAULT_PCT) {
      cleaned[k] = pct;
    }
  }
  return Object.keys(cleaned).length > 0 ? (cleaned as Partial<T>) : undefined;
}

function pruneLegacyFontKeys(
  cfg: IslamicPrayerTimesCardConfig,
  keys: string[]
): void {
  if (!cfg.font_sizes) return;
  const copy = { ...cfg.font_sizes } as Record<string, number | undefined>;
  for (const k of keys) {
    delete copy[k];
  }
  if (Object.keys(copy).length === 0) {
    delete cfg.font_sizes;
  } else {
    cfg.font_sizes = copy;
  }
}

export function patchHeaderSection(
  cfg: IslamicPrayerTimesCardConfig,
  patch: Partial<HeaderSectionConfig>
): IslamicPrayerTimesCardConfig {
  const prev = normalizeConfig(cfg).sections.header;
  const existingTitle = cfg.sections?.header?.title ?? cfg.title;
  const existingFonts = cleanFontSizeMap(
    prev.font_sizes as Record<string, number | undefined>
  );

  const merged: HeaderSectionConfig = {
    enabled: prev.enabled,
    ...(existingTitle !== undefined ? { title: existingTitle } : {}),
    ...(prev.alignment !== undefined ? { alignment: prev.alignment } : {}),
    show_hijri: prev.show_hijri,
    show_gregorian: prev.show_gregorian,
    show_event_badge: prev.show_event_badge,
    hijri_offset: prev.hijri_offset,
    ...(existingFonts ? { font_sizes: existingFonts } : {}),
    ...patch,
  };

  if (merged.title !== undefined && !merged.title.trim()) {
    delete merged.title;
  }
  if (merged.alignment === undefined) {
    delete merged.alignment;
  }
  merged.hijri_offset = clampHijriOffset(merged.hijri_offset);
  if (merged.font_sizes) {
    const cleaned = cleanFontSizeMap(
      merged.font_sizes as Record<string, number | undefined>
    );
    if (cleaned) merged.font_sizes = cleaned;
    else delete merged.font_sizes;
  }

  const next: IslamicPrayerTimesCardConfig = {
    ...cfg,
    sections: {
      ...(cfg.sections ?? {}),
      header: merged,
    },
  };
  delete next.show_header;
  delete next.show_hijri_date;
  delete next.show_gregorian_date;
  delete next.show_event_badge;
  delete next.hijri_offset;
  delete next.title;
  pruneLegacyFontKeys(next, [
    'title',
    'hijri_date',
    'gregorian_date',
    'event_badge',
  ]);
  return next;
}

export function patchCountdownSection(
  cfg: IslamicPrayerTimesCardConfig,
  patch: Partial<CountdownSectionConfig>
): IslamicPrayerTimesCardConfig {
  const prev = normalizeConfig(cfg).sections.countdown;
  const existingFonts = cleanFontSizeMap(
    prev.font_sizes as Record<string, number | undefined>
  );

  const merged: CountdownSectionConfig = {
    enabled: prev.enabled,
    ...(prev.alignment !== undefined ? { alignment: prev.alignment } : {}),
    show_label: prev.show_label,
    show_next_prayer: prev.show_next_prayer,
    show_progress_bar: prev.show_progress_bar,
    ...(existingFonts ? { font_sizes: existingFonts } : {}),
    ...patch,
  };

  if (merged.alignment === undefined) {
    delete merged.alignment;
  }
  if (merged.font_sizes) {
    const cleaned = cleanFontSizeMap(
      merged.font_sizes as Record<string, number | undefined>
    );
    if (cleaned) merged.font_sizes = cleaned;
    else delete merged.font_sizes;
  }

  const next: IslamicPrayerTimesCardConfig = {
    ...cfg,
    sections: {
      ...(cfg.sections ?? {}),
      countdown: merged,
    },
  };
  delete next.show_countdown;
  delete next.show_next_prayer_label;
  delete next.show_next_prayer_time;
  delete next.show_progress_bar;
  delete next.countdown_format;
  pruneLegacyFontKeys(next, ['countdown', 'next_prayer']);
  return next;
}

export function patchPrayersSection(
  cfg: IslamicPrayerTimesCardConfig,
  patch: Partial<PrayersSectionConfig>
): IslamicPrayerTimesCardConfig {
  const norm = normalizeConfig(cfg);
  const prev = norm.sections.prayers;
  const existingFonts = cleanFontSizeMap(
    prev.font_sizes as Record<string, number | undefined>
  );

  const merged: PrayersSectionConfig = {
    enabled: prev.enabled,
    show_icons: prev.show_icons,
    ...(existingFonts ? { font_sizes: existingFonts } : {}),
    ...patch,
  };

  if (merged.font_sizes) {
    const cleaned = cleanFontSizeMap(
      merged.font_sizes as Record<string, number | undefined>
    );
    if (cleaned) merged.font_sizes = cleaned;
    else delete merged.font_sizes;
  }

  const nextSections = {
    ...(cfg.sections ?? {}),
    prayers: merged,
  };

  // Preserve legacy `show_prayer_icons: false` for the footer before pruning it
  if (
    cfg.show_prayer_icons === false &&
    cfg.sections?.footer?.show_icons === undefined
  ) {
    nextSections.footer = {
      ...(cfg.sections?.footer ?? {}),
      enabled: norm.sections.footer.enabled,
      show_icons: false,
    };
  }

  const next: IslamicPrayerTimesCardConfig = {
    ...cfg,
    sections: nextSections,
  };
  delete next.show_prayers;
  delete next.show_prayer_icons;
  pruneLegacyFontKeys(next, ['prayer_name', 'prayer_time']);
  return next;
}

export function patchFooterSection(
  cfg: IslamicPrayerTimesCardConfig,
  patch: Partial<FooterSectionConfig>
): IslamicPrayerTimesCardConfig {
  const prev = normalizeConfig(cfg).sections.footer;

  const merged: FooterSectionConfig = {
    enabled: prev.enabled,
    show_sunrise: prev.show_sunrise,
    show_midnight: prev.show_midnight,
    show_icons: prev.show_icons,
    ...(prev.font_size !== undefined ? { font_size: prev.font_size } : {}),
    ...patch,
  };

  const pct = clampPercentFontSize(merged.font_size);
  if (pct === undefined || pct === FONT_SIZE_DEFAULT_PCT) {
    delete merged.font_size;
  } else {
    merged.font_size = pct;
  }

  const next: IslamicPrayerTimesCardConfig = {
    ...cfg,
    sections: {
      ...(cfg.sections ?? {}),
      footer: merged,
    },
  };
  delete next.show_sunrise;
  delete next.show_midnight;
  pruneLegacyFontKeys(next, ['footer']);
  return next;
}

export function patchThemeConfig(
  cfg: IslamicPrayerTimesCardConfig,
  patch: Partial<CardThemeConfig>
): IslamicPrayerTimesCardConfig {
  const prev = normalizeConfig(cfg).theme;
  const merged: CardThemeConfig = {
    preview_event: prev.preview_event,
    overlay_style: prev.overlay_style,
    overlay_opacity: prev.overlay_opacity,
    ...(Object.keys(prev.backgrounds).length > 0
      ? { backgrounds: { ...prev.backgrounds } }
      : {}),
    ...(Object.keys(prev.backgrounds_dark).length > 0
      ? { backgrounds_dark: { ...prev.backgrounds_dark } }
      : {}),
    ...patch,
  };

  if (merged.backgrounds && Object.keys(merged.backgrounds).length === 0) {
    delete merged.backgrounds;
  }
  if (
    merged.backgrounds_dark &&
    Object.keys(merged.backgrounds_dark).length === 0
  ) {
    delete merged.backgrounds_dark;
  }

  const next: IslamicPrayerTimesCardConfig = {
    ...cfg,
    theme: merged,
  };
  delete next.preview_event;
  delete next.overlay_style;
  delete next.overlay_opacity;
  delete next.backgrounds;
  delete next.backgrounds_dark;
  return next;
}

/**
 * Flattens per-section font size percentages into a unified map for CSS var generation.
 */
export function extractNormalizedFontSizes(
  norm: NormalizedCardConfig
): FontSizesConfig {
  return {
    title: norm.sections.header.font_sizes.title,
    hijri_date: norm.sections.header.font_sizes.hijri_date,
    gregorian_date: norm.sections.header.font_sizes.gregorian_date,
    event_badge: norm.sections.header.font_sizes.event_badge,
    countdown: norm.sections.countdown.font_sizes.countdown,
    next_prayer: norm.sections.countdown.font_sizes.next_prayer,
    prayer_name: norm.sections.prayers.font_sizes.name,
    prayer_time: norm.sections.prayers.font_sizes.time,
    footer: norm.sections.footer.font_size,
  };
}
