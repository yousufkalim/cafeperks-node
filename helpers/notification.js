// init
const admin = require("./firebaseConfig");

// export
module.exports = {
  pushNotificattion,
};

// push notification controller function
function pushNotificattion(token, title, message) {
      /* message should be an object with title and body 
    so that the notification is not shown as a 
    silent notification but an actual push notification */
    
    const options = {
      priority: "high",
      timeToLive: 60 * 60 * 24,
    };

    // firebase admin function to send push notification
    return admin
      .messaging()
      .sendToDevice(token, {title, message}, options)
  
}
