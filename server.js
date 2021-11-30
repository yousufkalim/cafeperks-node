require("rootpath")();
require("dotenv").config();
const express = require("express");
const app = express();
const cors = require("cors");
const errorHandler = require("./helpers/error-handler");
const logger = require("morgan");
const server = require("http").createServer(app);
const io = require("socket.io")(server, {
  cors: {
    origin: "*",
  },
});
const db = require("./helpers/db");
const Chat = db.Chat;

app.use(cors());
app.use(logger("dev"));
const path = require("path");
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// app.use('/uploads/restaurant',express.static(path.join(__dirname,'uploads/restaurant')))
// app.use('/uploads/dishes',express.static(path.join(__dirname,'uploads/dishes')))
// app.use('/uploads/qrCodes',express.static(path.join(__dirname,'uploads/qrCodes'))) // Commented as these are not working on Ubuntu server

app.use("/uploads", express.static("uploads"));
app.use("/", express.static("views"));
app.use("/privacy-policy", express.static("views/privacy.html"));

// use JWT auth to secure the api
//app.use(jwt());

// api routes

app.use("/users", require("./routes/users"));
app.use("/resturants", require("./routes/resturant"));
app.use("/dishList", require("./routes/dishList"));

app.use("/dishs", require("./routes/dish"));
app.use("/cart", require("./routes/cart"));
app.use("/orders", require("./routes/order"));
app.use("/tags", require("./routes/tags"));
app.use("/dishType", require("./routes/dishType"));
app.use("/cuisineType", require("./routes/cuisineType"));
app.use("/specialItems", require("./routes/specialItems"));
app.use("/card", require("./routes/card"));
app.use("/rating", require("./routes/rating"));
app.use("/rating_queue", require("./routes/ratingQueue"));

app.use("/chat", require("./routes/chat"));
app.use("/forgotPassword", require("./routes/forgot"));
app.use("/filter", require("./routes/filter"));

app.use("/tables", require("./routes/tables"));

app.use("/slider", require("./routes/slider"));

app.use("/category", require("./routes/category"));

// global error handler
app.use(errorHandler);

// Socket Connection
io.on("connection", (socket) => {
  console.log("User Connected");
  var useris = socket.handshake.query.userConnectionId;
  socket.join(useris);

  /*
  ======================
    Do not touch this
  ======================
  */

  socket.on("sendMessage", async (payload) => {
    const params = payload;
    const chatObj = await Chat.findById(params.chat_id);

    if (chatObj) {
      const message = {
        message: params.message,
        from: params.from,
        date: Date().toString(),
        isRead: false,
      };
      chatObj.messages.push(message);
      await chatObj.save();
      message.restaurant_id = chatObj.restaurant_id;
      message.user_id = chatObj.user_id;

      console.log("Send Message ---> ", payload);

      io.emit(params.chat_id, message);
      io.emit("table-assigned", message);
    } else {
      io.emit(`chat-dismissed-${params.chat_id}`, {
        success: false,
        message: "The chat has been dismissed.",
      });
    }
  });

  // Waiter Request Bell for restaurant
  socket.on("waiter-request", (payload) => {
    io.emit("waiter-request", payload);
  });

  exports.socket = socket;
  exports.io = io;
});

// start server
const port = process.env.PORT || 5000;
server.listen(port, function () {
  console.log("Server listening on port " + port);
});
