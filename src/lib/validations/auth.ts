import { z } from "zod";

/** 利用者の名前の決まり。画面とAPIの両方で使う */
export const userNameSchema = z
  .string("名前を入力してください")
  .trim()
  .min(1, "名前を入力してください")
  .max(50, "名前は50文字以内で入力してください");

/** 新規登録の入力の決まり。パスワードの長さはBetter Authの最初の設定と同じ */
export const signUpSchema = z.object({
  name: userNameSchema,
  email: z
    .string()
    .trim()
    .pipe(z.email("メールアドレスの形式が正しくありません")),
  password: z
    .string()
    .min(8, "パスワードは8文字以上で入力してください")
    .max(128, "パスワードは128文字以内で入力してください"),
});

export type SignUpInput = z.infer<typeof signUpSchema>;
