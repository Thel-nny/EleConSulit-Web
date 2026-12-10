import { Mail } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";

type LoginEmailProps = React.ComponentProps<"input"> & {
  invalid?: boolean;
  error?: string;
};

export default function LoginEmail({
  invalid,
  error,
  ...field
}: LoginEmailProps) {
  return (
    <Field data-invalid={invalid}>
      <FieldLabel
        htmlFor="email"
        className="mb-1.5 block text-xs font-semibold text-slate-700"
      >
        Email Address
      </FieldLabel>

      <div className="relative">
        <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-teal-600/70" />

        <Input
          {...field}
          id="email"
          type="email"
          autoComplete="email"
          placeholder="e.g. johndoe@gmail.com"
          aria-invalid={invalid}
          className="h-auto w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus-visible:border-[#0D9488] focus-visible:ring-2 focus-visible:ring-teal-500/20"
        />
      </div>

      {invalid && <FieldError>{error}</FieldError>}
    </Field>
  );
}
