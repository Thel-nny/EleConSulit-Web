import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Mail, Lock, ArrowRight, Eye } from "lucide-react";

export default function LoginCard() {
  return (
    <Card className="overflow-hidden rounded-2xl border border-teal-900/10 bg-white/95 shadow-xl shadow-teal-950/10 backdrop-blur-sm">
      <div className="p-8">
        <CardHeader className="mb-6 p-0">
          <CardTitle className="text-2xl font-extrabold tracking-tight text-slate-900">
            Welcome Back
          </CardTitle>
          <CardDescription className="mt-1.5 text-xs text-slate-600">
            Sign in to monitor properties, ESP32 nodes, OCR frames, and system
            alerts.
          </CardDescription>
        </CardHeader>

        <FieldGroup className="space-y-5">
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
        </FieldGroup>

        <Button
          type="submit"
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#123C38] to-[#0D9488] px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-teal-900/15 transition hover:from-[#0F766E] hover:to-[#0D9488]"
        >
          Sign in to Admin Console
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </Card>
  );
}
