import { describe, expect, it, vi } from "vitest";

import type { CameraGalleryCardConfig } from "../config/normalize";
import { makeFakeHass } from "../test/fake-hass";
import {
  buildDeleteServiceData,
  canDeleteItem,
  deleteItem,
  resolveDeletePath,
} from "./delete-service";

type Config = Pick<
  CameraGalleryCardConfig,
  "source_mode" | "delete_service" | "frigate_delete_service" | "delete_confirm"
> &
  Partial<Pick<CameraGalleryCardConfig, "delete_service_data" | "media_dirs">>;

const cfg = (overrides: Partial<Config> = {}): Config =>
  ({
    source_mode: "sensor",
    delete_service: "shell_command.delete_clip",
    frigate_delete_service: "",
    delete_confirm: false,
    ...overrides,
  }) as Config;

const FRIGATE_SRC = "media-source://frigate/frigate/event/clips/achtertuin/1778250346.47892-y8byzk";

describe("canDeleteItem — matrix gate", () => {
  it("returns false when src is missing", () => {
    expect(canDeleteItem({ src: undefined, config: cfg(), srcEntityMap: new Map() })).toBe(false);
  });

  it("returns true in sensor mode with all gates open", () => {
    expect(canDeleteItem({ src: "/local/a.mp4", config: cfg(), srcEntityMap: new Map() })).toBe(
      true
    );
  });

  it("returns false in media mode for a non-media_source URI", () => {
    expect(
      canDeleteItem({
        src: "media-source://x/a.mp4",
        config: cfg({ source_mode: "media" }),
        srcEntityMap: new Map(),
      })
    ).toBe(false);
  });

  it("returns false in combined mode when src isn't sensor-backed", () => {
    expect(
      canDeleteItem({
        src: "media-source://x/a.mp4",
        config: cfg({ source_mode: "combined" }),
        srcEntityMap: new Map(),
      })
    ).toBe(false);
  });

  it("returns true in combined mode when src is sensor-backed", () => {
    expect(
      canDeleteItem({
        src: "/local/a.mp4",
        config: cfg({ source_mode: "combined" }),
        srcEntityMap: new Map([["/local/a.mp4", "sensor.cam"]]),
      })
    ).toBe(true);
  });

  it("returns false when delete_service is empty", () => {
    expect(
      canDeleteItem({
        src: "/local/a.mp4",
        config: cfg({ delete_service: "" }),
        srcEntityMap: new Map(),
      })
    ).toBe(false);
  });

  it("returns false when delete_service is malformed", () => {
    expect(
      canDeleteItem({
        src: "/local/a.mp4",
        config: cfg({ delete_service: "shell_command" }),
        srcEntityMap: new Map(),
      })
    ).toBe(false);
  });

  it("returns false when config is null", () => {
    expect(canDeleteItem({ src: "/local/a.mp4", config: null, srcEntityMap: new Map() })).toBe(
      false
    );
  });
});

describe("deleteItem", () => {
  const src = "/local/clip.mp4";

  it("calls hass.callService with the parsed service parts and the fs path", async () => {
    const hass = makeFakeHass();
    const ok = await deleteItem({
      hass,
      src,
      config: cfg(),
      srcEntityMap: new Map(),
      confirm: () => true,
    });
    expect(ok).toBe(true);
    expect(hass.serviceCalls).toEqual([
      { domain: "shell_command", service: "delete_clip", data: { path: "/config/www/clip.mp4" } },
    ]);
  });

  it("returns false when the gate fails (sensor path in media mode)", async () => {
    const hass = makeFakeHass();
    const ok = await deleteItem({
      hass,
      src,
      config: cfg({ source_mode: "media" }),
      srcEntityMap: new Map(),
    });
    expect(ok).toBe(false);
    expect(hass.serviceCalls).toEqual([]);
  });

  it("rejects fsPath outside the configured prefix", async () => {
    const hass = makeFakeHass();
    const ok = await deleteItem({
      hass,
      src: "/api/camera_proxy/foo.jpg", // not under /local/ or /config/www/
      config: cfg(),
      srcEntityMap: new Map(),
    });
    expect(ok).toBe(false);
    expect(hass.serviceCalls).toEqual([]);
  });

  it("respects the confirm callback when delete_confirm is true", async () => {
    const hass = makeFakeHass();
    const confirm = vi.fn(() => false);
    const ok = await deleteItem({
      hass,
      src,
      config: cfg({ delete_confirm: true }),
      srcEntityMap: new Map(),
      confirm,
    });
    expect(ok).toBe(false);
    expect(confirm).toHaveBeenCalled();
    expect(hass.serviceCalls).toEqual([]);
  });

  it("skips confirm when delete_confirm is false", async () => {
    const hass = makeFakeHass();
    const confirm = vi.fn();
    const ok = await deleteItem({
      hass,
      src,
      config: cfg({ delete_confirm: false }),
      srcEntityMap: new Map(),
      confirm,
    });
    expect(ok).toBe(true);
    expect(confirm).not.toHaveBeenCalled();
    expect(hass.serviceCalls).toHaveLength(1);
  });

  it("returns false when hass is null", async () => {
    const ok = await deleteItem({
      hass: null,
      src,
      config: cfg(),
      srcEntityMap: new Map(),
    });
    expect(ok).toBe(false);
  });
});

describe("Frigate delete path", () => {
  describe("canDeleteItem", () => {
    it("enables delete on a Frigate event when frigate_delete_service is set", () => {
      expect(
        canDeleteItem({
          src: FRIGATE_SRC,
          config: cfg({
            source_mode: "media",
            frigate_delete_service: "rest_command.delete_frigate",
          }),
          srcEntityMap: new Map(),
        })
      ).toBe(true);
    });

    it("disables delete on a Frigate event when frigate_delete_service is empty", () => {
      expect(
        canDeleteItem({
          src: FRIGATE_SRC,
          config: cfg({ source_mode: "media", frigate_delete_service: "" }),
          srcEntityMap: new Map(),
        })
      ).toBe(false);
    });

    it("works for Frigate items even in combined mode without sensor backing", () => {
      // The Frigate path is independent of the sensor-backed gate.
      expect(
        canDeleteItem({
          src: FRIGATE_SRC,
          config: cfg({
            source_mode: "combined",
            frigate_delete_service: "rest_command.delete_frigate",
          }),
          srcEntityMap: new Map(),
        })
      ).toBe(true);
    });

    it("rejects Frigate URIs with no parseable event id", () => {
      // Recordings root has no event id in the URI.
      expect(
        canDeleteItem({
          src: "media-source://frigate/frigate/recordings/2026-05-10/12",
          config: cfg({
            source_mode: "media",
            frigate_delete_service: "rest_command.delete_frigate",
          }),
          srcEntityMap: new Map(),
        })
      ).toBe(false);
    });
  });

  describe("deleteItem", () => {
    it("calls the configured rest_command with event_id and camera", async () => {
      const hass = makeFakeHass();
      const ok = await deleteItem({
        hass,
        src: FRIGATE_SRC,
        config: cfg({
          source_mode: "media",
          frigate_delete_service: "rest_command.delete_frigate",
          delete_confirm: false,
        }),
        srcEntityMap: new Map(),
      });
      expect(ok).toBe(true);
      expect(hass.serviceCalls).toHaveLength(1);
      const call = hass.serviceCalls[0]!;
      expect(call.domain).toBe("rest_command");
      expect(call.service).toBe("delete_frigate");
      expect(call.data).toEqual({
        event_id: "1778250346.47892-y8byzk",
        camera: "achtertuin",
      });
    });

    it("returns false when user cancels the confirm prompt", async () => {
      const hass = makeFakeHass();
      const confirm = vi.fn(() => false);
      const ok = await deleteItem({
        hass,
        src: FRIGATE_SRC,
        config: cfg({
          source_mode: "media",
          frigate_delete_service: "rest_command.delete_frigate",
          delete_confirm: true,
        }),
        srcEntityMap: new Map(),
        confirm,
      });
      expect(ok).toBe(false);
      expect(confirm).toHaveBeenCalled();
      expect(hass.serviceCalls).toHaveLength(0);
    });

    it("falls through to sensor path when src isn't a Frigate event", async () => {
      const hass = makeFakeHass();
      const ok = await deleteItem({
        hass,
        src: "/config/www/foo.mp4",
        config: cfg({
          source_mode: "sensor",
          delete_service: "shell_command.delete_clip",
          frigate_delete_service: "rest_command.delete_frigate",
        }),
        srcEntityMap: new Map(),
      });
      expect(ok).toBe(true);
      const call = hass.serviceCalls[0]!;
      expect(call.domain).toBe("shell_command");
      expect(call.service).toBe("delete_clip");
      expect(call.data).toHaveProperty("path");
    });
  });
});

describe("Media-source file delete", () => {
  const LOCAL = "media-source://media_source/local/cam/2026-12-13/clip%201.mp4";
  const media = (overrides: Partial<Config> = {}): Config =>
    cfg({ source_mode: "media", delete_service: "delete.file", ...overrides });

  describe("resolveDeletePath", () => {
    it("maps the `local` dir to /media with no config", () => {
      expect(resolveDeletePath({ src: LOCAL, config: media(), srcEntityMap: new Map() })).toBe(
        "/media/cam/2026-12-13/clip 1.mp4"
      );
    });

    it("maps a custom dir through media_dirs", () => {
      expect(
        resolveDeletePath({
          src: "media-source://media_source/recordings/cam/a.mp4",
          config: media({ media_dirs: { recordings: "/media/frigate/" } }),
          srcEntityMap: new Map(),
        })
      ).toBe("/media/frigate/cam/a.mp4");
    });

    it("lets media_dirs override `local`", () => {
      expect(
        resolveDeletePath({
          src: "media-source://media_source/local/a.mp4",
          config: media({ media_dirs: { local: "/share/media" } }),
          srcEntityMap: new Map(),
        })
      ).toBe("/share/media/a.mp4");
    });

    it("returns '' for an unmapped dir", () => {
      expect(
        resolveDeletePath({
          src: "media-source://media_source/recordings/a.mp4",
          config: media(),
          srcEntityMap: new Map(),
        })
      ).toBe("");
    });

    it("returns '' for integration sources (Frigate, Reolink)", () => {
      expect(
        resolveDeletePath({ src: FRIGATE_SRC, config: media(), srcEntityMap: new Map() })
      ).toBe("");
      expect(
        resolveDeletePath({
          src: "media-source://reolink/CAM|abc|main/x.mp4",
          config: media(),
          srcEntityMap: new Map(),
        })
      ).toBe("");
    });

    it("rejects `..` segments, raw or percent-encoded", () => {
      for (const src of [
        "media-source://media_source/local/../config/secrets.yaml",
        "media-source://media_source/local/%2E%2E/config/secrets.yaml",
        "media-source://media_source/local/cam/..%2F..%2Fconfig%2Fsecrets.yaml",
      ]) {
        expect(resolveDeletePath({ src, config: media(), srcEntityMap: new Map() })).toBe("");
      }
    });

    it("rejects the dir root itself", () => {
      expect(
        resolveDeletePath({
          src: "media-source://media_source/local/",
          config: media(),
          srcEntityMap: new Map(),
        })
      ).toBe("");
    });

    it("rejects `..` in sensor paths too", () => {
      expect(
        resolveDeletePath({ src: "/local/../secrets.yaml", config: cfg(), srcEntityMap: new Map() })
      ).toBe("");
    });

    it("returns '' for media-source items in sensor mode", () => {
      expect(
        resolveDeletePath({
          src: LOCAL,
          config: cfg({ source_mode: "sensor" }),
          srcEntityMap: new Map(),
        })
      ).toBe("");
    });

    it("allows media-source items in combined mode without sensor backing", () => {
      expect(
        resolveDeletePath({
          src: LOCAL,
          config: cfg({ source_mode: "combined" }),
          srcEntityMap: new Map(),
        })
      ).toBe("/media/cam/2026-12-13/clip 1.mp4");
    });
  });

  describe("canDeleteItem", () => {
    it("enables delete for a local media item when delete_service is set", () => {
      expect(canDeleteItem({ src: LOCAL, config: media(), srcEntityMap: new Map() })).toBe(true);
    });

    it("disables delete when delete_service is empty", () => {
      expect(
        canDeleteItem({
          src: LOCAL,
          config: media({ delete_service: "" }),
          srcEntityMap: new Map(),
        })
      ).toBe(false);
    });
  });

  describe("buildDeleteServiceData", () => {
    it("defaults to { path }", () => {
      expect(buildDeleteServiceData(LOCAL, "/media/a.mp4", null)).toEqual({ path: "/media/a.mp4" });
    });

    it("fills a custom template, keeping non-string values", () => {
      expect(
        buildDeleteServiceData(LOCAL, "/media/cam/2026-12-13/clip 1.mp4", {
          delete_service_data: { file: "{path}", no_warn: true, name: "{filename}" },
        })
      ).toEqual({ file: "/media/cam/2026-12-13/clip 1.mp4", no_warn: true, name: "clip 1.mp4" });
    });

    it("treats an empty template as unset", () => {
      expect(buildDeleteServiceData(LOCAL, "/media/a.mp4", { delete_service_data: {} })).toEqual({
        path: "/media/a.mp4",
      });
    });
  });

  describe("deleteItem", () => {
    it("calls delete.file with { file } for a media item", async () => {
      const hass = makeFakeHass();
      const ok = await deleteItem({
        hass,
        src: LOCAL,
        config: media({ delete_service_data: { file: "{path}" } }),
        srcEntityMap: new Map(),
      });
      expect(ok).toBe(true);
      expect(hass.serviceCalls).toEqual([
        { domain: "delete", service: "file", data: { file: "/media/cam/2026-12-13/clip 1.mp4" } },
      ]);
    });

    it("uses the template for sensor items too", async () => {
      const hass = makeFakeHass();
      const ok = await deleteItem({
        hass,
        src: "/local/clip.mp4",
        config: cfg({ delete_service: "delete.file", delete_service_data: { file: "{path}" } }),
        srcEntityMap: new Map(),
      });
      expect(ok).toBe(true);
      expect(hass.serviceCalls[0]?.data).toEqual({ file: "/config/www/clip.mp4" });
    });

    it("does not call the service for a traversal attempt", async () => {
      const hass = makeFakeHass();
      const ok = await deleteItem({
        hass,
        src: "media-source://media_source/local/%2E%2E/config/secrets.yaml",
        config: media({ delete_service_data: { file: "{path}" } }),
        srcEntityMap: new Map(),
      });
      expect(ok).toBe(false);
      expect(hass.serviceCalls).toEqual([]);
    });
  });
});
