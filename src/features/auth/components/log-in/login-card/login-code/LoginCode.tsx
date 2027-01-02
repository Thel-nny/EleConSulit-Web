"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { ArrowLeft, KeyRound, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { CodeFormValues, codeSchema } from "@/lib/validation";

/** Matches the backend's 60-second wait between codes. */
const RESEND_SECONDS = 60;

type LoginCodeProps = {
  email: string;
  /** A code went out under a minute ago; the same code still works. */
  alreadySent?: boolean;
  onBack: () => void;
};

function ErrorMessage(error: unknown, fallback: string) {
  const message: unknown = axios.isAxiosError(error)
    ? error.response?.data?.message
    : undefined;
  return typeof message === "string" ? message : fallback;
}

/** Second sign-in step: the 6-digit code emailed to the admin. */
export default function LoginCode({
  email,
  alreadySent = false,
  onBack,
}: LoginCodeProps) {
  const router = useRouter();
  const [wait, setWait] = useState(RESEND_SECONDS);
  const [resending, setResending] = useState(false);
  const form = useForm<CodeFormValues>({
    resolver: zodResolver(codeSchema),
    defaultValues: { code: "" },
  });
  const { isSubmitting, errors } = form.formState;

  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  async function onSubmit(data: CodeFormValues) {
    try {
      await axios.post("/api/auth/verify", data);
      router.replace("/dashboard");
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        toast.error(ErrorMessage(error, "Your sign-in expired."));
        onBack();
        return;
      }
      form.setError("root", {
        message: ErrorMessage(
          error,
          "Couldn't check the code. Check your connection and try again."
        ),
      });
    }
  }

  async function Resend() {
    setResending(true);
    try {
      await axios.post("/api/auth/resend");
      toast.success(`New code sent to ${email}`);
      form.reset();
      setWait(RESEND_SECONDS);
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        toast.error(ErrorMessage(error, "Your sign-in expired."));
        onBack();
        return;
      }
      form.setError("root", {
        message: ErrorMessage(error, "Couldn't send a new code."),
      });
    } finally {
      setResending(false);
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <FieldGroup className="space-y-5">
        <div className="flex items-start gap-3 rounded-xl bg-teal-50 p-3 text-sm text-teal-900">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
          <p>
            {alreadySent
              ? "We already emailed a code to "
              : "We emailed a 6-digit code to "}
            <strong>{email}</strong>
            {alreadySent
              ? " under a minute ago. Use that code; it's still valid."
              : ". It expires in 15 minutes."}
          </p>
        </div>

        <Controller
          name="code"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel
                htmlFor="code"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Sign-in code
              </FieldLabel>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-teal-600/70" />
                <Input
                  {...field}
                  id="code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  autoFocus
                  disabled={isSubmitting}
                  placeholder="123456"
                  aria-invalid={fieldState.invalid}
                  onChange={(event) =>
                    field.onChange(event.target.value.replace(/\D/g, ""))
                  }
                  className="h-auto w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 font-mono text-base tracking-[0.4em] text-slate-900 outline-none transition placeholder:tracking-normal placeholder:text-slate-400 focus-visible:border-[#0D9488] focus-visible:ring-2 focus-visible:ring-teal-500/20"
                />
              </div>
              {fieldState.invalid && (
                <FieldError>{fieldState.error?.message}</FieldError>
              )}
            </Field>
          )}
        />

        {errors.root && <FieldError>{errors.root.message}</FieldError>}

        <Button
          type="submit"
          disabled={isSubmitting}
          className="flex h-auto w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#123C38] to-[#0D9488] px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-teal-900/15 transition hover:from-[#0F766E] hover:to-[#0D9488] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Checking...
            </>
          ) : (
            "Verify and sign in"
          )}
        </Button>

        <div className="flex items-center justify-between text-xs">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1 font-semibold text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Use a different account
          </button>
          <button
            type="button"
            onClick={Resend}
            disabled={wait > 0 || resending}
            className="font-semibold text-teal-700 hover:text-teal-900 disabled:cursor-not-allowed disabled:text-slate-400"
          >
            {wait > 0 ? `Resend code in ${wait}s` : "Resend code"}
          </button>
        </div>
      </FieldGroup>
    </form>
  );
}
