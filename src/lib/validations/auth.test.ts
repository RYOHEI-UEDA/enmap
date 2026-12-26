import { describe, expect, it } from "vitest";

import {
  signInSchema,
  signUpSchema,
  userNameSchema,
} from "@/lib/validations/auth";

describe("signUpSchema", () => {
  const valid = {
    name: "サンプル",
    email: "sample@example.com",
    password: "a".repeat(8),
  };

  it.each([
    ["8文字のパスワード", {}],
    ["128文字のパスワード", { password: "a".repeat(128) }],
    ["前後に空白があるメール", { email: " sample@example.com " }],
  ])("%sは通る", (_label, change) => {
    expect(signUpSchema.safeParse({ ...valid, ...change }).success).toBe(true);
  });

  it.each([
    ["7文字のパスワード", { password: "a".repeat(7) }],
    ["129文字のパスワード", { password: "a".repeat(129) }],
    ["空のメール", { email: "" }],
    ["@がないメール", { email: "sample.example.com" }],
  ])("%sは断る", (_label, change) => {
    expect(signUpSchema.safeParse({ ...valid, ...change }).success).toBe(false);
  });
});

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

describe("signInSchema", () => {
  it("短いパスワードでも、空でなければ通る", () => {
    const input = { email: "sample@example.com", password: "a" };
    expect(signInSchema.safeParse(input).success).toBe(true);
  });

  it.each([
    ["空のパスワード", { email: "sample@example.com", password: "" }],
    ["形が正しくないメール", { email: "sample", password: "a" }],
  ])("%sは断る", (_label, input) => {
    expect(signInSchema.safeParse(input).success).toBe(false);
  });
});
