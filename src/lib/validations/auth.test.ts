import { describe, expect, it } from "vitest";

import { userNameSchema } from "@/lib/validations/auth";

describe("userNameSchema", () => {
  it("1文字と50文字は通る", () => {
    expect(userNameSchema.safeParse("あ").success).toBe(true);
    expect(userNameSchema.safeParse("あ".repeat(50)).success).toBe(true);
  });

  it("前後の空白を除く", () => {
    expect(userNameSchema.parse("  サンプル　")).toBe("サンプル");
  });

  it.each([
    ["空文字", ""],
    ["半角の空白だけ", "   "],
    ["全角の空白だけ", "　　"],
    ["51文字", "あ".repeat(51)],
    ["値がない", undefined],
  ])("%sは断る", (_label, value) => {
    expect(userNameSchema.safeParse(value).success).toBe(false);
  });
});
