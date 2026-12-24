"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, KeyRound, LogOut, RefreshCw, ShieldAlert } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ActionButton, BrutalCard, MonoLabel } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";

function VerifyEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const initialEmail = searchParams.get("email") || "";
  const urlError = searchParams.get("error") || "";

  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [sending, setSending] = useState(false);
  const [sentMessage, setSentMessage] = useState("");
  const [error, setError] = useState(urlError);

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSentMessage("");

    if (!email.trim() || !otp.trim()) {
      setError("Enter your registered email and the verification OTP code.");
      return;
    }

    setVerifying(true);
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), otp: otp.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid or expired OTP code.");
        setVerifying(false);
        return;
      }
      toast("Email verified! Welcome to SmartLab.", "success");
      router.push(data.redirectTo || "/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error");
      setVerifying(false);
    }
  }

  async function handleResend() {
    setError("");
    setSentMessage("");

    if (!email.trim()) {
      setError("Enter the email address you registered with.");
      return;
    }

    setSending(true);
    try {
      const res = await fetch("/api/auth/resend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not resend verification OTP.");
        return;
      }
      setSentMessage(data.message || "Verification OTP dispatched. Check your inbox.");
      toast("Verification OTP sent!", "success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error");
    } finally {
      setSending(false);
    }
  }

  async function handleSignOut() {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
    } catch {
      // Ignore if unconfigured
    }
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-tech-grid flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-4 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-mono text-xs font-black text-slate-700 uppercase hover:text-sky-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to SmartLab
          </Link>
          <Link
            href="/login"
            className="font-mono text-xs font-bold text-sky-700 uppercase hover:underline"
          >
            Sign In →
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
              <MonoLabel>PSG ITECH SMARTLAB // OTP VERIFICATION</MonoLabel>
              <h1 className="font-display text-xl font-black tracking-tight text-slate-950 uppercase">
                Verify Your Email
              </h1>
            </div>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-slate-700">
            Enter the verification OTP sent to{" "}
            <span className="font-mono font-black text-slate-950">
              {email || "your registered email"}
            </span>{" "}
            to activate your account.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2 border-2 border-rose-700 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-900"
            >
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {sentMessage && (
            <div className="mt-4 flex items-start gap-2 border-2 border-emerald-700 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-950">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
              <span>{sentMessage}</span>
            </div>
          )}

          <form onSubmit={handleVerifyOtp} className="mt-5 space-y-3.5">
            <div>
              <label
                htmlFor="verify-email-input"
                className="mb-1 block font-mono text-[10px] font-black uppercase"
              >
                Registered Email Address
              </label>
              <input
                id="verify-email-input"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@psgitech.ac.in"
                className="w-full border-2 border-slate-900 bg-white px-3 py-2 text-sm font-medium focus:border-sky-700 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="verify-otp-input"
                className="mb-1 block font-mono text-[10px] font-black uppercase"
              >
                Email Verification OTP *
              </label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-slate-400" />
                <input
                  id="verify-otp-input"
                  type="text"
                  inputMode="numeric"
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  placeholder="Enter OTP code"
                  maxLength={10}
                  className="w-full border-2 border-slate-900 bg-white py-2.5 pr-3 pl-9 font-mono text-sm font-black tracking-widest focus:border-sky-700 focus:outline-none"
                />
              </div>
            </div>

            <ActionButton
              type="submit"
              variant="primary"
              size="lg"
              disabled={verifying}
              className="w-full"
            >
              {verifying ? "Verifying OTP..." : "Verify & Activate Account"}
            </ActionButton>
          </form>

          <div className="mt-3">
            <ActionButton
              type="button"
              variant="secondary"
              size="sm"
              disabled={sending}
              onClick={handleResend}
              className="w-full"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${sending ? "animate-spin" : ""}`} />
              {sending ? "Sending OTP..." : "Resend Verification OTP"}
            </ActionButton>
          </div>

          <div className="mt-5 flex items-center justify-between border-t-2 border-slate-200 pt-4 text-xs">
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex cursor-pointer items-center gap-1 font-mono text-[11px] font-bold text-slate-600 uppercase hover:text-slate-950"
            >
              <LogOut className="h-3.5 w-3.5" />
              Switch Account
            </button>
            <Link
              href="/register"
              className="font-mono text-[11px] font-black text-sky-700 uppercase hover:underline"
            >
              Register Another
            </Link>
          </div>
        </BrutalCard>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-tech-grid flex items-center justify-center font-mono text-xs font-bold uppercase">
          Loading Verification Portal...
        </div>
      }
    >
      <VerifyEmailContent />
    </React.Suspense>
  );
}
