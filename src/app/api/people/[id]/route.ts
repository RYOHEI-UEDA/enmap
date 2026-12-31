import {
  patchPerson,
  removePerson,
} from "@/server/controllers/person-controller";

type Context = RouteContext<"/api/people/[id]">;

export async function PATCH(request: Request, { params }: Context) {
  const { id } = await params;
  return patchPerson(request, id);
}

export async function DELETE(request: Request, { params }: Context) {
  const { id } = await params;
  return removePerson(request, id);
}
