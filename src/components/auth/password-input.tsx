"use client";

import { type ComponentProps, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type PasswordInputProps = Omit<ComponentProps<typeof Input>, "type">;

/** 「表示／隠す」ボタンつきのパスワード欄 */
export function PasswordInput(props: PasswordInputProps) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="relative">
      <Input
        {...props}
        type={isVisible ? "text" : "password"}
        className="pr-16"
      />
      <Button
        type="button"
        variant="ghost"
        size="xs"
        className="absolute top-1.5 right-1.5"
        aria-label={isVisible ? "パスワードを隠す" : "パスワードを表示"}
        onClick={() => setIsVisible((visible) => !visible)}
      >
        {isVisible ? "隠す" : "表示"}
      </Button>
    </div>
  );
}
