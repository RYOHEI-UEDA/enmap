"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";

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

export function SignupForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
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
      <CardContent>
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
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                aria-invalid={!!errors.password}
                aria-describedby={
                  errors.password ? "password-error" : undefined
                }
                className="pr-16"
                {...register("password")}
              />
              <Button
                type="button"
                variant="ghost"
                size="xs"
                className="absolute top-1.5 right-1.5"
                aria-label={
                  showPassword ? "パスワードを隠す" : "パスワードを表示"
                }
                onClick={() => setShowPassword((shown) => !shown)}
              >
                {showPassword ? "隠す" : "表示"}
              </Button>
            </div>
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

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="text-sm text-destructive">
      {message}
    </p>
  );
}
