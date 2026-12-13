/**
 * Hard-coded settings and configuration defaults.
 *
 * Public CSS variables (the `--cgc-*` styling API) live in styles, not here.
 */

// -------- Literal unions for constrained string config values --------
// Allowed-value arrays are `as const` so the struct can validate against them
// and the literal types fall out of `[number]` indexing — no drift between the
// runtime checker and the type.

export const SOURCE_MODES = ["sensor", "media", "combined"] as const;
export const PREVIEW_POSITIONS = ["top", "bottom"] as const;
export const THUMB_BAR_POSITIONS = ["top", "bottom", "hidden"] as const;
export const THUMB_LAYOUTS = ["horizontal", "vertical"] as const;
export const THUMB_SORT_ORDERS = ["newest", "oldest"] as const;
export const BAR_POSITIONS = ["top", "bottom", "hidden"] as const;
export const START_MODES = ["gallery", "live", "hybrid"] as const;
export const OBJECT_FITS = ["cover", "contain"] as const;
export const CONTROLS_MODES = ["overlay", "fixed"] as const;
export const ASPECT_RATIOS = ["16:9", "4:3", "1:1"] as const;
export const LIVE_LAYOUTS = ["single", "grid"] as const;
export const LIVE_FULLSCREEN_MODES = ["video", "card"] as const;
/** Gallery clip fullscreen: the card overlay (default) or the platform player. */
export const GALLERY_FULLSCREEN_MODES = ["overlay", "video"] as const;
export const LIVE_GRID_EMPHASES = ["bottom", "top", "hero"] as const;
export const MIC_MODES = ["toggle", "ptt"] as const;
export const PTZ_TYPES = ["ezviz", "reolink", "frigate", "onvif", "service"] as const;
export const PTZ_DIRECTIONS = ["up", "down", "left", "right"] as const;
export const PTZ_POSITIONS = ["bottom-left", "bottom-right", "top-left", "top-right"] as const;

export type SourceMode = (typeof SOURCE_MODES)[number];
export type PreviewPosition = (typeof PREVIEW_POSITIONS)[number];
export type ThumbBarPosition = (typeof THUMB_BAR_POSITIONS)[number];
export type ThumbLayout = (typeof THUMB_LAYOUTS)[number];
export type ThumbSortOrder = (typeof THUMB_SORT_ORDERS)[number];
export type BarPosition = (typeof BAR_POSITIONS)[number];
export type ObjectFit = (typeof OBJECT_FITS)[number];
export type ControlsMode = (typeof CONTROLS_MODES)[number];
export type AspectRatio = (typeof ASPECT_RATIOS)[number];
export type LiveLayout = (typeof LIVE_LAYOUTS)[number];
export type LiveFullscreenMode = (typeof LIVE_FULLSCREEN_MODES)[number];
export type GalleryFullscreenMode = (typeof GALLERY_FULLSCREEN_MODES)[number];
export type LiveGridEmphasis = (typeof LIVE_GRID_EMPHASES)[number];
export type MicMode = (typeof MIC_MODES)[number];
export type PtzType = (typeof PTZ_TYPES)[number];
export type PtzDirection = (typeof PTZ_DIRECTIONS)[number];
export type PtzPosition = (typeof PTZ_POSITIONS)[number];

/** Public CSS-variable namespace — every styling API key is `--cgc-*`. */
export type CssVarKey = `--cgc-${string}`;

// -------- Sensor / fileList ingestion --------
export const ATTR_NAME = "fileList";

// -------- Layout / dimensions --------
export const PREVIEW_WIDTH = "100%";

export const THUMBS_ENABLED = true;
export const THUMB_GAP = 2;
export const THUMB_RADIUS = 10;
export const THUMB_SIZE = 86;

// -------- Numeric clamp ranges (used by both the struct and the editor sliders) --------
// Why these specific ranges:
//   THUMB_SIZE: under 40px chrome dominates the cell; above 220px the grid
//     stops fitting on phones in landscape.
//   PILL_SIZE:  pills double as touch targets — 10px is the smallest readable
//     dot, 28px is roughly the iOS/Android tap-target ceiling.
//   MAX_MEDIA:  the gallery virtualizes but each item costs ~10kB of poster
//     cache; 500 is the point where mobile Safari hits memory pressure.
//   FRAME_PCT, BAR_OPACITY: percentages, clamp to [0, 100].
export const THUMB_SIZE_MIN = 40;
export const THUMB_SIZE_MAX = 220;
export const PILL_SIZE_MIN = 10;
export const PILL_SIZE_MAX = 28;
export const PILL_SIZE_DEFAULT = 14;
export const ROW_GAP_MIN = 0;
export const ROW_GAP_MAX = 40;
export const ROW_GAP_DEFAULT = 8;
export const CARD_HEIGHT_MIN = 0;
export const CARD_HEIGHT_MAX = 1200;
export const CARD_HEIGHT_DEFAULT = 0;
export const MAX_MEDIA_MIN = 1;
export const MAX_MEDIA_MAX = 500;
export const THUMBNAIL_FRAME_PCT_MIN = 0;
export const THUMBNAIL_FRAME_PCT_MAX = 100;
export const BAR_OPACITY_MIN = 0;
export const BAR_OPACITY_MAX = 100;

// Radius slider ranges for the editor's Styling tab. Each cap is the point
// where the rounded corner starts clipping content on the smallest practical
// instance of its element — past these the controls visually break.
export const CARD_RADIUS_MIN = 0;
export const CARD_RADIUS_MAX = 32;
export const CARD_RADIUS_DEFAULT = 10;
export const THUMB_RADIUS_MIN = 0;
export const THUMB_RADIUS_MAX = 20;
// THUMB_RADIUS (=10) above is the slider default — no separate constant needed.
export const OBJ_BTN_RADIUS_MIN = 0;
export const OBJ_BTN_RADIUS_MAX = 14;
export const OBJ_BTN_RADIUS_DEFAULT = 10;
export const CTRL_RADIUS_MIN = 0;
export const CTRL_RADIUS_MAX = 16;
export const CTRL_RADIUS_DEFAULT = 10;

// -------- Sensor poster generation --------
//
// Frame capture is CPU-bound (canvas decode + `toBlob`). On a 16-core
// host we want more parallelism than on a 4-core SBC. `hardwareConcurrency`
// is the closest proxy to "how many decodes can plausibly run in parallel
// without trashing the main thread"; clamp into a reasonable [4, 16]
// range so headless / outlier values don't blow up.
const HC: number =
  typeof navigator !== "undefined" && Number.isFinite(navigator.hardwareConcurrency as number)
    ? (navigator.hardwareConcurrency as number)
    : 4;
export const SENSOR_POSTER_CONCURRENCY = Math.min(16, Math.max(4, HC));
export const SENSOR_POSTER_QUEUE_LIMIT = 100;

// Capture timing. The previous 3 s timeout was tuned for fast LANs;
// users on slow / metered connections kept hitting it for legitimate
// (large mp4 with metadata at the end) videos and seeing the broken
// icon for files that would otherwise render fine. 12 s is generous
// enough to cover a slow 3G + a 30 MB clip.
export const POSTER_CAPTURE_TIMEOUT_MS = 12_000;
/** Auth-protected `<img>` thumbnail fetch timeout. Mirrors the capture
 * timeout — Bearer-fetched HA images go over the same connection. */
export const POSTER_FETCH_TIMEOUT_MS = 15_000;
/** Maximum capture attempts per URL within a session before we give up
 * and surface the broken-icon state. */
export const POSTER_MAX_ATTEMPTS = 3;
/** Minimum gap between retries for a soft-failed (timeout / network)
 * URL after at least one prior attempt has cooled down once. Stops a
 * flaky connection from spinning the queue. */
export const POSTER_RETRY_DELAY_MS = 30_000;
/**
 * First-attempt retry floor. A single soft fail is almost always a
 * transient blip (DNS, 502, mid-buffer abort) — gating it behind the
 * full 30 s `POSTER_RETRY_DELAY_MS` left users staring at a skeleton
 * for half a minute after a momentary glitch. Two seconds is long
 * enough to avoid a tight retry loop, short enough that the next
 * render cycle recovers the thumb. Audit A3.
 */
export const POSTER_RETRY_FIRST_DELAY_MS = 2_000;
/** Maximum number of records held in the in-memory `_posterMirror`
 * map (which bridges IDB blobs to render-side object URLs). Kept in
 * sync with `posterStore`'s on-disk eviction target so the two never
 * drift. Audit A18 / A21. */
export const POSTER_MIRROR_MAX_ENTRIES = 500;
/** Downscale ceiling for captured posters. The gallery thumb is
 * smaller than this on every layout — capturing larger just wastes
 * IDB quota. Audit A15. */
export const MAX_POSTER_WIDTH_PX = 320;
/** JPEG quality for captured posters. 0.6 balances visible quality
 * against IDB footprint; bumped to 0.8+ shows no visible improvement
 * at 320 px wide. Audit A15. */
export const POSTER_JPEG_QUALITY = 0.6;

// -------- WebRTC two-way audio (mic) --------
//
// Numbers tuned for typical HA + go2rtc deployments. See `webrtc-mic.ts` for
// the choreography that consumes them.
//
// MIC_ERROR_DISPLAY_MS: long enough for a user to read the toast, short
//   enough that it auto-clears before the next interaction.
// MIC_WS_CONNECT_TIMEOUT_MS: covers slow LAN + go2rtc init handshake
//   (~3 s typical, 10 s ceiling). Past this we surface a timeout.
// MIC_RETRY_DELAY_MS: single backoff between transient retry attempts.
//   Short — transient WS failures usually clear on the very next try.
// MIC_PERSISTENT_NOTIFICATION_THROTTLE_MS: prevents the HA notification
//   panel from filling up when a user rapidly toggles a broken setup.
// MIC_STATS_POLL_MS: 1 Hz — `pc.getStats()` is non-trivial; once per
//   second is plenty for the diagnostics-modal surface.
// MIC_LEVEL_RAF_THROTTLE_MS: ~20 Hz UI tick for the input-level ring.
//   Below 50 ms the CSS variable transition is the bottleneck, above
//   100 ms the ring visibly stutters.
// MIC_MAX_TRANSIENT_RETRIES: 1 — anything more is a user-facing failure,
//   not a glitch.
// MIC_ICE_CONNECT_TIMEOUT_MS: once the SDP answer is received we wait for
//   ICE to actually transition to "connected"/"completed" before flipping
//   the pill to "active". 8 s covers slow gathering + relay handshake;
//   anything longer is effectively unreachable.
// MIC_ICE_DISCONNECT_GRACE_MS: brief WiFi handoffs / cellular blips
//   transiently drop ICE to "disconnected"; give it a few seconds to
//   recover before tearing down. 3 s is the empirical sweet spot.
export const MIC_ERROR_DISPLAY_MS = 8_000;
export const MIC_WS_CONNECT_TIMEOUT_MS = 10_000;
export const MIC_ICE_CONNECT_TIMEOUT_MS = 8_000;
export const MIC_ICE_DISCONNECT_GRACE_MS = 3_000;
export const MIC_RETRY_DELAY_MS = 500;
export const MIC_PERSISTENT_NOTIFICATION_THROTTLE_MS = 30_000;
export const MIC_STATS_POLL_MS = 1_000;
export const MIC_LEVEL_RAF_THROTTLE_MS = 50;
export const MIC_MAX_TRANSIENT_RETRIES = 1;

// -------- Long-press gestures --------
export const THUMB_LONG_PRESS_MOVE_PX = 12;
export const THUMB_LONG_PRESS_MS = 520;

// -------- Swipe-to-delete (touch only, per-thumb) --------
/** Pixels at which the swipe is considered committed on release. */
export const THUMB_SWIPE_COMMIT = -80;
/** Visual ceiling — even if the finger drags further, the thumb stops here. */
export const THUMB_SWIPE_MAX = -120;

// -------- Datetime parsing --------

/**
 * Two-digit-year pivot. NVR firmwares write "24" for 2024, never "1924".
 * Files older than 2000 are not realistic for IP cameras; revisit if a
 * user reports legitimate 19xx dates.
 */
export const YEAR_2DIGIT_PIVOT = 2000;

// -------- Diagnostics --------

/**
 * Threshold for the diagnostics "Last fetch" row to render `ok` vs `warn`.
 * Five minutes — longer than the longest healthy media-source refresh
 * cadence on a busy install, short enough that a hung walker shows up as
 * degraded before users hit reload.
 */
export const FRESH_FETCH_WINDOW_MS = 5 * 60 * 1000;

// -------- Object-filter UI --------
export const MAX_VISIBLE_OBJECT_FILTERS = 9;

/**
 * Canonical object-filter labels. Marked `as const` so `ObjectFilter` is a
 * string-literal union ("bicycle" | "bird" | ...) rather than `string[]`.
 */
export const AVAILABLE_OBJECT_FILTERS = [
  "bicycle",
  "bird",
  "bus",
  "car",
  "cat",
  "dog",
  "motorcycle",
  "person",
  "truck",
  "visitor",
] as const;

export type ObjectFilter = (typeof AVAILABLE_OBJECT_FILTERS)[number];

// -------- Config defaults (DEFAULT_*) --------
export const DEFAULT_ALLOW_BULK_DELETE = true;
export const DEFAULT_AUTOMUTED = true;
export const DEFAULT_AUTOPLAY = false;
export const DEFAULT_ASPECT_RATIO = "16:9" satisfies AspectRatio;
export const DEFAULT_BAR_OPACITY = 30;
export const DEFAULT_THUMB_OFF_OPACITY = 30;
export const DEFAULT_BAR_POSITION = "top" satisfies BarPosition;
export const DEFAULT_FRIGATE_THUMB_BBOX = false;
export const DEFAULT_FRIGATE_EVENT_CLUSTER = false;
export const DEFAULT_FRIGATE_EVENT_CLUSTER_GAP_SEC = 30;
export const FRIGATE_EVENT_CLUSTER_GAP_SEC_MIN = 1;
export const FRIGATE_EVENT_CLUSTER_GAP_SEC_MAX = 600;
export const DEFAULT_CONTROLS_MODE = "overlay" satisfies ControlsMode;
export const DEFAULT_BROWSE_TIMEOUT_MS = 10000;
export const DEFAULT_CLEAN_MODE = false;
export const DEFAULT_FULLSCREEN_ZOOM = true;
export const DEFAULT_DELETE_CONFIRM = true;
export const DEFAULT_DELETE_PREFIX = "/config/www/";
/**
 * `DEFAULT_DELETE_PREFIX` after normalization: leading slash, no duplicate
 * slashes, trailing slash. Used by the delete-service shell-command path
 * builder.
 */
export const DELETE_PREFIX_NORMALIZED = ((): string => {
  const lead = DEFAULT_DELETE_PREFIX.startsWith("/")
    ? DEFAULT_DELETE_PREFIX
    : "/" + DEFAULT_DELETE_PREFIX;
  const noMulti = lead.replace(/\/{2,}/g, "/");
  return noMulti.endsWith("/") ? noMulti : noMulti + "/";
})();
export const DEFAULT_DELETE_SERVICE = "";
/**
 * `delete_service_data` the editor fills in when `delete.file`
 * (delete-file-home-assistant) is picked: that service takes `file:`
 * instead of the card's default `path:`.
 */
export const DELETE_FILE_SERVICE_DATA: Readonly<Record<string, string>> = Object.freeze({
  file: "{path}",
});
export const DEFAULT_FRIGATE_API_LIMIT = 500;
export const FRIGATE_API_RETRY_AFTER_MS = 5 * 60 * 1000;

/**
 * Time window for fuzzy-matching a Frigate snapshot to a video clip.
 *
 * Snapshots are produced ~1s after the trigger frame; clips start ~5s
 * earlier. The 15s window is wide enough to absorb that natural drift
 * plus container restart skew, narrow enough to avoid mis-pairing two
 * separate events on a busy doorbell camera.
 */
export const FRIGATE_SNAPSHOT_MATCH_WINDOW_MS = 15_000;

/**
 * Time window for proximity-pairing a plain-file thumbnail with a video
 * whose filename differs only in its timestamp digits.
 *
 * Cameras that upload over FTP stamp each file with its own capture time:
 * Reolink names the clip after the recording start (pre-record buffer
 * included) and the still after the trigger frame, e.g.
 * `Cam_00_20261012111139.mp4` + `Cam_00_20261012111141.jpg`. Same 15s
 * budget as the Frigate match; the filename-shape check in
 * `pairVideoThumbnails` keeps it from bridging two cameras or channels.
 */
export const THUMBNAIL_MATCH_WINDOW_MS = 15_000;

/**
 * Time-to-live for a media-source resolve failure. After this elapses,
 * the next `queueResolve` for that ID re-attempts the resolve.
 *
 * 60s lets transient failures (DNS blip, gateway 502, container restart)
 * recover within a session without re-entry from the user. Shorter and
 * we'd thrash the WS on a real outage; longer and a recovered network
 * leaves the gallery showing broken thumbnails until the user reloads.
 */
export const MS_RESOLVE_FAILURE_TTL_MS = 60_000;
export const DEFAULT_LIVE_AUTO_MUTED = true;
export const DEFAULT_LIVE_ENABLED = false;
export const DEFAULT_LIVE_LAYOUT = "single" satisfies LiveLayout;
export const DEFAULT_LIVE_FULLSCREEN = "card" satisfies LiveFullscreenMode;
export const DEFAULT_GALLERY_FULLSCREEN = "overlay" satisfies GalleryFullscreenMode;
export const DEFAULT_LIVE_GRID_EMPHASIS = "bottom" satisfies LiveGridEmphasis;
export const DEFAULT_LIVE_MIC_MODE = "toggle" satisfies MicMode;
export const DEFAULT_LIVE_MIC_ECHO_CANCELLATION = true;
export const DEFAULT_LIVE_MIC_NOISE_SUPPRESSION = true;
export const DEFAULT_LIVE_MIC_AUTO_GAIN_CONTROL = true;

// -------- PTZ (pan/tilt) --------
//
// Speed range exists for the dispatchers that honour it (ONVIF maps it to
// a 0–1 float). EZVIZ button entities ignore the value — each press is a
// fixed-duration pulse — but the range still drives `resolveSpeed`'s
// clamping so a malformed config can't push out-of-range numbers over
// the wire.
export const PTZ_SPEED_MIN = 1;
export const PTZ_SPEED_MAX = 9;
export const PTZ_SPEED_DEFAULT = 5;
export const DEFAULT_LIVE_PTZ_ENABLED = false;
export const DEFAULT_LIVE_PTZ_POSITION = "bottom-left" satisfies PtzPosition;
export const DEFAULT_MAX_MEDIA = 50;
export const DEFAULT_OBJECT_FIT = "cover" satisfies ObjectFit;
export const DEFAULT_PREVIEW_CLOSE_ON_TAP_WHEN_GATED = true;
export const DEFAULT_PREVIEW_POSITION = "top" satisfies PreviewPosition;
export const DEFAULT_RESOLVE_BATCH = 32;
export const DEFAULT_SOURCE_MODE = "sensor" satisfies SourceMode;
export const DEFAULT_THUMB_BAR_POSITION = "bottom" satisfies ThumbBarPosition;
export const DEFAULT_THUMB_LAYOUT = "horizontal" satisfies ThumbLayout;
export const DEFAULT_THUMB_SORT_ORDER = "newest" satisfies ThumbSortOrder;
export const DEFAULT_THUMBNAIL_FRAME_PCT = 0; // 0% = first frame, 100% = last frame
export const DEFAULT_VISIBLE_OBJECT_FILTERS: readonly ObjectFilter[] = [];

// -------- Inline-style fallbacks (used by render(), not styles.ts) --------
export const STYLE = {
  card_background: "rgba(var(--rgb-card-background-color, 255,255,255), 0.50)",
  card_padding: "4px 4px",
  preview_background: "rgba(var(--rgb-card-background-color, 255,255,255), 0.50)",
  topbar_margin: "0px",
  topbar_padding: "0px",
} as const;

/**
 * Action types supported by `tap_action`: the standard Home Assistant actions
 * (minus `assist`, which needs frontend-internal dialogs) plus the card's own
 * live controls.
 */
export const TAP_ACTIONS = [
  "none",
  "more-info",
  "toggle",
  "perform-action",
  "call-service",
  "navigate",
  "url",
  "assist",
  "fullscreen",
  "snapshot",
  "refresh",
] as const;
