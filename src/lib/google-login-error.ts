/**
 * Googleログインに失敗したとき、URLの?error=につく理由を、表示する文に変える。
 * URLはだれでも書き換えられるので、中の文字をそのまま返さない
 */
export function getGoogleLoginErrorMessage(
  error: string | string[] | undefined,
): string | undefined {
  // access_denied：Googleの画面で本人がやめたとき。案内はいらない
  if (!error || error === "access_denied") return undefined;

  if (error === "account_not_linked") {
    return "このメールはパスワードで登録済みです。メールアドレスとパスワードでログインしてください";
  }
  return "Googleでログインできませんでした。時間をおいてもう一度お試しください";
}
