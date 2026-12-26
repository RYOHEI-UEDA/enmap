import { z } from "zod";

/** 利用者の名前の決まり。画面とAPIの両方で使う */
export const userNameSchema = z
  .string("名前を入力してください")
  .trim()
  .min(1, "名前を入力してください")
  .max(50, "名前は50文字以内で入力してください");
