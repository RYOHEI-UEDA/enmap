import { prisma } from "@/server/db";

/** 利用者を1人探す。いなければエラーにする */
export function getUserById(id: string) {
  return prisma.user.findUniqueOrThrow({ where: { id } });
}
