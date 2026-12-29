import { describe, expect, it } from "vitest";

import { getGoogleLoginErrorMessage } from "@/lib/google-login-error";

describe("getGoogleLoginErrorMessage", () => {
  it.each([
    ["失敗していない", undefined],
    ["Googleの画面で本人がやめた", "access_denied"],
  ])("%sときは何も出さない", (_label, error) => {
    expect(getGoogleLoginErrorMessage(error)).toBeUndefined();
  });

  it("パスワードで登録済みのときは、そのことを案内する", () => {
    expect(getGoogleLoginErrorMessage("account_not_linked")).toContain(
      "パスワードで登録済みです",
    );
  });

  it.each([
    ["知らない理由", "<b>unknown</b>"],
    ["理由が2つ以上", ["account_not_linked", "unknown"]],
  ])("%sのときは決まった文を出し、URLの文字を出さない", (_label, error) => {
    expect(getGoogleLoginErrorMessage(error)).toBe(
      "Googleでログインできませんでした。時間をおいてもう一度お試しください",
    );
  });
});
