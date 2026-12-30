import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";

import { userNameSchema } from "@/lib/validations/auth";
import { prisma } from "@/server/db";
import { createSelf } from "@/server/services/person-service";

const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

/** Googleログインの設定があるか。ない環境ではボタンを出さない */
export const isGoogleEnabled = !!googleClientId && !!googleClientSecret;

// Better Authは空の名前も受け付けるので、登録と変更の前に自分たちの決まりで調べる
const checkUserName = createAuthMiddleware(async (ctx) => {
  const isSignUp = ctx.path === "/sign-up/email";
  // 名前を変えない更新では調べない
  const isNameUpdate =
    ctx.path === "/update-user" && ctx.body?.name !== undefined;
  if (!isSignUp && !isNameUpdate) return;

  const result = userNameSchema.safeParse(ctx.body?.name);
  if (!result.success) {
    throw new APIError("BAD_REQUEST", {
      code: "INVALID_NAME",
      message: result.error.issues[0].message,
    });
  }

  // 前後の空白を除いた名前に置き換えて、続きの処理に渡す
  return { context: { ...ctx, body: { ...ctx.body, name: result.data } } };
});

// 秘密の値とURLは、.envのBETTER_AUTH_SECRETとBETTER_AUTH_URLから自動で読まれる
export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "mysql", transaction: true }),
  emailAndPassword: { enabled: true },
  socialProviders:
    googleClientId && googleClientSecret
      ? {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
          },
        }
      : {},
  // 同じメールの利用者がいても、Googleログインを自動でつなげない
  account: { accountLinking: { disableImplicitLinking: true } },
  hooks: { before: checkUserName },
  // メールでもGoogleでも、利用者が作られた直後に「自分」を人として登録する
  databaseHooks: {
    user: { create: { after: (user) => createSelf(user.id) } },
  },
  // APIでログインを確かめたとき、延びた期限をブラウザのCookieにも渡す。
  // ほかのプラグインを足すときも、いちばん最後に置く
  plugins: [nextCookies()],
});
