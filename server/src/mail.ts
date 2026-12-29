export const sendAuthEmail = async (
  to: string,
  subject: string,
  link: string
) => {
  const apiKey = process.env.SENDGRID_API_KEY;
  if (!apiKey) {
    console.log(`Auth email to ${to}: ${subject} ${link}`);
    return;
  }

  const response = await fetch("https://api.sendgrid.com/v3/mail/send", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      personalizations: [{ to: [{ email: to }] }],
      from: { email: process.env.MAIL_FROM || "ventwithstrangers@gmail.com" },
      subject,
      content: [{ type: "text/plain", value: `${subject}\n\n${link}` }],
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Could not send email: ${response.status} ${body}`);
  }
};
