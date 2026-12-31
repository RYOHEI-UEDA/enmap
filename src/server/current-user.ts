import { auth } from "@/server/auth";

/**
 * Cookieから、ログイン中の利用者を調べる。ログインしていなければnull。
 * 画面から呼ぶときは、Cookieを書けないのでdisableRefreshをtrueにし、期限を延ばさない
 */
export async function getCurrentUser(
  headers: Headers,
  { disableRefresh = false } = {},
) {
  const session = await auth.api.getSession({
    headers,
    query: { disableRefresh },
  });
  return session?.user ?? null;
}
