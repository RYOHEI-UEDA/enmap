import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/server/db";

/** 画面に返してよい項目。持ち主の番号は含めない */
const groupSelect = {
  id: true,
  name: true,
  color: true,
} satisfies Prisma.GroupSelect;

/** groupsに1行保存する */
export function createGroup(data: Prisma.GroupUncheckedCreateInput) {
  return prisma.group.create({ data, select: groupSelect });
}

/** その利用者が持ち主のグループだけを、登録した順に取り出す */
export function findGroupsByUserId(userId: string) {
  return prisma.group.findMany({
    where: { userId },
    select: groupSelect,
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
  });
}

/** 番号と持ち主の両方が合うグループを1つ探す。なければnull */
export function findGroupById(id: string, userId: string) {
  return prisma.group.findFirst({
    where: { id, userId },
    select: groupSelect,
  });
}

/** 渡された番号のうち、その利用者が持ち主のグループの数を数える */
export function countGroupsByIds(ids: string[], userId: string) {
  return prisma.group.count({ where: { id: { in: ids }, userId } });
}

/** 番号と持ち主の両方が合うグループの、渡された項目だけを書き換える */
export function updateGroupById(
  id: string,
  userId: string,
  data: Prisma.GroupUpdateInput,
) {
  return prisma.group.update({
    where: { id, userId },
    data,
    select: groupSelect,
  });
}

/** 番号と持ち主の両方が合うグループの行を消す（物理削除） */
export function deleteGroupById(id: string, userId: string) {
  return prisma.group.delete({
    where: { id, userId },
    select: groupSelect,
  });
}
