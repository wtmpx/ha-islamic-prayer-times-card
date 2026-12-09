import {
  FONT_SIZE_DEFAULT_PCT,
  FONT_SIZE_MAX_PCT,
  FONT_SIZE_MIN_PCT,
} from '../const.js';
import {
  EventBackgroundsConfig,
  FontSizesConfig,
  HomeAssistant,
  IslamicEventId,
  OverlayStyleOption,
  ResolvedOverlayStyle,
} from '../types.js';

export interface ResolvedBackground {
  /** CSS value for background-image (url(...) or gradient) */
  backgroundImage: string;
  /** Whether the card is using HA theme-native surface (no custom bg on default event) */
  isThemeNative: boolean;
  /** Whether a user-supplied custom image or gradient is active */
  isCustom: boolean;
  /** Subtle accent hex for event badge/glow; default uses var(--primary-color) */
  accentColor: string;
  /** Effective dark/light overlay style resolved from config + HA theme dark mode */
  effectiveOverlayStyle: ResolvedOverlayStyle;
}

function encodeSvgDataUri(svg: string): string {
  const compact = svg
    .replace(/\s+/g, ' ')
    .replace(/>\s+</g, '><')
    .trim();
  return `url("data:image/svg+xml,${encodeURIComponent(compact)}")`;
}

const BUILTIN_SVGS: Record<IslamicEventId, string> = {
  // Subtle geometric lattice + arch that layers cleanly over --card-background-color
  default: encodeSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 500" preserveAspectRatio="xMidYMid slice">
      <defs>
        <pattern id="geo" width="80" height="80" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="#8b9bb4" stroke-width="0.9" opacity="0.16">
            <rect x="20" y="20" width="40" height="40"/>
            <rect x="20" y="20" width="40" height="40" transform="rotate(45 40 40)"/>
            <circle cx="40" cy="40" r="6"/>
          </g>
        </pattern>
        <radialGradient id="soft" cx="85%" cy="15%" r="60%">
          <stop offset="0%" stop-color="#c9a84c" stop-opacity="0.14"/>
          <stop offset="100%" stop-color="#c9a84c" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="1000" height="500" fill="url(#geo)"/>
      <rect width="1000" height="500" fill="url(#soft)"/>
      <path d="M740,500 L740,260 Q740,120 870,70 Q1000,120 1000,260 L1000,500 Z" fill="none" stroke="#c9a84c" stroke-width="1.5" opacity="0.16"/>
    </svg>
  `),

  // Ramadan: Midnight indigo sky, warm golden crescent, hanging fanous lanterns & stars
  ramadan: encodeSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 500" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="sky" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#0b132b"/>
          <stop offset="52%" stop-color="#1c2541"/>
          <stop offset="100%" stop-color="#2b1e3e"/>
        </linearGradient>
        <radialGradient id="moonGlow" cx="80%" cy="22%" r="32%">
          <stop offset="0%" stop-color="#f6d365" stop-opacity="0.38"/>
          <stop offset="60%" stop-color="#e9b44c" stop-opacity="0.1"/>
          <stop offset="100%" stop-color="#0b132b" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="lanternGlow" cx="50%" cy="55%" r="50%">
          <stop offset="0%" stop-color="#ffd166" stop-opacity="0.75"/>
          <stop offset="100%" stop-color="#ffd166" stop-opacity="0"/>
        </radialGradient>
        <pattern id="starsPat" width="120" height="120" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="#f6d365" stroke-width="0.6" opacity="0.09">
            <rect x="35" y="35" width="50" height="50"/>
            <rect x="35" y="35" width="50" height="50" transform="rotate(45 60 60)"/>
          </g>
        </pattern>
      </defs>
      <rect width="1000" height="500" fill="url(#sky)"/>
      <rect width="1000" height="500" fill="url(#starsPat)"/>
      <rect width="1000" height="500" fill="url(#moonGlow)"/>
      <g fill="#fcefb4" opacity="0.8">
        <circle cx="115" cy="78" r="1.8"/><circle cx="235" cy="52" r="1.3"/><circle cx="340" cy="95" r="2.1"/>
        <circle cx="485" cy="48" r="1.5"/><circle cx="620" cy="74" r="1.8"/><circle cx="705" cy="42" r="1.2"/>
        <circle cx="910" cy="86" r="1.7"/><circle cx="880" cy="180" r="1.4"/><circle cx="550" cy="130" r="1.2"/>
      </g>
      <path d="M810,58 A54,54 0 1,0 858,136 A44,44 0 1,1 810,58 Z" fill="#f6d365" opacity="0.92"/>
      <g stroke="#e9b44c" stroke-width="1.4" opacity="0.85">
        <line x1="160" y1="0" x2="160" y2="75"/>
        <circle cx="160" cy="112" r="34" fill="url(#lanternGlow)" stroke="none"/>
        <path d="M148,84 L172,84 L178,108 L170,136 L150,136 L142,108 Z" fill="#182038"/>
        <path d="M153,92 L167,92 L171,108 L166,128 L154,128 L149,108 Z" fill="#ffd166" opacity="0.78" stroke="none"/>
        <line x1="250" y1="0" x2="250" y2="115"/>
        <circle cx="250" cy="144" r="26" fill="url(#lanternGlow)" stroke="none"/>
        <path d="M240,122 L260,122 L265,141 L258,163 L242,163 L235,141 Z" fill="#182038"/>
        <path d="M244,128 L256,128 L259,141 L255,156 L245,156 L241,141 Z" fill="#ffd166" opacity="0.72" stroke="none"/>
      </g>
      <path d="M0,455 Q120,425 220,445 Q310,380 410,442 Q500,365 595,442 Q710,410 810,445 Q910,420 1000,450 L1000,500 L0,500 Z" fill="#070c1c" opacity="0.72"/>
    </svg>
  `),

  // Eid al-Fitr: Festive emerald-teal twilight, gold crescent, starlight & mosque silhouette
  eid_al_fitr: encodeSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 500" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="eidSky" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#063932"/>
          <stop offset="55%" stop-color="#0d5c4d"/>
          <stop offset="100%" stop-color="#194a59"/>
        </linearGradient>
        <radialGradient id="eidGlow" cx="76%" cy="24%" r="42%">
          <stop offset="0%" stop-color="#ffe082" stop-opacity="0.42"/>
          <stop offset="100%" stop-color="#063932" stop-opacity="0"/>
        </radialGradient>
        <pattern id="eidGeo" width="90" height="90" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="#ffd54f" stroke-width="0.7" opacity="0.12">
            <rect x="22" y="22" width="46" height="46"/>
            <rect x="22" y="22" width="46" height="46" transform="rotate(45 45 45)"/>
          </g>
        </pattern>
      </defs>
      <rect width="1000" height="500" fill="url(#eidSky)"/>
      <rect width="1000" height="500" fill="url(#eidGeo)"/>
      <rect width="1000" height="500" fill="url(#eidGlow)"/>
      <path d="M775,62 A48,48 0 1,0 822,130 A39,39 0 1,1 775,62 Z" fill="#ffe082" opacity="0.95"/>
      <g fill="#ffe082" opacity="0.88">
        <polygon points="845,86 849,96 860,96 851,102 854,113 845,107 836,113 839,102 830,96 841,96"/>
        <circle cx="160" cy="80" r="2.2"/><circle cx="310" cy="64" r="1.6"/><circle cx="495" cy="90" r="2"/>
        <circle cx="635" cy="54" r="1.8"/><circle cx="910" cy="112" r="2"/><circle cx="240" cy="150" r="1.4"/>
      </g>
      <path d="M0,458 L80,458 L80,355 L92,330 L104,355 L104,458 L195,458 Q255,365 315,458 L385,458 Q480,320 575,458 L645,458 Q705,365 765,458 L875,458 L875,360 L887,335 L899,360 L899,458 L1000,458 L1000,500 L0,500 Z" fill="#042420" opacity="0.72"/>
    </svg>
  `),

  // Hajj & Dhul Hijjah: Warm desert twilight amber/burgundy with subtle Kaaba & arch silhouette
  hajj: encodeSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 500" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="hajjSky" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#2c1623"/>
          <stop offset="50%" stop-color="#5c2a2a"/>
          <stop offset="100%" stop-color="#9e5a2b"/>
        </linearGradient>
        <radialGradient id="desertSun" cx="72%" cy="68%" r="48%">
          <stop offset="0%" stop-color="#ffca6b" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="#2c1623" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="1000" height="500" fill="url(#hajjSky)"/>
      <rect width="1000" height="500" fill="url(#desertSun)"/>
      <g fill="none" stroke="#ffd285" stroke-width="1" opacity="0.18">
        <path d="M620,500 L620,235 Q620,100 770,55 Q920,100 920,235 L920,500"/>
        <path d="M655,500 L655,250 Q655,140 770,102 Q885,140 885,250 L885,500"/>
      </g>
      <g opacity="0.82">
        <polygon points="710,335 770,310 830,335 830,430 770,452 710,430" fill="#171216"/>
        <polygon points="770,310 830,335 830,430 770,452" fill="#0d0a0d"/>
        <polyline points="710,362 770,342 830,362" fill="none" stroke="#e5b84b" stroke-width="5"/>
        <polyline points="710,374 770,354 830,374" fill="none" stroke="#e5b84b" stroke-width="1.5" opacity="0.7"/>
      </g>
      <path d="M0,435 Q180,385 370,430 Q540,468 720,425 Q880,395 1000,430 L1000,500 L0,500 Z" fill="#1b0e14" opacity="0.75"/>
    </svg>
  `),

  // Eid al-Adha: Regal sapphire & royal gold geometric mandala & celebratory starlight
  eid_al_adha: encodeSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 500" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="adhaSky" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#0d1b3e"/>
          <stop offset="52%" stop-color="#193366"/>
          <stop offset="100%" stop-color="#3c2a54"/>
        </linearGradient>
        <radialGradient id="adhaGlow" cx="80%" cy="32%" r="44%">
          <stop offset="0%" stop-color="#f7c948" stop-opacity="0.38"/>
          <stop offset="100%" stop-color="#0d1b3e" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="1000" height="500" fill="url(#adhaSky)"/>
      <rect width="1000" height="500" fill="url(#adhaGlow)"/>
      <g transform="translate(800 175)" fill="none" stroke="#f7c948" opacity="0.28">
        <rect x="-95" y="-95" width="190" height="190" stroke-width="1.4"/>
        <rect x="-95" y="-95" width="190" height="190" transform="rotate(45)" stroke-width="1.4"/>
        <rect x="-65" y="-65" width="130" height="130" transform="rotate(22.5)" stroke-width="1"/>
        <rect x="-65" y="-65" width="130" height="130" transform="rotate(67.5)" stroke-width="1"/>
        <circle r="135" stroke-width="1" stroke-dasharray="4 6"/>
        <circle r="42" stroke-width="1.2"/>
      </g>
      <g fill="#fce38a" opacity="0.85">
        <circle cx="130" cy="90" r="2.2"/><circle cx="265" cy="58" r="1.5"/><circle cx="420" cy="105" r="2"/>
        <circle cx="560" cy="64" r="1.6"/><circle cx="670" cy="145" r="1.4"/><circle cx="920" cy="70" r="2"/>
      </g>
      <path d="M800,138 A34,34 0 1,0 832,188 A27,27 0 1,1 800,138 Z" fill="#f7c948" opacity="0.9"/>
    </svg>
  `),

  // Islamic New Year / Muharram & Ashura: Serene amethyst-indigo night sky & new moon crescent
  islamic_new_year: encodeSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 500" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="muharramSky" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#14112b"/>
          <stop offset="55%" stop-color="#26204d"/>
          <stop offset="100%" stop-color="#1b3a54"/>
        </linearGradient>
        <radialGradient id="newMoonGlow" cx="78%" cy="25%" r="36%">
          <stop offset="0%" stop-color="#c4d7ff" stop-opacity="0.34"/>
          <stop offset="100%" stop-color="#14112b" stop-opacity="0"/>
        </radialGradient>
        <pattern id="lattice" width="64" height="64" patternUnits="userSpaceOnUse">
          <path d="M32,0 L64,32 L32,64 L0,32 Z" fill="none" stroke="#b8c7ff" stroke-width="0.7" opacity="0.1"/>
        </pattern>
      </defs>
      <rect width="1000" height="500" fill="url(#muharramSky)"/>
      <rect width="1000" height="500" fill="url(#lattice)"/>
      <rect width="1000" height="500" fill="url(#newMoonGlow)"/>
      <path d="M785,68 A52,52 0 1,0 842,148 A46,46 0 1,1 785,68 Z" fill="#e6eeff" opacity="0.94"/>
      <g fill="#dbe7ff" opacity="0.82">
        <circle cx="145" cy="70" r="1.6"/><circle cx="290" cy="112" r="1.2"/><circle cx="440" cy="60" r="2"/>
        <circle cx="585" cy="96" r="1.4"/><circle cx="695" cy="52" r="1.7"/><circle cx="910" cy="128" r="1.5"/>
        <circle cx="205" cy="180" r="1.1"/><circle cx="515" cy="165" r="1.3"/>
      </g>
      <path d="M0,460 Q250,415 500,455 Q750,490 1000,445 L1000,500 L0,500 Z" fill="#0a091a" opacity="0.65"/>
    </svg>
  `),
};

const EVENT_ACCENTS_DARK: Record<IslamicEventId, string> = {
  default: 'var(--primary-color, #03a9f4)',
  ramadan: '#f6d365',
  eid_al_fitr: '#ffe082',
  hajj: '#ffca6b',
  eid_al_adha: '#f7c948',
  islamic_new_year: '#b8d0ff',
};

const EVENT_ACCENTS_LIGHT: Record<IslamicEventId, string> = {
  default: 'var(--primary-color, #03a9f4)',
  ramadan: '#5c4db1',
  eid_al_fitr: '#0f766e',
  hajj: '#b45309',
  eid_al_adha: '#1d4ed8',
  islamic_new_year: '#4f46e5',
};

const CSS_GRADIENT_PATTERN =
  /^(repeating-)?(linear|radial|conic)-gradient\(/i;
const FORBIDDEN_CSS_CHARS = /[\r\n\0;{}<>]/;
const ALLOWED_URL_PATTERN = /^(?:\/(?!\/)|https?:\/\/|data:image\/)/i;

function hasBalancedParens(input: string): boolean {
  let depth = 0;
  for (const ch of input) {
    if (ch === '(') depth += 1;
    else if (ch === ')') {
      depth -= 1;
      if (depth < 0) return false;
    }
  }
  return depth === 0;
}

function sanitizeImageUrl(rawUrl: string): string {
  const cleaned = rawUrl.trim();
  if (!cleaned || FORBIDDEN_CSS_CHARS.test(cleaned)) {
    return '';
  }
  if (!ALLOWED_URL_PATTERN.test(cleaned)) {
    return '';
  }
  const escaped = cleaned.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
  return `url("${escaped}")`;
}

/**
 * Formats and sanitizes a user-supplied background string (either a CSS gradient
 * or an image URL) into a safe CSS background-image value.
 * Rejects unsafe URL schemes (e.g. javascript:, data:text/html) and CSS breakout characters.
 */
export function formatCustomBackgroundCss(rawValue: string): string {
  const trimmed = rawValue.trim();
  if (!trimmed || FORBIDDEN_CSS_CHARS.test(trimmed)) {
    return '';
  }

  if (CSS_GRADIENT_PATTERN.test(trimmed)) {
    if (
      !trimmed.endsWith(')') ||
      !hasBalancedParens(trimmed) ||
      /url\s*\(/i.test(trimmed)
    ) {
      return '';
    }
    return trimmed;
  }

  const urlWrapperMatch = /^url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))\s*\)$/i.exec(
    trimmed
  );
  if (urlWrapperMatch) {
    const inner =
      urlWrapperMatch[1] ?? urlWrapperMatch[2] ?? urlWrapperMatch[3] ?? '';
    return sanitizeImageUrl(inner);
  }

  return sanitizeImageUrl(trimmed);
}

/**
 * Detects whether Home Assistant (or the browser as fallback) is currently in dark mode.
 */
export function isHassDarkMode(hass?: HomeAssistant): boolean {
  if (typeof hass?.themes?.darkMode === 'boolean') {
    return hass.themes.darkMode;
  }
  if (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function'
  ) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  return true;
}

/**
 * Resolves 'auto' | 'dark' | 'light' to a concrete 'dark' | 'light' scrim & text tone.
 * Built-in Islamic event SVGs are dark night/twilight scenes, so in 'auto' mode they
 * stay on the dark scrim for legibility unless the user explicitly forces 'light'.
 */
export function resolveOverlayStyle(
  overlayStyle: OverlayStyleOption | undefined,
  isDarkMode: boolean,
  isBuiltInEventArtwork = false
): ResolvedOverlayStyle {
  if (overlayStyle === 'dark' || overlayStyle === 'light') {
    return overlayStyle;
  }
  if (isBuiltInEventArtwork) {
    return 'dark';
  }
  return isDarkMode ? 'dark' : 'light';
}

/**
 * Resolves the background styling for the active Islamic event.
 * - Uses user-defined backgrounds_dark[eventId] in dark mode when provided, falling back to backgrounds[eventId].
 * - Falls back to built-in lightweight SVG artwork for all 5 events + default.
 * - Keeps `default` theme-native (respecting --ha-card-background / --card-background-color) when no custom background is set.
 */
export function resolveEventBackground(
  eventId: IslamicEventId,
  backgrounds?: EventBackgroundsConfig,
  overlayStyle: OverlayStyleOption = 'auto',
  backgroundsDark?: EventBackgroundsConfig,
  isDarkMode = true
): ResolvedBackground {
  const customDarkRaw = isDarkMode
    ? backgroundsDark?.[eventId]?.trim()
    : undefined;
  const customRaw = customDarkRaw || backgrounds?.[eventId]?.trim();
  const formattedCustom = customRaw ? formatCustomBackgroundCss(customRaw) : '';

  if (formattedCustom) {
    const effectiveOverlayStyle = resolveOverlayStyle(
      overlayStyle,
      isDarkMode,
      false
    );
    const accents =
      effectiveOverlayStyle === 'light'
        ? EVENT_ACCENTS_LIGHT
        : EVENT_ACCENTS_DARK;
    return {
      backgroundImage: formattedCustom,
      isThemeNative: false,
      isCustom: true,
      accentColor: accents[eventId] ?? accents.default,
      effectiveOverlayStyle,
    };
  }

  const isThemeNative = eventId === 'default';
  const effectiveOverlayStyle = resolveOverlayStyle(
    overlayStyle,
    isDarkMode,
    !isThemeNative
  );
  const accents =
    effectiveOverlayStyle === 'light'
      ? EVENT_ACCENTS_LIGHT
      : EVENT_ACCENTS_DARK;

  return {
    backgroundImage: BUILTIN_SVGS[eventId] ?? BUILTIN_SVGS.default,
    isThemeNative,
    isCustom: false,
    accentColor: accents[eventId] ?? accents.default,
    effectiveOverlayStyle,
  };
}

export function clampOverlayOpacity(value?: number): number {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    return 0.55;
  }
  return Math.max(0, Math.min(1, value));
}

export function clampFontScale(value?: number): number {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    return 1;
  }
  return Math.max(0.8, Math.min(1.4, Math.round(value * 100) / 100));
}

export function clampPercentFontSize(value?: number): number | undefined {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return undefined;
  }
  return Math.max(
    FONT_SIZE_MIN_PCT,
    Math.min(FONT_SIZE_MAX_PCT, Math.round(value))
  );
}

const FONT_SIZE_CSS_VARS: Record<keyof FontSizesConfig, string> = {
  title: '--ipt-fs-title',
  countdown: '--ipt-fs-countdown',
  next_prayer: '--ipt-fs-next-prayer',
  hijri_date: '--ipt-fs-hijri-date',
  gregorian_date: '--ipt-fs-gregorian-date',
  event_badge: '--ipt-fs-event-badge',
  prayer_name: '--ipt-fs-prayer-name',
  prayer_time: '--ipt-fs-prayer-time',
  footer: '--ipt-fs-footer',
};

/**
 * Converts percentage font overrides (60–180%, default 100%) into unitless CSS
 * scale multipliers so 100% matches the exact responsive default on any screen.
 */
export function buildFontSizeCssVars(
  fontSizes?: FontSizesConfig
): Record<string, string> {
  const vars: Record<string, string> = {};
  if (!fontSizes) {
    return vars;
  }
  for (const key of Object.keys(FONT_SIZE_CSS_VARS) as Array<
    keyof FontSizesConfig
  >) {
    const clamped = clampPercentFontSize(fontSizes[key]);
    if (clamped !== undefined && clamped !== FONT_SIZE_DEFAULT_PCT) {
      vars[FONT_SIZE_CSS_VARS[key]] = String(
        Math.round((clamped / 100) * 1000) / 1000
      );
    }
  }
  return vars;
}
