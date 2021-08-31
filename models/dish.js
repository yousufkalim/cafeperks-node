const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const mongoosePaginate = require("mongoose-paginate-v2");

const schema = new Schema({
  dish_name: { type: String },
  dish_description: { type: String },
  dish_images: [{ type: String }],
  rating: { type: Number },
  distance: { type: Number },
  price: { type: String, default: "0" },
  discount: { type: Boolean, default: false },
  discount_price: { type: String, default: "0" },
  dish_type: { type: Schema.Types.ObjectId, ref: "dishtypes" },
  tags: [{ type: String, value: [String] }],
  resturant_id: { type: Schema.Types.ObjectId, ref: "Resturant" },
  createdDate: { type: Date, default: Date.now },
  // special_item: [{ type: Schema.Types.ObjectId, ref: "specialItems" }],
  ratingCount: { type: Number, required: false, default: 0 },
  category: { type: Schema.Types.ObjectId, ref: "category" },
  isActive: { type: Boolean, default: true }, // enabling/disabling dish
});
schema.plugin(mongoosePaginate);
schema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform: function (doc, ret) {
    delete ret._id;
    delete ret.hash;
  },
});

module.exports = mongoose.model("Dish", schema);
