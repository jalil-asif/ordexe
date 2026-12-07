import { beforeEach, describe, expect, it, vi } from "vitest";

const post = vi.fn();
vi.mock("@ordexe/shared/lib/https", () => ({ api: { post: (...args: unknown[]) => post(...args) } }));

import { uploadImage } from "./media.service";

const image = (bytes: number) => new File([new Uint8Array(bytes)], "my photo.png", { type: "image/png" });

describe("uploadImage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    post.mockResolvedValue({ uploadUrl: "https://r2/put", publicUrl: "https://cdn/a.png", key: "k" });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true }));
  });

  it("refuses a file over its folder's limit before asking the API for anything", async () => {
    await expect(uploadImage("store-id", image(100 * 1024 + 1), "favicon")).rejects.toThrow("Upload an image under 100KB");
    expect(post).not.toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("sends a file at the limit with its folder and size, then puts it to storage", async () => {
    const url = await uploadImage("store-id", image(100 * 1024), "favicon");

    expect(post).toHaveBeenCalledWith("/stores/store-id/media/upload-url", {
      fileName: "my_photo.png",
      contentType: "image/png",
      fileSize: 100 * 1024,
      folder: "favicon",
    });
    expect(fetch).toHaveBeenCalledWith("https://r2/put", expect.objectContaining({ method: "PUT" }));
    expect(url).toBe("https://cdn/a.png");
  });
});
