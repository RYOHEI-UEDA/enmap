import type { Metadata } from "next";

import { LoginForm } from "@/components/auth/login-form";
import { isGoogleEnabled } from "@/server/auth";

export const metadata: Metadata = {
  title: "ログイン | EnMap",
};

export default function LoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <LoginForm isGoogleEnabled={isGoogleEnabled} />
    </main>
  );
}
