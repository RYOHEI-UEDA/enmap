import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  getGroups,
  patchGroup,
  postGroup,
  removeGroup,
} from "@/server/controllers/group-controller";
import { getCurrentUser } from "@/server/current-user";
import {
  addGroup,
  deleteGroup,
  listGroups,
  updateGroup,
} from "@/server/services/group-service";

vi.mock("@/server/current-user", () => ({ getCurrentUser: vi.fn() }));
vi.mock("@/server/services/group-service", () => ({
  addGroup: vi.fn(),
  deleteGroup: vi.fn(),
  listGroups: vi.fn(),
  updateGroup: vi.fn(),
}));

type CurrentUser = Awaited<ReturnType<typeof getCurrentUser>>;

const input = { name: "家族", color: "PINK" as const };
const group = { id: "group-1", ...input };

const createRequest = (method: string, body?: unknown) =>
  new Request("http://localhost/api/groups", {
    method,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

beforeEach(() => vi.resetAllMocks());

describe("ログインしていないとき", () => {
  it.each([
    ["一覧", () => getGroups(createRequest("GET")), listGroups],
    ["登録", () => postGroup(createRequest("POST", input)), addGroup],
    [
      "編集",
      () => patchGroup(createRequest("PATCH", input), "group-1"),
      updateGroup,
    ],
    [
      "削除",
      () => removeGroup(createRequest("DELETE"), "group-1"),
      deleteGroup,
    ],
  ])("%sは401を返し、処理に進まない", async (_label, call, service) => {
    vi.mocked(getCurrentUser).mockResolvedValue(null);

    expect((await call()).status).toBe(401);
    expect(service).not.toHaveBeenCalled();
  });
});

describe("ログインしているとき", () => {
  beforeEach(() => {
    vi.mocked(getCurrentUser).mockResolvedValue({ id: "me" } as CurrentUser);
  });

  it("一覧は、ログイン中の人の番号で探す", async () => {
    vi.mocked(listGroups).mockResolvedValue([group]);

    const response = await getGroups(createRequest("GET"));

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([group]);
    expect(listGroups).toHaveBeenCalledExactlyOnceWith("me");
  });

  it("登録は、別の持ち主を送られても無視し、201を返す", async () => {
    vi.mocked(addGroup).mockResolvedValue(group);

    const response = await postGroup(
      createRequest("POST", { ...input, userId: "other" }),
    );

    expect(response.status).toBe(201);
    expect(addGroup).toHaveBeenCalledExactlyOnceWith("me", input);
  });

  it("入力が正しくなければ、登録も編集も400を返し、保存しない", async () => {
    const wrong = { ...input, color: "RED" };

    const posted = await postGroup(createRequest("POST", wrong));
    const patched = await patchGroup(createRequest("PATCH", wrong), "group-1");

    expect(posted.status).toBe(400);
    expect(patched.status).toBe(400);
    expect(addGroup).not.toHaveBeenCalled();
    expect(updateGroup).not.toHaveBeenCalled();
  });

  it.each([
    ["見つかれば200", group, 200],
    ["見つからなければ404", null, 404],
  ])("編集は、%sを返す", async (_label, result, code) => {
    vi.mocked(updateGroup).mockResolvedValue(result);

    const response = await patchGroup(
      createRequest("PATCH", { name: "家族" }),
      "group-1",
    );

    expect(response.status).toBe(code);
    expect(updateGroup).toHaveBeenCalledExactlyOnceWith("me", "group-1", {
      name: "家族",
    });
  });

  it.each([
    ["見つかれば204", true, 204],
    ["見つからなければ404", false, 404],
  ])("削除は、%sを返す", async (_label, result, code) => {
    vi.mocked(deleteGroup).mockResolvedValue(result);

    const response = await removeGroup(createRequest("DELETE"), "group-1");

    expect(response.status).toBe(code);
    expect(deleteGroup).toHaveBeenCalledExactlyOnceWith("me", "group-1");
  });
});
