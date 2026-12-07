import { describe, expect, it } from "vitest";
import { richTextToPlainText } from "./rich-text";

describe("richTextToPlainText", () => {
  it("gives the text the reader sees: entities decoded, tags gone, blocks apart", () => {
    expect(richTextToPlainText("<p>Tea &amp; Coffee, 5 &lt; 6</p><p>Fresh <b>daily</b></p>")).toBe(
      "Tea & Coffee, 5 < 6 Fresh daily",
    );
  });

  it("keeps the words of a nested list apart", () => {
    expect(richTextToPlainText("<ul><li>Sizes<ul><li>S</li><li>M</li></ul></li><li>Colors</li></ul>")).toBe(
      "Sizes S M Colors",
    );
  });

  it("reads old plain text as it is", () => {
    expect(richTextToPlainText("Tea & Coffee")).toBe("Tea & Coffee");
  });

  it("never lets a script through", () => {
    expect(richTextToPlainText("<p>Hi</p><script>alert(1)</script>")).toBe("Hi");
  });

  it("cuts long text with an ellipsis, and leaves short text alone", () => {
    expect(richTextToPlainText("<p>abcdefghij</p>", 5)).toBe("abcd…");
    expect(richTextToPlainText("<p>abc</p>", 5)).toBe("abc");
  });

  it("is empty for nothing", () => {
    expect(richTextToPlainText(null)).toBe("");
    expect(richTextToPlainText("<p></p>")).toBe("");
  });
});
