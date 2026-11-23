import { describe, expect, it } from "vitest";
import { linkEmbed, linkHost } from "./link-preview";

describe("linkEmbed", () => {
  it.each([
    ["https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=42", "https://www.youtube.com/embed/dQw4w9WgXcQ", false],
    ["https://youtu.be/dQw4w9WgXcQ?si=abc", "https://www.youtube.com/embed/dQw4w9WgXcQ", false],
    ["https://m.youtube.com/shorts/abc_DEF-123", "https://www.youtube.com/embed/abc_DEF-123", true],
    ["https://vimeo.com/76979871", "https://player.vimeo.com/video/76979871", false],
    ["https://www.tiktok.com/@shop/video/7301234567890123456", "https://www.tiktok.com/embed/v2/7301234567890123456", true],
    ["https://www.instagram.com/reel/C1a2B3c4D5e/", "https://www.instagram.com/reel/C1a2B3c4D5e/embed", true],
  ])("embeds %s", (link, src, portrait) => {
    expect(linkEmbed(link)).toEqual({ src, portrait });
  });

  it.each([
    "https://example.com/watch?v=abc",
    "https://www.youtube.com/@channel",
    "https://vm.tiktok.com/ZMabc/",
    "https://maps.app.goo.gl/AbC123",
    "https://www.google.com/maps/dir/Gulshan/Banani",
    "https://www.google.com/search?q=dhaka",
    "https://www.youtube.com/watch?v=<script>",
    "javascript:alert(1)",
    "not a url",
  ])("leaves %s as a plain link", (link) => {
    expect(linkEmbed(link)).toBeNull();
  });
});

describe("linkEmbed for Google Maps", () => {
  it.each([
    [
      "https://www.google.com/maps/place/Dhaka+University/@23.7340,90.3929,17z/data=!3m1!4b1",
      "https://www.google.com/maps?q=Dhaka+University&output=embed&z=17",
    ],
    [
      "https://www.google.com/maps/@23.8103,90.4125,15.5z",
      "https://www.google.com/maps?q=23.8103%2C90.4125&output=embed&z=16",
    ],
    [
      "https://maps.google.com/?q=Bashundhara+City",
      "https://www.google.com/maps?q=Bashundhara+City&output=embed",
    ],
    [
      "https://www.google.com/maps/search/?api=1&query=Gulshan%202",
      "https://www.google.com/maps?q=Gulshan+2&output=embed",
    ],
    [
      "https://www.google.com/maps/embed?pb=!1m18!1m12",
      "https://www.google.com/maps/embed?pb=!1m18!1m12",
    ],
  ])("embeds %s", (link, src) => {
    expect(linkEmbed(link)).toEqual({ src, portrait: false });
  });
});

describe("linkHost", () => {
  it("shows the host without www", () => {
    expect(linkHost("https://www.example.com/a?b=1")).toBe("example.com");
  });
});
