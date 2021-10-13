// init
const admin = require("firebase-admin");
const serviceAccount = require("./cafe-perks-firebase-adminsdk-sh5dg-7e1163b82c");

// initializing firebase app
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

// export
module.exports = admin;
