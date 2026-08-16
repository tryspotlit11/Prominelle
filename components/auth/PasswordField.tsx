"use client";

import { useState } from "react";

export default function PasswordField({
  id,
  name,
  label,
  autoComplete,
  placeholder,
  minLength = 8,
}: {
  id: string;
  name: string;
  label: string;
  autoComplete: string;
  placeholder: string;
  minLength?: number;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <label className="block">
      <span className="label-mono mb-2 block text-ink-muted">{label}</span>
      <div className="flex items-center border border-hairline-strong bg-bg transition-colors duration-200 hover:border-hairline-loud focus-within:border-accent">
        <input
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          required
          minLength={minLength}
          placeholder={placeholder}
          className="min-w-0 flex-1 appearance-none bg-transparent px-4 py-3 text-body-15 text-ink shadow-none outline-none placeholder:text-ink-faint focus:outline-none focus:ring-0"
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          className="flex h-[46px] w-12 flex-none items-center justify-center border-0 bg-transparent text-ink-faint shadow-none transition-colors hover:text-ink focus:outline-none focus:ring-0 focus-visible:outline-none"
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
        >
          <svg
            aria-hidden="true"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {visible ? (
              <>
                <path d="M3 3L21 21" />
                <path d="M10.58 10.58A2 2 0 0 0 12 14a2 2 0 0 0 1.42-.58" />
                <path d="M9.88 5.09A9.77 9.77 0 0 1 12 4.8c5.05 0 8.27 4.16 9.18 5.5a1.22 1.22 0 0 1 0 1.4 15.72 15.72 0 0 1-4.22 4.4" />
                <path d="M6.61 6.61A15.75 15.75 0 0 0 2.82 10.3a1.22 1.22 0 0 0 0 1.4C3.73 13.04 6.95 17.2 12 17.2a9.7 9.7 0 0 0 3.73-.72" />
              </>
            ) : (
              <>
                <path d="M2.82 10.3C3.73 8.96 6.95 4.8 12 4.8s8.27 4.16 9.18 5.5a1.22 1.22 0 0 1 0 1.4c-.91 1.34-4.13 5.5-9.18 5.5s-8.27-4.16-9.18-5.5a1.22 1.22 0 0 1 0-1.4Z" />
                <circle cx="12" cy="11" r="3" />
              </>
            )}
          </svg>
        </button>
      </div>
    </label>
  );
}
