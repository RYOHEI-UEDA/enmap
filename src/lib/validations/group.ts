import { z } from "zod";

/** グループを登録するときの入力の決まり。画面とAPIの両方で使う */
export const createGroupSchema = z.object(
  {
    name: z
      .string("グループ名を入力してください")
      .trim()
      .min(1, "グループ名を入力してください")
      .max(30, "グループ名は30文字以内で入力してください"),
    color: z.enum(
      ["PINK", "YELLOW", "GREEN", "TEAL", "BLUE", "PURPLE"],
      "色を正しく選んでください",
    ),
  },
  "入力の形式が正しくありません",
);

export type CreateGroupInput = z.infer<typeof createGroupSchema>;

/** グループを編集するときの入力の決まり。変える項目だけを受け取る */
export const updateGroupSchema = createGroupSchema
  .partial()
  .refine((input) => Object.keys(input).length > 0, "変更する項目がありません");

export type UpdateGroupInput = z.infer<typeof updateGroupSchema>;
