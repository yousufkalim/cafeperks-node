// init
const admin = require("./firebaseConfig");

// export
module.exports = {
  pushNotificattion,
};

// push notification controller function
function pushNotificattion(token, title, body) {
  /* message should be an object with title and body 
    so that the notification is not shown as a 
    silent notification but an actual push notification */

  const message_notification = {
    notification: {
      title,
      body,
    },
  };
  const options = {
    priority: "high",
    timeToLive: 60 * 60 * 24,
  };

  // firebase admin function to send push notification
  console.log(token);
  return admin.messaging().sendToDevice(token, message_notification, options);
}
