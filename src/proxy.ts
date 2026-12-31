import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

/** ログインしていなくても開ける画面 */
const PUBLIC_PATHS = ["/login", "/signup", "/welcome"];

/**
 * ログインのCookieがない人を、画面を作る前にログイン画面へ送る。
 * Cookieが本物かどうかは、(app)/layout.tsxとAPIで確かめる
 */
export function proxy(request: NextRequest) {
  const isPublic = PUBLIC_PATHS.includes(request.nextUrl.pathname);
  if (isPublic || getSessionCookie(request)) return NextResponse.next();

  return NextResponse.redirect(new URL("/login", request.url));
}

// APIと、CSSや画像などのファイルでは動かさない
export const config = {
  matcher: ["/((?!api/|_next/|.*\\..*).*)"],
};
