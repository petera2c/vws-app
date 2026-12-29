export const sendAuthEmail = async (
  to: string,
  subject: string,
  link: string
) => {
  console.log(`Auth email to ${to}: ${subject} ${link}`);
};
