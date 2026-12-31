import { getCurrentUser } from "@/server/current-user";
import { listPeople } from "@/server/services/person-service";

/** ログイン中の利用者が登録した人の一覧を返す */
export async function getPeople(request: Request) {
  const user = await getCurrentUser(request.headers);
  if (!user) {
    return Response.json({ message: "ログインしてください" }, { status: 401 });
  }

  // 持ち主の番号は、画面から送られた値ではなく、Cookieから調べた値を使う
  return Response.json(await listPeople(user.id));
}
