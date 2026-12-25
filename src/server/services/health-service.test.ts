import { describe, expect, it } from "vitest";

import { checkHealth } from "@/server/services/health-service";

describe("checkHealth", () => {
  it("statusがokのオブジェクトを返す", () => {
    expect(checkHealth()).toEqual({ status: "ok" });
  });
});
