import { describe, expect, it } from "vitest";
import { whatsAppLink } from "./whatsapp";

describe("whatsAppLink", () => {
  it.each(["01719836117", "+8801719836117", "+88001719836117", "+880 1719-836117"])(
    "links the Bangladeshi number %s with its 88 country code",
    (phone) => expect(whatsAppLink(phone)).toBe("https://wa.me/8801719836117"),
  );

  it("keeps other countries' numbers as they are", () => {
    expect(whatsAppLink("+44 20 7946 0958")).toBe("https://wa.me/442079460958");
  });

  it("adds the text", () => {
    expect(whatsAppLink("01719836117", "Hi & bye")).toBe(
      "https://wa.me/8801719836117?text=Hi%20%26%20bye",
    );
  });
});
