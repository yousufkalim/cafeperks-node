const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const schema = new Schema({
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true },
  password: { type: String, required: true },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  address: { type: String, required: true }, // adding user address
  createdDate: { type: Date, default: Date.now },
  // role for managing login system for admin and simple user.
  role: { type: String, default: "user" },
  isSocial: { type: Boolean, default: false },
  cartCount: { type: Number, default: 0 },
  token: { type: String },
  creditCard: {
    name: String,
    lastFourDigits: String,
    customerId: String,
    isNull: { type: Boolean, default: true },
  },
  photo: {
    type: String,
    default:
      "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png",
  },
  fcmToken: { type: String },
});

schema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform: function (doc, ret) {
    delete ret._id;
    delete ret.hash;
  },
});

module.exports = mongoose.model("User", schema);
