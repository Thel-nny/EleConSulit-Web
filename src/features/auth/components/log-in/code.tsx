"use client";
import React, { useState, useMemo } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  Zap,
} from "lucide-react";

type NavTab =
  | "dashboard"
  | "properties"
  | "devices"
  | "alerts"
  | "guide"
  | "settings"
  | "profile";

export default function Login() {
  const [activeTab, setActiveTab] = useState<NavTab>("dashboard");
  // Authentication state
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");
  const [loginEmail, setLoginEmail] = useState("admin@eleconsulit.ph");
  const [loginPassword, setLoginPassword] = useState("admin12345");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  // Sign up fields
  const [signUpName, setSignUpName] = useState("");
  const [signUpEmail, setSignUpEmail] = useState("");
  const [signUpPassword, setSignUpPassword] = useState("");
  const [signUpConfirm, setSignUpConfirm] = useState("");
  const [verificationCode, setVerificationCode] = useState("ECS-ILOILO-01");
  const [adminName, setAdminName] = useState("Engr. Camille Mendoza");

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3600);
  };

  const handleSignInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim() || !loginPassword.trim()) {
      setAuthNotice("Please enter your administrator email and password.");
      return;
    }
    setAuthNotice(null);
    setIsAuthenticated(true);
    setActiveTab("dashboard");
  };

  const handleSignUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!signUpName.trim() || !signUpEmail.trim() || !signUpPassword.trim()) {
      setAuthNotice(
        "Please complete all required administrator registration fields."
      );
      return;
    }
    if (signUpPassword !== signUpConfirm) {
      setAuthNotice("Password confirmation does not match.");
      return;
    }
    if (verificationCode.trim().toUpperCase() !== "ECS-ILOILO-01") {
      setAuthNotice("Invalid Iloilo City administrator verification code.");
      return;
    }
    setAdminName(signUpName.trim());
    setLoginEmail(signUpEmail.trim());
    setAuthNotice(null);
    setIsAuthenticated(true);
    setActiveTab("dashboard");
    triggerToast("Administrator account verified and signed in.");
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F1F5F4] px-6 py-12 font-sans text-slate-900">
      <div className="w-full max-w-md">
        {/* Brand Header */}
        <div className="mb-7 flex flex-col items-center text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#123C38] text-white shadow-md">
            <Zap className="h-6 w-6 text-teal-300" />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-2xl font-extrabold tracking-tight text-slate-900">
              eleconsulit
            </span>
            <span className="rounded-md border border-teal-200 bg-teal-50 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#0D9488]">
              System administration
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-500">
            Iloilo City ESP32-S3-CAM &amp; OCR Submeter Telemetry Console
          </p>
        </div>

        {/* Auth Card */}
        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-8 shadow-xl shadow-slate-900/5">
          {authNotice && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-xs font-medium text-amber-800">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <span>{authNotice}</span>
            </div>
          )}

          {authMode === "signin" ? (
            <form onSubmit={handleSignInSubmit} className="space-y-5">
              <div>
                <h1 className="text-xl font-bold text-slate-900">
                  Administrator Sign In
                </h1>
                <p className="mt-1 text-xs text-slate-500">
                  Sign in to monitor properties, ESP32 nodes, OCR frames, and
                  system alerts.
                </p>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Email address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 outline-none transition focus:border-[#0D9488] focus:ring-2 focus:ring-teal-500/15"
                    placeholder="admin@eleconsulit.ph"
                    required
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setAuthNotice(
                        "Password recovery link queued for admin@eleconsulit.ph."
                      )
                    }
                    className="text-xs font-semibold text-[#0D9488] hover:text-[#0F766E]"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-10 text-sm text-slate-900 outline-none transition focus:border-[#0D9488] focus:ring-2 focus:ring-teal-500/15"
                    placeholder="••••••••••"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-600">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-[#0D9488] focus:ring-[#0D9488]"
                  />
                  Remember me on this workstation
                </label>
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#123C38] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#0D9488]"
              >
                Sign in to Admin Console
                <ArrowRight className="h-4 w-4" />
              </button>

              <div className="border-t border-slate-100 pt-4 text-center text-xs text-slate-500">
                Need operator credentials?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setAuthNotice(null);
                    setAuthMode("signup");
                  }}
                  className="font-bold text-[#0D9488] hover:underline"
                >
                  Create an administrator account
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSignUpSubmit} className="space-y-4">
              <div>
                <h1 className="text-xl font-bold text-slate-900">
                  Create Administrator Account
                </h1>
                <p className="mt-1 text-xs text-slate-500">
                  Provision an authorized Iloilo City telemetry operator
                  profile.
                </p>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Full name
                </label>
                <input
                  type="text"
                  value={signUpName}
                  onChange={(e) => setSignUpName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-[#0D9488]"
                  placeholder="Engr. Camille Mendoza"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Email address
                </label>
                <input
                  type="email"
                  value={signUpEmail}
                  onChange={(e) => setSignUpEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-[#0D9488]"
                  placeholder="operator@eleconsulit.ph"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Password
                  </label>
                  <input
                    type="password"
                    value={signUpPassword}
                    onChange={(e) => setSignUpPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-[#0D9488]"
                    placeholder="••••••••"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Confirm password
                  </label>
                  <input
                    type="password"
                    value={signUpConfirm}
                    onChange={(e) => setSignUpConfirm(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-[#0D9488]"
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Administrator verification code
                </label>
                <div className="relative">
                  <KeyRound className="pointer-events-none absolute left-3.5 top-2.5 h-4 w-4 text-teal-600" />
                  <input
                    type="text"
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value)}
                    className="w-full rounded-xl border border-teal-200 bg-teal-50/40 py-2 pl-10 pr-3.5 font-mono text-sm font-bold text-[#123C38] outline-none focus:border-[#0D9488]"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#123C38] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#0D9488]"
              >
                Create account
              </button>

              <div className="border-t border-slate-100 pt-3 text-center text-xs text-slate-500">
                Already have an administrator account?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setAuthNotice(null);
                    setAuthMode("signin");
                  }}
                  className="font-bold text-[#0D9488] hover:underline"
                >
                  Back to sign in
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
