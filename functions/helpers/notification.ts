const admin = require("firebase-admin");
const sgMail = require("@sendgrid/mail");

const { sendGridApiKey } = require("../config/keys");
sgMail.setApiKey(sendGridApiKey);

const createNotification = async (
  emailNotificationInformation:
    | { html: string; subject: string }
    | undefined,
  link: string,
  message: string,
  userID: string
) => {
  if (!userID) return;

  await admin.firestore().collection("notifications").add({
    hasSeen: false,
    link,
    message,
    server_timestamp: admin.firestore.Timestamp.now().toMillis(),
    userID,
  });

  /*
  if (
    emailNotificationInformation &&
    process.env.FUNCTIONS_EMULATOR !== "true"
  ) {

    admin
      .auth()
      .getUser(userID)
      .then((user) => {
        if (user.email) {
          const { html, subject } = emailNotificationInformation;

          const msg = {
            to: user.email,
            from: "ventwithstrangers@gmail.com",
            subject,
            html,
          };
          sgMail
            .send(msg)
            .then(() => {
              console.log("Email sent");
            })
            .catch((error) => {
              console.error(error);
            });
        }
      });
  }*/
};

module.exports = { createNotification };
