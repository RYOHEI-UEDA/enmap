"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";

import { FieldError } from "@/components/auth/field-error";
import { GoogleButton } from "@/components/auth/google-button";
import { PasswordInput } from "@/components/auth/password-input";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { signInSchema, type SignInInput } from "@/lib/validations/auth";

const FAILED_MESSAGE =
  "ログインできませんでした。時間をおいてもう一度お試しください";

type LoginFormProps = {
  isGoogleEnabled: boolean;
  /** Googleログインに失敗して戻ってきたときの案内 */
  googleErrorMessage?: string;
};

export function LoginForm({
  isGoogleEnabled,
  googleErrorMessage,
}: LoginFormProps) {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting, isSubmitSuccessful },
  } = useForm<SignInInput>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "" },
  });

  // 入力がsignInSchemaの決まりに合ったときだけ呼ばれる
  const onSubmit = async (values: SignInInput) => {
    try {
      const { error } = await authClient.signIn.email(values);
      if (!error) {
        router.push("/");
        return;
      }
      // どちらが違うかは書かない（登録済みのメールかどうかを、他人に知られにくくするため）
      setError("root", {
        message:
          error.code === "INVALID_EMAIL_OR_PASSWORD"
            ? "メールアドレスまたはパスワードが正しくありません"
            : FAILED_MESSAGE,
      });
    } catch {
      // 通信そのものに失敗したとき
      setError("root", { message: FAILED_MESSAGE });
    }
  };

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>
          <h1>ログイン</h1>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <FieldError id="google-login-error" message={googleErrorMessage} />
        {/* noValidate：ブラウザのチェックを止め、エラーの出し方をそろえる */}
        <form
          noValidate
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-5"
        >
          <div className="flex flex-col gap-2">
            <Label htmlFor="email">メールアドレス</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? "email-error" : undefined}
              {...register("email")}
            />
            <FieldError id="email-error" message={errors.email?.message} />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="password">パスワード</Label>
            <PasswordInput
              id="password"
              autoComplete="current-password"
              aria-invalid={!!errors.password}
              aria-describedby={errors.password ? "password-error" : undefined}
              {...register("password")}
            />
            <FieldError
              id="password-error"
              message={errors.password?.message}
            />
          </div>

          <FieldError id="form-error" message={errors.root?.message} />

          {/* 送信中と、ログイン後にページが移るまでは押せないようにする */}
          <Button
            type="submit"
            size="lg"
            disabled={isSubmitting || isSubmitSuccessful}
          >
            {isSubmitting || isSubmitSuccessful ? "ログイン中…" : "ログイン"}
          </Button>
        </form>
        {isGoogleEnabled && <GoogleButton />}
      </CardContent>
      <CardFooter className="justify-center">
        <p className="text-muted-foreground">
          はじめての方は
          <Link
            href="/signup"
            className="text-foreground underline underline-offset-4"
          >
            新規登録
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
