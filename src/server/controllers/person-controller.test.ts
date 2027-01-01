import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  getPeople,
  patchPerson,
  postPerson,
  removePerson,
} from "@/server/controllers/person-controller";
import { getCurrentUser } from "@/server/current-user";
import {
  addPerson,
  deletePerson,
  listPeople,
  updatePerson,
} from "@/server/services/person-service";

vi.mock("@/server/current-user", () => ({ getCurrentUser: vi.fn() }));
vi.mock("@/server/services/person-service", () => ({
  addPerson: vi.fn(),
  deletePerson: vi.fn(),
  listPeople: vi.fn(),
  updatePerson: vi.fn(),
}));

type CurrentUser = Awaited<ReturnType<typeof getCurrentUser>>;

beforeEach(() => vi.resetAllMocks());

describe("getPeople", () => {
  it("ログインしていなければ401を返し、データを探さない", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue(null);

    const response = await getPeople(
      new Request("http://localhost/api/people"),
    );

    expect(response.status).toBe(401);
    expect(listPeople).not.toHaveBeenCalled();
  });

  it("URLに別の人の番号があっても、ログイン中の人の番号で探す", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue({ id: "me" } as CurrentUser);
    vi.mocked(listPeople).mockResolvedValue([]);

    const response = await getPeople(
      new Request("http://localhost/api/people?userId=other"),
    );

    expect(response.status).toBe(200);
    expect(listPeople).toHaveBeenCalledExactlyOnceWith("me");
  });
});

describe("postPerson", () => {
  const input = {
    name: "サンプル",
    lastMetOn: "2026-12-31",
    lastMetPrecision: "DAY" as const,
    isFavorite: true,
    groupIds: ["group-1"],
  };

  const createRequest = (body: string) =>
    new Request("http://localhost/api/people", { method: "POST", body });

  it("ログインしていなければ401を返し、保存しない", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue(null);

    const response = await postPerson(createRequest(JSON.stringify(input)));

    expect(response.status).toBe(401);
    expect(addPerson).not.toHaveBeenCalled();
  });

  it.each([
    ["名前が空", JSON.stringify({ ...input, name: "" })],
    ["JSONとして読めない", "{"],
  ])("%sなら400を返し、保存しない", async (_label, body) => {
    vi.mocked(getCurrentUser).mockResolvedValue({ id: "me" } as CurrentUser);

    const response = await postPerson(createRequest(body));

    expect(response.status).toBe(400);
    expect(addPerson).not.toHaveBeenCalled();
  });

  it("グループが正しくなければ400を返す", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue({ id: "me" } as CurrentUser);
    vi.mocked(addPerson).mockResolvedValue(null);

    const response = await postPerson(createRequest(JSON.stringify(input)));

    expect(response.status).toBe(400);
  });

  it("別の持ち主や「自分」の印を送られても無視し、201を返す", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue({ id: "me" } as CurrentUser);
    const saved = {
      ...input,
      id: "person-1",
      lastMetOn: new Date(input.lastMetOn),
      isSelf: false,
    };
    vi.mocked(addPerson).mockResolvedValue(saved);

    const response = await postPerson(
      createRequest(
        JSON.stringify({ ...input, userId: "other", isSelf: true }),
      ),
    );

    expect(response.status).toBe(201);
    expect(addPerson).toHaveBeenCalledExactlyOnceWith("me", input);
  });
});

describe("patchPerson", () => {
  const createRequest = (body: unknown) =>
    new Request("http://localhost/api/people/person-1", {
      method: "PATCH",
      body: JSON.stringify(body),
    });

  it("ログインしていなければ401を返し、保存しない", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue(null);

    const response = await patchPerson(
      createRequest({ name: "変更" }),
      "person-1",
    );

    expect(response.status).toBe(401);
    expect(updatePerson).not.toHaveBeenCalled();
  });

  it("入力が正しくなければ400を返し、保存しない", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue({ id: "me" } as CurrentUser);

    const response = await patchPerson(createRequest({ name: "" }), "person-1");

    expect(response.status).toBe(400);
    expect(updatePerson).not.toHaveBeenCalled();
  });

  it.each([
    ["notFound", 404],
    ["selfNameOnly", 400],
    ["invalidGroup", 400],
  ] as const)("結果が%sなら%iを返す", async (status, code) => {
    vi.mocked(getCurrentUser).mockResolvedValue({ id: "me" } as CurrentUser);
    vi.mocked(updatePerson).mockResolvedValue({ status });

    const response = await patchPerson(
      createRequest({ isFavorite: true }),
      "person-1",
    );

    expect(response.status).toBe(code);
  });

  it("変更できたら、変更後の人を200で返す", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue({ id: "me" } as CurrentUser);
    vi.mocked(updatePerson).mockResolvedValue({
      status: "updated",
      person: {
        id: "person-1",
        name: "変更",
        lastMetOn: new Date("2026-12-01"),
        lastMetPrecision: "DAY",
        isFavorite: false,
        isSelf: false,
        groupIds: [],
      },
    });

    const response = await patchPerson(
      createRequest({ name: "変更", userId: "other" }),
      "person-1",
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ name: "変更" });
    expect(updatePerson).toHaveBeenCalledExactlyOnceWith("me", "person-1", {
      name: "変更",
    });
  });
});

describe("removePerson", () => {
  const createRequest = () =>
    new Request("http://localhost/api/people/person-1", { method: "DELETE" });

  it("ログインしていなければ401を返し、削除しない", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue(null);

    const response = await removePerson(createRequest(), "person-1");

    expect(response.status).toBe(401);
    expect(deletePerson).not.toHaveBeenCalled();
  });

  it.each([
    ["notFound", 404],
    ["selfNotDeletable", 400],
    ["deleted", 204],
  ] as const)("結果が%sなら%iを返す", async (result, code) => {
    vi.mocked(getCurrentUser).mockResolvedValue({ id: "me" } as CurrentUser);
    vi.mocked(deletePerson).mockResolvedValue(result);

    const response = await removePerson(createRequest(), "person-1");

    expect(response.status).toBe(code);
    expect(deletePerson).toHaveBeenCalledExactlyOnceWith("me", "person-1");
  });
});
