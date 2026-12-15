import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  clampHijriOffset,
  detectIslamicEvent,
  formatHijriDate,
  getHijriDate,
} from '../src/utils/hijri.js';
import {
  getLocalizedEventLabel,
  isRtlLanguage,
  resolveLanguage,
} from '../src/utils/i18n.js';
import {
  computePrayerSchedule,
  formatCountdown,
  formatPrayerTime,
  parsePrayerTime,
  resolvePrayerEntityId,
} from '../src/utils/prayer-times.js';
import {
  buildFontSizeCssVars,
  clampFontScale,
  clampOverlayOpacity,
  clampPercentFontSize,
  formatCustomBackgroundCss,
  isHassDarkMode,
  resolveEventBackground,
  resolveOverlayStyle,
} from '../src/utils/backgrounds.js';
import {
  extractNormalizedFontSizes,
  normalizeConfig,
  patchCountdownSection,
  patchFooterSection,
  patchHeaderSection,
  patchPrayersSection,
  patchThemeConfig,
} from '../src/utils/config.js';
import { HomeAssistant, IslamicPrayerTimesCardConfig } from '../src/types.js';

describe('Hijri calendar & Islamic event detection', () => {
  it('calculates Hijri dates natively with English and Arabic names', () => {
    // 2026-02-20 is 3 Ramadan 1447 AH in Umm al-Qura
    const hijri = getHijriDate(new Date(2026, 1, 20), 0);
    assert.equal(hijri.month, 9);
    assert.equal(hijri.year, 1447);
    assert.equal(hijri.monthNameEn, 'Ramadan');
    assert.equal(hijri.monthNameAr, 'رمضان');
    assert.match(hijri.formattedEn, /^\d+ Ramadan 1447 AH$/);
    assert.match(hijri.formattedAr, /^\d+ رمضان 1447 هـ$/);
  });

  it('applies and clamps hijri_offset between -2 and +2 days', () => {
    assert.equal(clampHijriOffset(-5), -2);
    assert.equal(clampHijriOffset(5), 2);
    assert.equal(clampHijriOffset(1), 1);
    assert.equal(clampHijriOffset(undefined), 0);

    const base = getHijriDate(new Date(2026, 1, 25), 0);
    const plusOne = getHijriDate(new Date(2026, 1, 25), 1);
    const minusOne = getHijriDate(new Date(2026, 1, 25), -1);
    assert.equal(plusOne.day, base.day + 1);
    assert.equal(minusOne.day, base.day - 1);
  });

  it('detects all 5 Islamic events and default fallback accurately', () => {
    const mk = (month: number, day: number) => ({
      day,
      month,
      year: 1448,
      monthNameEn: '',
      monthNameAr: '',
      formattedEn: '',
      formattedAr: '',
    });

    // Ramadan 1–30
    assert.equal(detectIslamicEvent(mk(9, 1)).id, 'ramadan');
    assert.equal(detectIslamicEvent(mk(9, 30)).id, 'ramadan');
    assert.equal(detectIslamicEvent(mk(9, 15)).labelEn, 'Ramadan Mubarak');

    // Eid al-Fitr: Shawwal 1–3
    assert.equal(detectIslamicEvent(mk(10, 1)).id, 'eid_al_fitr');
    assert.equal(detectIslamicEvent(mk(10, 3)).id, 'eid_al_fitr');
    assert.equal(detectIslamicEvent(mk(10, 4)).id, 'default');

    // Hajj & Dhul Hijjah: 1–9 (Day of Arafah on 9)
    assert.equal(detectIslamicEvent(mk(12, 1)).id, 'hajj');
    assert.equal(detectIslamicEvent(mk(12, 8)).labelEn, 'Days of Hajj');
    assert.equal(detectIslamicEvent(mk(12, 9)).id, 'hajj');
    assert.equal(detectIslamicEvent(mk(12, 9)).labelEn, 'Day of Arafah');

    // Eid al-Adha: Dhul Hijjah 10–13
    assert.equal(detectIslamicEvent(mk(12, 10)).id, 'eid_al_adha');
    assert.equal(detectIslamicEvent(mk(12, 13)).id, 'eid_al_adha');
    assert.equal(detectIslamicEvent(mk(12, 14)).id, 'default');

    // Muharram & Ashura: Muharram 1–10
    assert.equal(detectIslamicEvent(mk(1, 1)).id, 'islamic_new_year');
    assert.equal(detectIslamicEvent(mk(1, 1)).labelEn, 'Islamic New Year');
    assert.equal(detectIslamicEvent(mk(1, 5)).id, 'islamic_new_year');
    assert.equal(detectIslamicEvent(mk(1, 10)).labelEn, 'Day of Ashura');
    assert.equal(detectIslamicEvent(mk(1, 11)).id, 'default');

    // Default everyday
    const regular = detectIslamicEvent(mk(5, 14));
    assert.equal(regular.id, 'default');
    assert.equal(regular.isSpecial, false);
  });

  it('respects manual preview_event overrides', () => {
    const regularHijri = {
      day: 14,
      month: 5,
      year: 1448,
      monthNameEn: 'Jumada al-Ula',
      monthNameAr: 'جمادى الأولى',
      formattedEn: '14 Jumada al-Ula 1448 AH',
      formattedAr: '14 جمادى الأولى 1448 هـ',
    };

    const preview = detectIslamicEvent(regularHijri, 'ramadan');
    assert.equal(preview.id, 'ramadan');
    assert.equal(preview.isSpecial, true);
    assert.equal(preview.isPreview, true);

    const previewDefault = detectIslamicEvent(
      { ...regularHijri, month: 9, day: 15 },
      'default'
    );
    assert.equal(previewDefault.id, 'default');
    assert.equal(previewDefault.isSpecial, false);
    assert.equal(previewDefault.isPreview, true);
  });
});

describe('Prayer times, entity resolution, countdown & formatting', () => {
  const makeHass = (
    times: Partial<Record<string, string>>,
    locale?: HomeAssistant['locale']
  ): HomeAssistant => {
    const states: HomeAssistant['states'] = {};
    for (const [entityId, state] of Object.entries(times)) {
      if (state !== undefined) {
        states[entityId] = { entity_id: entityId, state, attributes: {} };
      }
    }
    return {
      states,
      config: { latitude: 51.5074, longitude: -0.1278 },
      locale,
    };
  };

  const baseConfig: IslamicPrayerTimesCardConfig = {
    type: 'custom:islamic-prayer-times-card',
  };

  it('resolves standard HA entities, overrides, and smart fallback entities', () => {
    const hass = makeHass({
      'sensor.islamic_prayer_times_fajr_prayer': '2026-12-04T05:30:00Z',
      'sensor.my_mosque_dhuhr_prayer': '2026-12-04T12:15:00Z',
    });

    assert.equal(
      resolvePrayerEntityId('fajr', hass, baseConfig),
      'sensor.islamic_prayer_times_fajr_prayer'
    );
    assert.equal(
      resolvePrayerEntityId('dhuhr', hass, baseConfig),
      'sensor.my_mosque_dhuhr_prayer'
    );
    assert.equal(
      resolvePrayerEntityId('fajr', hass, {
        ...baseConfig,
        entities: { fajr: 'sensor.custom_fajr' },
      }),
      'sensor.custom_fajr'
    );
  });

  it('parses ISO-8601 timestamps and plain HH:MM strings', () => {
    const ref = new Date(2026, 11, 4, 10, 0, 0);
    const iso = parsePrayerTime('2026-12-04T12:30:00Z', ref);
    assert.ok(iso instanceof Date);
    assert.equal(iso?.toISOString(), '2026-12-04T12:30:00.000Z');

    const hhmm = parsePrayerTime('15:45', ref);
    assert.ok(hhmm instanceof Date);
    assert.equal(hhmm?.getHours(), 15);
    assert.equal(hhmm?.getMinutes(), 45);

    assert.equal(parsePrayerTime('unavailable', ref), null);
    assert.equal(parsePrayerTime('unknown', ref), null);
  });

  it('computes active prayer, next prayer, countdown, and progress mid-day', () => {
    const now = new Date('2026-12-04T13:30:00Z');
    const hass = makeHass({
      'sensor.islamic_prayer_times_fajr_prayer': '2026-12-04T06:00:00Z',
      'sensor.islamic_prayer_times_sunrise_time': '2026-12-04T07:45:00Z',
      'sensor.islamic_prayer_times_dhuhr_prayer': '2026-12-04T12:00:00Z',
      'sensor.islamic_prayer_times_asr_prayer': '2026-12-04T15:00:00Z',
      'sensor.islamic_prayer_times_maghrib_prayer': '2026-12-04T16:30:00Z',
      'sensor.islamic_prayer_times_isha_prayer': '2026-12-04T18:15:00Z',
    });

    const summary = computePrayerSchedule(hass, baseConfig, now);
    assert.equal(summary.hasAnyEntity, true);
    assert.equal(summary.items.length, 5); // Only main 5 prayers by default (sunrise & midnight optional)
    assert.equal(summary.currentPrayer?.key, 'dhuhr');
    assert.equal(summary.nextPrayer?.key, 'asr');
    assert.equal(summary.remainingMs, 90 * 60 * 1000);
    assert.equal(Math.round(summary.progressPercent), 50);

    const withOptional = computePrayerSchedule(
      hass,
      { ...baseConfig, show_sunrise: true, show_midnight: true },
      now
    );
    // Main prayer boxes always stay the 5 obligatory prayers; Sunrise & Midnight are separate footer markers
    assert.equal(withOptional.items.length, 5);
    assert.equal(withOptional.sunrise?.key, 'sunrise');
    assert.ok(withOptional.sunrise?.time instanceof Date);
    assert.equal(withOptional.midnight?.key, 'midnight');
    assert.equal(withOptional.midnight?.time, null);
  });

  it('wraps to tomorrow Fajr after Isha has passed', () => {
    const now = new Date('2026-12-04T21:00:00Z');
    const hass = makeHass({
      'sensor.islamic_prayer_times_fajr_prayer': '2026-12-04T06:00:00Z',
      'sensor.islamic_prayer_times_dhuhr_prayer': '2026-12-04T12:00:00Z',
      'sensor.islamic_prayer_times_asr_prayer': '2026-12-04T15:00:00Z',
      'sensor.islamic_prayer_times_maghrib_prayer': '2026-12-04T16:30:00Z',
      'sensor.islamic_prayer_times_isha_prayer': '2026-12-04T18:00:00Z',
    });

    const summary = computePrayerSchedule(
      hass,
      { ...baseConfig, show_sunrise: false },
      now
    );
    assert.equal(summary.currentPrayer?.key, 'isha');
    assert.equal(summary.nextPrayer?.key, 'fajr');
    assert.equal(summary.remainingMs, 9 * 3600 * 1000); // 21:00 -> 06:00 next day
    assert.equal(Math.round(summary.progressPercent), 25); // 3h of 12h elapsed
  });

  it('anchors plain post-midnight HH:MM strings on the midnight footer marker to tonight after Fajr', () => {
    const evening = new Date(2026, 11, 4, 21, 0, 0);
    const hass = makeHass({
      'sensor.islamic_prayer_times_fajr_prayer': '05:30',
      'sensor.islamic_prayer_times_dhuhr_prayer': '12:00',
      'sensor.islamic_prayer_times_asr_prayer': '15:00',
      'sensor.islamic_prayer_times_maghrib_prayer': '17:00',
      'sensor.islamic_prayer_times_isha_prayer': '19:00',
      'sensor.islamic_prayer_times_midnight_time': '00:15',
    });

    const summary = computePrayerSchedule(
      hass,
      { ...baseConfig, show_midnight: true },
      evening
    );
    assert.equal(summary.items.length, 5);
    assert.equal(summary.currentPrayer?.key, 'isha');
    assert.equal(summary.nextPrayer?.key, 'fajr');
    assert.equal(summary.midnight?.key, 'midnight');
    assert.equal(summary.midnight?.time?.getDate(), 5);
    assert.equal(summary.midnight?.time?.getHours(), 0);
    assert.equal(summary.midnight?.time?.getMinutes(), 15);
    assert.equal(summary.midnight?.isPassed, false);
  });

  it('formats countdown in HH:MM by default and supports HH:MM:SS', () => {
    assert.equal(formatCountdown(3_665_000), '01:02');
    assert.equal(formatCountdown(3_665_000, 'hh:mm'), '01:02');
    assert.equal(formatCountdown(3_665_000, 'hh:mm:ss'), '01:01:05');
    assert.equal(formatCountdown(0), '00:00');
    assert.equal(formatCountdown(0, 'hh:mm'), '00:00');
    assert.equal(formatCountdown(0, 'hh:mm:ss'), '00:00:00');
  });

  it('respects 12h, 24h, and HA locale time formatting', () => {
    const afternoon = new Date(2026, 11, 4, 15, 5, 0);
    assert.match(formatPrayerTime(afternoon, '24h'), /15:05/);
    assert.match(formatPrayerTime(afternoon, '12h'), /3:05\s?PM/i);
    assert.match(
      formatPrayerTime(afternoon, 'auto', makeHass({}, { language: 'en-US', time_format: '24' })),
      /15:05/
    );
    assert.equal(formatPrayerTime(null, '24h'), '--:--');
  });
});

describe('Event backgrounds & overlay helpers', () => {
  it('keeps default theme-native when no custom default background is set', () => {
    const bg = resolveEventBackground('default', {});
    assert.equal(bg.isThemeNative, true);
    assert.equal(bg.isCustom, false);
    assert.ok(bg.backgroundImage.startsWith('url("data:image/svg+xml,'));
  });

  it('uses built-in SVG artwork for special events and switches to custom media when set', () => {
    const builtinRamadan = resolveEventBackground('ramadan', {});
    assert.equal(builtinRamadan.isThemeNative, false);
    assert.equal(builtinRamadan.isCustom, false);
    assert.ok(builtinRamadan.backgroundImage.startsWith('url("data:image/svg+xml,'));

    const customDefault = resolveEventBackground('default', {
      default: '/local/prayer-card/mosque.webp',
    });
    assert.equal(customDefault.isThemeNative, false);
    assert.equal(customDefault.isCustom, true);
    assert.equal(
      customDefault.backgroundImage,
      'url("/local/prayer-card/mosque.webp")'
    );

    const gradientBg = resolveEventBackground('eid_al_fitr', {
      eid_al_fitr: 'linear-gradient(135deg, #064e3b, #0f766e)',
    });
    assert.equal(
      gradientBg.backgroundImage,
      'linear-gradient(135deg, #064e3b, #0f766e)'
    );
  });

  it('sanitizes custom background strings and rejects unsafe URLs or CSS breakouts', () => {
    assert.equal(
      formatCustomBackgroundCss('/local/prayer-card/ramadan.webp'),
      'url("/local/prayer-card/ramadan.webp")'
    );
    assert.equal(
      formatCustomBackgroundCss('url("/local/prayer-card/ramadan.webp")'),
      'url("/local/prayer-card/ramadan.webp")'
    );
    assert.equal(
      formatCustomBackgroundCss('https://example.com/bg.webp'),
      'url("https://example.com/bg.webp")'
    );
    assert.equal(
      formatCustomBackgroundCss('radial-gradient(circle, #111, #000)'),
      'radial-gradient(circle, #111, #000)'
    );
    // Reject unsafe schemes, protocol-relative URLs, CSS injection, and unbalanced gradients
    assert.equal(formatCustomBackgroundCss('javascript:alert(1)'), '');
    assert.equal(formatCustomBackgroundCss('url("javascript:alert(1)")'), '');
    assert.equal(formatCustomBackgroundCss('data:text/html,<script>'), '');
    assert.equal(formatCustomBackgroundCss('//evil.example/bg.png'), '');
    assert.equal(
      formatCustomBackgroundCss('/local/bg.webp"); color: red; --x: url("'),
      ''
    );
    assert.equal(
      formatCustomBackgroundCss('linear-gradient(#000, #fff); background: red'),
      ''
    );
    assert.equal(
      formatCustomBackgroundCss('linear-gradient(url(https://evil.example))'),
      ''
    );

    // Invalid custom background falls back cleanly to theme-native/built-in artwork
    const unsafeFallback = resolveEventBackground('default', {
      default: 'javascript:alert(1)',
    });
    assert.equal(unsafeFallback.isThemeNative, true);
    assert.equal(unsafeFallback.isCustom, false);

    assert.equal(clampOverlayOpacity(undefined), 0.55);
    assert.equal(clampOverlayOpacity(-0.2), 0);
    assert.equal(clampOverlayOpacity(1.5), 1);
    assert.equal(clampFontScale(undefined), 1);
    assert.equal(clampFontScale(0.5), 0.8);
    assert.equal(clampFontScale(1.15), 1.15);
    assert.equal(clampFontScale(2.0), 1.4);

    assert.equal(clampPercentFontSize(20), 60);
    assert.equal(clampPercentFontSize(100), 100);
    assert.equal(clampPercentFontSize(125), 125);
    assert.equal(clampPercentFontSize(250), 180);
    assert.equal(clampPercentFontSize(undefined), undefined);

    // 100% is omitted (CSS default 1); non-100% converts to unitless multiplier
    const vars = buildFontSizeCssVars({
      countdown: 120,
      hijri_date: 100,
      prayer_time: 85,
      footer: 110,
    });
    assert.deepEqual(vars, {
      '--ipt-fs-countdown': '1.2',
      '--ipt-fs-prayer-time': '0.85',
      '--ipt-fs-footer': '1.1',
    });
  });

  it('normalizes both structured sections/theme config and legacy flat keys', () => {
    const structured = normalizeConfig({
      type: 'custom:islamic-prayer-times-card',
      sections: {
        header: {
          enabled: true,
          title: 'Home Prayers',
          alignment: 'center',
          show_gregorian: false,
          hijri_offset: 1,
          font_sizes: { hijri_date: 115 },
        },
        countdown: {
          enabled: true,
          alignment: 'center',
          font_sizes: { countdown: 125 },
        },
        prayers: { enabled: false, show_icons: false },
        footer: {
          enabled: true,
          show_sunrise: true,
          show_midnight: false,
          font_size: 95,
        },
      },
      theme: {
        overlay_style: 'auto',
        overlay_opacity: 0.3,
        backgrounds: { default: '/local/prayer-card/light/default.webp' },
        backgrounds_dark: { default: '/local/prayer-card/dark/default.webp' },
      },
    });

    assert.equal(structured.sections.header.title, 'Home Prayers');
    assert.equal(structured.sections.header.alignment, 'center');
    assert.equal(structured.sections.header.show_gregorian, false);
    assert.equal(structured.sections.header.hijri_offset, 1);
    assert.equal(structured.sections.prayers.enabled, false);
    assert.equal(structured.sections.footer.enabled, true);
    assert.equal(structured.sections.footer.show_sunrise, true);
    assert.equal(structured.sections.footer.show_midnight, false);
    assert.deepEqual(buildFontSizeCssVars(extractNormalizedFontSizes(structured)), {
      '--ipt-fs-hijri-date': '1.15',
      '--ipt-fs-countdown': '1.25',
      '--ipt-fs-footer': '0.95',
    });

    // Legacy flat YAML still works seamlessly
    const legacy = normalizeConfig({
      type: 'custom:islamic-prayer-times-card',
      title: 'Legacy Title',
      show_sunrise: true,
      show_header: false,
      overlay_style: 'dark',
      backgrounds: { default: '/local/legacy.webp' },
    });
    assert.equal(legacy.sections.header.enabled, false);
    assert.equal(legacy.sections.header.title, 'Legacy Title');
    assert.equal(legacy.sections.footer.enabled, true);
    assert.equal(legacy.sections.footer.show_sunrise, true);
    assert.equal(legacy.sections.footer.show_midnight, false);
    assert.equal(legacy.theme.overlay_style, 'dark');
    assert.equal(legacy.theme.backgrounds.default, '/local/legacy.webp');

    // Legacy v1.0/v1.1 stub config (show_sunrise: false, show_midnight: false)
    // keeps footer disabled but defaults sunrise & midnight to true so enabling footer works immediately
    const legacyStub = normalizeConfig({
      type: 'custom:islamic-prayer-times-card',
      show_sunrise: false,
      show_midnight: false,
    });
    assert.equal(legacyStub.sections.footer.enabled, false);
    assert.equal(legacyStub.sections.footer.show_sunrise, true);
    assert.equal(legacyStub.sections.footer.show_midnight, true);
  });

  it('migrates legacy flat keys cleanly without data loss when patching sections', () => {
    const legacyCfg: IslamicPrayerTimesCardConfig = {
      type: 'custom:islamic-prayer-times-card',
      title: 'My Mosque',
      hijri_offset: 1,
      show_gregorian_date: false,
      show_progress_bar: false,
      show_prayer_icons: false,
      show_sunrise: false,
      show_midnight: false,
      font_sizes: {
        hijri_date: 120,
        countdown: 130,
        prayer_name: 110,
        footer: 95,
      },
    };

    // Editing only header alignment preserves title, offset, gregorian toggle, and font sizes
    const afterHeader = patchHeaderSection(legacyCfg, { alignment: 'center' });
    assert.equal(afterHeader.sections?.header?.alignment, 'center');
    assert.equal(afterHeader.sections?.header?.title, 'My Mosque');
    assert.equal(afterHeader.sections?.header?.hijri_offset, 1);
    assert.equal(afterHeader.sections?.header?.show_gregorian, false);
    assert.equal(afterHeader.sections?.header?.font_sizes?.hijri_date, 120);
    assert.equal(afterHeader.title, undefined);
    assert.equal(afterHeader.font_sizes?.hijri_date, undefined);

    // Trailing space while typing a multi-word title is preserved in config (and trimmed on render)
    const whileTyping = patchHeaderSection(afterHeader, { title: 'Prayer ' });
    assert.equal(whileTyping.sections?.header?.title, 'Prayer ');
    assert.equal(normalizeConfig(whileTyping).sections.header.title, 'Prayer');

    // Clearing title to whitespace removes it cleanly
    const clearedTitle = patchHeaderSection(whileTyping, { title: '   ' });
    assert.equal(clearedTitle.sections?.header?.title, undefined);

    // Editing countdown alignment preserves legacy show_progress_bar and countdown font size
    const afterCountdown = patchCountdownSection(legacyCfg, {
      alignment: 'end',
    });
    assert.equal(afterCountdown.sections?.countdown?.alignment, 'end');
    assert.equal(afterCountdown.sections?.countdown?.show_progress_bar, false);
    assert.equal(afterCountdown.sections?.countdown?.font_sizes?.countdown, 130);

    // Editing prayers preserves legacy show_prayer_icons: false for BOTH prayers and footer
    const afterPrayers = patchPrayersSection(legacyCfg, { enabled: true });
    assert.equal(afterPrayers.sections?.prayers?.show_icons, false);
    assert.equal(afterPrayers.sections?.prayers?.font_sizes?.name, 110);
    assert.equal(afterPrayers.show_prayer_icons, undefined);
    assert.equal(normalizeConfig(afterPrayers).sections.footer.show_icons, false);

    // Enabling footer on a v1.1 stub config shows both sunrise & midnight and preserves footer font size
    const afterFooter = patchFooterSection(legacyCfg, { enabled: true });
    assert.equal(afterFooter.sections?.footer?.enabled, true);
    assert.equal(afterFooter.sections?.footer?.show_sunrise, true);
    assert.equal(afterFooter.sections?.footer?.show_midnight, true);
    assert.equal(afterFooter.sections?.footer?.show_icons, false);
    assert.equal(afterFooter.sections?.footer?.font_size, 95);

    // Clearing backgrounds back to Built-in omits empty backgrounds maps cleanly
    const withPack = patchThemeConfig(legacyCfg, {
      backgrounds: { default: '/local/prayer-card/light/default.webp' },
      backgrounds_dark: { default: '/local/prayer-card/dark/default.webp' },
    });
    assert.equal(
      withPack.theme?.backgrounds?.default,
      '/local/prayer-card/light/default.webp'
    );
    const resetBuiltin = patchThemeConfig(withPack, {
      backgrounds: {},
      backgrounds_dark: {},
    });
    assert.equal(resetBuiltin.theme?.backgrounds, undefined);
    assert.equal(resetBuiltin.theme?.backgrounds_dark, undefined);
  });

  it('auto-switches backgrounds and scrim tone based on Home Assistant darkMode', () => {
    assert.equal(
      isHassDarkMode({ states: {}, config: {}, themes: { darkMode: true } }),
      true
    );
    assert.equal(
      isHassDarkMode({ states: {}, config: {}, themes: { darkMode: false } }),
      false
    );

    assert.equal(resolveOverlayStyle('auto', true, false), 'dark');
    assert.equal(resolveOverlayStyle('auto', false, false), 'light');
    // Built-in dark SVG artwork stays on dark scrim in auto mode even during daytime
    assert.equal(resolveOverlayStyle('auto', false, true), 'dark');
    assert.equal(resolveOverlayStyle('light', true, false), 'light');
    assert.equal(resolveOverlayStyle('dark', false, false), 'dark');

    // Auto Pack: swaps both image and overlay style between light & dark HA themes
    const lightPack = { default: '/local/prayer-card/light/default.webp' };
    const darkPack = { default: '/local/prayer-card/dark/default.webp' };

    const dayResolved = resolveEventBackground(
      'default',
      lightPack,
      'auto',
      darkPack,
      false
    );
    assert.equal(
      dayResolved.backgroundImage,
      'url("/local/prayer-card/light/default.webp")'
    );
    assert.equal(dayResolved.effectiveOverlayStyle, 'light');

    const nightResolved = resolveEventBackground(
      'default',
      lightPack,
      'auto',
      darkPack,
      true
    );
    assert.equal(
      nightResolved.backgroundImage,
      'url("/local/prayer-card/dark/default.webp")'
    );
    assert.equal(nightResolved.effectiveOverlayStyle, 'dark');

    // Single custom image (no dark image): keeps image, flips scrim & text tone in evening
    const singleDay = resolveEventBackground(
      'default',
      { default: '/local/my-mosque.jpg' },
      'auto',
      {},
      false
    );
    assert.equal(singleDay.backgroundImage, 'url("/local/my-mosque.jpg")');
    assert.equal(singleDay.effectiveOverlayStyle, 'light');

    const singleNight = resolveEventBackground(
      'default',
      { default: '/local/my-mosque.jpg' },
      'auto',
      {},
      true
    );
    assert.equal(singleNight.backgroundImage, 'url("/local/my-mosque.jpg")');
    assert.equal(singleNight.effectiveOverlayStyle, 'dark');

    // Built-in Ramadan SVG stays dark-scrimmed in auto mode during daytime
    const builtinRamadanDay = resolveEventBackground(
      'ramadan',
      {},
      'auto',
      {},
      false
    );
    assert.equal(builtinRamadanDay.isCustom, false);
    assert.equal(builtinRamadanDay.isThemeNative, false);
    assert.equal(builtinRamadanDay.effectiveOverlayStyle, 'dark');
  });
});

describe('Multi-language (i18n) & RTL support', () => {
  it('follows Home Assistant language automatically for Turkish, Malay, Arabic, Urdu, Indonesian', () => {
    const tr = resolveLanguage('auto', false, 'tr-TR');
    assert.equal(tr.translations.code, 'tr');
    assert.equal(tr.isRtl, false);
    assert.equal(tr.translations.prayers.fajr, 'İmsak');
    assert.equal(tr.translations.prayers.isha, 'Yatsı');
    assert.equal(tr.translations.events.eid_al_adha, 'Kurban Bayramı');

    const ms = resolveLanguage('auto', false, 'ms-MY');
    assert.equal(ms.translations.code, 'ms');
    assert.equal(ms.isRtl, false);
    assert.equal(ms.translations.prayers.fajr, 'Subuh');
    assert.equal(ms.translations.prayers.dhuhr, 'Zohor');
    assert.equal(ms.translations.events.eid_al_fitr, 'Hari Raya Aidilfitri');

    const ar = resolveLanguage('auto', false, 'ar-SA');
    assert.equal(ar.translations.code, 'ar');
    assert.equal(ar.isRtl, true);
    assert.equal(ar.isArabicScript, true);
    assert.equal(ar.translations.prayers.maghrib, 'المغرب');

    const ur = resolveLanguage('auto', false, 'ur-PK');
    assert.equal(ur.translations.code, 'ur');
    assert.equal(ur.isRtl, true);
    assert.equal(ur.translations.prayers.isha, 'عشاء');

    const id = resolveLanguage('auto', false, 'id');
    assert.equal(id.translations.code, 'id');
    assert.equal(id.translations.prayers.dhuhr, 'Dzuhur');
  });

  it('supports manual language overrides, legacy use_arabic_names, and RTL detection', () => {
    const manualAr = resolveLanguage('ar', false, 'en-US');
    assert.equal(manualAr.translations.code, 'ar');
    assert.equal(manualAr.isRtl, true);

    const legacyAr = resolveLanguage('auto', true, 'en-US');
    assert.equal(legacyAr.translations.code, 'ar');
    assert.equal(legacyAr.isRtl, true);

    // Other RTL HA languages (e.g. Persian) trigger RTL automatically
    const fa = resolveLanguage('auto', false, 'fa-IR');
    assert.equal(fa.isRtl, true);
    assert.equal(isRtlLanguage('fa-IR'), true);
    assert.equal(isRtlLanguage('tr-TR'), false);
  });

  it('formats Hijri dates and event badges in the resolved language', () => {
    const hijri = {
      day: 9,
      month: 12,
      year: 1448,
      monthNameEn: 'Dhu al-Hijjah',
      monthNameAr: 'ذو الحجة',
      formattedEn: '9 Dhu al-Hijjah 1448 AH',
      formattedAr: '9 ذو الحجة 1448 هـ',
    };
    const event = detectIslamicEvent(hijri);
    assert.equal(event.variant, 'arafah');

    const tr = resolveLanguage('tr', false, 'en');
    assert.equal(formatHijriDate(hijri, tr.translations, tr.intlLocale), '9 Zilhicce 1448 H');
    assert.equal(getLocalizedEventLabel(event.id, event.variant, tr.translations), 'Arefe Günü');

    const ms = resolveLanguage('ms', false, 'en');
    assert.equal(formatHijriDate(hijri, ms.translations, ms.intlLocale), '9 Zulhijjah 1448 H');
    assert.equal(getLocalizedEventLabel(event.id, event.variant, ms.translations), 'Hari Arafah');

    const ar = resolveLanguage('ar', false, 'en');
    assert.equal(formatHijriDate(hijri, ar.translations, ar.intlLocale), '9 ذو الحجة 1448 هـ');
    assert.equal(getLocalizedEventLabel(event.id, event.variant, ar.translations), 'يوم عرفة');
  });
});
