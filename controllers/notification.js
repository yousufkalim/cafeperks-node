// init
const admin = require("../helpers/firebaseConfig");

// export
module.exports = {
  pushNotificattion,
};

// push notification controller function
function pushNotificattion(req, res) {
  try {
    const token = req.body.fcmToken;
    const message = req.body.message;
    {
      /* message should be an object with title and body 
    so that the notification is not shown as a 
    silent notification but an actual push notification */
    }
    const options = {
      priority: "high",
      timeToLive: 60 * 60 * 24,
    };
    // firebase admin function to send push notification
    admin
      .messaging()
      .sendToDevice(token, message, options)
      .then(() => res.status(200).send("Notification sent successfully"))
      .catch((error) => res.status(500).send(error));
  } catch (err) {
    console.log("error---->", err.message);
    res.status(500).send(err);
  }
}
