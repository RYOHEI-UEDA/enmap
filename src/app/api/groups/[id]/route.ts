import { patchGroup, removeGroup } from "@/server/controllers/group-controller";

type Context = RouteContext<"/api/groups/[id]">;

export async function PATCH(request: Request, { params }: Context) {
  const { id } = await params;
  return patchGroup(request, id);
}

export async function DELETE(request: Request, { params }: Context) {
  const { id } = await params;
  return removeGroup(request, id);
}
