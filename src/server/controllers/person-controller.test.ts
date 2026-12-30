import { beforeEach, describe, expect, it, vi } from "vitest";

import { getPeople } from "@/server/controllers/person-controller";
import { getCurrentUser } from "@/server/current-user";
import { listPeople } from "@/server/services/person-service";

vi.mock("@/server/current-user", () => ({ getCurrentUser: vi.fn() }));
vi.mock("@/server/services/person-service", () => ({ listPeople: vi.fn() }));

type CurrentUser = Awaited<ReturnType<typeof getCurrentUser>>;

describe("getPeople", () => {
  beforeEach(() => vi.resetAllMocks());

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
