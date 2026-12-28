const functions = require("firebase-functions/v1");

const readConfig = () => {
  try {
    return functions.config();
  } catch (error) {
    console.log("functions.config() is unavailable", error);
    return {};
  }
};

const config = readConfig();
const secret = config.secret || {};

module.exports = {
  sendGridApiKey: secret.sendgrid_api_key || "",
};
