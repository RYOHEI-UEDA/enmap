import { getToday } from "@/lib/today";
import {
  createPerson,
  findPeopleByUserId,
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
