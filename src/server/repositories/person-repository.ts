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
  groups: { select: { groupId: true } },
} satisfies Prisma.PersonSelect;

type PersonRow = Prisma.PersonGetPayload<{ select: typeof personSelect }>;

/** 所属の行を、グループの番号の一覧（groupIds）に変える */
function toPerson({ groups, ...person }: PersonRow) {
  return { ...person, groupIds: groups.map(({ groupId }) => groupId) };
}

/** 人と、その人の所属をまとめて保存する。片方だけが保存されることはない */
export async function createPerson(
  data: Prisma.PersonUncheckedCreateInput,
  groupIds: string[] = [],
) {
  const person = await prisma.person.create({
    data: {
      ...data,
      groups: { create: groupIds.map((groupId) => ({ groupId })) },
    },
    select: personSelect,
  });
  return toPerson(person);
}

/** その利用者が持ち主の人だけを、登録した順に取り出す。削除した人は含めない */
export async function findPeopleByUserId(userId: string) {
  const people = await prisma.person.findMany({
    where: { userId, deletedAt: null },
    select: personSelect,
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
  });
  return people.map(toPerson);
}

/** 番号と持ち主の両方が合う人を1人探す。削除した人は含めない。いなければnull */
export async function findPersonById(id: string, userId: string) {
  const person = await prisma.person.findFirst({
    where: { id, userId, deletedAt: null },
    select: personSelect,
  });
  return person && toPerson(person);
}

/**
 * 番号と持ち主の両方が合う人の、渡された項目だけを書き換える。
 * groupIdsを渡すと所属を入れ替え、渡さなければ所属は変えない
 */
export async function updatePersonById(
  id: string,
  userId: string,
  data: Prisma.PersonUpdateInput,
  groupIds?: string[],
) {
  const person = await prisma.person.update({
    where: { id, userId, deletedAt: null },
    data: {
      ...data,
      groups: groupIds && {
        deleteMany: {},
        create: groupIds.map((groupId) => ({ groupId })),
      },
    },
    select: personSelect,
  });
  return toPerson(person);
}
