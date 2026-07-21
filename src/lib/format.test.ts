import { describe, expect, it } from "vitest";
import { parseMoneyVndInput } from "./format";

describe("parseMoneyVndInput", () => {
  it("parses plain and formatted VND amounts", () => {
    expect(parseMoneyVndInput("1250000")).toBe(1_250_000);
    expect(parseMoneyVndInput("1.250.000")).toBe(1_250_000);
    expect(parseMoneyVndInput("1,250,000")).toBe(1_250_000);
  });

  it("accepts zero", () => {
    expect(parseMoneyVndInput("0")).toBe(0);
  });

  it("rejects empty, negative, and non-numeric values", () => {
    expect(parseMoneyVndInput("")).toBeNull();
    expect(parseMoneyVndInput("-1")).toBeNull();
    expect(parseMoneyVndInput("abc")).toBeNull();
  });
});
