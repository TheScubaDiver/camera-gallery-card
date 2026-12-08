/**
 * Card stylesheet for `<camera-gallery-card>`.
 *
 * Extracted from the legacy `static get styles()` block in `src/index.js`.
 * The numeric `:host` defaults for radius controls (`--cgc-card-radius`,
 * `--cgc-thumb-radius`, etc.) are injected up-front from `STYLE_SECTIONS`
 * via `genStyleSectionDefaults()` so the editor's radius sliders and the
 * runtime CSS share one source of truth.
 *
 * Audit fixes applied during extraction:
 *   - A1: `--r` → `--cgc-card-radius` (was outside the `--cgc-*` namespace).
 *   - A3: deduped `--cgc-pill-bg` in `:host` (kept the hard-coded `#000`
 *         since that's what every install renders today).
 *   - A13: dropped dead `position: relative;` in `.live-picker`
 *          (overridden by `position: absolute;` on the next line).
 */

import { css, unsafeCSS } from "lit";

import { genStyleSectionDefaults } from "./config/styling-config";

const sectionDefaults = unsafeCSS(genStyleSectionDefaults());

export const cardStyles = css`
  /*
      * ──────────────────────────────────────────────────────────────
      * Theme tokens
      * ──────────────────────────────────────────────────────────────
      */
  :host {
    display: block;
    ${sectionDefaults}

    /* ── text ── */
        --cgc-txt:          var(--primary-text-color,   rgba(0,0,0,0.87));
    --cgc-txt2: var(--secondary-text-color, rgba(0, 0, 0, 0.6));
    --cgc-txt-dis: var(--disabled-text-color, rgba(0, 0, 0, 0.38));

    /* ── surfaces ── */
    --cgc-card-bg: var(--card-background-color, #fff);
    --cgc-preview-bg: var(--card-background-color, #fff);

    /* ── controls / chrome ── */
    --cgc-ui-bg: var(--secondary-background-color, rgba(0, 0, 0, 0.08));
    --cgc-ui-stroke: var(--divider-color, rgba(0, 0, 0, 0.12));
    --cgc-divider: var(--divider-color, rgba(0, 0, 0, 0.1));
    --cgc-thumb-bg: var(--secondary-background-color, rgba(0, 0, 0, 0.06));
    --cgc-tbar-bg: var(--secondary-background-color, rgba(0, 0, 0, 0.16));

    /* ── nav overlay buttons ── */
    --cgc-nav-bg: rgba(0, 0, 0, 0.18);
    --cgc-nav-border: rgba(0, 0, 0, 0.18);

    /* ── selection overlay ── */
    --cgc-sel-ov-a: rgba(0, 0, 0, 0.1);
    --cgc-sel-ov-b: rgba(0, 0, 0, 0.22);

    /* ── bulk bar ── */
    --cgc-bulk-bg: var(--secondary-background-color, rgba(0, 0, 0, 0.06));
    --cgc-bulk-border: var(--divider-color, rgba(0, 0, 0, 0.1));

    --cgc-ts-r: 0;
    --cgc-ts-g: 0;
    --cgc-ts-b: 0;
    --cgc-tsbar-txt: #fff;
    --cgc-pill-bg: #000;
  }

  @media (prefers-color-scheme: dark) {
    :host {
      --cgc-nav-bg: rgba(0, 0, 0, 0.45);
      --cgc-nav-border: rgba(255, 255, 255, 0.18);
      --cgc-sel-ov-a: rgba(0, 0, 0, 0.18);
      --cgc-sel-ov-b: rgba(0, 0, 0, 0.32);
    }
  }

  /* ──────────────────────────────────────────────────────────── */

  .root {
    display: block;
    background: transparent;
    border-radius: 0;
    min-height: 0;
    padding: 0;
    position: relative;
  }

  :host([data-live-fs]) {
    position: fixed !important;
    inset: 0 !important;
    z-index: 9999 !important;
    width: 100vw !important;
    height: 100vh !important;

    & .root {
      display: flex;
      flex-direction: column;
      height: 100%;
      background: #000;
    }
    & .panel {
      display: flex;
      flex-direction: column;
      flex: 1;
      min-height: 0;
      border-radius: 0 !important;
    }
    /* Card fullscreen rarely matches the feed's shape, so letterbox. */
    --cgc-live-fit: contain;
    /* HA's built-in WebRTC/HLS video otherwise caps at 100vh - 97px.
     * Use the live host's height only while this card owns fullscreen. */
    --video-max-height: 100%;
    & .preview {
      flex: 1 !important;
      height: auto !important;
      min-height: 0;
      border-radius: 0 !important;
      overflow: hidden;
      background: #000;
    }
    /* Hide gallery wrappers too: empty toolbar/timeline flex items still
     * reserve row gaps and the thumbnail wrapper's minimum height. */
    & :is(.topbar, .timeline, .divider, .objfilters, .tthumbs, .datepill, .seg) {
      display: none !important;
    }
  }

  /* Mobile browser chrome/safe areas affect CSS fallback, not native layout. */
  :host([data-live-fs][data-live-fs-fallback]) {
    height: 100dvh !important;
    box-sizing: border-box;
    & .root {
      min-height: 0;
      box-sizing: border-box;
      padding: env(safe-area-inset-top, 0px) env(safe-area-inset-right, 0px)
        env(safe-area-inset-bottom, 0px) env(safe-area-inset-left, 0px);
    }
  }

  /* Reset UA popover geometry only for the card-owned fullscreen fallback. */
  :host([data-live-fs][data-live-fs-popover]) {
    margin: 0 !important;
    border: 0 !important;
    padding: 0 !important;
    max-width: none !important;
    max-height: none !important;
    overflow: hidden !important;
    background: #000;
    color: inherit;
  }

  .panel {
    background: var(--cgc-card-bg, var(--card-background-color, #fff));
    border: none;
    border-radius: var(--cgc-card-radius);
    box-sizing: border-box;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: var(--cgc-row-gap, 8px);
  }
  .divider {
    display: none;
  }

  /* Size container for a rotated live host (see .has-rot). */
  .preview.cgc-rot-pane {
    container-type: size;
  }

  .preview {
    position: relative;
    -webkit-mask-image: -webkit-radial-gradient(white, black);
    background: var(--cgc-preview-bg);
    border-radius: var(--cgc-card-radius);
    overflow: hidden;
    transform: translateZ(0);
    width: 100%;
  }

  .pimg {
    display: block;
    height: 100%;
    object-fit: var(--cgc-object-fit, cover);
    width: 100%;
    pointer-events: none;
  }

  .img-fs-overlay {
    position: fixed;
    inset: 0;
    z-index: 9999;
    background: #000;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100dvw;
    height: 100dvh;
    touch-action: none;
    user-select: none;
    -webkit-user-select: none;
    overflow: hidden;
  }
  .img-fs-overlay img,
  .img-fs-overlay video {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
  }
  .img-fs-overlay img {
    touch-action: none;
    will-change: transform;
    pointer-events: auto;
  }
  .img-fs-close {
    position: absolute;
    top: calc(12px + env(safe-area-inset-top, 0px));
    right: calc(12px + env(safe-area-inset-right, 0px));
    background: rgba(0, 0, 0, 0.5);
    border: none;
    border-radius: 50%;
    color: #fff;
    cursor: pointer;
    padding: 6px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .live-stage {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  .live-offline {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    background: #000;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .live-offline-img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    filter: grayscale(100%) opacity(0.35);
  }
  .live-offline-badge {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    color: rgba(255, 255, 255, 0.75);
    font-size: 13px;
    font-weight: 600;
  }
  .live-offline-badge ha-icon {
    --ha-icon-size: 36px;
    --mdc-icon-size: 36px;
    width: 36px;
    height: 36px;
  }
  .live-offline-state {
    font-size: 11px;
    font-weight: 400;
    opacity: 0.6;
  }

  .live-card-host {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    background: transparent;
    border-radius: inherit;
    overflow: hidden;

    & > * {
      width: 100% !important;
      height: 100% !important;
      display: block !important;
    }
    & ha-card {
      width: 100% !important;
      height: 100% !important;
      margin: 0 !important;
      box-shadow: none !important;
      background: transparent !important;
      border-radius: 0 !important;
      overflow: hidden !important;
    }
    & video {
      width: 100% !important;
      height: 100% !important;
      object-fit: var(--cgc-live-fit, var(--cgc-object-fit, cover)) !important;
    }
    /* Per-camera crop — when the live entry has a crop the host element
     * picks up a .has-crop class plus --crop-x/--crop-y/--crop-w/--crop-h
     * vars. HA's ha-camera-stream forces itself to width:100% via inline
     * style so we can't resize the wrapper; a CSS transform is the only
     * reliable lever. The container's aspect-ratio is set to the crop's
     * real shape in _getPreviewAspectRatio (driven by the persisted
     * source_ar), so the scale factors line up and the crop region fills
     * the container without distortion. */
    &.has-crop {
      overflow: hidden !important;
    }
    &.has-crop > * {
      transform: scale(calc(100 / var(--crop-w, 100)), calc(100 / var(--crop-h, 100)))
        translate(calc(var(--crop-x, 0%) * -1), calc(var(--crop-y, 0%) * -1)) !important;
      transform-origin: 0 0 !important;
    }
    /* Per-camera rotation (data/live-rotation.ts). HA's stream element
     * sizes itself to 100% of this host from inside its own shadow root, so
     * we rotate the host instead: the preview pane is the size container,
     * the host takes the pane's size (swapped for 90/270), sits centered
     * and turns with the individual rotate/translate properties.
     * Those apply before transform, which pinch-zoom sets inline. A crop
     * still works on the host's child, in the camera's own orientation. */
    &.has-rot {
      inset: auto;
      left: 50%;
      top: 50%;
      width: var(--rot-w, 100cqw);
      height: var(--rot-h, 100cqh);
      translate: -50% -50%;
      rotate: var(--rot, 0deg);
    }
    /* Multi-camera grid layout (live_layout: grid). Column tracks are
     * subdivided so rows can hold different numbers of tiles — see
     * gridLayout() in src/data/live-config.ts. The fallbacks reproduce a
     * plain 2x2 if the card hasn't set the vars yet. Disable pinch-zoom and
     * double-tap-zoom on the grid surface via touch-action. */
    &.live-grid-host {
      display: grid !important;
      grid-template-columns: var(--cgc-grid-template-cols, repeat(2, 1fr));
      grid-template-rows: var(--cgc-grid-template-rows, 1fr 1fr);
      gap: 4px;
      padding: 0;
      background: #000;
      touch-action: manipulation;
    }
  }

  .live-host-hidden {
    display: none !important;
  }

  /* Snapshot error toast — fades in at the top of the preview, auto-
   * hides after 4.5s. Success cases never render a toast: the browser
   * download is its own feedback. The tappable variant wraps the text
   * in an <a> for the "open in tab" fallback when the download was
   * refused by the browser. */
  .snapshot-toast {
    position: absolute;
    top: 12px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 6;
    background: rgba(180, 40, 40, 0.85);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    color: #fff;
    font-size: 12px;
    font-weight: 500;
    padding: 7px 14px;
    border-radius: 14px;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
    pointer-events: none;
    animation: snapshotToastIn 0.18s ease;
    max-width: 90%;
    text-align: center;
  }
  .snapshot-toast.stream-lost {
    display: flex;
    align-items: center;
    gap: 10px;
    top: auto;
    bottom: 56px;
    background: rgba(20, 20, 24, 0.82);
    pointer-events: auto;
  }
  .stream-lost-retry {
    border: 0;
    border-radius: 10px;
    padding: 4px 10px;
    font: inherit;
    font-weight: 600;
    color: #fff;
    background: rgba(255, 255, 255, 0.22);
    cursor: pointer;
  }
  .stream-lost-retry:hover,
  .stream-lost-retry:focus-visible {
    background: rgba(255, 255, 255, 0.34);
  }
  .snapshot-toast-link {
    color: inherit;
    text-decoration: underline;
    pointer-events: auto;
  }
  @keyframes snapshotToastIn {
    from {
      opacity: 0;
      transform: translate(-50%, -8px);
    }
    to {
      opacity: 1;
      transform: translate(-50%, 0);
    }
  }
  /* ──────────────────────────────────────────────────────────────
   * Hybrid mode — live view with side-drawer of recent clips.
   * Hover on desktop / tap on touch reveals a vertical strip of
   * filtered clips on either edge. Same filter as the gallery, so
   * the drawer stays in sync with toolbar chips.
   * ────────────────────────────────────────────────────────────── */
  /* When the hybrid drawer is open, fade out every overlay so the
   * drawer is the only interactive surface. Live video + drawer
   * stay visible; pills, chevrons, talkback bar all disappear. */
  .preview.hybrid-drawer-open .live-controls-bar,
  .preview.hybrid-drawer-open .pnav,
  .preview.hybrid-drawer-open .live-pills-left,
  .preview.hybrid-drawer-open .live-pills-right,
  .preview.hybrid-drawer-open .mic-talkback-bar,
  .preview.hybrid-drawer-open .live-quick-switch,
  .preview.hybrid-drawer-open .live-picker,
  .preview.hybrid-drawer-open .live-picker-backdrop,
  .preview.hybrid-drawer-open .live-hamburger-wrap,
  .preview.hybrid-drawer-open .live-menu-backdrop,
  .preview.hybrid-drawer-open .live-menu-panel,
  .preview.hybrid-drawer-open .gallery-pills {
    opacity: 0 !important;
    pointer-events: none !important;
    transition: opacity 0.18s ease;
  }

  /* Invisible click-blocker over the whole preview while the drawer is open:
     catches taps so the live controls (snapshot pill, talkback, …) underneath
     can't fire, and dismisses the drawer on tap. Sits above the live controls
     (z auto) but below the edge toggle (z4) and the drawer (z5). */
  .hybrid-scrim {
    position: absolute;
    inset: 0;
    z-index: 12;
    background: transparent;
    cursor: pointer;
  }

  /* "LIVE" button in the drawer toolbar, shown while a clip plays in-place.
   * Tapping returns to the live feed and closes the drawer. Red with a breathing
   * dot — padding-left equals the gap so the dot sits centered between the left
   * edge and the text. */
  .hybrid-drawer-live {
    flex: 0 0 auto;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    height: 28px;
    padding: 0 11px 0 8px;
    border: 0;
    border-radius: 8px;
    background: #e23a32;
    color: #fff;
    font-size: 11.5px;
    font-weight: 800;
    letter-spacing: 0.07em;
    line-height: 1;
    white-space: nowrap;
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }
  .hybrid-live-arrow {
    flex: 0 0 auto;
    --ha-icon-size: 14px;
    --mdc-icon-size: 14px;
    width: 14px;
    height: 14px;
    animation: hybrid-live-arrow-breathe 2s ease-in-out infinite;
  }
  @keyframes hybrid-live-arrow-breathe {
    0%,
    100% {
      opacity: 1;
      transform: translateX(0);
    }
    50% {
      opacity: 0.45;
      transform: translateX(-1.5px);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .hybrid-live-arrow {
      animation: none;
    }
  }

  /* Hybrid drawer day filter: a dropdown listing all available days. */
  .hybrid-day-filter {
    flex: none;
    position: relative;
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 6px 7px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  }
  .hybrid-date-row {
    flex: none;
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 5px 10px 4px;
    font-variant-numeric: tabular-nums;
  }
  .hybrid-date-num {
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.02em;
    color: rgba(255, 255, 255, 0.55);
  }
  .hybrid-layout-toggle {
    flex: 0 0 auto;
    margin-left: auto;
    display: flex;
    gap: 2px;
    padding: 2px;
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid rgba(255, 255, 255, 0.12);
  }
  .hyb-lt {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 26px;
    height: 23px;
    padding: 0;
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: rgba(255, 255, 255, 0.7);
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    transition:
      background-color 0.15s,
      color 0.15s;
  }
  .hyb-lt ha-icon {
    --ha-icon-size: 15px;
    --mdc-icon-size: 15px;
    width: 15px;
    height: 15px;
  }
  .hyb-lt:not(.on):hover {
    color: #fff;
  }
  .hyb-lt.on {
    background: rgba(245, 166, 35, 0.95);
    color: #1a1305;
  }
  .hybrid-day-btn {
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    padding: 0;
    border-radius: 8px;
    border: 1px solid rgba(255, 255, 255, 0.12);
    background: rgba(255, 255, 255, 0.06);
    color: rgba(255, 255, 255, 0.85);
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    transition:
      background-color 0.15s,
      color 0.15s;
  }
  .hybrid-day-btn ha-icon {
    --ha-icon-size: 16px;
    --mdc-icon-size: 16px;
    width: 16px;
    height: 16px;
  }
  .hybrid-day-btn:not(.on):hover {
    color: #fff;
  }
  .hybrid-day-btn.on {
    background: rgba(245, 166, 35, 0.95);
    color: #1a1305;
    border-color: transparent;
  }
  .hybrid-day-menu {
    position: absolute;
    top: calc(100% - 2px);
    left: 8px;
    right: 8px;
    z-index: 6;
    max-height: 240px;
    overflow-y: auto;
    padding: 4px;
    display: flex;
    flex-direction: column;
    background: rgba(8, 10, 14, 0.97);
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 10px;
    box-shadow: 0 12px 30px rgba(0, 0, 0, 0.5);
  }
  .hybrid-day-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 8px 10px;
    border: 0;
    border-radius: 7px;
    background: transparent;
    color: #fff;
    font-size: 13px;
    font-weight: 600;
    text-align: left;
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }
  .hybrid-day-item:hover {
    background: rgba(255, 255, 255, 0.06);
  }
  .hybrid-day-item.on {
    background: rgba(255, 159, 67, 0.18);
  }
  .hybrid-day-item ha-icon {
    --ha-icon-size: 16px;
    --mdc-icon-size: 16px;
    width: 16px;
    height: 16px;
    color: rgba(255, 159, 67, 0.95);
    flex: 0 0 auto;
  }

  /* Always-visible chevron toggle. Small target on the right edge,
   * clearly clickable. Inspired by ACC's drawer pattern — avoids the
   * iOS "hover-passthrough" pitfall an invisible edge zone creates. */
  .hybrid-edge-toggle {
    position: absolute;
    top: 50%;
    right: 0;
    transform: translate(0, -50%);
    z-index: 13;
    appearance: none;
    background: rgba(0, 0, 0, 0.22);
    backdrop-filter: blur(6px);
    -webkit-backdrop-filter: blur(6px);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-right: none;
    color: #fff;
    width: 26px;
    height: 88px;
    border-radius: 9px 0 0 9px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    padding: 0;
    transition:
      background-color 0.15s,
      transform 0.2s;
  }
  .hybrid-edge-toggle:hover {
    background: rgba(245, 166, 35, 0.45);
  }
  .hybrid-edge-label {
    writing-mode: vertical-rl;
    text-orientation: mixed;
    transform: rotate(180deg);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.12em;
    color: rgba(255, 255, 255, 0.92);
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
    pointer-events: none;
  }

  /* The drawer is always mounted so open AND close animate. Toggling the
   * .open class slides the transform between off-screen and 0. Inspired
   * by ACC's use of side-drawer which does the same trick under the hood. */
  .hybrid-drawer {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    width: 50%;
    /* Floor the rendered width (regardless of the resize %) so the toolbar
     * buttons always fit. On a phone, 25% of a narrow card is too small for
     * the calendar + list/grid buttons and they'd overflow off-screen. */
    min-width: 124px;
    background: rgba(8, 10, 14, 0.78);
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    z-index: 14;
    display: flex;
    flex-direction: column;
    box-shadow: 0 0 32px rgba(0, 0, 0, 0.5);
    transform: translateX(100%);
    transition: transform 0.24s ease;
    will-change: transform;
  }
  /* When the LIVE button is present (clip playing in-place), the toolbar needs
   * room for LIVE + calendar + layout-toggle — bump the floor so the rightmost
   * toggle never falls off the right edge. */
  .hybrid-drawer:has(.hybrid-drawer-live) {
    min-width: 192px;
  }
  .hybrid-drawer.open {
    transform: translateX(0);
  }

  /* Invisible drag zone on the left edge of the right drawer. Lives inside the
   * body gutter so it costs no thumb space; only a soft gradient hints at it on
   * hover (desktop). On touch the gutter is simply draggable. */
  .hybrid-resize {
    position: absolute;
    top: 0;
    left: 0;
    bottom: 0;
    width: 12px;
    z-index: 3;
    cursor: ew-resize;
    touch-action: none;
    background: linear-gradient(to right, rgba(245, 166, 35, 0) 0%, rgba(245, 166, 35, 0) 100%);
    transition: background 0.15s;
  }
  /* Desktop hover hint only — on touch, :hover sticks after release and leaves
   * the glow stuck on, so gate it behind a real hover device. */
  @media (hover: hover) {
    .hybrid-resize:hover {
      background: linear-gradient(
        to right,
        rgba(245, 166, 35, 0.35) 0%,
        rgba(245, 166, 35, 0) 100%
      );
    }
  }
  /* Active-drag feedback for all devices, driven by JS state so it clears
   * reliably on release (no sticky-hover on touch). */
  .hybrid-resize.resizing {
    background: linear-gradient(to right, rgba(245, 166, 35, 0.35) 0%, rgba(245, 166, 35, 0) 100%);
  }

  .hybrid-drawer-body {
    flex: 1;
    overflow-y: auto;
    padding: 8px 10px;
    display: flex;
    flex-direction: column;
    gap: 6px;
    /* Hide scrollbar across browsers — wheel/touch scroll still works. */
    scrollbar-width: none;
    -ms-overflow-style: none;
  }
  .hybrid-drawer-body::-webkit-scrollbar {
    display: none;
  }
  .hybrid-drawer-empty {
    color: rgba(255, 255, 255, 0.5);
    font-size: 12px;
    text-align: center;
    padding: 16px 8px;
    font-style: italic;
  }

  .hybrid-clip {
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.06);
    border-radius: 8px;
    overflow: hidden;
    cursor: pointer;
    display: block;
    width: 100%;
    padding: 0;
    text-align: left;
    color: #fff;
    /* Flex parent (drawer-body) defaults flex-shrink to 1, which collapses
     * the clip's intrinsic height when many siblings share the column.
     * Locking shrink to 0 keeps each thumb at full size and lets the body
     * overflow vertically for scroll. */
    flex-shrink: 0;
    flex-grow: 0;
    /* Stagger entry: clips start invisible + slightly offset; when the
     * drawer opens each row eases in with a small per-index delay so the
     * list feels alive rather than dumping all at once. Hover lift
     * stays on its own transform-only transition. */
    opacity: 0;
    transform: translateY(8px);
    transition:
      opacity 0.22s ease,
      transform 0.22s ease,
      border-color 0.15s ease;
  }
  .hybrid-drawer.open .hybrid-clip {
    opacity: 1;
    transform: translateY(0);
  }
  .hybrid-drawer.open .hybrid-clip:nth-child(1) {
    transition-delay: 0.16s, 0.16s, 0s;
  }
  .hybrid-drawer.open .hybrid-clip:nth-child(2) {
    transition-delay: 0.22s, 0.22s, 0s;
  }
  .hybrid-drawer.open .hybrid-clip:nth-child(3) {
    transition-delay: 0.28s, 0.28s, 0s;
  }
  .hybrid-drawer.open .hybrid-clip:nth-child(4) {
    transition-delay: 0.34s, 0.34s, 0s;
  }
  .hybrid-drawer.open .hybrid-clip:nth-child(5) {
    transition-delay: 0.4s, 0.4s, 0s;
  }
  .hybrid-drawer.open .hybrid-clip:nth-child(6) {
    transition-delay: 0.46s, 0.46s, 0s;
  }
  .hybrid-drawer.open .hybrid-clip:nth-child(7) {
    transition-delay: 0.52s, 0.52s, 0s;
  }
  .hybrid-drawer.open .hybrid-clip:nth-child(8) {
    transition-delay: 0.58s, 0.58s, 0s;
  }
  .hybrid-drawer.open .hybrid-clip:nth-child(n + 9) {
    transition-delay: 0.62s, 0.62s, 0s;
  }
  .hybrid-clip:hover {
    border-color: rgba(255, 159, 67, 0.7);
  }
  /* Thumbnail keeps the camera's natural ratio (16:9 default). The
   * card's --cgc-aspect-ratio (set inline on .preview) is honoured so a
   * 4:3 doorbell renders 4:3 thumbs in the drawer.
   * padding-bottom hack is used inside the absolute drawer because
   * aspect-ratio occasionally collapses to 0 in nested flex stacks. */
  .hybrid-clip-thumb {
    position: relative;
    width: 100%;
    padding-bottom: 56.25%;
    background: #000;
    overflow: hidden;
    flex-shrink: 0;
  }
  .hybrid-clip-img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
  .hybrid-clip-img.placeholder {
    background:
      radial-gradient(circle at center, rgba(255, 255, 255, 0.04) 0%, transparent 60%),
      linear-gradient(135deg, #2a2d35 0%, #1c1f26 100%);
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .hybrid-clip-img.placeholder::after {
    content: "▶";
    color: rgba(255, 255, 255, 0.2);
    font-size: 22px;
  }
  /* 3-zone bar: time (left) · cluster (always centered) · object icon (right).
   * Grid columns are explicit so each item keeps its place even when the
   * cluster or icon is absent. */
  .hybrid-clip-meta {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    gap: 6px;
    padding: 5px 8px;
    font-size: var(--cgc-hyb-meta-fs, 11px);
    color: rgba(255, 255, 255, 0.85);
    font-family: ui-monospace, "SF Mono", monospace;
  }
  .hybrid-clip-time {
    grid-column: 1;
    justify-self: start;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .hybrid-clip-obj {
    grid-column: 3;
    justify-self: end;
    --ha-icon-size: var(--cgc-hyb-obj-sz, 15px);
    --mdc-icon-size: var(--cgc-hyb-obj-sz, 15px);
    width: var(--cgc-hyb-obj-sz, 15px);
    height: var(--cgc-hyb-obj-sz, 15px);
  }
  /* Cluster expand/collapse lives centered in the meta bar (not on the thumb).
   * Always accent-coloured; chevron rotates on open. */
  .hybrid-clip-cluster {
    grid-column: 2;
    justify-self: center;
    display: inline-flex;
    align-items: center;
    gap: 1px;
    padding: 0;
    border: 0;
    background: none;
    color: rgba(245, 166, 35, 0.95);
    font: inherit;
    font-weight: 800;
    line-height: 1;
    cursor: pointer;
    touch-action: manipulation;
  }
  .hybrid-clip-cluster ha-icon {
    --ha-icon-size: 13px;
    --mdc-icon-size: 13px;
    width: 13px;
    height: 13px;
    transition: transform 0.18s ease;
  }
  .hybrid-clip-cluster.open ha-icon {
    transform: rotate(180deg);
  }
  .hybrid-clip.cluster-member {
    width: 66%;
    align-self: flex-start;
    margin-right: auto;
  }

  /* 2D layout via flex-wrap: two columns at 50% width (minus gap). Keeping the
   * thumb's original padding-bottom mechanism — that works reliably in flex
   * contexts, unlike inside a CSS-grid track where the percentage collapsed. */
  .hybrid-drawer-body.is-grid {
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    align-content: flex-start;
    gap: 1px;
  }
  .hybrid-drawer-body.is-grid .hybrid-clip {
    flex: 0 0 calc(50% - 0.5px);
    min-width: 0;
  }
  .hybrid-drawer-body.is-grid .hybrid-clip.cluster-member {
    width: calc(50% - 0.5px);
    margin: 0;
    align-self: auto;
  }
  /* Compact meta bar in grid mode: thumbs are small, so the bar + its
   * contents shrink to match. Overrides the dynamic --cgc-hyb-* vars set
   * inline by drawerStyle (those track drawer width, not cell width). */
  .hybrid-drawer-body.is-grid .hybrid-clip-meta {
    padding: 2px 6px;
    font-size: 9.5px;
    gap: 4px;
  }
  .hybrid-drawer-body.is-grid .hybrid-clip-obj {
    --ha-icon-size: 12px;
    --mdc-icon-size: 12px;
    width: 12px;
    height: 12px;
  }
  .hybrid-drawer-body.is-grid .hybrid-clip-cluster ha-icon {
    --ha-icon-size: 11px;
    --mdc-icon-size: 11px;
    width: 11px;
    height: 11px;
  }

  .live-grid-tile {
    position: relative;
    grid-column: span var(--cgc-tile-span, 1);
    min-width: 0;
    min-height: 0;
    background: #000;
    overflow: hidden;
    cursor: pointer;
    border-radius: 4px;
    touch-action: manipulation;
  }

  /* Wrapper around each tile's stream; carries the rotation. */
  .live-grid-stream {
    position: absolute;
    inset: 0;
  }

  .live-grid-stream > ha-camera-stream {
    width: 100% !important;
    height: 100% !important;
    display: block !important;
    object-fit: cover !important;
  }

  /* Rotated grid tile: same technique as .has-rot on the live host. */
  .live-grid-tile.has-rot {
    container-type: size;
  }
  .live-grid-tile.has-rot > .live-grid-stream {
    inset: auto;
    left: 50%;
    top: 50%;
    width: var(--rot-w, 100cqw);
    height: var(--rot-h, 100cqh);
    translate: -50% -50%;
    rotate: var(--rot, 0deg);
  }

  .live-grid-host.live-grid-no-labels .live-grid-label {
    display: none;
  }

  .live-grid-label {
    position: absolute;
    bottom: 6px;
    left: 6px;
    background: rgba(0, 0, 0, 0.4);
    color: #fff;
    padding: 2px 8px;
    border-radius: 10px;
    font-size: 11px;
    line-height: 1.4;
    pointer-events: none;
    max-width: calc(100% - 12px);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .segbtn.livebtn {
    width: 60px;
  }

  .segbtn.livebtn.on {
    background: var(--cgc-live-active-bg, var(--error-color, #c62828));
    color: var(--text-primary-color, #fff);
  }

  .preview-video-host {
    position: relative;
    width: 100%;
    height: 100%;
  }

  .preview-video-host > video {
    width: 100%;
    height: 100%;
    display: block;
    object-fit: var(--cgc-object-fit, cover);
    pointer-events: auto;
  }

  @keyframes livePulse {
    0% {
      transform: scale(0.95);
      box-shadow: 0 0 0 0 rgba(255, 255, 255, 0.55);
    }
    70% {
      transform: scale(1);
      box-shadow: 0 0 0 8px rgba(255, 255, 255, 0);
    }
    100% {
      transform: scale(0.95);
      box-shadow: 0 0 0 0 rgba(255, 255, 255, 0);
    }
  }

  /* Round talk button "talking" indicator: expanding radar rings that
     emanate past the button edge (overflow:visible on the button), so the
     feedback stays visible past the user's fingertip during push-to-talk.
     Three staggered rings; per-ring animation-delay is set inline. */
  .mic-talkback-ring {
    position: absolute;
    inset: 0;
    border-radius: 50%;
    border: 2px solid rgba(220, 38, 38, 0.85);
    pointer-events: none;
    animation: cgc-mic-radar 2s ease-out infinite;
  }
  @keyframes cgc-mic-radar {
    0% {
      transform: scale(1);
      opacity: 0.8;
    }
    100% {
      transform: scale(1.9);
      opacity: 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .mic-talkback-ring {
      animation: none;
      opacity: 0;
    }
  }

  .live-picker-backdrop {
    position: absolute;
    inset: 0;
    z-index: 23;
    background: rgba(0, 0, 0, 0.28);
    backdrop-filter: blur(2px);
    -webkit-backdrop-filter: blur(2px);
  }

  /* ─── Diagnostics modal ─── */
  .cgc-debug-backdrop {
    position: absolute;
    inset: 0;
    z-index: 30;
    background: rgba(0, 0, 0, 0.55);
    backdrop-filter: blur(4px);
    -webkit-backdrop-filter: blur(4px);
  }
  .cgc-debug-modal {
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    width: min(94%, 540px);
    max-height: min(88%, 680px);
    z-index: 31;
    background: var(--card-background-color, #16191e);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 16px;
    box-shadow: 0 24px 56px rgba(0, 0, 0, 0.55);
    color: var(--primary-text-color, #e6edf3);
    display: grid;
    grid-template-rows: auto minmax(0, 1fr) auto;
    overflow: hidden;
  }
  .cgc-debug-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 20px 14px;
    background: linear-gradient(180deg, rgba(255, 255, 255, 0.03), transparent);
    border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  }
  .cgc-debug-head-title {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    font-size: 17px;
    font-weight: 600;
    letter-spacing: -0.01em;
  }
  .cgc-debug-head-title ha-icon {
    --mdc-icon-size: 22px;
    color: #f0883e;
  }
  .cgc-debug-close {
    background: transparent;
    border: 0;
    color: inherit;
    cursor: pointer;
    padding: 6px;
    border-radius: 8px;
    opacity: 0.7;
    display: inline-flex;

    &:hover {
      background: rgba(255, 255, 255, 0.08);
      opacity: 1;
    }
  }
  .cgc-debug-body {
    overflow-y: auto;
    padding: 8px 20px 16px;
  }
  .cgc-debug-section {
    margin-top: 18px;

    &:first-child {
      margin-top: 8px;
    }
  }
  .cgc-debug-section-head {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    font-weight: 600;
    margin-bottom: 8px;
    color: var(--primary-text-color);

    & ha-icon {
      --mdc-icon-size: 16px;
      opacity: 0.65;
    }
  }
  .cgc-debug-rows {
    background: rgba(255, 255, 255, 0.02);
    border: 1px solid rgba(255, 255, 255, 0.05);
    border-radius: 10px;
    overflow: hidden;
  }
  .cgc-debug-row {
    display: grid;
    grid-template-columns: minmax(0, 0.55fr) minmax(0, 1fr);
    gap: 14px;
    padding: 9px 14px;
    font-size: 13px;
    line-height: 1.4;
    border-bottom: 1px solid rgba(255, 255, 255, 0.04);

    &:last-child {
      border-bottom: 0;
    }
  }
  .cgc-debug-key {
    opacity: 0.62;
    font-weight: 500;
    word-break: break-word;
  }
  .cgc-debug-val {
    font-family: ui-monospace, SFMono-Regular, "SF Mono", Consolas, monospace;
    font-size: 12.5px;
    word-break: break-all;
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .cgc-debug-val-text {
    flex: 1;
    min-width: 0;
    word-break: break-all;
  }
  .cgc-debug-dot {
    flex-shrink: 0;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #768390;
  }
  .cgc-debug-foot {
    padding: 12px 20px 16px;
    border-top: 1px solid rgba(255, 255, 255, 0.06);
  }
  .cgc-debug-copy {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    width: 100%;
    padding: 11px 14px;
    border-radius: 10px;
    border: 1px solid rgba(255, 255, 255, 0.1);
    background: rgba(255, 255, 255, 0.04);
    color: inherit;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    transition:
      background 120ms ease,
      border-color 120ms ease;

    &:hover {
      background: rgba(255, 255, 255, 0.08);
      border-color: rgba(255, 255, 255, 0.16);
    }
    &.copied {
      background: rgba(45, 164, 78, 0.15);
      border-color: rgba(45, 164, 78, 0.45);
      color: #56d364;
    }
    & ha-icon {
      --mdc-icon-size: 16px;
    }
  }

  .live-picker {
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    width: min(78%, 360px);
    max-height: min(80%, 500px);
    overflow: hidden;
    border-radius: 18px;
    z-index: 24;
    background: var(--card-background-color, rgba(24, 24, 28, 0.94));
    border: 1px solid var(--divider-color, rgba(255, 255, 255, 0.1));
    box-shadow: 0 18px 40px rgba(0, 0, 0, 0.34);
    color: var(--primary-text-color);
    display: grid;
    grid-template-rows: auto minmax(0, 1fr);

    &::before {
      content: "";
      position: absolute;
      inset: 0;
      background: var(--cgc-pill-bg);
      opacity: calc(var(--cgc-bar-opacity, 30) / 100);
      backdrop-filter: blur(4px);
      z-index: 0;
      pointer-events: none;
      border-radius: inherit;
    }
    & .live-picker-head,
    & .live-picker-list {
      position: relative;
      z-index: 1;
    }
    & .live-picker-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 16px 18px;
      border-bottom: 1px solid var(--divider-color, rgba(255, 255, 255, 0.08));
    }
    & .live-picker-title {
      font-size: 16px;
      font-weight: 900;
      color: var(--primary-text-color);
    }
    & .live-picker-close {
      width: 36px;
      height: 36px;
      border-radius: 999px;
      border: 0;
      background: var(--cgc-ui-bg);
      color: var(--primary-text-color);
      display: grid;
      place-items: center;
      cursor: pointer;
      padding: 0;

      & ha-icon {
        --ha-icon-size: 18px;
        --mdc-icon-size: var(--ha-icon-size);
        width: var(--ha-icon-size);
        height: var(--ha-icon-size);
      }
    }
    & .live-picker-list {
      min-height: 0;
      overflow-y: auto;
      overflow-x: hidden;
      display: flex;
      flex-direction: column;
    }
    & .live-picker-item {
      width: 100%;
      border: 0;
      background: transparent;
      color: var(--primary-text-color);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 16px 18px;
      cursor: pointer;
      text-align: left;
      border-top: 1px solid var(--divider-color, rgba(255, 255, 255, 0.05));

      &:first-child {
        border-top: 0;
      }
      &:hover {
        background: var(--cgc-ui-bg);
      }
      &.on {
        background: rgba(var(--rgb-primary-color, 33, 150, 243), 0.16);
      }
    }
    & .live-picker-item-left {
      display: inline-flex;
      align-items: center;
      gap: 12px;
      min-width: 0;
      flex: 1 1 auto;

      & ha-icon {
        --ha-icon-size: 20px;
        --mdc-icon-size: var(--ha-icon-size);
        width: var(--ha-icon-size);
        height: var(--ha-icon-size);
        color: var(--primary-color, #4da3ff);
        flex: 0 0 auto;
      }
    }
    & .live-picker-item-name {
      display: flex;
      flex-direction: column;
      min-width: 0;

      & span {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;

        &:first-child {
          font-size: 15px;
          font-weight: 800;
        }
      }
    }
    & .live-picker-check {
      --ha-icon-size: 22px;
      --mdc-icon-size: var(--ha-icon-size);
      width: var(--ha-icon-size);
      height: var(--ha-icon-size);
      color: var(--primary-color, #4da3ff);
      flex: 0 0 auto;
    }
  }

  /* Compact camera switcher (variant A): no header, no entity-id subtitle,
     tighter rows. Scoped to .cam-picker so the shared date picker
     (.live-picker.date-picker, which keeps its header) is unaffected. */
  .live-picker.cam-picker {
    width: min(74%, 320px);
    grid-template-rows: minmax(0, 1fr);

    & .live-picker-item {
      padding: 11px 14px;
    }
    & .live-picker-item-left ha-icon {
      --ha-icon-size: 18px;
    }
    /* Name + entity id inline on one row; name keeps its width, the
       small grey entity id truncates first if the row runs out of space. */
    & .live-picker-item-name {
      flex-direction: row;
      align-items: baseline;
      gap: 8px;
    }
    & .live-picker-item-name span:first-child {
      font-size: 14px;
      font-weight: 700;
      flex: 0 0 auto;
    }
    & .live-picker-item-entity {
      font-size: 11px;
      font-weight: 500;
      opacity: 0.5;
      flex: 0 1 auto;
      min-width: 0;
    }
  }

  .tthumbs-wrap {
    width: calc(100% + 8px);
    box-sizing: border-box;
    margin-top: 0;
    margin-left: -4px;
    margin-right: -4px;
    position: relative;

    &.horizontal {
      min-height: var(--cgc-thumb-row-h, 86px);
    }
    &.vertical {
      min-height: var(--cgc-thumbs-max-h, 320px);
    }
    &.empty.horizontal {
      height: var(--cgc-thumb-empty-h, 86px);
      min-height: var(--cgc-thumb-empty-h, 86px);
      max-height: var(--cgc-thumb-empty-h, 86px);
      display: flex;
      align-items: stretch;
      background: transparent;
    }
    &.empty.vertical {
      min-height: var(--cgc-thumbs-max-h, 320px);
      display: flex;
      align-items: stretch;
      background: transparent;
    }
  }

  .scroll-time-pill {
    position: absolute;
    top: 8px;
    left: 50%;
    transform: translateX(-50%) translateY(-6px);
    background: rgba(0, 0, 0, 0.32);
    backdrop-filter: blur(16px) saturate(160%);
    -webkit-backdrop-filter: blur(16px) saturate(160%);
    color: #fff;
    padding: 5px 12px;
    border-radius: 14px;
    font-size: 12.5px;
    font-weight: 600;
    letter-spacing: 0.02em;
    pointer-events: none;
    z-index: 20;
    opacity: 0;
    transition:
      opacity 220ms ease-out,
      transform 220ms ease-out;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
    white-space: nowrap;
  }
  .scroll-time-pill.visible {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
  @media (prefers-reduced-motion: reduce) {
    .scroll-time-pill {
      transition: opacity 0s;
      transform: translateX(-50%);
    }
  }

  .thumbs-empty-state {
    width: 100%;
    height: 100%;
    min-height: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 0 16px;
    box-sizing: border-box;
    border-radius: 14px;
    background: transparent;
    color: var(--cgc-txt);
    font-size: 14px;
    font-weight: 700;
  }

  .preview-empty {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 24px;
    box-sizing: border-box;
    color: var(--cgc-txt);
    font-size: 15px;
    font-weight: 700;
    background: var(--cgc-preview-bg);
  }

  .objfilters {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(0, 1fr));
    gap: 6px;
    width: 100%;
  }

  .objbtn {
    width: 100%;
    height: 28px;
    border: 0;
    border-radius: var(--cgc-obj-btn-radius, 10px);
    padding: 0;
    background: var(--cgc-obj-btn-bg, var(--cgc-ui-bg));
    color: var(--cgc-obj-icon-color, var(--cgc-txt));
    display: grid;
    place-items: center;
    cursor: pointer;

    &.on {
      background: var(--cgc-obj-btn-active-bg, var(--primary-color, #2196f3));
      color: var(--cgc-obj-icon-active-color, var(--text-primary-color, #fff));
    }
    & ha-icon {
      --ha-icon-size: 22px;
      --mdc-icon-size: var(--ha-icon-size);
      width: var(--ha-icon-size);
      height: var(--ha-icon-size);
    }
  }

  .pnav {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 10px;
    pointer-events: none;
    z-index: 3;
  }

  .pnavbtn {
    pointer-events: auto;
    width: 44px;
    height: 44px;
    border-radius: 999px;
    border: none;
    background: transparent;
    backdrop-filter: blur(16px) saturate(160%);
    -webkit-backdrop-filter: blur(16px) saturate(160%);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14);
    color: #fff;
    display: grid;
    place-items: center;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    position: relative;
    overflow: hidden;
  }
  .pnavbtn::before {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: var(--cgc-chevron-bg, var(--cgc-pill-bg));
    opacity: calc(var(--cgc-chevron-opacity, var(--cgc-bar-opacity, 30)) / 100);
    pointer-events: none;
  }

  .pnavbtn[disabled] {
    opacity: 0;
    cursor: default;
  }

  .pnavbtn ha-icon {
    --ha-icon-size: 26px;
    --mdc-icon-size: var(--ha-icon-size);
    width: var(--ha-icon-size);
    height: var(--ha-icon-size);
    position: relative;
    z-index: 1;
  }

  .tsbar {
    position: absolute;
    left: 0;
    right: 0;
    height: 40px;
    padding: 0 10px 0 12px;
    background: rgba(
      var(--cgc-ts-r, 0),
      var(--cgc-ts-g, 0),
      var(--cgc-ts-b, 0),
      calc(var(--cgc-bar-opacity, 45) / 100)
    );
    color: var(--cgc-tsbar-txt, #fff);
    font-size: 12px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    box-sizing: border-box;
    pointer-events: none;
    z-index: 2;
    backdrop-filter: blur(calc(8px * min(1, var(--cgc-bar-opacity, 45))));
    -webkit-backdrop-filter: blur(calc(8px * min(1, var(--cgc-bar-opacity, 45))));
  }

  .tsbar.top {
    top: 0;
  }

  .tsbar.bottom {
    bottom: 0;
  }

  .live-controls-bar {
    position: absolute;
    top: 8px;
    left: 8px;
    right: 8px;
    bottom: auto;
    display: flex;
    flex-direction: column;
    gap: 6px;
    opacity: 0;
    transition: opacity 0.25s ease;
    pointer-events: none;
    z-index: 10;
  }
  .live-controls-bar.visible {
    opacity: 1;
    pointer-events: auto;
  }
  .live-controls-bar:not(.visible) .live-pill-btn {
    pointer-events: none;
  }
  .live-controls-bar.bottom {
    top: auto;
    bottom: 8px;
  }
  .live-controls-bar.hidden {
    display: none;
  }
  .live-controls-main {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 6px;
  }
  .live-controls-main--fixed {
    justify-content: center;
  }
  /* Second row of live controls (#286): right-aligned under the first row
   * over the video; a second full-width row in fixed mode. */
  .live-controls-row2 {
    justify-content: flex-end;
  }
  .controls-bar-fixed--row2 {
    margin-top: calc(var(--cgc-row-gap, 8px) * -1 + 6px);
  }
  .controls-bar-fixed {
    display: flex;
    flex-direction: row;
    align-items: stretch;
    padding: 0;
    margin: 0;
    gap: 6px;
    position: relative;

    & :is(.live-controls-main--fixed, .live-pills-left, .live-pills-right) {
      display: contents;
    }
    & :is(.gallery-pill, .live-pill-btn) {
      flex: 1;
      height: calc(var(--cgc-pill-size, 14px) * 2);
      min-width: 0;
      background: var(--cgc-obj-btn-bg, var(--cgc-ui-bg));
      border-radius: var(--cgc-obj-btn-radius, 10px);
      color: var(--cgc-txt);
      padding: 0;
      font-size: var(--cgc-pill-size, 14px);
      font-weight: 600;
    }
    & .gallery-pill::before {
      display: none;
    }
    & .live-pill-btn.active {
      background: var(--primary-color, #2196f3);
      border-radius: var(--cgc-obj-btn-radius, 10px);
    }
    & .live-hamburger-wrap {
      flex: 1;
      display: flex;

      & > .gallery-pill {
        flex: 1;
        width: 100%;
      }
    }
  }
  .live-pills-left,
  .live-pills-right {
    display: flex;
    flex-direction: row;
    gap: 2px;
    align-items: center;
  }
  .live-hamburger-wrap {
    position: relative;
  }
  .live-menu-backdrop {
    position: absolute;
    inset: 0;
    z-index: 22;
  }
  .live-menu-panel {
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%) scale(0.88);
    opacity: 0;
    z-index: 23;
    background: rgba(0, 0, 0, 0.72);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    border-radius: 16px;
    padding: 10px 12px;
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 160px;
    animation: cgc-panel-in 0.2s ease-out forwards;
  }
  @keyframes cgc-panel-in {
    to {
      transform: translate(-50%, -50%) scale(1);
      opacity: 1;
    }
  }
  .live-menu-panel-btn {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 10px;
    background: none;
    border: none;
    cursor: pointer;
    padding: 7px 8px;
    border-radius: 10px;
    color: rgba(255, 255, 255, 0.92);
    transition:
      background 0.15s ease,
      opacity 0.15s ease;
    -webkit-tap-highlight-color: transparent;
    width: 100%;
    text-align: left;
    opacity: 0.5;
  }
  .live-menu-panel-btn.active {
    opacity: 1;
  }
  .live-menu-panel-btn:hover {
    background: rgba(255, 255, 255, 0.08);
    opacity: 1;
  }
  .panel-btn-icon {
    width: 30px;
    height: 30px;
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.14);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 16px;
    transition:
      background 0.15s ease,
      color 0.15s ease;
    flex-shrink: 0;
    color: rgba(255, 255, 255, 0.7);
  }
  .live-menu-panel-btn.active .panel-btn-icon {
    background: var(--primary-color, #2196f3);
    color: #fff;
  }
  .live-menu-panel-lbl {
    font-size: 12px;
    font-weight: 600;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    letter-spacing: 0.01em;
  }
  /* Custom video progress bar — bottom-anchored, scrub via pointer.
   * Track tint mirrors the pill glass look (::after holds the bg-var +
   * bar-opacity); ::before stays as the extended touch hit-area. The
   * white fill sits above both. */
  .vid-progress {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 5px;
    background: transparent;
    cursor: pointer;
    z-index: 9;
    touch-action: none;
    opacity: 0;
    transition: opacity 0.25s ease;
    pointer-events: none;
  }
  .vid-progress.visible {
    opacity: 1;
    pointer-events: auto;
  }
  .vid-progress::before {
    content: "";
    position: absolute;
    left: 0;
    right: 0;
    top: -10px;
    bottom: -2px;
  }
  .vid-progress::after {
    content: "";
    position: absolute;
    inset: 0;
    background: var(--cgc-pill-bg);
    opacity: calc(var(--cgc-bar-opacity, 30) / 100);
    pointer-events: none;
  }
  .vid-progress-fill {
    position: relative;
    z-index: 1;
    height: 100%;
    background: #fff;
    pointer-events: none;
  }

  /* Big centered play/pause button for the gallery video preview.
   * Glass look matches the pill row (--cgc-pill-bg + --cgc-bar-opacity
   * via ::before, same blur amount), just at a larger diameter. */
  .vid-bigplay {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 50px;
    height: 50px;
    border-radius: 999px;
    border: none;
    background: transparent;
    backdrop-filter: blur(16px) saturate(160%);
    -webkit-backdrop-filter: blur(16px) saturate(160%);
    color: var(--cgc-tsbar-txt, #fff);
    display: grid;
    place-items: center;
    cursor: pointer;
    z-index: 11;
    opacity: 0;
    transition:
      opacity 0.25s ease,
      transform 0.15s ease;
    pointer-events: none;
    -webkit-tap-highlight-color: transparent;
  }
  .vid-bigplay::before {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: var(--cgc-pill-bg);
    opacity: calc(var(--cgc-bar-opacity, 30) / 100);
    pointer-events: none;
  }
  .vid-bigplay.visible {
    opacity: 1;
    pointer-events: auto;
  }
  .vid-bigplay:active {
    transform: translate(-50%, -50%) scale(0.94);
  }
  .vid-bigplay ha-icon {
    position: relative;
    z-index: 1;
    --mdc-icon-size: 26px;
  }

  /* Bottom-right time read-out — same glass treatment as the pill row
   * for visual consistency. */
  .vid-time {
    position: absolute;
    right: 8px;
    bottom: 9px;
    z-index: 10;
    padding: 3px 7px;
    border-radius: 999px;
    background: transparent;
    backdrop-filter: blur(16px) saturate(160%);
    -webkit-backdrop-filter: blur(16px) saturate(160%);
    color: var(--cgc-tsbar-txt, #fff);
    font-size: 11px;
    font-weight: 600;
    line-height: 1;
    letter-spacing: 0.02em;
    font-variant-numeric: tabular-nums;
    pointer-events: none;
    opacity: 0;
    transition: opacity 0.25s ease;
  }
  .vid-time::before {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: var(--cgc-pill-bg);
    opacity: calc(var(--cgc-bar-opacity, 30) / 100);
    pointer-events: none;
  }
  .vid-time span {
    position: relative;
    z-index: 1;
  }
  .vid-time.visible {
    opacity: 1;
  }

  .gallery-pills {
    position: absolute;
    left: 8px;
    right: 8px;
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 6px;
    opacity: 0;
    transition: opacity 0.25s ease;
    pointer-events: none;
    z-index: 10;

    &.visible {
      opacity: 1;
      pointer-events: auto;
    }
    &:not(.visible) .live-pill-btn {
      pointer-events: none;
    }
    &.top {
      top: 8px;
    }
    &.bottom {
      bottom: 8px;
    }
    &.align-left {
      justify-content: flex-start;
    }
    &.align-center {
      justify-content: center;
    }
    &.align-right {
      justify-content: flex-end;
    }
  }
  .gallery-pill {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: calc(var(--cgc-pill-size, 14px) * 0.28);
    /* Fixed square footprint → perfectly circular regardless of icon vs
     * short-text content. Fixed-mode resizes them back to a stretched
     * row via the .controls-bar-fixed override below. */
    width: calc(var(--cgc-pill-size, 14px) * 2);
    height: calc(var(--cgc-pill-size, 14px) * 2);
    padding: 0;
    flex: 0 0 auto;
    box-sizing: border-box;
    color: var(--cgc-tsbar-txt, #fff);
    font-size: var(--cgc-pill-size, 14px);
    font-weight: 700;
    border-radius: 50%;
    line-height: 1;
    position: relative;
    white-space: nowrap;
    backdrop-filter: blur(16px) saturate(160%);
    -webkit-backdrop-filter: blur(16px) saturate(160%);

    &::before {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: inherit;
      background: var(--cgc-pill-bg);
      opacity: calc(var(--cgc-bar-opacity, 30) / 100);
      pointer-events: none;
    }
    & ha-icon,
    & span {
      position: relative;
      z-index: 1;
    }
    & span {
      display: flex;
      align-items: center;
      font-size: calc(var(--cgc-pill-size, 14px) - 2px);
      height: calc(var(--cgc-pill-size, 14px) + 2px);
      line-height: 1;
    }
    & ha-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      line-height: 0;
      --ha-icon-size: calc(var(--cgc-pill-size, 14px) + 2px);
      --mdc-icon-size: calc(var(--cgc-pill-size, 14px) + 2px);
      width: calc(var(--cgc-pill-size, 14px) + 2px);
      height: calc(var(--cgc-pill-size, 14px) + 2px);
    }
  }
  .live-pill-btn {
    pointer-events: auto;
    border: none;
    background: transparent;
    cursor: pointer;
    padding: calc(var(--cgc-pill-size, 14px) * 0.3);
    margin: 0;
  }

  .live-pill-btn.active {
    background: rgba(255, 80, 80, 0.85);
    border-radius: 50%;
  }

  /* Compact label inside a pill — used by the playback-speed pill
   * which shows "½×" / "1×" / "2×" instead of an icon. Tabular-nums
   * stops the width from wobbling between speeds. */
  .vid-speed-label {
    font-size: calc(var(--cgc-pill-size, 14px) * 0.85);
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    line-height: 1;
    padding: 0;
  }

  /* Wide text pill — escape hatch from the round default. The camera
   * name in live view needs to grow with the label, so it falls back to
   * a capsule shape with horizontal padding. Applied alongside the
   * regular .gallery-pill base. */
  .gallery-pill--wide {
    width: auto;
    min-width: calc(var(--cgc-pill-size, 14px) * 2);
    padding: 0 calc(var(--cgc-pill-size, 14px) * 0.7);
    border-radius: 999px;
  }
  .gallery-pill--wide.active {
    border-radius: 999px;
  }

  /* Info-only pills — visually identical to action pills but not
     clickable (object indicator, index counter, camera name). */
  .gallery-pill--info {
    cursor: default;
    pointer-events: none;
  }

  /* Hybrid view: the camera name pill turns light red while the live feed
     is showing, so it's clear you're watching live and not a clip. */
  .gallery-pill--live::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: rgb(226, 75, 74);
    opacity: 0.45;
    pointer-events: none;
  }

  /* Mic error toast — sits inside live-controls-bar so layout doesn't
     shift; role=status + aria-live=polite announces via screen readers.
     Hidden via display:none while empty so it doesn't claim layout
     space above/below the pill row (only matters when bar_position
     pushes the pills away from the controls-bar's anchor edge). */
  .mic-error-toast:not(.visible) {
    display: none;
  }
  .mic-error-toast {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 4px 10px;
    margin-top: 4px;
    border-radius: 10px;
    font-size: 12px;
    line-height: 1.3;
    color: #fff;
    background: rgba(220, 38, 38, 0.92);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.25);
    pointer-events: auto;
    max-width: 320px;
    opacity: 0;
    transform: translateY(-4px);
    transition:
      opacity 160ms ease,
      transform 160ms ease;
  }
  .mic-error-toast.visible {
    opacity: 1;
    transform: translateY(0);
  }
  .mic-error-toast:not(.visible) {
    visibility: hidden;
  }
  .mic-error-toast ha-icon {
    --mdc-icon-size: 16px;
    flex: 0 0 auto;
  }

  .topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    padding: var(--cgc-topbar-padding, 0px);
    margin: var(--cgc-topbar-margin, 0px);
    overflow: hidden;
    min-width: 0;
  }

  .seg {
    display: inline-flex;
    align-items: center;
    height: 30px;
    background: var(--cgc-ui-bg);
    border-radius: var(--cgc-ctrl-radius, 10px);
    overflow: hidden;
    flex: 0 0 auto;
  }

  .segbtn {
    border: 0;
    height: 100%;
    padding: 0 12px;
    border-radius: 10px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--cgc-ctrl-txt, var(--cgc-txt2));
    background: transparent;
    font-size: 13px;
    font-weight: 700;
    white-space: nowrap;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;

    &.on {
      background: var(--primary-color, #2196f3);
      color: var(--text-primary-color, #fff);
      border-radius: var(--cgc-ctrl-radius, 10px);
    }
  }

  .datepill {
    display: flex;
    align-items: center;
    height: 30px;
    background: var(--cgc-ui-bg);
    border-radius: var(--cgc-ctrl-radius, 10px);
    overflow: hidden;
    flex: 1 1 auto;
    min-width: 0;
  }

  .dp-month-header {
    padding: 8px 18px 4px;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    opacity: 0.45;
    color: var(--primary-text-color);
    border-top: 1px solid var(--divider-color, rgba(255, 255, 255, 0.08));
  }

  .dp-month-header:first-child {
    border-top: 0;
  }

  .dp-day-label {
    flex: 1 1 auto;
    text-align: left;
    font-size: 15px;
    font-weight: 600;
  }

  .iconbtn {
    width: 44px;
    height: 44px;
    border: 0;
    background: transparent;
    color: var(--cgc-ctrl-chevron, var(--cgc-txt));
    display: grid;
    place-items: center;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    flex: 0 0 auto;
  }

  .iconbtn[disabled] {
    color: var(--cgc-txt-dis);
    cursor: default;
  }

  .dateinfo {
    flex: 1 1 auto;
    min-width: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 10px 14px;
    color: var(--cgc-ctrl-txt, var(--cgc-txt));
    font-size: 13px;
    font-weight: 800;
  }

  .datepick {
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }

  .dateinfo .txt {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .timeline {
    margin: 0;
    padding: 0;
    min-height: 0;
  }

  .tthumbs {
    min-width: 0;
    /* Shared by both orientations. */
    gap: var(--cgc-thumb-gap, 12px);
    margin-top: 0;
    margin-bottom: 0;

    /* Hide the scrollbar on both orientations — gallery uses snap-points and
     * inertia instead of an explicit scrollbar. */
    scrollbar-width: none;
    &::-webkit-scrollbar {
      display: none;
    }
    &.horizontal {
      display: flex;
      align-items: center;
      /* Bug #185: under custom:grid-layout an auto-sized column sizes the card
       * to its max-content, and the strip's full width would blow the card out.
       * width:0 zeroes the max-content contribution so the column is driven by
       * the preview instead; min-width:100% stretches the strip back to the
       * column at layout time, leaving overflow-x to scroll. */
      width: 0;
      min-width: 100%;
      overflow-x: auto;
      overflow-y: hidden;
      -webkit-overflow-scrolling: touch;
      padding-bottom: 2px;
      overscroll-behavior-x: contain;
      overscroll-behavior-y: none;
    }
    &.vertical {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      align-items: start;
      width: 100%;
      max-height: var(--cgc-thumbs-max-h, 320px);
      overflow-y: auto;
      overflow-x: hidden;
      overscroll-behavior-y: contain;
      overscroll-behavior-x: none;
      padding-right: 2px;

      & .tthumb {
        width: 100%;
        height: auto;
        min-width: 0;
      }
      & :is(.timg, .tph) {
        width: 100%;
        height: 100%;
        aspect-ratio: 1 / 1;
      }
    }
  }

  .tthumb {
    border: 0;
    padding: 0;
    overflow: hidden;
    background: var(--cgc-thumb-bg);
    outline: none;
    cursor: pointer;
    position: relative;
    flex: 0 0 auto;
    scroll-snap-align: start;
    -webkit-touch-callout: none;
    user-select: none;
    opacity: calc(var(--cgc-thumb-off-opacity, 30) / 100);
    transform: scale(0.94);
    transition: none;

    &:focus {
      outline: none;
    }
    &.on {
      opacity: 1;
      transform: scale(1);
      z-index: 2;
    }
    &:active {
      transform: scale(0.97);
    }
    &.on:active {
      transform: scale(0.985);
    }
    &::after {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none;
      box-sizing: border-box;
    }
    /* Touch swipe-to-delete — the red tint fades in with the swipe
       progress, and the thumb itself rides translateX with the finger. */
    &::before {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: inherit;
      background: rgba(220, 38, 38, 0.78);
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.18s ease;
      z-index: 2;
    }
    &.swiping {
      transform: translateX(var(--swipe-dx, 0px)) scale(0.94);
      transition: none;
    }
    &.on.swiping {
      transform: translateX(var(--swipe-dx, 0px)) scale(1);
    }
    &.swiping::before {
      opacity: var(--swipe-progress, 0);
    }
    &.swipe-off {
      transform: translateX(-110%) scale(0.94);
      opacity: 0;
      transition:
        transform 0.22s ease-out,
        opacity 0.22s ease-out;
    }
    &.on.swipe-off {
      transform: translateX(-110%) scale(1);
    }
  }

  .timg {
    width: 100%;
    height: 100%;
    object-fit: var(--cgc-object-fit, cover);
    display: block;
  }

  .tph {
    width: 100%;
    height: 100%;
    background: var(--cgc-thumb-bg);
    box-sizing: border-box;

    /* Shared structure for the four "non-image" states. */
    &:is(.broken, .spinner, .disabled, .reolink) {
      display: grid;
      place-items: center;
    }
    /* Broken: capture/fetch failed (.broken) or capture is disabled
     * (.disabled). The error icon styling is identical between them. */
    &.broken {
      background: var(--cgc-thumb-broken-bg, rgba(255, 90, 70, 0.08));
      color: var(--cgc-thumb-broken-color, rgba(255, 255, 255, 0.55));
    }
    &.disabled {
      color: var(--cgc-thumb-disabled-color, rgba(255, 255, 255, 0.32));
    }
    /* Reolink clip placeholder — the integration provides no server-side
     * thumbnail, so we display the brand mark instead of trying first-frame
     * capture (which would double the camera-proxy load per clip). */
    &.reolink .tph-reolink-mark {
      width: 38%;
      max-width: 72px;
      height: auto;
      display: block;
      opacity: 0.9;
    }
    &:is(.broken, .disabled) ha-icon {
      --mdc-icon-size: 28px;
      --ha-icon-size: 28px;
      width: 28px;
      height: 28px;
      opacity: 0.7;
    }
    /* Active loading state — a fetch or capture is in flight for this
     * item. Distinguishes "we're working on it" from the static skeleton
     * (which can also mean "off-screen idle"). */
    &.spinner::after {
      content: "";
      width: 22px;
      height: 22px;
      border-radius: 50%;
      border: 2px solid var(--cgc-spinner-track, rgba(255, 255, 255, 0.15));
      border-top-color: var(--cgc-spinner-color, rgba(255, 255, 255, 0.7));
      animation: cgc-thumb-spin 0.8s linear infinite;
    }
  }

  /* Shared loading-shimmer used by thumbnail / preview / live skeletons.
   * A subtle highlight band sweeps across the surface so users see the
   * card is *doing something* on cold start, instead of staring at flat
   * placeholders. Disabled under prefers-reduced-motion. */
  @keyframes cgc-shimmer {
    0% {
      background-position: 200% 0%;
    }
    100% {
      background-position: -200% 0%;
    }
  }
  @keyframes cgc-thumb-spin {
    to {
      transform: rotate(360deg);
    }
  }

  :is(.tph.skeleton, .preview-skeleton, .live-card-host:empty) {
    background-size: 200% 100%;
    animation: cgc-shimmer 1.4s ease-in-out infinite;
  }
  /* Placeholder tiles while the first media listing loads (#184). Not
   * interactive, and full opacity so they read as "loading", not "dimmed". */
  .tthumb.tthumb-skeleton {
    cursor: default;
    pointer-events: none;
    opacity: 1;
  }
  .tph.skeleton {
    background: linear-gradient(
      90deg,
      var(--cgc-thumb-bg) 0%,
      var(--cgc-skeleton-highlight, rgba(255, 255, 255, 0.06)) 50%,
      var(--cgc-thumb-bg) 100%
    );
  }
  .preview-skeleton {
    position: absolute;
    inset: 0;
    z-index: 1;
    background: linear-gradient(
      90deg,
      var(--cgc-preview-bg, #000) 0%,
      var(--cgc-skeleton-highlight, rgba(255, 255, 255, 0.05)) 50%,
      var(--cgc-preview-bg, #000) 100%
    );
    border-radius: inherit;
  }
  /* Live host shows the same shimmer while waiting for the inner card
   * to mount. _mountLiveCard clears innerHTML before appending, so the
   * :empty selector accurately tracks "live element hasn't mounted yet". */
  .live-card-host:empty {
    background: linear-gradient(
      90deg,
      rgba(0, 0, 0, 0.55) 0%,
      var(--cgc-skeleton-highlight, rgba(255, 255, 255, 0.05)) 50%,
      rgba(0, 0, 0, 0.55) 100%
    );
  }

  @media (prefers-reduced-motion: reduce) {
    :is(.tph.skeleton, .preview-skeleton, .live-card-host:empty, .tph.spinner::after) {
      animation: none;
    }
  }

  /* When the timestamp bar is actually shown, inset the broken-state's
       * centering area by the bar height so the icon sits visually centered
       * in the *visible* image region instead of the absolute thumb center. */
  .tthumb.bar-bottom.with-bar :is(.tph.broken, .tph.disabled, .tph.spinner) {
    padding-bottom: 26px;
  }
  .tthumb.bar-top.with-bar :is(.tph.broken, .tph.disabled, .tph.spinner) {
    padding-top: 26px;
  }

  .tph.broken ha-icon {
    --mdc-icon-size: 28px;
    --ha-icon-size: 28px;
    width: 28px;
    height: 28px;
    opacity: 0.7;
  }

  .tbar {
    position: absolute;
    left: 0;
    right: 0;
    height: 26px;
    padding: 0 8px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: var(--cgc-tbar-bg);
    backdrop-filter: blur(6px);
    -webkit-backdrop-filter: blur(6px);
    font-size: 11px;
    font-weight: 800;
    color: var(--cgc-tbar-txt, var(--cgc-txt));
    pointer-events: none;
    z-index: 2;

    &.bottom {
      bottom: 0;
      border-radius: 0 0 var(--cgc-thumb-radius, 10px) var(--cgc-thumb-radius, 10px);
    }
    &.top {
      top: 0;
      border-radius: var(--cgc-thumb-radius, 10px) var(--cgc-thumb-radius, 10px) 0 0;
    }
    &.hidden {
      display: none;
    }
  }

  .tbar-left {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .tbar-icon {
    --ha-icon-size: 16px;
    --mdc-icon-size: var(--ha-icon-size);
    width: var(--ha-icon-size);
    height: var(--ha-icon-size);
    flex: 0 0 auto;
  }

  .fav-btn {
    position: absolute;
    bottom: 4px;
    left: 4px;
    background: none;
    border: none;
    padding: 0;
    cursor: pointer;
    color: rgba(255, 255, 255, 0.5);
    --mdc-icon-size: 22px;
    --ha-icon-size: 22px;
    width: 22px;
    height: 22px;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: color 0.15s ease;
    filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.6));
    z-index: 3;
  }

  /* Bar at the bottom would overlay the default bottom-left favorite
         button (the bar has an opaque blur background). Move the button to
         the top-left corner in that case so it stays visible. */
  .tthumb.bar-bottom .fav-btn {
    top: 4px;
    bottom: auto;
  }

  .fav-btn.on {
    color: gold;
  }

  /* Cluster count badge — sits in the bottom-right of a Frigate-cluster
   * representative thumb. Tap toggles inline expansion of the mini-strip
   * of underlying member events. */
  .cluster-badge {
    position: absolute;
    bottom: 4px;
    right: 4px;
    background: var(--accent-color, #ff9f43);
    color: #1a1a1a;
    font-size: 10px;
    font-weight: 700;
    padding: 2px 6px;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    z-index: 3;
    filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.5));
    transition: transform 0.12s ease;
  }
  .cluster-badge:hover {
    transform: scale(1.08);
  }
  .cluster-badge.open {
    background: #fff;
  }

  /* Expanded cluster members render at a smaller scale + an accent
   * frame so the rep on the left visually "owns" the set that follows.
   * Stays smaller in both selected and non-selected states. */
  .tthumb.cluster-member {
    transform: scale(0.9);
    box-shadow: 0 0 0 2px var(--accent-color, #ff9f43);
  }
  .tthumb.cluster-member.on {
    transform: scale(0.94);
  }
  .tthumb.cluster-member:active {
    transform: scale(0.88);
  }
  .tthumb.cluster-member.on:active {
    transform: scale(0.92);
  }

  .selOverlay {
    position: absolute;
    inset: 0;
    background: var(--cgc-sel-ov-a);
    display: flex;
    align-items: center;
    justify-content: center;
    opacity: 0;
    transition: 0.12s ease;
    pointer-events: none;
  }

  .selOverlay.on {
    opacity: 1;
    background: rgba(244, 67, 54, 0.4);
  }

  .bulkbar {
    margin: 0;
    padding: 8px 10px;
    height: 28px;
    border-radius: 12px;

    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;

    background: var(--cgc-bulk-bg);
    border: 1px solid var(--cgc-bulk-border);

    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);

    position: relative;
    z-index: 2;
  }

  .bulkbar-left {
    display: flex;
    align-items: center;
    gap: 8px;
    flex: 1 1 auto;
  }

  .bulkbar-text {
    font-size: 14px;
    font-weight: 700;
    color: var(--cgc-txt);
    white-space: nowrap;
  }

  .bulkactions {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .bulkaction {
    height: 34px;
    padding: 0 12px;
    border-radius: 12px;
    border: 1px solid var(--cgc-ui-stroke);
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 13px;
    font-weight: 700;
    cursor: pointer;
    background: var(--cgc-ui-bg);
    color: var(--cgc-txt);

    & ha-icon {
      --ha-icon-size: 16px;
      --mdc-icon-size: var(--ha-icon-size);
    }
    &[disabled] {
      opacity: 0.45;
      cursor: default;
    }
  }

  .bulkcancel {
    background: var(--cgc-ui-bg);
  }

  .bulkdelete {
    background: var(--cgc-delete-bg, var(--cgc-live-active-bg, var(--error-color, #c62828)));
    color: var(--text-primary-color, #fff);
    border: 1px solid var(--cgc-delete-bg, var(--cgc-live-active-bg, var(--error-color, #c62828)));
  }

  @media (max-width: 700px) {
    .bulkbar {
      padding: 10px 12px;
      border-radius: 20px;
      gap: 12px;
      min-height: 64px;
    }

    .bulkbar-text {
      font-size: 15px;
    }

    .bulkactions {
      gap: 10px;
    }

    .bulkaction {
      height: 48px;
      padding: 0 16px;
      border-radius: 16px;
      font-size: 15px;
      gap: 10px;
    }

    .bulkaction ha-icon {
      --ha-icon-size: 20px;
    }
  }

  .bulk-floating-hint {
    position: absolute;
    left: 50%;
    top: 58px;
    transform: translateX(-50%);
    padding: 10px 16px;
    border-radius: 999px;
    background: rgba(0, 0, 0, 0.76);
    color: #fff;
    font-size: 13px;
    font-weight: 800;
    white-space: nowrap;
    box-shadow: 0 10px 26px rgba(0, 0, 0, 0.24);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    z-index: 30;
    pointer-events: none;
    animation: bulkHintFade 5s ease forwards;
  }

  @keyframes bulkHintFade {
    0% {
      opacity: 0;
      transform: translate(-50%, -6px);
    }
    8% {
      opacity: 1;
      transform: translate(-50%, 0);
    }
    90% {
      opacity: 1;
      transform: translate(-50%, 0);
    }
    100% {
      opacity: 0;
      transform: translate(-50%, -6px);
    }
  }

  .cgc-error-toast {
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    display: flex;
    align-items: flex-start;
    gap: 10px;
    max-width: min(420px, 92%);
    padding: 12px 16px;
    border-radius: 12px;
    background: rgba(180, 35, 35, 0.95);
    color: #fff;
    font-size: 13px;
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.32);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    z-index: 60;
    cursor: pointer;
    animation: cgcErrorToastIn 0.22s ease-out;
  }
  .cgc-error-toast ha-icon {
    flex: 0 0 auto;
    --mdc-icon-size: 22px;
    color: #fff;
    margin-top: 1px;
  }
  .cgc-error-toast-text {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .cgc-error-toast-title {
    font-weight: 700;
    font-size: 13px;
  }
  .cgc-error-toast-msg {
    font-weight: 400;
    font-size: 12px;
    opacity: 0.92;
    line-height: 1.35;
  }
  @keyframes cgcErrorToastIn {
    from {
      opacity: 0;
      transform: translate(-50%, calc(-50% + 8px));
    }
    to {
      opacity: 1;
      transform: translate(-50%, -50%);
    }
  }

  .empty {
    padding: 12px;
    border-radius: 14px;
    background: var(--cgc-ui-bg);
    color: var(--cgc-txt);
  }

  .thumb-menu-backdrop {
    position: fixed;
    inset: 0;
    z-index: 9998;
    background: rgba(0, 0, 0, 0.28);
    backdrop-filter: blur(3px);
    -webkit-backdrop-filter: blur(3px);
  }

  .thumb-menu-sheet {
    position: fixed;
    left: 50%;
    bottom: 14px;
    transform: translateX(-50%);
    width: min(94vw, 420px);
    border-radius: 24px;
    overflow: hidden;
    z-index: 9999;
    background: var(--card-background-color, rgba(24, 24, 28, 0.96));
    color: var(--primary-text-color);
    border: 1px solid var(--divider-color, rgba(255, 255, 255, 0.1));
    box-shadow: 0 22px 48px rgba(0, 0, 0, 0.34);
  }

  /* Overlays promoted to the top layer via popover="manual": reset the
     UA popover box (margin: auto, border, padding, fit-content size) so
     they keep the geometry above. */
  .img-fs-overlay[popover],
  .thumb-menu-backdrop[popover],
  .thumb-menu-sheet[popover] {
    margin: 0;
    padding: 0;
    max-width: none;
    max-height: none;
  }
  .img-fs-overlay[popover],
  .thumb-menu-backdrop[popover] {
    border: 0;
  }
  .thumb-menu-backdrop[popover] {
    width: 100%;
    height: 100%;
  }
  .thumb-menu-sheet[popover] {
    top: auto;
    right: auto;
    height: auto;
  }

  .thumb-menu-handle {
    width: 42px;
    height: 5px;
    border-radius: 999px;
    background: var(--cgc-ui-stroke);
    margin: 10px auto 6px;
  }

  .thumb-menu-head {
    padding: 8px 18px 12px;
    text-align: center;
  }

  .thumb-menu-subtitle {
    margin-top: 6px;
    font-size: 12px;
    font-weight: 700;
    color: var(--cgc-txt2);
  }

  .thumb-menu-list {
    display: flex;
    flex-direction: column;
    padding: 0 8px 8px;
  }

  .thumb-menu-item {
    width: 100%;
    border: 0;
    background: transparent;
    color: var(--primary-text-color);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 16px 14px;
    border-radius: 16px;
    cursor: pointer;
    text-align: left;

    &:hover {
      background: var(--cgc-ui-bg);
    }
    &.danger {
      color: var(--error-color, #ff8a80);
    }
  }

  .thumb-menu-item-left {
    display: inline-flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
  }

  .thumb-menu-item-left ha-icon {
    --ha-icon-size: 20px;
    --mdc-icon-size: var(--ha-icon-size);
    width: var(--ha-icon-size);
    height: var(--ha-icon-size);
    flex: 0 0 auto;
  }

  .thumb-menu-item-left span {
    font-size: 15px;
    font-weight: 800;
  }

  .thumb-menu-item-arrow {
    --ha-icon-size: 18px;
    --mdc-icon-size: var(--ha-icon-size);
    width: var(--ha-icon-size);
    height: var(--ha-icon-size);
    color: var(--cgc-txt-dis);
    flex: 0 0 auto;
  }

  .thumb-menu-footer {
    padding: 0 12px 12px;
  }

  .thumb-menu-cancel {
    width: 100%;
    border: 0;
    border-radius: 16px;
    padding: 15px 16px;
    cursor: pointer;
    background: var(--cgc-ui-bg);
    color: var(--primary-text-color);
    font-size: 15px;
    font-weight: 900;
  }

  @media (max-width: 420px) {
    .topbar {
      gap: 6px;
    }

    .datepill.has-filters .dateinfo {
      font-size: 11px;
      padding: 0 10px;
    }

    .segbtn {
      padding: 9px 12px;
    }

    .iconbtn {
      width: 40px;
      height: 40px;
    }

    .dateinfo {
      padding: 9px 12px;
    }

    .objfilters {
      gap: 6px;
    }

    .objbtn {
      border-radius: 6px;
    }

    .objbtn ha-icon {
      --ha-icon-size: 20px;
    }

    .live-picker {
      width: min(92%, 440px);
      border-radius: 18px;
    }

    .live-picker-title {
      font-size: 15px;
    }

    .live-picker-item {
      padding: 14px 16px;
    }

    .bulk-floating-hint {
      top: 50%;
      max-width: calc(100% - 24px);
      font-size: 12px;
      padding: 9px 14px;
    }

    .thumb-menu-sheet {
      width: min(96vw, 420px);
      bottom: 10px;
      border-radius: 22px;
    }

    .tthumbs.vertical {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }
`;
