import { checkHealth } from "@/server/services/health-service";

export function getHealth() {
  return Response.json(checkHealth());
}
