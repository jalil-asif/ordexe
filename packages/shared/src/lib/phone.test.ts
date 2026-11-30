import { describe, expect, it } from "vitest";
import { isValidPhone, phoneProblem, toE164 } from "./phone";

describe("phone", () => {
  it("takes a Bangladeshi mobile with its country code, as the API does", () => {
    expect(isValidPhone("+8801712345678")).toBe(true);
    expect(phoneProblem("01712345678")).toContain("country code");
    expect(phoneProblem("+8801212345678")).toContain("Bangladeshi mobile");
    expect(phoneProblem("+88001712345678")).toContain("Bangladeshi mobile");
    expect(phoneProblem("+88012")).toContain("Bangladeshi mobile");
    expect(phoneProblem("+442079460958")).toContain("not supported yet");
  });

  it.each(["01712345678", "+880 01712-345678", "8801712345678", "1712345678"])(
    "converts %s to +8801712345678",
    (raw) => expect(toE164(raw)).toBe("+8801712345678"),
  );

});
