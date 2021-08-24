const config = require("../config.json");
const db = require("../helpers/db");
const { Dish } = require("../helpers/db");
const Rating = db.Rating;
module.exports = {
  getAll,
  getById,
  create,
  update,
  _delete,
};

async function getAll(req, res, next) {
  try {
    const message = await Rating.find();
    res.json(message);
  } catch (err) {
    res.status(500).json(err);
  }
}

async function getById(req, res, next) {
  try {
    let message = await Rating.find({ user_id: req.params.id })
      .populate("dish_id")
      .populate("restaurant_id");

    // chat.messages.map((item, index) => {
    //   if (!item.isRead) {
    //     chat.messages[index].isRead = true;
    //   }
    // });
    // chat.markModified("messages");
    // const data = await chat.save();
    message ? res.json(message) : res.sendStatus(404);
  } catch (err) {
    res.status(500).json(err);
  }
}

async function create(req, res, next) {
  try {
    let userParams = req.body;

    let dish = await Dish.findById(userParams.dish_id);
    if (dish.rating === undefined) {
      dish.ratingCount += 1;
      dish.rating = userParams.rating;
      await dish.save();

      //   await Rating.findByIdAndDelete(userParams.rating_id);
    }
    if (dish.rating != undefined) {
      let averageRating = (dish.rating + userParams.rating) / 2;
      dish.ratingCount += 1;
      dish.rating = averageRating;
      await dish.save();

      //await Rating.findByIdAndDelete(userParams.rating_id);
    }
    // dish.rating = 5;
    // await dish.save();
    const ratingParams = {
      dish_id: userParams.dish_id,
      rating: userParams.rating,
      message: userParams.message,
      user_id: userParams.user_id,
      resturant_id: userParams.resturant_id,
    };
    const rating = await new Rating(ratingParams).save();

    res.json({ message: dish });
  } catch (err) {
    res.status(500).json(err);
  }
}
async function update(req, res, next) {
  try {
    const rating = await Rating.findById(req.params.id);
    res.json({ rating });
  } catch (err) {
    res.status(500).json(err);
  }
}

async function _delete(req, res, next) {
  try {
    await Rating.findByIdAndRemove(req.params.id);
    res.json({ message: "rating deleted" });
  } catch (err) {
    res.status(500).json(err);
  }
}
