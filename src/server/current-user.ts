import { auth } from "@/server/auth";

/** Cookieから、ログイン中の利用者を調べる。ログインしていなければnull */
export async function getCurrentUser(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  return session?.user ?? null;
}
