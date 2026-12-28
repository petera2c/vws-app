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
  amazonAccessKeyID: secret.amazon_access_key_id || "",
  amazonSecretAccessKey: secret.amazon_secret_access_key || "",
  amazonBucket: secret.amazon_bucket || "",
  sendGridApiKey: secret.sendgrid_api_key || "",
};
