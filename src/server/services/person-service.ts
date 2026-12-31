import { getToday } from "@/lib/today";
import type {
  CreatePersonInput,
  UpdatePersonInput,
} from "@/lib/validations/person";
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

/** その利用者を持ち主として、人を1人登録する */
export function addPerson(userId: string, input: CreatePersonInput) {
  return createPerson({
    ...input,
    userId,
    lastMetOn: new Date(input.lastMetOn),
  });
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

  const updated = await updatePersonById(id, userId, {
    ...input,
    // 日付が送られていなければundefinedになり、Prismaは書き換えない
    lastMetOn: input.lastMetOn ? new Date(input.lastMetOn) : undefined,
  });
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
