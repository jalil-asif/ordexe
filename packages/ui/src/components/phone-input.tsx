"use client";

import * as React from "react";
import PhoneNumberInput from "react-phone-number-input/mobile";
import { toE164 } from "@ordexe/shared/lib/phone";

import { Input } from "./input";

interface PhoneInputProps
  extends Omit<
    React.ComponentProps<"input">,
    "value" | "onChange" | "type" | "ref"
  > {
  /** The number with its country code, e.g. +8801712345678. */
  value?: string | null;
  /** The number with its country code, or "" when cleared. */
  onChange: (phone: string) => void;
}

/**
 * A Bangladeshi mobile number, the only kind EPS takes: a fixed +880, then
 * the number (+880 1712-345678). It stops at the number's length and gives
 * it with its country code.
 */
export function PhoneInput({ value, onChange, ...props }: PhoneInputProps) {
  return (
    <PhoneNumberInput
      {...props}
      value={value || undefined}
      onChange={(phone) => onChange(phone ?? "")}
      // A pasted +880 1712-345678 would get a second +880 after the fixed one.
      onPaste={(event: React.ClipboardEvent<HTMLInputElement>) => {
        const phone = toE164(event.clipboardData.getData("text"));
        if (!phone) return;
        event.preventDefault();
        onChange(phone);
      }}
      defaultCountry="BD"
      international
      countryCallingCodeEditable={false}
      limitMaxLength
      countrySelectComponent={NoCountrySelect}
      inputComponent={Input}
    />
  );
}

const NoCountrySelect = () => null;
