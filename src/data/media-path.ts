/**
 * Map a `media-source://media_source/<dir>/<rel>` URI to its filesystem
 * path on the Home Assistant host.
 *
 * HA's `media_source` integration serves folders configured under
 * `homeassistant: media_dirs:` (key → absolute folder). The frontend can't
 * read that setting, so the card takes the same mapping as `media_dirs` in
 * its own config. The `local` key defaults to `/media` — HA's built-in
 * media folder on every install type — and needs no config.
 *
 * ```yaml
 * media_dirs:
 *   recordings: /media/frigate
 * ```
 *
 * Integration sources (`media-source://frigate/…`, `media-source://reolink/…`)
 * have no filesystem path and always yield `""`.
 */

const MEDIA_SOURCE_PREFIX = "media-source://media_source/";

/** HA's default `local` media directory on every install type. */
export const DEFAULT_LOCAL_MEDIA_ROOT = "/media";

/** Media-dir key → absolute folder (no trailing slash). */
export type MediaDirs = Readonly<Record<string, string>>;

function safeDecode(s: string): string {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

/** Collapse duplicate slashes and strip the trailing one (root `/` stays). */
export function normalizeFsRoot(root: unknown): string {
  const s = String(root ?? "")
    .trim()
    .replace(/\/{2,}/g, "/");
  if (!s.startsWith("/")) return "";
  const out = s.replace(/\/+$/, "");
  return out || "/";
}

/**
 * The effective key → root map: user `media_dirs` with `local` defaulted to
 * {@link DEFAULT_LOCAL_MEDIA_ROOT}. Entries without an absolute path are
 * dropped.
 */
export function effectiveMediaDirs(mediaDirs: MediaDirs | null | undefined): Map<string, string> {
  const out = new Map<string, string>([["local", DEFAULT_LOCAL_MEDIA_ROOT]]);
  for (const [key, root] of Object.entries(mediaDirs ?? {})) {
    const k = String(key ?? "").trim();
    const r = normalizeFsRoot(root);
    if (k && r) out.set(k, r);
  }
  return out;
}

/**
 * Filesystem path for a `media_source` URI, or `""` when the URI isn't a
 * `media_source` one or its dir key has no known root.
 */
export function mediaSourceFsPath(src: unknown, mediaDirs?: MediaDirs | null): string {
  const s = String(src ?? "").trim();
  if (!s.startsWith(MEDIA_SOURCE_PREFIX)) return "";
  const rest = (s.slice(MEDIA_SOURCE_PREFIX.length).split("?")[0] ?? "").split("#")[0] ?? "";
  const slash = rest.indexOf("/");
  if (slash <= 0) return "";
  const key = safeDecode(rest.slice(0, slash));
  const rel = safeDecode(rest.slice(slash + 1)).replace(/^\/+/, "");
  if (!rel) return "";
  const root = effectiveMediaDirs(mediaDirs).get(key);
  if (!root) return "";
  return (root === "/" ? "" : root) + "/" + rel;
}
