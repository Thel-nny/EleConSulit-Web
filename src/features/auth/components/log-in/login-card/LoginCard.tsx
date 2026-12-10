import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FieldGroup } from "@/components/ui/field";
import { LoginEmail } from "./login-email";
import { LoginPassword } from "./login-password";
import { LoginButton } from "./login-button";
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
          <LoginEmail></LoginEmail>
          <LoginPassword></LoginPassword>
        </FieldGroup>
        <LoginButton></LoginButton>
      </div>
    </Card>
  );
}
