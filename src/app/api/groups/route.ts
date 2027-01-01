import { getGroups, postGroup } from "@/server/controllers/group-controller";

export function GET(request: Request) {
  return getGroups(request);
}

export function POST(request: Request) {
  return postGroup(request);
}
