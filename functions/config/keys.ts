const emptyKeys = {
  amazonAccessKeyID: "",
  amazonSecretAccessKey: "",
  amazonBucket: "",
  sendGridApiKey: "",
};

const loadKeys = () => {
  try {
    if (process.env.NODE_ENV === "production") {
      return require("./productionKeys");
    }
    return require("./localKeys");
  } catch (error) {
    console.log("Unable to load function keys", error);
    return emptyKeys;
  }
};

module.exports = loadKeys();
