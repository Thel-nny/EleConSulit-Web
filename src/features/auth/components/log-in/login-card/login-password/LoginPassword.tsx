import { Field, FieldLabel } from "@/components/ui/field";
import { Lock, Eye } from "lucide-react";
import { Input } from "@/components/ui/input";

export default function LoginPassword() {
  return (
    <Field>
      <FieldLabel
        htmlFor="password"
        className="mb-1.5 block text-xs font-semibold text-slate-700"
      >
        Password
      </FieldLabel>

      <div className="relative">
        <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-teal-600/70" />
        <Input
          id="password"
          autoComplete="off"
          placeholder="e.g. f73E0?w2"
          required
          className="h-auto w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-10 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus-visible:border-[#0D9488] focus-visible:ring-2 focus-visible:ring-teal-500/20"
        />
        <button
          type="button"

          className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
        >
          <Eye className="h-4 w-4" />
        </button>
      </div>
    </Field>
  );
}
