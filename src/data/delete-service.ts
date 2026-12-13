/**
 * Pure helpers for the configured delete services.
 *
 * Two functions, no class:
 *   - {@link canDeleteItem} — gate that the render path uses to
 *     enable/disable the trash icon on a thumb.
 *   - {@link deleteItem} — invokes the configured delete service for an
 *     item after path validation.
 *
 * Why pure helpers and not a `DeleteServiceClient` class: the only
 * "state" they need (the source-entity map for combined-mode delete
 * eligibility) lives on `SensorSourceClient`. Threading a getter through
 * the args is simpler than a third client.
 *
 * File delete (`delete_service`) covers two kinds of item:
 *   - **sensor items** — `/local/…` or `/config/www/…`, mapped to
 *     `/config/www/…` (the original shell-command flow);
 *   - **media-source items** — `media-source://media_source/<dir>/…`,
 *     mapped through `media_dirs` (`local` → `/media`). See `media-path.ts`.
 *
 * The service payload is `delete_service_data` with the thumb-action
 * placeholders (`{path}`, `{filename}`, `{media_id}`, `{url}`) filled in.
 * It defaults to `{ path: "{path}" }`, the original shell-command shape;
 * `delete.file` (delete-file-home-assistant) takes `{ file: "{path}" }`.
 */

import { DELETE_PREFIX_NORMALIZED } from "../const";
import type { CameraGalleryCardConfig } from "../config/normalize";
import type { HomeAssistant } from "../types/hass";
import { frigateEventIdFromSrc, isFrigateRoot } from "../util/frigate";
import { effectiveMediaDirs, mediaSourceFsPath } from "./media-path";
import { parseServiceParts, toFsPath } from "./sensor-source";
import { fillThumbActionPlaceholders, thumbActionContext } from "./thumb-actions";

/** Payload sent to `delete_service` when `delete_service_data` is unset. */
export const DEFAULT_DELETE_SERVICE_DATA: Readonly<Record<string, string>> = Object.freeze({
  path: "{path}",
});

/** Config fields read by the gate. `delete_service_data` / `media_dirs` are optional. */
type DeleteConfig = Pick<
  CameraGalleryCardConfig,
  "source_mode" | "delete_service" | "frigate_delete_service"
> &
  Partial<Pick<CameraGalleryCardConfig, "delete_service_data" | "media_dirs">>;

export interface CanDeleteArgs {
  /** The src field from a CardItem. */
  src: string | undefined;
  /** Normalized config — only the fields above are read. */
  config: DeleteConfig | null;
  /** From `SensorSourceClient.getSrcEntityMap()`. Required for combined-mode gate. */
  srcEntityMap: ReadonlyMap<string, string>;
}

/**
 * `true` when `src` is a Frigate event item AND a `frigate_delete_service`
 * is configured. Used both as a delete-eligibility check and as the
 * dispatch switch in `deleteItem`. Requires the URI to carry a parseable
 * Frigate event id (snapshots and clip events qualify; recordings don't).
 */
function isFrigateDeleteEligible(
  src: string | undefined,
  config: Pick<CameraGalleryCardConfig, "frigate_delete_service"> | null
): boolean {
  if (!src) return false;
  if (!isFrigateRoot(src)) return false;
  if (frigateEventIdFromSrc(src) === null) return false;
  return parseServiceParts(config?.frigate_delete_service) !== null;
}

/** `true` when any path segment is `..` or `.` — never passed to a service. */
function hasDotSegment(fsPath: string): boolean {
  return fsPath.split("/").some((seg) => seg === ".." || seg === ".");
}

/**
 * Filesystem path the file-delete service should receive for `src`, or
 * `""` when the item isn't file-deletable in the current mode. The result
 * always sits under an allowed root (`/config/www/` for sensor items, a
 * `media_dirs` root for media-source items) and contains no `.`/`..`
 * segments, so a malformed `src` can't reach an arbitrary path.
 */
export function resolveDeletePath(args: CanDeleteArgs): string {
  const { src, config, srcEntityMap } = args;
  if (!src) return "";
  const mode = config?.source_mode;

  let fsPath: string;
  let roots: string[];

  if (src.startsWith("media-source://")) {
    if (mode !== "media" && mode !== "combined") return "";
    fsPath = mediaSourceFsPath(src, config?.media_dirs);
    roots = Array.from(effectiveMediaDirs(config?.media_dirs).values());
  } else {
    if (mode !== "sensor" && mode !== "combined") return "";
    if (mode === "combined" && !srcEntityMap.has(src)) return "";
    fsPath = toFsPath(src);
    roots = [DELETE_PREFIX_NORMALIZED];
  }

  if (!fsPath || hasDotSegment(fsPath)) return "";
  const underRoot = roots.some((root) => {
    const r = root.endsWith("/") ? root : root + "/";
    return fsPath.startsWith(r) && fsPath.length > r.length;
  });
  return underRoot ? fsPath : "";
}

/**
 * Return `true` iff the thumb's trash icon should appear:
 *   - file item (sensor or media-source): `delete_service` parses and the
 *     item resolves to an allowed path (see {@link resolveDeletePath}).
 *   - Frigate event item (any mode): `frigate_delete_service` is configured.
 *     The two paths are independent — a setup can have only-file-delete,
 *     only-Frigate-delete, or both.
 */
export function canDeleteItem(args: CanDeleteArgs): boolean {
  const { src, config } = args;
  if (!src) return false;
  // Frigate path — works in any mode where the item is a Frigate event.
  if (isFrigateDeleteEligible(src, config)) return true;
  if (parseServiceParts(config?.delete_service) === null) return false;
  return resolveDeletePath(args) !== "";
}

/**
 * Build the `delete_service` payload for an item: `delete_service_data`
 * (or {@link DEFAULT_DELETE_SERVICE_DATA}) with placeholders filled.
 * `{path}` is always the validated `fsPath`.
 */
export function buildDeleteServiceData(
  src: string,
  fsPath: string,
  config: Pick<DeleteConfig, "delete_service_data"> | null
): Record<string, unknown> {
  const template =
    config?.delete_service_data && Object.keys(config.delete_service_data).length > 0
      ? config.delete_service_data
      : DEFAULT_DELETE_SERVICE_DATA;
  const ctx = { ...thumbActionContext(src), path: fsPath };
  return fillThumbActionPlaceholders(template, ctx) as Record<string, unknown>;
}

export interface DeleteItemArgs {
  hass: HomeAssistant | null;
  src: string;
  config: (DeleteConfig & Pick<CameraGalleryCardConfig, "delete_confirm">) | null;
  srcEntityMap: ReadonlyMap<string, string>;
  /** Confirm prompt; defaults to `window.confirm`. Inject for tests. */
  confirm?: (message: string) => boolean;
}

/**
 * Invoke the appropriate delete service for `src`. Two dispatch paths:
 *
 *   1. **Frigate event item** — calls `frigate_delete_service` with
 *      `{ event_id, camera }` so the configured `rest_command` can hit
 *      Frigate's `DELETE /api/events/<id>` endpoint via HA (no CORS,
 *      no `frigate_url` required).
 *
 *   2. **File item** (sensor or media-source) — calls `delete_service`
 *      with the filled `delete_service_data` template. The path gate in
 *      {@link resolveDeletePath} runs first.
 *
 * Returns `true` on success, `false` on any gate failure (mode wrong,
 * path rejected, user cancelled, callService threw).
 */
export async function deleteItem(args: DeleteItemArgs): Promise<boolean> {
  const { hass, src, config, srcEntityMap, confirm = defaultConfirm } = args;
  if (!hass) return false;
  if (!canDeleteItem({ src, config, srcEntityMap })) return false;

  // Frigate dispatch wins when the URI is a Frigate event AND the
  // service is configured — leaves the file path alone in combined
  // setups for non-Frigate items.
  if (isFrigateDeleteEligible(src, config)) {
    const sp = parseServiceParts(config?.frigate_delete_service);
    if (!sp) return false;
    const eventId = frigateEventIdFromSrc(src);
    if (!eventId) return false;
    if (config?.delete_confirm) {
      if (!confirm("Delete this Frigate event?")) return false;
    }
    // Camera segment: `media-source://frigate/<inst>/event/clips/<camera>/<id>`.
    // Some users template `{{ camera }}` into their rest_command for path
    // interpolation; pass it through alongside `event_id`.
    const camera = extractFrigateCameraFromSrc(src);
    try {
      await hass.callService(sp.domain, sp.service, { event_id: eventId, camera });
      return true;
    } catch {
      return false;
    }
  }

  // File path (sensor / media-source).
  const sp = parseServiceParts(config?.delete_service);
  if (!sp) return false;

  const fsPath = resolveDeletePath({ src, config, srcEntityMap });
  if (!fsPath) return false;

  if (config?.delete_confirm) {
    if (!confirm("Are you sure you want to delete this file?")) return false;
  }

  try {
    await hass.callService(sp.domain, sp.service, buildDeleteServiceData(src, fsPath, config));
    return true;
  } catch {
    return false;
  }
}

/** Extract the camera segment from a Frigate event URI. Returns "" when not parseable. */
function extractFrigateCameraFromSrc(src: string): string {
  // Shape: `media-source://frigate/<inst>/event/<media_type>/<camera>/<event_id>`
  const m = String(src ?? "").match(/^media-source:\/\/frigate\/[^/]+\/event\/[^/]+\/([^/]+)\//);
  return m?.[1] ?? "";
}

function defaultConfirm(message: string): boolean {
  // Browser-only fallback. Tests inject their own.
  return typeof window !== "undefined" && typeof window.confirm === "function"
    ? window.confirm(message)
    : false;
}
