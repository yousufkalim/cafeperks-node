const config = require("../config.json");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const db = require("../helpers/db");
const SpecialItemList = db.SpecialItemList;

module.exports = {
  getAll,
  getById,
  create,
  update,
  _delete,
};
async function getAll(req, res, next) {
  try {
    cuisineList = await SpecialItemList.find();
    res.json({ cuisineList });
  } catch (err) {
    res.status(500).json(err);
  }
}

async function getById(req, res, next) {
  try {
    const cuisineList = await SpecialItemList.findById(req.params.id);
    cuisineList ? res.json(cuisineList) : res.sendStatus(404);
  } catch (err) {
    res.status(500).json(err);
  }
}

async function create(req, res, next) {
  try {
    let userParams = req.body;
    const order = new SpecialItemList(userParams);
    // save user
    const cuisineList = await order.save();
    res.json({ status: "200", message: "Added successfully", cuisineList });
  } catch (err) {
    res.status(500).json(err);
  }
}
async function update(req, res, next) {
  try {
    const doc = await SpecialItemList.findById(req.params.id);
    if (!doc) throw "Dish Name does not exist";
    console.log("id", doc, req.body);
    Object.assign(doc, req.body);
    const updateStatus = await doc.save();
    res.json({ status: 204 });
  } catch (err) {
    res.status(500).json(err);
  }
}

async function _delete(req, res, next) {
  try {
    await SpecialItemList.findByIdAndRemove(req.params.id);
    res.json({ message: "special items deleted" });
  } catch (err) {
    res.status(500).json(err);
  }
}
