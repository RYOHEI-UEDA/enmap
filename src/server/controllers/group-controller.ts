import { createGroupSchema, updateGroupSchema } from "@/lib/validations/group";
import { getCurrentUser } from "@/server/current-user";
import {
  addGroup,
  deleteGroup,
  listGroups,
  updateGroup,
} from "@/server/services/group-service";

/** ログイン中の利用者が登録したグループの一覧を返す */
export async function getGroups(request: Request) {
  const user = await getCurrentUser(request.headers);
  if (!user) {
    return Response.json({ message: "ログインしてください" }, { status: 401 });
  }

  return Response.json(await listGroups(user.id));
}

/** ログイン中の利用者のグループを1つ登録する */
export async function postGroup(request: Request) {
  const user = await getCurrentUser(request.headers);
  if (!user) {
    return Response.json({ message: "ログインしてください" }, { status: 401 });
  }

  // JSONとして読めないときもnullにして、入力の間違いとして扱う
  const body = await request.json().catch(() => null);
  const input = createGroupSchema.safeParse(body);
  if (!input.success) {
    return Response.json(
      { message: input.error.issues[0].message },
      { status: 400 },
    );
  }

  return Response.json(await addGroup(user.id, input.data), { status: 201 });
}

/** ログイン中の利用者のグループを1つ編集する */
export async function patchGroup(request: Request, id: string) {
  const user = await getCurrentUser(request.headers);
  if (!user) {
    return Response.json({ message: "ログインしてください" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const input = updateGroupSchema.safeParse(body);
  if (!input.success) {
    return Response.json(
      { message: input.error.issues[0].message },
      { status: 400 },
    );
  }

  const group = await updateGroup(user.id, id, input.data);
  // 他人のグループでも同じ返事にし、その番号のグループがあることを教えない
  if (!group) {
    return Response.json(
      { message: "グループが見つかりません" },
      { status: 404 },
    );
  }
  return Response.json(group);
}

/** ログイン中の利用者のグループを1つ削除する */
export async function removeGroup(request: Request, id: string) {
  const user = await getCurrentUser(request.headers);
  if (!user) {
    return Response.json({ message: "ログインしてください" }, { status: 401 });
  }

  const isDeleted = await deleteGroup(user.id, id);
  if (!isDeleted) {
    return Response.json(
      { message: "グループが見つかりません" },
      { status: 404 },
    );
  }
  return new Response(null, { status: 204 });
}
