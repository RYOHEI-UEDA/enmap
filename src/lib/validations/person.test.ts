import { describe, expect, it } from "vitest";

import {
  createPersonSchema,
  updatePersonSchema,
} from "@/lib/validations/person";

describe("createPersonSchema", () => {
  const valid = {
    name: "サンプル",
    lastMetOn: "2026-12-31",
    lastMetPrecision: "DAY",
  };

  it("お気に入りとグループを送らなければ、falseと空にする", () => {
    expect(createPersonSchema.parse(valid)).toEqual({
      ...valid,
      isFavorite: false,
      groupIds: [],
    });
  });

  it("同じグループの番号は、1つにまとめる", () => {
    const input = { ...valid, groupIds: ["a", "b", "a"] };
    expect(createPersonSchema.parse(input).groupIds).toEqual(["a", "b"]);
  });

  it("決まりにない項目は取り除く", () => {
    const result = createPersonSchema.parse({
      ...valid,
      userId: "other",
      isSelf: true,
    });

    expect(result).not.toHaveProperty("userId");
    expect(result).not.toHaveProperty("isSelf");
  });

  it.each([
    ["空白だけの名前", { name: " " }],
    ["51文字の名前", { name: "あ".repeat(51) }],
    ["空の日付", { lastMetOn: "" }],
    ["実際にない日付", { lastMetOn: "2026-02-30" }],
    ["決まりにない正確さ", { lastMetPrecision: "WEEK" }],
    ["文字のお気に入り", { isFavorite: "true" }],
    ["一覧でないグループ", { groupIds: "a" }],
  ])("%sは断る", (_label, change) => {
    expect(createPersonSchema.safeParse({ ...valid, ...change }).success).toBe(
      false,
    );
  });
});

describe("updatePersonSchema", () => {
  it("送られた項目だけを残し、お気に入りやグループを勝手に足さない", () => {
    expect(updatePersonSchema.parse({ name: "新しい名前" })).toEqual({
      name: "新しい名前",
    });
  });

  it.each([
    ["お気に入りだけ", { isFavorite: true }],
    ["空のグループ", { groupIds: [] }],
    ["日付と正確さ", { lastMetOn: "2026-12-01", lastMetPrecision: "MONTH" }],
  ])("%sは通る", (_label, input) => {
    expect(updatePersonSchema.safeParse(input).success).toBe(true);
  });

  it.each([
    ["空の入力", {}],
    ["決まりにない項目だけ", { userId: "other" }],
    ["日付だけ", { lastMetOn: "2026-12-01" }],
    ["正確さだけ", { lastMetPrecision: "DAY" }],
    ["空の名前", { name: "" }],
  ])("%sは断る", (_label, input) => {
    expect(updatePersonSchema.safeParse(input).success).toBe(false);
  });
});
