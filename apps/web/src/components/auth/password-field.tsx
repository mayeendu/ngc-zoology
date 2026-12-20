"use client";

import { Button, TextField, type TextFieldProps } from "@ngc/ui";
import { Eye, EyeOff } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

export function PasswordField(props: Omit<TextFieldProps, "type" | "action">) {
  const t = useTranslations("Auth");
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;

  return (
    <TextField
      {...props}
      type={visible ? "text" : "password"}
      action={
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => setVisible(!visible)}
          aria-label={t(visible ? "hidePassword" : "showPassword")}
        >
          <Icon aria-hidden />
        </Button>
      }
    />
  );
}
