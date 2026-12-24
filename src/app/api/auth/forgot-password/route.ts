import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createAdminSupabase, createServerSupabase } from "@/lib/supabase/server";
import { isServiceRoleConfigured, isSupabaseConfigured } from "@/lib/supabase/config";
import { checkRateLimit } from "@/lib/security/rate-limit";
import {
  buildPasswordResetOtpEmailHtml,
  hasCustomEmailTransport,
  sendEmailNotification,
} from "@/lib/notifications/email";

const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
});

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured() || !isServiceRoleConfigured()) {
    return NextResponse.json(
      { error: "Supabase credentials are not configured on the server." },
      { status: 503 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = forgotPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Valid email is required." },
      { status: 400 }
    );
  }

  const email = parsed.data.email.toLowerCase();
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";

  const ipRl = checkRateLimit(`forgot-ip:${ip}`, 30, 60_000);
  if (!ipRl.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Retry in ${ipRl.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  const emailRl = checkRateLimit(`forgot-email:${email}`, 5, 60_000);
  if (!emailRl.allowed) {
    return NextResponse.json(
      { error: `Please wait ${emailRl.retryAfterSeconds}s before requesting another OTP.` },
      { status: 429 }
    );
  }

  const admin = createAdminSupabase();
  const { data: profileRow } = await admin
    .from("profiles")
    .select("id, full_name, is_active, deleted_at")
    .ilike("email", email)
    .maybeSingle();

  if (!profileRow || !profileRow.is_active || profileRow.deleted_at) {
    return NextResponse.json(
      { error: "No active SmartLab account found for this email address." },
      { status: 404 }
    );
  }

  if (await hasCustomEmailTransport()) {
    const { data: linkData, error: linkError } = await admin.auth.admin.generateLink({
      type: "recovery",
      email,
    });

    if (linkError || !linkData?.properties?.email_otp) {
      return NextResponse.json(
        { error: linkError?.message || "Unable to generate password reset OTP." },
        { status: 400 }
      );
    }

    const mailRes = await sendEmailNotification({
      to: email,
      subject: "PSG iTech SmartLab // Password Reset OTP",
      html: buildPasswordResetOtpEmailHtml({
        recipientName: profileRow.full_name,
        otpCode: linkData.properties.email_otp,
        email,
      }),
    });

    if (!mailRes.sent) {
      return NextResponse.json(
        { error: `Failed to send reset OTP (${mailRes.reason || "mailer error"}).` },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      deliveryProvider: mailRes.provider || "smtp",
      message: "Password reset OTP sent to your email. Check your inbox and spam folder.",
    });
  }

  const supabase = await createServerSupabase();
  const { error: resetErr } = await supabase.auth.resetPasswordForEmail(email);
  if (resetErr) {
    return NextResponse.json({ error: resetErr.message }, { status: 400 });
  }

  return NextResponse.json({
    ok: true,
    deliveryProvider: "supabase",
    message: "Password reset OTP sent to your email. Check your inbox and spam folder.",
  });
}
