"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  RefreshCw,
  ShieldAlert,
} from "lucide-react";
import { ActionButton, BrutalCard, MonoLabel } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";

function ForgotPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const [step, setStep] = useState<"request" | "reset">("request");
  const [email, setEmail] = useState(searchParams.get("email") || "");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [sending, setSending] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [infoMessage, setInfoMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSendOtp(e?: React.FormEvent) {
    if (e) e.preventDefault();
    setError("");
    setInfoMessage("");

    if (!email.trim()) {
      setError("Enter your registered email address.");
      return;
    }

    setSending(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to send password reset OTP.");
        return;
      }
      setInfoMessage(data.message || "Password reset OTP sent. Check your inbox.");
      setStep("reset");
      toast("Reset OTP sent to your email", "success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error");
    } finally {
      setSending(false);
    }
  }

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setInfoMessage("");

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setResetting(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          otp: otp.trim(),
          newPassword,
          confirmPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to reset password.");
        setResetting(false);
        return;
      }

      toast("Password changed! Sign in with your new password.", "success");
      router.push("/login");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error");
      setResetting(false);
    }
  }

  return (
    <div className="min-h-screen bg-tech-grid flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-4 flex items-center justify-between">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 font-mono text-xs font-black text-slate-700 uppercase hover:text-sky-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Sign In
          </Link>
        </div>

        <BrutalCard className="shadow-brutal-6 p-6 sm:p-8">
          <div className="flex items-center gap-3 border-b-2 border-slate-900 pb-4">
            <div className="shadow-brutal-2 flex h-11 w-11 shrink-0 items-center justify-center border-2 border-slate-900 bg-white p-0.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/psgitech-crest.png"
                alt="PSG iTech Crest"
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <MonoLabel>PSG ITECH SMARTLAB // PASSWORD RECOVERY</MonoLabel>
              <h1 className="font-display text-xl font-black tracking-tight text-slate-950 uppercase">
                Reset Password with OTP
              </h1>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2 border-2 border-rose-700 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-900"
            >
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {infoMessage && (
            <div className="mt-4 flex items-start gap-2 border-2 border-emerald-700 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-950">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
              <span>{infoMessage}</span>
            </div>
          )}

          {step === "request" ? (
            <form onSubmit={handleSendOtp} className="mt-5 space-y-4">
              <p className="text-xs leading-relaxed text-slate-600">
                Enter your registered email address to receive a one-time password (OTP) for
                changing your password.
              </p>

              <div>
                <label
                  htmlFor="forgot-email"
                  className="mb-1.5 block font-mono text-[11px] font-black tracking-wider text-slate-800 uppercase"
                >
                  Registered Email
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-slate-400" />
                  <input
                    id="forgot-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@psgitech.ac.in"
                    className="w-full border-2 border-slate-900 bg-white py-2.5 pr-3 pl-9 text-sm font-medium focus:border-sky-700 focus:outline-none"
                  />
                </div>
              </div>

              <ActionButton
                type="submit"
                variant="primary"
                size="lg"
                disabled={sending}
                className="w-full"
              >
                {sending ? "Sending OTP..." : "Send Password Reset OTP"}
              </ActionButton>
            </form>
          ) : (
            <form onSubmit={handleResetPassword} className="mt-5 space-y-3.5">
              <div>
                <label
                  htmlFor="reset-email"
                  className="mb-1 block font-mono text-[10px] font-black uppercase"
                >
                  Registered Email
                </label>
                <input
                  id="reset-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border-2 border-slate-900 bg-slate-50 px-3 py-2 text-sm font-medium focus:border-sky-700 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="reset-otp"
                  className="mb-1 block font-mono text-[10px] font-black uppercase"
                >
                  OTP Code *
                </label>
                <div className="relative">
                  <KeyRound className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-slate-400" />
                  <input
                    id="reset-otp"
                    type="text"
                    inputMode="numeric"
                    required
                    maxLength={10}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                    placeholder="Enter OTP from email"
                    className="w-full border-2 border-slate-900 bg-white py-2.5 pr-3 pl-9 font-mono text-sm font-black tracking-widest focus:border-sky-700 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="reset-new-pw"
                  className="mb-1 block font-mono text-[10px] font-black uppercase"
                >
                  New Password (min 8 chars) *
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-slate-400" />
                  <input
                    id="reset-new-pw"
                    type={showPw ? "text" : "password"}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    className="w-full border-2 border-slate-900 bg-white py-2.5 pr-10 pl-9 text-sm font-medium focus:border-sky-700 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    aria-label={showPw ? "Hide password" : "Show password"}
                    className="absolute top-2.5 right-2.5 p-1 text-slate-500 hover:text-slate-900"
                  >
                    {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="reset-confirm-pw"
                  className="mb-1 block font-mono text-[10px] font-black uppercase"
                >
                  Confirm New Password *
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-slate-400" />
                  <input
                    id="reset-confirm-pw"
                    type={showPw ? "text" : "password"}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full border-2 border-slate-900 bg-white py-2.5 pr-3 pl-9 text-sm font-medium focus:border-sky-700 focus:outline-none"
                  />
                </div>
              </div>

              <ActionButton
                type="submit"
                variant="primary"
                size="lg"
                disabled={resetting}
                className="w-full"
              >
                {resetting ? "Updating Password..." : "Verify OTP & Change Password"}
              </ActionButton>

              <ActionButton
                type="button"
                variant="secondary"
                size="sm"
                disabled={sending}
                onClick={() => handleSendOtp()}
                className="w-full"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${sending ? "animate-spin" : ""}`} />
                {sending ? "Resending OTP..." : "Resend OTP"}
              </ActionButton>
            </form>
          )}
        </BrutalCard>
      </div>
    </div>
  );
}

export default function ForgotPasswordPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-tech-grid flex items-center justify-center font-mono text-xs font-bold uppercase">
          Loading Password Recovery...
        </div>
      }
    >
      <ForgotPasswordContent />
    </React.Suspense>
  );
}
