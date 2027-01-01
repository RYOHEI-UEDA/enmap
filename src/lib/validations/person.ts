import { z } from "zod";

import { userNameSchema } from "@/lib/validations/auth";

const personFields = {
  name: userNameSchema,
  lastMetOn: z.iso.date("最後に会った日を正しく入力してください"),
  lastMetPrecision: z.enum(
    ["DAY", "TEN_DAYS", "MONTH", "YEAR"],
    "日付の正確さを正しく選んでください",
  ),
  isFavorite: z.boolean("お気に入りの値が正しくありません"),
  // 同じ番号が2回あれば、1つにまとめる
  groupIds: z
    .array(
      z.string("グループを正しく選んでください"),
      "グループを正しく選んでください",
    )
    .transform((ids) => [...new Set(ids)]),
};

const INVALID_FORMAT_MESSAGE = "入力の形式が正しくありません";

/** 人を登録するときの入力の決まり。画面とAPIの両方で使う */
export const createPersonSchema = z.object(
  {
    ...personFields,
    isFavorite: personFields.isFavorite.default(false),
    groupIds: personFields.groupIds.default([]),
  },
  INVALID_FORMAT_MESSAGE,
);

export type CreatePersonInput = z.infer<typeof createPersonSchema>;

/** 人を編集するときの入力の決まり。変える項目だけを受け取る */
export const updatePersonSchema = z
  .object(personFields, INVALID_FORMAT_MESSAGE)
  .partial()
  .refine((input) => Object.keys(input).length > 0, "変更する項目がありません")
  .refine(
    (input) =>
      (input.lastMetOn === undefined) ===
      (input.lastMetPrecision === undefined),
    "最後に会った日と日付の正確さは、一緒に送ってください",
  );

export type UpdatePersonInput = z.infer<typeof updatePersonSchema>;
