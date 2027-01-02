"use client";

import { useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";

type LoginPasswordProps = React.ComponentProps<"input"> & {
  invalid?: boolean;
  error?: string;
};

export default function LoginPassword({
  invalid,
  error,
  ...field
}: LoginPasswordProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <Field data-invalid={invalid}>
      <FieldLabel
        htmlFor="password"
        className="mb-1.5 block text-xs font-semibold text-slate-700"
      >
        Password
      </FieldLabel>

      <div className="relative">
        <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-teal-600/70" />

        <Input
          {...field}
          id="password"
          type={showPassword ? "text" : "password"}
          autoComplete="current-password"
          placeholder="••••••••••"
          aria-invalid={invalid}
          className="h-auto w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-10 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus-visible:border-[#0D9488] focus-visible:ring-2 focus-visible:ring-teal-500/20"
        />

        <button
          type="button"
          onClick={() => setShowPassword((prev) => !prev)}
          aria-label={showPassword ? "Hide password" : "Show password"}
          aria-pressed={showPassword}
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/30"
        >
          {showPassword ? (
            <EyeOff className="h-4 w-4" />
          ) : (
            <Eye className="h-4 w-4" />
          )}
        </button>
      </div>

      {invalid && <FieldError>{error}</FieldError>}
    </Field>
  );
}
