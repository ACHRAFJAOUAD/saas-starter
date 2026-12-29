"use client";

import { useTranslations } from "next-intl";

type SearchInputProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  className?: string;
};

export default function SearchInput({
  value,
  onChange,
  placeholder,
  className,
}: SearchInputProps) {
  const c = useTranslations("Common");

  return (
    <div className={`relative w-full ${className ?? ""}`}>
      <span
        className="material-symbols-outlined pointer-events-none absolute start-2.5 top-1/2 -translate-y-1/2 text-[18px] text-light-on-surface-variant"
        aria-hidden="true"
      >
        search
      </span>

      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={c("search")}
        className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest ps-9 pe-9 py-2 text-[14px] leading-5 text-light-on-surface placeholder:text-light-on-surface-variant outline-none transition-colors focus:border-light-primary focus:ring-1 focus:ring-light-primary"
      />

      {value !== "" && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label={c("clear")}
          className="absolute end-2.5 top-1/2 flex h-5 w-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-light-on-surface transition-colors hover:bg-light-surface-container-low"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            close
          </span>
        </button>
      )}
    </div>
  );
}
