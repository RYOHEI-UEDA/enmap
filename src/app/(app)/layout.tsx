import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/server/current-user";

/** ログインが必要な画面をまとめて包む。ログインしていなければログイン画面へ送る */
export default async function AppLayout({ children }: LayoutProps<"/">) {
  const user = await getCurrentUser(await headers(), { disableRefresh: true });
  if (!user) redirect("/login");

  return children;
}
