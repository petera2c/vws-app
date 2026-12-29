export const sendAuthEmail = async (
  to: string,
  subject: string,
  link: string
) => {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.log(`Auth email to ${to}: ${subject} ${link}`);
    return;
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from:
        process.env.MAIL_FROM ||
        "Vent With Strangers <noreply@ventwithstrangers.com>",
      to: [to],
      subject,
      text: `${subject}\n\n${link}`,
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Could not send email: ${response.status} ${body}`);
  }
};
