"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

type PasswordInputProps = {
  id: string;
  name: string;
  placeholder?: string;
  autoComplete?: string;
  value?: string;
  onChange?: (value: string) => void;
  inputClassName: string;
};

// Password field with our own visibility toggle (eye icon) instead of the
// browser's native reveal control.
export default function PasswordInput({
  id,
  name,
  placeholder,
  autoComplete = "new-password",
  value,
  onChange,
  inputClassName,
}: PasswordInputProps) {
  const c = useTranslations("Common");
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <input
        id={id}
        name={name}
        type={visible ? "text" : "password"}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={value}
        onChange={
          onChange ? (event) => onChange(event.target.value) : undefined
        }
        className={`${inputClassName} pe-10`}
      />
      <button
        type="button"
        onClick={() => setVisible((current) => !current)}
        aria-label={visible ? c("hidePassword") : c("showPassword")}
        className="absolute end-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded p-1 text-light-on-surface-variant transition-colors hover:text-light-on-surface"
      >
        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
          {visible ? "visibility_off" : "visibility"}
        </span>
      </button>
    </div>
  );
}
