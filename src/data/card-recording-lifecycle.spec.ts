// @vitest-environment jsdom
import { expect, it, vi } from "vitest";

it("tears down recording playback in Live and remounts the same or a different clip", async () => {
  vi.useFakeTimers();
  vi.stubGlobal("__VERSION__", "test-local");
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  );
  const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
  const pause = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  vi.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => {});
  await import("../index.js");

  const first = "/local/2026-03-09_12-31-10.mp4";
  const second = "/local/2026-03-09_12-32-10.mp4";
  const card = document.createElement("camera-gallery-card") as any;
  card.setConfig({
    entities: ["sensor.recordings"],
    path_datetime_format: "YYYY-MM-DD_HH-mm-ss",
    live_enabled: true,
    live_cameras: [{ entity: "camera.test" }],
    start_mode: "live",
    autoplay: true,
    capture_video_thumbnails: false,
  });
  card.hass = {
    states: {
      "sensor.recordings": { attributes: { fileList: [first, second] } },
      "camera.test": { state: "idle", attributes: {} },
    },
  };
  document.body.append(card);

  const getVideo = () =>
    card.shadowRoot.querySelector("#preview-video-host video") as HTMLVideoElement | null;
  const click = async (selector: string) => {
    const button = card.shadowRoot.querySelector(selector) as HTMLButtonElement;
    expect(button).toBeTruthy();
    button.click();
    await card.updateComplete;
  };
  const open = (src: string) => click(`button.tthumb[data-lazy-src="${src}"]`);

  try {
    await card.updateComplete;
    await open(first);
    let previous = getVideo();
    expect(previous?.getAttribute("src")).toBe(first);
    expect(play.mock.contexts[play.mock.calls.length - 1]).toBe(previous);

    for (const src of [first, second, second, first]) {
      previous?.dispatchEvent(new Event("play"));
      expect(card._galleryPlaying).toBe(true);
      const previousLoad = card._previewLoadAbort;
      await click("button.livebtn");
      expect(getVideo()).toBeNull();

      await open(src);
      const current = getVideo();
      expect(current?.getAttribute("src")).toBe(src);
      expect(current).not.toBe(previous);
      expect(play.mock.contexts[play.mock.calls.length - 1]).toBe(current);
      expect(pause.mock.contexts).toContain(previous);
      expect(previous?.hasAttribute("src")).toBe(false);
      expect(previousLoad.signal.aborted).toBe(true);
      expect(card._galleryPlaying).toBe(false);
      expect(card._galleryProgressRaf).toBeNull();
      previous = current;
    }

    card.requestUpdate();
    await card.updateComplete;
    expect(getVideo()).toBe(previous);
    expect(play).toHaveBeenCalledTimes(5);
  } finally {
    card.remove();
    vi.clearAllTimers();
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  }
});
