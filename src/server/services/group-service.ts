import type {
  CreateGroupInput,
  UpdateGroupInput,
} from "@/lib/validations/group";
import {
  createGroup,
  deleteGroupById,
  findGroupById,
  findGroupsByUserId,
  updateGroupById,
} from "@/server/repositories/group-repository";

/** その利用者が登録したグループの一覧 */
export function listGroups(userId: string) {
  return findGroupsByUserId(userId);
}

/** その利用者を持ち主として、グループを1つ登録する */
export function addGroup(userId: string, input: CreateGroupInput) {
  return createGroup({ ...input, userId });
}

/** その利用者のグループを1つ編集し、変更後を返す。見つからなければnull */
export async function updateGroup(
  userId: string,
  id: string,
  input: UpdateGroupInput,
) {
  const group = await findGroupById(id, userId);
  if (!group) return null;

  return updateGroupById(id, userId, input);
}

/** その利用者のグループを1つ、物理削除する。見つからなければfalse */
export async function deleteGroup(userId: string, id: string) {
  const group = await findGroupById(id, userId);
  if (!group) return false;

  await deleteGroupById(id, userId);
  return true;
}
