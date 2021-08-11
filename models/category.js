const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const schema = new Schema({
  category: { type: String, required: true, unique: true },
  isActive: { type: Boolean, default: true },
});

module.exports = mongoose.model("category", schema);
