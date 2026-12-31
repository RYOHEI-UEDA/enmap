import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/server/db";

/** 画面に返してよい項目。持ち主の番号や削除した日時は含めない */
const personSelect = {
  id: true,
  name: true,
  lastMetOn: true,
  lastMetPrecision: true,
  isFavorite: true,
  isSelf: true,
} satisfies Prisma.PersonSelect;

/** peopleに1行保存する */
export function createPerson(data: Prisma.PersonUncheckedCreateInput) {
  return prisma.person.create({ data, select: personSelect });
}

/** その利用者が持ち主の人だけを、登録した順に取り出す。削除した人は含めない */
export function findPeopleByUserId(userId: string) {
  return prisma.person.findMany({
    where: { userId, deletedAt: null },
    select: personSelect,
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
  });
}

/** 番号と持ち主の両方が合う人を1人探す。削除した人は含めない。いなければnull */
export function findPersonById(id: string, userId: string) {
  return prisma.person.findFirst({
    where: { id, userId, deletedAt: null },
    select: personSelect,
  });
}

/** 番号と持ち主の両方が合う人の、渡された項目だけを書き換える */
export function updatePersonById(
  id: string,
  userId: string,
  data: Prisma.PersonUpdateInput,
) {
  return prisma.person.update({
    where: { id, userId, deletedAt: null },
    data,
    select: personSelect,
  });
}
