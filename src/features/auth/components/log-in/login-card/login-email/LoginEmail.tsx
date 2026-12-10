import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Mail } from "lucide-react";
export default function LoginEmail() {
  return (
    <Field>
      <FieldLabel
        htmlFor="email"
        className="mb-1.5 block text-xs font-semibold text-slate-700"
      >
        Email Adress
      </FieldLabel>

      <div className="relative">
        <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-teal-600/70" />
        <Input
          id="email"
          autoComplete="off"
          placeholder="e.g. johndoe@gmail.com"
          required
          className="h-auto w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus-visible:border-[#0D9488] focus-visible:ring-2 focus-visible:ring-teal-500/20"
        />
      </div>
    </Field>
  );
}
