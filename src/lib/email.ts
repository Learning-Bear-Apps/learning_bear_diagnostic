// Transactional email through ZeptoMail (US data centre). ZEPTOMAIL_TOKEN holds
// the whole Authorization header value ("Zoho-enczapikey …").

const FROM = { address: "lessons@learningbear.app", name: "Learning Bear" };
const REPLY_TO = "siva@hotcode.app";

export async function sendEmail(to: string, subject: string, html: string, text: string): Promise<boolean> {
  const token = process.env.ZEPTOMAIL_TOKEN;
  if (!token) {
    console.error("email: ZEPTOMAIL_TOKEN not set");
    return false;
  }
  try {
    const res = await fetch("https://api.zeptomail.com/v1.1/email", {
      method: "POST",
      headers: { Authorization: token, "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        from: FROM,
        to: [{ email_address: { address: to } }],
        reply_to: [{ address: REPLY_TO }],
        subject,
        htmlbody: html,
        textbody: text,
        track_clicks: false,
        track_opens: false,
      }),
      cache: "no-store",
    });
    if (!res.ok) {
      console.error("email: zeptomail", res.status, (await res.text()).slice(0, 300));
      return false;
    }
    return true;
  } catch (e) {
    console.error("email: send failed", e);
    return false;
  }
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** The "your lessons are unlocked" email with the personal access link. */
export function accessEmail({ link, amount, paymentId }: { link: string; amount: number; paymentId: string }) {
  const rupees = `₹${amount.toLocaleString("en-IN")}`;
  const subject = "Your Learning Bear lessons are unlocked";
  const text = [
    "Hi,",
    "",
    "Thank you for your payment. Lessons 4 to 10 of the Learning Bear fractions course are now unlocked on the phone you paid from.",
    "",
    "To open them on another phone or tablet, use your personal link:",
    link,
    "",
    "Keep this link private. It opens the lessons for your child.",
    "",
    `Payment ID: ${paymentId}`,
    `Amount: ${rupees}`,
    "",
    "Questions or a refund? Just reply to this email.",
    "",
    "Learning Bear",
    "https://learningbear.app",
  ].join("\n");
  const html = `<!doctype html><html><body style="margin:0;padding:24px;background:#f6faf9;font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif;color:#1d2b29">
<div style="max-width:480px;margin:0 auto;background:#fff;border-radius:16px;padding:24px">
<p style="margin:0 0 16px;font-size:13px;font-weight:800;letter-spacing:.12em;color:#00695f">LEARNING BEAR</p>
<h1 style="margin:0 0 12px;font-size:22px">Your lessons are unlocked 🎉</h1>
<p style="font-size:16px;line-height:1.5">Thank you for your payment. Lessons 4 to 10 of the fractions course are now open on the phone you paid from.</p>
<p style="font-size:16px;line-height:1.5">To open them on another phone or tablet, use your personal link:</p>
<p style="margin:20px 0"><a href="${esc(link)}" style="display:inline-block;background:#00695f;color:#fff;text-decoration:none;font-weight:700;padding:14px 22px;border-radius:12px">Open the lessons</a></p>
<p style="font-size:13px;color:#5b6b68;word-break:break-all">${esc(link)}</p>
<p style="font-size:14px;line-height:1.5;color:#5b6b68">Keep this link private. It opens the lessons for your child.</p>
<p style="font-size:14px;line-height:1.5;color:#5b6b68">Payment ID: ${esc(paymentId)}<br>Amount: ${rupees}</p>
<p style="font-size:14px;line-height:1.5">Questions or a refund? Just reply to this email.</p>
<p style="font-size:14px;margin-top:24px">Learning Bear · <a href="https://learningbear.app" style="color:#00695f">learningbear.app</a></p>
</div></body></html>`;
  return { subject, html, text };
}
