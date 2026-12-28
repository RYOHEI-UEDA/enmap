import { createAuthClient } from "better-auth/react";

// 画面からBetter AuthのAPI（/api/auth/...）を呼ぶための道具
export const authClient = createAuthClient();
