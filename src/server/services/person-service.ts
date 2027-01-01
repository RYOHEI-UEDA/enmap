import { getToday } from "@/lib/today";
import type {
  CreatePersonInput,
  UpdatePersonInput,
} from "@/lib/validations/person";
import { countGroupsByIds } from "@/server/repositories/group-repository";
import {
  createPerson,
  findPeopleByUserId,
  findPersonById,
  updatePersonById,
} from "@/server/repositories/person-repository";
import { getUserById } from "@/server/repositories/user-repository";

/** 利用者自身を、相関図の「自分」として登録する */
export async function createSelf(userId: string): Promise<void> {
  const user = await getUserById(userId);

  await createPerson({
    userId: user.id,
    name: user.name,
    // 自分に「会った日」はないので、登録した日を入れておく（計算には使わない）
    lastMetOn: new Date(getToday(user.timezone)),
    isSelf: true,
  });
}

/** その利用者が登録した人の一覧（自分も含む） */
export function listPeople(userId: string) {
  return findPeopleByUserId(userId);
}

/** すべてがその利用者のグループか。他人のものや、ないものが混ざっていればfalse */
async function ownsAllGroups(userId: string, groupIds: string[]) {
  if (groupIds.length === 0) return true;
  return (await countGroupsByIds(groupIds, userId)) === groupIds.length;
}

/** その利用者を持ち主として、人を1人登録する。グループが正しくなければnull */
export async function addPerson(userId: string, input: CreatePersonInput) {
  const { groupIds, ...fields } = input;
  if (!(await ownsAllGroups(userId, groupIds))) return null;

  return createPerson(
    { ...fields, userId, lastMetOn: new Date(fields.lastMetOn) },
    groupIds,
  );
}

/** その利用者の人を1人編集する。「自分」は名前だけ変えられる */
export async function updatePerson(
  userId: string,
  id: string,
  input: UpdatePersonInput,
) {
  const person = await findPersonById(id, userId);
  if (!person) return { status: "notFound" } as const;

  const hasOtherThanName = Object.keys(input).some((key) => key !== "name");
  if (person.isSelf && hasOtherThanName) {
    return { status: "selfNameOnly" } as const;
  }

  const { groupIds, ...fields } = input;
  if (groupIds && !(await ownsAllGroups(userId, groupIds))) {
    return { status: "invalidGroup" } as const;
  }

  const updated = await updatePersonById(
    id,
    userId,
    {
      ...fields,
      // 日付が送られていなければundefinedになり、Prismaは書き換えない
      lastMetOn: fields.lastMetOn ? new Date(fields.lastMetOn) : undefined,
    },
    groupIds,
  );
  return { status: "updated", person: updated } as const;
}

/** その利用者の人を1人、論理削除する。「自分」は削除できない */
export async function deletePerson(userId: string, id: string) {
  const person = await findPersonById(id, userId);
  if (!person) return "notFound";
  if (person.isSelf) return "selfNotDeletable";

  await updatePersonById(id, userId, { deletedAt: new Date() });
  return "deleted";
}
