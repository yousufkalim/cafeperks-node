const config = require("../config.json");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const db = require("../helpers/db");
const DishType = db.DishType;

module.exports = {
  getAll,
  getById,
  create,
  update,
  _delete,
};
async function getAll(req, res, next) {
  try {
    users = await DishType.find();
    res.json({ status: 200, users });
  } catch (err) {
    res.status(500).json(err);
  }
}
async function getById(req, res, next) {
  try {
    const dishList = await DishType.findById(req.params.id);
    dishList ? res.json(dishList) : res.sendStatus(404);
  } catch (err) {
    res.status(500).json(err);
  }
}

async function create(req, res, next) {
  try {
    let userParams = req.body;
    const order = new DishType(userParams);
    // save user
    const orderData = await order.save();
    res.json({
      status: "200",
      message: "Added successfully",
      dishList: orderData,
    });
  } catch (err) {
    res.status(500).json(err);
  }
}
async function update(req, res, next) {
  try {
    const doc = await DishType.findById(req.params.id);
    if (!doc) throw "Dish Name does not exist";
    console.log("id", doc, req.body);
    Object.assign(doc, req.body);
    const updateStatus = await doc.save();
    res.json({ updateStatus });
  } catch (err) {
    res.status(500).json(err);
  }
}

async function _delete(req, res, next) {
  try {
    await DishType.findByIdAndRemove(req.params.id);
    res.json({ message: "dish type deleted" });
  } catch (err) {
    res.status(500).json(err);
  }
}
