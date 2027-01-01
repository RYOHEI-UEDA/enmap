import {
  createPersonSchema,
  updatePersonSchema,
} from "@/lib/validations/person";
import { getCurrentUser } from "@/server/current-user";
import {
  addPerson,
  deletePerson,
  listPeople,
  updatePerson,
} from "@/server/services/person-service";

const INVALID_GROUP_MESSAGE = "グループを正しく選んでください";

/** ログイン中の利用者が登録した人の一覧を返す */
export async function getPeople(request: Request) {
  const user = await getCurrentUser(request.headers);
  if (!user) {
    return Response.json({ message: "ログインしてください" }, { status: 401 });
  }

  // 持ち主の番号は、画面から送られた値ではなく、Cookieから調べた値を使う
  return Response.json(await listPeople(user.id));
}

/** ログイン中の利用者の人を1人登録する */
export async function postPerson(request: Request) {
  const user = await getCurrentUser(request.headers);
  if (!user) {
    return Response.json({ message: "ログインしてください" }, { status: 401 });
  }

  // JSONとして読めないときもnullにして、入力の間違いとして扱う
  const body = await request.json().catch(() => null);
  const result = createPersonSchema.safeParse(body);
  if (!result.success) {
    return Response.json(
      { message: result.error.issues[0].message },
      { status: 400 },
    );
  }

  const person = await addPerson(user.id, result.data);
  if (!person) {
    return Response.json({ message: INVALID_GROUP_MESSAGE }, { status: 400 });
  }
  return Response.json(person, { status: 201 });
}

/** ログイン中の利用者の人を1人編集する */
export async function patchPerson(request: Request, id: string) {
  const user = await getCurrentUser(request.headers);
  if (!user) {
    return Response.json({ message: "ログインしてください" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const input = updatePersonSchema.safeParse(body);
  if (!input.success) {
    return Response.json(
      { message: input.error.issues[0].message },
      { status: 400 },
    );
  }

  const result = await updatePerson(user.id, id, input.data);
  switch (result.status) {
    // 他人の人でも同じ返事にし、その番号の人がいることを教えない
    case "notFound":
      return Response.json({ message: "人が見つかりません" }, { status: 404 });
    case "selfNameOnly":
      return Response.json(
        { message: "「自分」は名前だけ変更できます" },
        { status: 400 },
      );
    case "invalidGroup":
      return Response.json({ message: INVALID_GROUP_MESSAGE }, { status: 400 });
    case "updated":
      return Response.json(result.person);
  }
}

/** ログイン中の利用者の人を1人削除する */
export async function removePerson(request: Request, id: string) {
  const user = await getCurrentUser(request.headers);
  if (!user) {
    return Response.json({ message: "ログインしてください" }, { status: 401 });
  }

  const result = await deletePerson(user.id, id);
  switch (result) {
    // 他人の人や削除済みの人でも同じ返事にし、その番号の人がいることを教えない
    case "notFound":
      return Response.json({ message: "人が見つかりません" }, { status: 404 });
    case "selfNotDeletable":
      return Response.json(
        { message: "「自分」は削除できません" },
        { status: 400 },
      );
    case "deleted":
      return new Response(null, { status: 204 });
  }
}
