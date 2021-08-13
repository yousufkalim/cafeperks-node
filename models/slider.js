const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const schema = new Schema({
  images: { type: Array, default: ["url1", "url2", "url3"] },
  phone: { type: String, default: "03001333105" },
});

module.exports = mongoose.model("slider", schema);
