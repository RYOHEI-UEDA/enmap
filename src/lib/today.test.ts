import { describe, expect, it } from "vitest";

import { getToday } from "@/lib/today";

describe("getToday", () => {
  it.each([
    [
      "日本はUTCより先に次の日になる",
      "Asia/Tokyo",
      "2026-01-01T20:00:00Z",
      "2026-01-02",
    ],
    ["UTCではまだ同じ日", "UTC", "2026-01-01T20:00:00Z", "2026-01-01"],
    ["日本の23:59:59", "Asia/Tokyo", "2026-01-01T14:59:59Z", "2026-01-01"],
    ["日本の0:00ちょうど", "Asia/Tokyo", "2026-01-01T15:00:00Z", "2026-01-02"],
    [
      "ニューヨークではまだ前の年",
      "America/New_York",
      "2026-01-01T03:00:00Z",
      "2025-12-31",
    ],
  ])("%s", (_label, timeZone, now, expected) => {
    expect(getToday(timeZone, new Date(now))).toBe(expected);
  });
});
