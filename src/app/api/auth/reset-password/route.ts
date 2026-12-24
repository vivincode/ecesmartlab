import { createClient } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createAdminSupabase } from "@/lib/supabase/server";
import { isServiceRoleConfigured, isSupabaseConfigured } from "@/lib/supabase/config";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { logAuditEvent } from "@/lib/auth/guards";

const resetPasswordSchema = z
  .object({
    email: z.string().trim().email("Enter a valid email address"),
    otp: z
      .string()
      .trim()
      .regex(/^\d{6,10}$/, "Enter the numeric OTP code sent to your email"),
    newPassword: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(128, "Password is too long"),
    confirmPassword: z.string().min(8, "Please confirm your new password"),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured() || !isServiceRoleConfigured()) {
    return NextResponse.json(
      { error: "Supabase credentials are not configured on the server." },
      { status: 503 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = resetPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid password reset input." },
      { status: 400 }
    );
  }

  const email = parsed.data.email.toLowerCase();
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";

  const rl = checkRateLimit(`reset-pw:${ip}:${email}`, 6, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many reset attempts. Retry in ${rl.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  // Stateless client so verifying the recovery OTP does not attach a session cookie directly
  const pubClient = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );

  const { data: verifyData, error: verifyErr } = await pubClient.auth.verifyOtp({
    email,
    token: parsed.data.otp,
    type: "recovery",
  });

  if (verifyErr || !verifyData.user) {
    return NextResponse.json(
      { error: verifyErr?.message || "Invalid or expired OTP code." },
      { status: 400 }
    );
  }

  const admin = createAdminSupabase();
  const { error: updateErr } = await admin.auth.admin.updateUserById(verifyData.user.id, {
    password: parsed.data.newPassword,
  });

  if (updateErr) {
    return NextResponse.json({ error: updateErr.message }, { status: 400 });
  }

  await logAuditEvent({
    actorId: verifyData.user.id,
    action: "password_reset_via_otp",
    entityType: "profile",
    entityId: verifyData.user.id,
    summary: `Reset account password via email OTP (${email})`,
    ipAddress: ip,
  });

  return NextResponse.json({
    ok: true,
    message: "Password updated successfully. You can now sign in with your new password.",
  });
}
