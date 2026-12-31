import { getPeople, postPerson } from "@/server/controllers/person-controller";

export function GET(request: Request) {
  return getPeople(request);
}

export function POST(request: Request) {
  return postPerson(request);
}
