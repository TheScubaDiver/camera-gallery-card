// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

// The editor's file-delete service picker: `delete.file` is offered when the
// integration is installed, works in media mode, and picking it fills in the
// `{ file: "{path}" }` payload that service needs.

beforeAll(async () => {
  vi.stubGlobal("__VERSION__", "test-local");
  vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => setTimeout(() => cb(0), 0));
  await import("../index.js");
});

afterEach(() => {
  vi.restoreAllMocks();
});

function makeEditor(extra: Record<string, unknown> = {}) {
  const ed: any = document.createElement("camera-gallery-card-editor");
  document.body.append(ed);
  ed.hass = {
    states: {},
    services: {
      shell_command: { gallery_delete: {} },
      delete: { file: {}, files_in_folder: {} },
    },
    themes: {},
    config: { components: [] },
    locale: { language: "en" },
  };
  ed.setConfig({
    type: "custom:camera-gallery-card",
    source_mode: "media",
    media_sources: ["media-source://media_source/local/cam"],
    ...extra,
  });
  ed._activeTab = "advanced";
  ed._v2OpenSections.set("advanced.delete", true);
  ed._render();
  return ed;
}

function pick(ed: any, value: string) {
  const sel = ed.shadowRoot.getElementById("delservice") as HTMLSelectElement;
  sel.value = value;
  sel.dispatchEvent(new Event("change"));
}

describe("editor file-delete service", () => {
  it("offers delete.file next to shell_command services, enabled in media mode", () => {
    const ed = makeEditor();
    const sel = ed.shadowRoot.getElementById("delservice") as HTMLSelectElement;
    expect(sel.disabled).toBe(false);
    const values = Array.from(sel.options).map((o) => o.value);
    expect(values).toContain("delete.file");
    expect(values).toContain("shell_command.gallery_delete");
    ed.remove();
  });

  it("fills in { file: '{path}' } when delete.file is picked", () => {
    const ed = makeEditor();
    pick(ed, "delete.file");
    expect(ed._config.delete_service).toBe("delete.file");
    expect(ed._config.delete_service_data).toEqual({ file: "{path}" });
    ed.remove();
  });

  it("removes the filled-in payload when switching to another service", () => {
    const ed = makeEditor({
      delete_service: "delete.file",
      delete_service_data: { file: "{path}" },
    });
    pick(ed, "shell_command.gallery_delete");
    expect(ed._config.delete_service).toBe("shell_command.gallery_delete");
    expect(ed._config.delete_service_data).toBeUndefined();
    ed.remove();
  });

  it("removes the filled-in payload when the service is cleared", () => {
    const ed = makeEditor({
      delete_service: "delete.file",
      delete_service_data: { file: "{path}" },
    });
    pick(ed, "");
    expect(ed._config.delete_service).toBeUndefined();
    expect(ed._config.delete_service_data).toBeUndefined();
    ed.remove();
  });

  it("never overwrites a payload the user wrote", () => {
    const own = { file: "{path}", no_warn: true };
    const ed = makeEditor({
      delete_service: "shell_command.gallery_delete",
      delete_service_data: own,
    });
    pick(ed, "delete.file");
    expect(ed._config.delete_service_data).toEqual(own);
    pick(ed, "shell_command.gallery_delete");
    expect(ed._config.delete_service_data).toEqual(own);
    ed.remove();
  });
});
