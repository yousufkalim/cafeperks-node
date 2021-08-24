const config = require("../config.json");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const db = require("../helpers/db");
const Card = db.Card;

module.exports = {
  getAll,
  getById,
  create,
  update,
  _delete,
};
async function getAll(req, res, next) {
  try {
    const cuisineList = await Card.find();
    res.status(200).json({ cuisineList });
  } catch (err) {
    res.status(500).json(err);
  }
}

async function getById(req, res, next) {
  try {
    const card = await Card.findOne().where({ user_id: req.params.id });
    card ? res.json(card) : res.sendStatus(404);
  } catch (err) {
    res.status(500).json(err);
  }
}

async function create(req, res, next) {
  try {
    let userParams = req.body;
    const card = await Card.findOne().where({ user_id: userParams.user_id });
    console.log(JSON.stringify(card));
    if (card != null && card.length != 0) {
      Object.assign(card, userParams);
      card = await card.save();
      res.json({ status: "200", message: "Added successfully", card });
    } else {
      const card = new Card(userParams);
      // save user
      card = await card.save();
      res.json({ status: "200", message: "Added successfully", card });
    }
  } catch (err) {
    console.log(err.message);
    res.status(500).json(err);
  }
}
async function update(req, res, next) {
  try {
    const doc = await Card.findById(req.params.id);
    if (!doc) throw "Card detail does not exist";
    Object.assign(doc, req.body);
    const updateStatus = await doc.save();
    res.json({ status: 204 });
  } catch (err) {
    res.status(500).json(err);
  }
}

async function _delete(req, res, next) {
  try {
    await Card.findByIdAndRemove(req.params.id);
    res.json({ message: "Card deleted" });
  } catch (err) {
    res.status(500).json(err);
  }
}
