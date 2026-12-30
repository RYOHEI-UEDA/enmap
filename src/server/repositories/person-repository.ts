import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/server/db";

/** peopleに1行保存する */
export function createPerson(data: Prisma.PersonUncheckedCreateInput) {
  return prisma.person.create({ data });
}
