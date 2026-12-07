// IO milestone share cards — reusable share-card presentation logic.
//
// This module is PURE LOGIC: no I/O, no auth, no network, no real data, no
// payment, no live chart or account state, no social posting. It operates only
// on synthetic/local inputs and derives a share-card presentation, validates
// privacy, enforces one-prompt-per-genuine-milestone, and resolves the share
// action fallback chain. It never shares automatically and never wires to live
// payment, chart, or account state.
//
// Rules encoded here:
//   - A share card is built from a genuine milestone event. Two synthetic
//     fixtures are supported: a first free 3D chart and a newly unlocked
//     cosmetic tier (Starlight Aura).
//   - The card shows the chosen avatar edition for a tier unlock, or generic
//     3D chart art for the chart. No private chart image is ever used.
//   - The share URL uses a trusted, configured canonical host with known
//     public landing destinations. No assumed activation, no personalized
//     route, query, or token.
//   - Default copy, image, and URL carry NO birth date/time/place, no private
//     chart image, no personal IDs, and no payment data.
//   - One prompt per genuine milestone, not per visit: repeating the same
//     event id is suppressed.
//   - Share action: explicit native Share where supported, plus Copy link and
//     Save image fallback. Nothing shares automatically.

/** The two supported synthetic milestone event types. */
export type ShareEventType = 'first-free-chart' | 'tier-unlock';

/** Kind of card art. Only generic art is allowed — never a private chart image. */
export type ShareCardImageKind = 'generic-3d-chart' | 'avatar-edition';

/**
 * The trusted, configured canonical host for share URLs. This is a
 * configuration point (a deployment decision), not an assumed activation.
 * It is a plain host with no query, token, or personalized route.
 */
export const CANONICAL_HOST = 'https://inner-orbit.app';

/**
 * Known public landing destinations on the canonical host. These are clean
 * paths — no query, no token, no personalization.
 */
export const LANDING_DESTINATIONS: Readonly<Record<ShareEventType, string>> = {
  'first-free-chart': '/observatory',
  'tier-unlock': '/starforge',
};

/** A synthetic milestone event that can produce a share card. */
export interface ShareCardEvent {
  /** Stable event identifier. Used for repeat-event suppression. */
  id: string;
  /** The milestone type. */
  type: ShareEventType;
  /** The avatar edition shown for a tier unlock (e.g. 'Starlight Aura'). */
  avatarEdition?: string;
  /** Suggested copy. Editable by the user before sharing. */
  suggestedCopy: string;
}

/** A fully-resolved share card ready for presentation. */
export interface ShareCard {
  /** The source event id. */
  eventId: string;
  /** The milestone type. */
  type: ShareEventType;
  /** The (editable) copy text. */
  copy: string;
  /** The generic art kind shown on the card. */
  imageKind: ShareCardImageKind;
  /** The avatar edition for a tier unlock, or null for the chart. */
  avatarEdition: string | null;
  /** The full share URL: canonical host + public landing destination. */
  url: string;
  /** The canonical host used. */
  canonicalHost: string;
  /** The public landing destination path. */
  landing: string;
}

/** Result of a privacy validation pass. */
export interface PrivacyResult {
  /** True when no privacy leak was detected. */
  clean: boolean;
  /** Human-readable descriptions of any detected leaks. */
  violations: string[];
}

/** Share capabilities detected from the environment. */
export interface ShareCapabilities {
  /** Native Web Share API is available. */
  nativeShare: boolean;
  /** Clipboard write is available (for Copy link). */
  clipboard: boolean;
  /** The card image can be saved locally. */
  saveImage: boolean;
}

/** The resolved share action plan. */
export interface ShareActionPlan {
  /** The recommended primary action. */
  primary: 'native-share' | 'copy-link' | 'save-image';
  /** All actions offered to the user, in presentation order. */
  options: Array<'native-share' | 'copy-link' | 'save-image'>;
}

/**
 * The two synthetic milestone fixtures used by the offline preview. These are
 * fictional demonstration events — no real milestone, account, chart, or
 * purchase is represented.
 */
export const DEFAULT_SHARE_EVENTS: readonly ShareCardEvent[] = [
  {
    id: 'milestone-first-free-3d-chart',
    type: 'first-free-chart',
    suggestedCopy: 'I just made my free 3D birth chart! Make yours too!',
  },
  {
    id: 'milestone-unlock-starlight-aura',
    type: 'tier-unlock',
    avatarEdition: 'Starlight Aura',
    suggestedCopy: 'I just unlocked Starlight Aura on Inner Orbit!',
  },
];

/**
 * Build a share card from a synthetic event. Pure: no I/O, no network. The URL
 * is the canonical host joined with the event's public landing destination —
 * no query, token, or personalized route. The image kind is generic art: the
 * avatar edition for a tier unlock, or generic 3D chart art for the chart.
 */
export function buildShareCard(event: ShareCardEvent): ShareCard {
  const landing = LANDING_DESTINATIONS[event.type];
  const imageKind: ShareCardImageKind = event.type === 'tier-unlock' ? 'avatar-edition' : 'generic-3d-chart';
  return {
    eventId: event.id,
    type: event.type,
    copy: event.suggestedCopy,
    imageKind,
    avatarEdition: event.type === 'tier-unlock' ? (event.avatarEdition ?? null) : null,
    url: CANONICAL_HOST + landing,
    canonicalHost: CANONICAL_HOST,
    landing,
  };
}

/**
 * Validate that a share card's copy, image kind, and URL carry no private
 * data. Checks for birth date/time/place markers, personal IDs, payment data,
 * private chart images, and personalized query/token/route in the URL.
 *
 * Pure validation: it reads the given values and reports violations; it never
 * mutates them. The default fixtures are expected to be clean.
 */
export function assertNoPrivacyLeak(
  copy: string,
  imageKind: ShareCardImageKind,
  url: string,
): PrivacyResult {
  const violations: string[] = [];

  // 1. No birth date-like substring (YYYY-MM-DD, YYYY/MM/DD, etc.).
  if (/\d{1,4}[-/]\d{1,2}[-/]\d{1,4}/.test(copy) || /\d{1,4}[-/]\d{1,2}[-/]\d{1,4}/.test(url)) {
    violations.push('birth date-like substring detected');
  }
  // 2. No time-like substring (HH:MM).
  if (/\d{1,2}:\d{2}/.test(copy) || /\d{1,2}:\d{2}/.test(url)) {
    violations.push('time-like substring detected');
  }
  // 3. No personal ID (UUID or long hex run).
  if (/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i.test(copy) ||
      /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i.test(url) ||
      /\b[0-9a-f]{20,}\b/i.test(copy) || /\b[0-9a-f]{20,}\b/i.test(url)) {
    violations.push('personal ID (UUID/long hex) detected');
  }
  // 4. No payment data.
  if (/\$\d|credit card|card number|cvv|payment/i.test(copy) || /\$\d|credit card|card number|cvv|payment/i.test(url)) {
    violations.push('payment data detected');
  }
  // 5. No private chart image — only generic art kinds are allowed.
  if (imageKind !== 'generic-3d-chart' && imageKind !== 'avatar-edition') {
    violations.push('non-generic image kind (private chart image not allowed)');
  }
  // 6. No personalized query, token, or fragment in the URL. The share URL
  // must be a clean canonical host + public path.
  if (/[?#]/.test(url) || /[?&]/.test(url)) {
    violations.push('personalized query/token/fragment in URL');
  }
  // 7. URL must use the configured canonical host.
  if (!url.startsWith(CANONICAL_HOST)) {
    violations.push('URL does not use the configured canonical host');
  }

  return { clean: violations.length === 0, violations };
}

/**
 * Decide whether to prompt for a milestone event. One prompt per genuine
 * milestone, not per visit: if the event id was already prompted, suppress the
 * prompt. Distinct milestones each get their own prompt. Pure: reads the
 * prompted set, never mutates it (the caller tracks prompted ids).
 */
export function shouldPromptForEvent(eventId: string, promptedIds: readonly string[]): boolean {
  return !promptedIds.includes(eventId);
}

/**
 * Resolve the share action plan from detected capabilities. Explicit native
 * Share is the primary action when supported; Copy link and Save image are
 * always offered as fallback. Nothing shares automatically — the user must
 * choose an action explicitly.
 */
export function resolveShareActions(caps: ShareCapabilities): ShareActionPlan {
  const options: Array<'native-share' | 'copy-link' | 'save-image'> = [];
  if (caps.nativeShare) options.push('native-share');
  // Copy link is offered whenever clipboard is available; Save image is always
  // offered as a local fallback.
  if (caps.clipboard) options.push('copy-link');
  options.push('save-image');

  let primary: ShareActionPlan['primary'];
  if (caps.nativeShare) primary = 'native-share';
  else if (caps.clipboard) primary = 'copy-link';
  else primary = 'save-image';

  return { primary, options };
}
