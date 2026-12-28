import type { Metadata } from "next";

import { SignupForm } from "@/components/auth/signup-form";
import { isGoogleEnabled } from "@/server/auth";

export const metadata: Metadata = {
  title: "新規登録 | EnMap",
};

export default function SignupPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <SignupForm isGoogleEnabled={isGoogleEnabled} />
    </main>
  );
}
