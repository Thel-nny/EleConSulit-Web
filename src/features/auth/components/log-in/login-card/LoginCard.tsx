"use client";

import { Controller, FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { toast } from "sonner";
import { LoginFormValues, loginSchema } from "@/lib/validation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FieldError, FieldGroup } from "@/components/ui/field";
import { LoginEmail } from "./login-email";
import { LoginPassword } from "./login-password";
import { LoginButton } from "./login-button";

export default function LoginCard() {
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const { isSubmitting, errors } = form.formState;

  async function onSubmit(data: LoginFormValues) {
    try {
      await axios.post("/api/auth", data);
      // TODO: go to the admin home page once it exists.
      toast.success("Signed in");
    } catch (error) {
      const message: unknown = axios.isAxiosError(error)
        ? error.response?.data?.message
        : undefined;
      form.setError("root", {
        message:
          typeof message === "string"
            ? message
            : "Couldn't sign in. Check your connection and try again.",
      });
    }
  }

  return (
    <Card className="overflow-hidden rounded-2xl border border-teal-900/10 bg-white/95 p-8 shadow-xl shadow-teal-950/10 backdrop-blur-sm">
      <CardHeader className="mb-6 p-0">
        <CardTitle className="text-2xl font-extrabold tracking-tight text-slate-900">
          Welcome Back
        </CardTitle>
        <CardDescription className="mt-1.5 text-xs text-slate-600">
          Sign in to monitor properties, ESP32 nodes, OCR frames, and system
          alerts.
        </CardDescription>
      </CardHeader>

      <CardContent className="p-0">
        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
            <FieldGroup className="space-y-5">
              <Controller
                name="email"
                control={form.control}
                render={({ field, fieldState }) => (
                  <LoginEmail
                    {...field}
                    disabled={isSubmitting}
                    invalid={fieldState.invalid}
                    error={fieldState.error?.message}
                  />
                )}
              />

              <Controller
                name="password"
                control={form.control}
                render={({ field, fieldState }) => (
                  <LoginPassword
                    {...field}
                    disabled={isSubmitting}
                    invalid={fieldState.invalid}
                    error={fieldState.error?.message}
                  />
                )}
              />
              {errors.root && <FieldError>{errors.root.message}</FieldError>}
              <LoginButton isSubmitting={isSubmitting} />
            </FieldGroup>
          </form>
        </FormProvider>
      </CardContent>
    </Card>
  );
}
