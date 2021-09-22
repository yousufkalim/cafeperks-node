const config = require("config.json");
const mongoose = require("mongoose");
const connectionOptions = {
  useCreateIndex: true,
  useNewUrlParser: true,
  useUnifiedTopology: true,
  useFindAndModify: false,
};
// mongoose.connect(
//   process.env.MONGODB_URI || config.connectionString,
//   connectionOptions
// );
// mongoose.connect('mongodb://REDACTED:REDACTED@table-mongo-db.ysqaq.mongodb.net/<dbname>?retryWrites=true&w=majority',connectionOptions)
mongoose
  .connect(process.env.DB_URL || 
    "mongodb://REDACTED:REDACTED@cluster0.es81r.mongodb.net/cafeperks",
    // "mongodb://localhost:27017/cafePerks",
    connectionOptions
  )
  .then(() => {
    console.log("We are connected with database :)");
  })
  .catch((err) => {
    console.log("DB Error", err);
  });
// mongoose.connect(
//   "mongodb://REDACTED:REDACTED@cluster0.es81r.mongodb.net/Atable",
//   connectionOptions
// );
mongoose.Promise = global.Promise;

module.exports = {
  User: require("../models/user"),
  Resturant: require("../models/resturant"),
  Menu: require("../models/menu"),
  Dish: require("../models/dish"),

  Cart: require("../models/cart"),
  Order: require("../models/order"),
  Tags: require("../models/tags"),
  DishType: require("../models/dishType"),
  DishList: require("../models/dishList"),

  Tables: require("../models/tables"),
  Chat: require("../models/chat"),
  CousineTypeList: require("../models/cuisineType"),
  SpecialItemList: require("../models/specialItems"),
  Card: require("../models/card"),
  Rating: require("../models/rating"),
  RatingQueue: require("../models/ratingQueue"),
  Filters: require("../models/filter"),
  Slider: require("../models/slider"),
  Category: require("../models/category"),
};
