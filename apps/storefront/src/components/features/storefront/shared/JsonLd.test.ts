import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { breadcrumbs, JsonLd } from "./JsonLd";

describe("JsonLd", () => {
  it("cannot be closed early by a name a store owner typed", () => {
    const html = renderToStaticMarkup(createElement(JsonLd, { data: { name: "</script><script>alert(1)</script>" } }));

    expect(html.match(/<\/script>/g)).toHaveLength(1);
    expect(html).not.toContain("<script>alert");
    // The escaped text still reads back as the name.
    const json = html.replace(/^<script[^>]*>/, "").replace(/<\/script>$/, "");
    expect(JSON.parse(json).name).toBe("</script><script>alert(1)</script>");
  });
});

describe("breadcrumbs", () => {
  it("numbers the trail from 1, home first", () => {
    expect(
      breadcrumbs([
        { name: "Home", url: "https://shapla.ordexe.app/" },
        { name: "Blue Shirt", url: "https://shapla.ordexe.app/products/blue-shirt" },
      ]),
    ).toEqual({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://shapla.ordexe.app/" },
        { "@type": "ListItem", position: 2, name: "Blue Shirt", item: "https://shapla.ordexe.app/products/blue-shirt" },
      ],
    });
  });
});
