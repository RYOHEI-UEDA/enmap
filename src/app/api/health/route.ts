import { getHealth } from "@/server/controllers/health-controller";

export function GET() {
  return getHealth();
}
