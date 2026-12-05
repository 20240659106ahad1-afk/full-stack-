import { Resend } from "npm:resend@4.0.0"

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders })
  }

  try {
    const { email, otp_code, transaction_id } = await req.json()

    if (!email || !otp_code || !transaction_id) {
      return new Response(
        JSON.stringify({ error: "Missing required fields: email, otp_code, transaction_id" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      )
    }

    const resendApiKey = Deno.env.get("RESEND_API_KEY")
    if (!resendApiKey) {
      // If no Resend key, return success but log — OTP is stored in DB for verification
      console.log(`OTP for ${email}: ${otp_code} (Transaction: ${transaction_id}) — no email service configured`)
      return new Response(
        JSON.stringify({ success: true, message: "OTP generated (email service not configured — check database)" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      )
    }

    const resend = new Resend(resendApiKey)

    const { error } = await resend.emails.send({
      from: "Bangladesh Tours <onboarding@resend.dev>",
      to: email,
      subject: `Your Booking Verification Code — ${transaction_id}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px;">
          <div style="background: linear-gradient(135deg, #0a3d62, #0d6efd); border-radius: 12px 12px 0 0; padding: 24px; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 24px;">Bangladesh Travel & Tours</h1>
          </div>
          <div style="border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 12px 12px; padding: 32px 24px;">
            <h2 style="color: #0a3d62; margin-top: 0;">Booking Verification</h2>
            <p style="color: #4a5568; font-size: 15px;">Please use the following 6-digit code to verify your booking:</p>
            <div style="text-align: center; margin: 24px 0;">
              <div style="display: inline-block; background: #f7f9fc; border: 2px solid #0d6efd; border-radius: 8px; padding: 16px 32px; font-size: 36px; font-weight: bold; letter-spacing: 0.5rem; color: #0a3d62;">${otp_code}</div>
            </div>
            <p style="color: #718096; font-size: 14px;">Transaction ID: <strong style="color: #0a3d62;">${transaction_id}</strong></p>
            <p style="color: #718096; font-size: 14px;">This code will expire in 10 minutes.</p>
            <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
            <p style="color: #a0aec0; font-size: 12px; text-align: center;">If you did not request this code, please ignore this email.</p>
          </div>
        </div>
      `,
    })

    if (error) {
      console.error("Resend error:", error)
      return new Response(
        JSON.stringify({ error: "Failed to send email: " + error.message }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      )
    }

    return new Response(
      JSON.stringify({ success: true, message: "OTP sent to " + email }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    )
  } catch (err) {
    console.error("Unexpected error:", err)
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    )
  }
})
