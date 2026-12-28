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
import { signUpSchema, type SignUpInput } from "@/lib/validations/auth";

const FAILED_MESSAGE =
  "登録できませんでした。時間をおいてもう一度お試しください";

export function SignupForm({ isGoogleEnabled }: { isGoogleEnabled: boolean }) {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting, isSubmitSuccessful },
  } = useForm<SignUpInput>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  // 入力がsignUpSchemaの決まりに合ったときだけ呼ばれる
  const onSubmit = async (values: SignUpInput) => {
    try {
      const { error } = await authClient.signUp.email(values);
      if (!error) {
        router.push("/");
        return;
      }
      if (error.code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL") {
        setError("email", { message: "このメールアドレスは登録済みです" });
        return;
      }
      setError("root", { message: FAILED_MESSAGE });
    } catch {
      // 通信そのものに失敗したとき
      setError("root", { message: FAILED_MESSAGE });
    }
  };

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>
          <h1>新規登録</h1>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        {/* noValidate：ブラウザのチェックを止め、エラーの出し方をそろえる */}
        <form
          noValidate
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-5"
        >
          <div className="flex flex-col gap-2">
            <Label htmlFor="name">名前</Label>
            <Input
              id="name"
              autoComplete="name"
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? "name-error" : undefined}
              {...register("name")}
            />
            <FieldError id="name-error" message={errors.name?.message} />
          </div>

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
            <Label htmlFor="password">パスワード（8文字以上）</Label>
            <PasswordInput
              id="password"
              autoComplete="new-password"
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

          {/* 送信中と、登録後にページが移るまでは押せないようにする */}
          <Button
            type="submit"
            size="lg"
            disabled={isSubmitting || isSubmitSuccessful}
          >
            {isSubmitting || isSubmitSuccessful ? "登録中…" : "登録する"}
          </Button>
        </form>
        {isGoogleEnabled && <GoogleButton />}
      </CardContent>
      <CardFooter className="justify-center">
        <p className="text-muted-foreground">
          登録済みの方は
          <Link
            href="/login"
            className="text-foreground underline underline-offset-4"
          >
            ログイン
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
