import { getPeople } from "@/server/controllers/person-controller";

export function GET(request: Request) {
  return getPeople(request);
}
