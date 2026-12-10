import { describe, expect, it } from "vitest";
import { sanitizeRichText } from "./rich-text-sanitize";

describe("sanitizeRichText", () => {
  it("keeps what the editor produces", () => {
    const html = '<h2>Care</h2><p>Wash <strong>cold</strong> and <em>dry</em> flat.</p><ul><li>Cotton</li></ul><p><a href="https://example.com" target="_blank" rel="noopener">Guide</a></p>';
    expect(sanitizeRichText(html)).toBe(html);
  });

  it("drops a script with everything inside it", () => {
    expect(sanitizeRichText("<p>Hi</p><script>alert(1)</script>")).toBe("<p>Hi</p>");
  });

  it("drops event handlers and styles, keeps the tag", () => {
    expect(sanitizeRichText('<p onclick="steal()" style="color:red">Hi</p>')).toBe("<p>Hi</p>");
  });

  it("drops links that run code", () => {
    expect(sanitizeRichText('<a href="javascript:alert(1)">x</a>')).toBe("<a>x</a>");
    expect(sanitizeRichText('<a href=" JaVaScRiPt:alert(1)">x</a>')).toBe("<a>x</a>");
    expect(sanitizeRichText('<a href="data:text/html;base64,PHNjcmlwdD4=">x</a>')).toBe("<a>x</a>");
  });

  it("removes tags the editor cannot make but keeps their words", () => {
    expect(sanitizeRichText('<div>Hi <img src="x" onerror="steal()"> there <iframe src="https://evil.example"></iframe></div>')).toBe(
      "Hi  there ",
    );
  });

  it("turns old plain text into escaped paragraphs", () => {
    expect(sanitizeRichText("Tea & Coffee\n5 < 6")).toBe("<p>Tea &amp; Coffee</p><p>5 &lt; 6</p>");
  });

  it("is empty for nothing", () => {
    expect(sanitizeRichText(null)).toBe("");
    expect(sanitizeRichText("")).toBe("");
  });
});
