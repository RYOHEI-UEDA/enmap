import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  deleteGroupById,
  findGroupById,
  updateGroupById,
} from "@/server/repositories/group-repository";
import { deleteGroup, updateGroup } from "@/server/services/group-service";

vi.mock("@/server/repositories/group-repository", () => ({
  createGroup: vi.fn(),
  deleteGroupById: vi.fn(),
  findGroupById: vi.fn(),
  findGroupsByUserId: vi.fn(),
  updateGroupById: vi.fn(),
}));

beforeEach(() => vi.resetAllMocks());

const group = { id: "group-1", name: "家族", color: "PINK" as const };

describe("updateGroup", () => {
  it("持ち主のグループが見つからなければ、保存しない", async () => {
    vi.mocked(findGroupById).mockResolvedValue(null);

    expect(await updateGroup("me", "group-1", { name: "友人" })).toBeNull();
    expect(findGroupById).toHaveBeenCalledExactlyOnceWith("group-1", "me");
    expect(updateGroupById).not.toHaveBeenCalled();
  });

  it("送られた項目だけを変え、変更後のグループを返す", async () => {
    const updated = { ...group, name: "友人" };
    vi.mocked(findGroupById).mockResolvedValue(group);
    vi.mocked(updateGroupById).mockResolvedValue(updated);

    expect(await updateGroup("me", "group-1", { name: "友人" })).toEqual(
      updated,
    );
    expect(updateGroupById).toHaveBeenCalledExactlyOnceWith("group-1", "me", {
      name: "友人",
    });
  });
});

describe("deleteGroup", () => {
  it("持ち主のグループが見つからなければ、削除しない", async () => {
    vi.mocked(findGroupById).mockResolvedValue(null);

    expect(await deleteGroup("me", "group-1")).toBe(false);
    expect(findGroupById).toHaveBeenCalledExactlyOnceWith("group-1", "me");
    expect(deleteGroupById).not.toHaveBeenCalled();
  });

  it("見つかれば、その行を消す", async () => {
    vi.mocked(findGroupById).mockResolvedValue(group);

    expect(await deleteGroup("me", "group-1")).toBe(true);
    expect(deleteGroupById).toHaveBeenCalledExactlyOnceWith("group-1", "me");
  });
});
