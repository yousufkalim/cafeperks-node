require("rootpath")();
require("dotenv").config();
const express = require("express");
const app = express();
const cors = require("cors");
const bodyParser = require("body-parser");
const jwt = require("./helpers/jwt");
const errorHandler = require("./helpers/error-handler");
const Pusher = require("pusher");
const logger = require("morgan");
// const puhserConfig = require("./config.json");
// var pusher = new Pusher({
//   appId: "1073236",
//   key: "d79fc14e3d2ace9e71d1",
//   Secret: "f394aafba56eaa6878da",
//   cluster: "ap2",
//   encrypted: true,
// });

// pusher.trigger("my-channel", "my-event", {
//   message: "hello world",
// });

app.use(cors());
app.use(logger("dev"));
const path = require("path");
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// app.use('/uploads/restaurant',express.static(path.join(__dirname,'uploads/restaurant')))
// app.use('/uploads/dishes',express.static(path.join(__dirname,'uploads/dishes')))
// app.use('/uploads/qrCodes',express.static(path.join(__dirname,'uploads/qrCodes'))) // Commented as these are not working on Ubuntu server

app.use("/uploads/restaurant", express.static("uploads/restaurant"));
app.use("/uploads/dishes", express.static("uploads/dishes"));
app.use("/uploads/qrCodes", express.static("uploads/qrCodes"));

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

// start server
const port = process.env.PORT || 5000;
const server = app.listen(port, function () {
  console.log("Server listening on port " + port);
});
