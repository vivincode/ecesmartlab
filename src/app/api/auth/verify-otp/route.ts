import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { logAuditEvent } from "@/lib/auth/guards";

const verifyOtpSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  otp: z
    .string()
    .trim()
    .regex(/^\d{6,10}$/, "Enter the numeric OTP code sent to your email"),
});

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase credentials are not configured on the server." },
      { status: 503 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = verifyOtpSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Valid email and OTP code are required." },
      { status: 400 }
    );
  }

  const email = parsed.data.email.toLowerCase();
  const otp = parsed.data.otp;
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const rl = checkRateLimit(`verify-otp:${ip}:${email}`, 8, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many verification attempts. Retry in ${rl.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  const cookiesToApply: { name: string; value: string; options: CookieOptions }[] = [];
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
          cookiesToApply.push(...cookiesToSet);
        },
      },
    }
  );

  // Signup generates a 'signup' OTP; resends generate a 'magiclink' OTP.
  let verifiedUserId: string | null = null;
  let lastErrorMessage = "Invalid or expired verification code.";

  for (const otpType of ["signup", "magiclink", "email"] as const) {
    const { data, error } = await supabase.auth.verifyOtp({
      email,
      token: otp,
      type: otpType,
    });
    if (!error && data.user?.email_confirmed_at) {
      verifiedUserId = data.user.id;
      break;
    }
    if (error?.message) {
      lastErrorMessage = error.message;
    }
  }

  if (!verifiedUserId) {
    return NextResponse.json({ error: lastErrorMessage }, { status: 400 });
  }

  await logAuditEvent({
    actorId: verifiedUserId,
    action: "email_verified_via_otp",
    entityType: "profile",
    entityId: verifiedUserId,
    summary: `Verified email address via OTP (${email})`,
    ipAddress: ip,
  });

  const res = NextResponse.json({
    ok: true,
    redirectTo: "/dashboard",
  });

  for (const { name, value, options } of cookiesToApply) {
    res.cookies.set(name, value, options);
  }

  return res;
}
