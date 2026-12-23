// Outbound email. Sends through Resend's HTTP API when RESEND_API_KEY is set.
// Without a key:
//   - in development, the message (including any link) is printed to the
//     server console so you can still complete the flow locally;
//   - in production, sending fails loudly instead of pretending it worked,
//     so an employer is never told "check your inbox" for a mail that was
//     never sent.

type Email = { to: string; subject: string; text: string }

export async function sendEmail({ to, subject, text }: Email): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY

  if (!apiKey) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('RESEND_API_KEY is not set; cannot send email.')
    }
    console.info(`\n[email:dev] To: ${to}\nSubject: ${subject}\n\n${text}\n`)
    return
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM ?? 'ApexLink <onboarding@resend.dev>',
      to,
      subject,
      text,
    }),
  })

  if (!res.ok) {
    throw new Error(`Email send failed: ${res.status} ${await res.text()}`)
  }
}
