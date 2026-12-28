import type { Metadata } from "next";

import { LoginForm } from "@/components/auth/login-form";
import { getGoogleLoginErrorMessage } from "@/lib/google-login-error";
import { isGoogleEnabled } from "@/server/auth";

export const metadata: Metadata = {
  title: "ログイン | EnMap",
};

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  // Googleログインに失敗すると、/login?error=理由 に戻ってくる
  const { error } = await searchParams;

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <LoginForm
        isGoogleEnabled={isGoogleEnabled}
        googleErrorMessage={getGoogleLoginErrorMessage(error)}
      />
    </main>
  );
}
