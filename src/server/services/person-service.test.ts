import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  findPersonById,
  updatePersonById,
} from "@/server/repositories/person-repository";
import { deletePerson, updatePerson } from "@/server/services/person-service";

vi.mock("@/server/repositories/person-repository", () => ({
  createPerson: vi.fn(),
  findPeopleByUserId: vi.fn(),
  findPersonById: vi.fn(),
  updatePersonById: vi.fn(),
}));
vi.mock("@/server/repositories/user-repository", () => ({
  getUserById: vi.fn(),
}));

beforeEach(() => vi.resetAllMocks());

const person = {
  id: "person-1",
  name: "サンプル",
  lastMetOn: new Date("2026-12-01"),
  lastMetPrecision: "DAY" as const,
  isFavorite: false,
  isSelf: false,
};

describe("updatePerson", () => {
  it("持ち主の人が見つからなければ、保存しない", async () => {
    vi.mocked(findPersonById).mockResolvedValue(null);

    const result = await updatePerson("me", "person-1", { name: "変更" });

    expect(result).toEqual({ status: "notFound" });
    expect(findPersonById).toHaveBeenCalledExactlyOnceWith("person-1", "me");
    expect(updatePersonById).not.toHaveBeenCalled();
  });

  it("「自分」の名前以外は変えない", async () => {
    vi.mocked(findPersonById).mockResolvedValue({ ...person, isSelf: true });

    const result = await updatePerson("me", "person-1", {
      name: "変更",
      isFavorite: true,
    });

    expect(result).toEqual({ status: "selfNameOnly" });
    expect(updatePersonById).not.toHaveBeenCalled();
  });

  it.each([
    ["「自分」の名前", true, { name: "変更" }, { name: "変更" }],
    ["ほかの人のお気に入り", false, { isFavorite: true }, { isFavorite: true }],
    [
      "ほかの人の日付",
      false,
      { lastMetOn: "2026-12-31", lastMetPrecision: "DAY" as const },
      { lastMetOn: new Date("2026-12-31"), lastMetPrecision: "DAY" },
    ],
  ])("%sは変えられる", async (_label, isSelf, input, data) => {
    vi.mocked(findPersonById).mockResolvedValue({ ...person, isSelf });
    vi.mocked(updatePersonById).mockResolvedValue(person);

    const result = await updatePerson("me", "person-1", input);

    expect(result.status).toBe("updated");
    expect(updatePersonById).toHaveBeenCalledExactlyOnceWith(
      "person-1",
      "me",
      data,
    );
  });
});

describe("deletePerson", () => {
  it.each([
    ["見つからない人", null, "notFound"],
    ["「自分」", { ...person, isSelf: true }, "selfNotDeletable"],
  ])("%sは削除しない", async (_label, found, expected) => {
    vi.mocked(findPersonById).mockResolvedValue(found);

    expect(await deletePerson("me", "person-1")).toBe(expected);
    expect(findPersonById).toHaveBeenCalledExactlyOnceWith("person-1", "me");
    expect(updatePersonById).not.toHaveBeenCalled();
  });

  it("行は消さず、削除した日時を入れる", async () => {
    vi.mocked(findPersonById).mockResolvedValue(person);

    expect(await deletePerson("me", "person-1")).toBe("deleted");
    expect(updatePersonById).toHaveBeenCalledExactlyOnceWith("person-1", "me", {
      deletedAt: expect.any(Date),
    });
  });
});
