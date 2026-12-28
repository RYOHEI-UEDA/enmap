import { toNextJsHandler } from "better-auth/next-js";

import { auth } from "@/server/auth";

// /api/auth/で始まる通信（登録・ログイン・ログアウトなど）を、まとめてBetter Authに渡す
export const { GET, POST } = toNextJsHandler(auth);
