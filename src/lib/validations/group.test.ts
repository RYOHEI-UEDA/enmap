import { describe, expect, it } from "vitest";

import { createGroupSchema, updateGroupSchema } from "@/lib/validations/group";

describe("createGroupSchema", () => {
  const valid = { name: "家族", color: "PINK" };

  it("前後の空白と、決まりにない項目を取り除く", () => {
    expect(
      createGroupSchema.parse({ ...valid, name: " 家族 ", userId: "other" }),
    ).toEqual(valid);
  });

  it("30文字の名前は通る", () => {
    const input = { ...valid, name: "あ".repeat(30) };
    expect(createGroupSchema.safeParse(input).success).toBe(true);
  });

  it.each([
    ["空白だけの名前", { name: " " }],
    ["31文字の名前", { name: "あ".repeat(31) }],
    ["決まりにない色", { color: "RED" }],
    ["色なし", { color: undefined }],
  ])("%sは断る", (_label, change) => {
    expect(createGroupSchema.safeParse({ ...valid, ...change }).success).toBe(
      false,
    );
  });
});

describe("updateGroupSchema", () => {
  it.each([
    ["名前だけ", { name: "友人" }],
    ["色だけ", { color: "BLUE" }],
  ])("%sは通り、ほかの項目を足さない", (_label, input) => {
    expect(updateGroupSchema.parse(input)).toEqual(input);
  });

  it.each([
    ["空の入力", {}],
    ["決まりにない項目だけ", { userId: "other" }],
    ["空の名前", { name: "" }],
  ])("%sは断る", (_label, input) => {
    expect(updateGroupSchema.safeParse(input).success).toBe(false);
  });
});
