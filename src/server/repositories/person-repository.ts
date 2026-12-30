import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/server/db";

/** peopleに1行保存する */
export function createPerson(data: Prisma.PersonUncheckedCreateInput) {
  return prisma.person.create({ data });
}

/** その利用者が持ち主の人だけを、登録した順に取り出す。削除した人は含めない */
export function findPeopleByUserId(userId: string) {
  return prisma.person.findMany({
    where: { userId, deletedAt: null },
    select: {
      id: true,
      name: true,
      lastMetOn: true,
      lastMetPrecision: true,
      isFavorite: true,
      isSelf: true,
    },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
  });
}
