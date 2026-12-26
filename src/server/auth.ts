import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";

import { prisma } from "@/server/db";

// 秘密の値とURLは、.envのBETTER_AUTH_SECRETとBETTER_AUTH_URLから自動で読まれる
export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "mysql", transaction: true }),
  emailAndPassword: { enabled: true },
});
