const config = require("../config.json");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const db = require("../helpers/db");
const CousineTypeList = db.CousineTypeList;

module.exports = {
  getAll,
  getById,
  create,
  update,
  _delete,
};
async function getAll(req, res, next) {
  try {
    cuisineList = await CousineTypeList.find();
    res.json({ cuisineList });
  } catch (err) {
    res.status(500).json(err);
  }
}

async function getById(req, res, next) {
  try {
    const cuisineList = await CousineTypeList.findById(req.params.id);
    cuisineList ? res.json(cuisineList) : res.sendStatus(404);
  } catch (err) {
    res.status(500).json(err);
  }
}

async function create(req, res, next) {
  try {
    let userParams = req.body;
    console.log("cuisine", req);
    const order = new CousineTypeList(userParams);
    // save user
    const cuisineList = await order.save();
    res.json({ status: "200", message: "Added successfully", cuisineList });
  } catch (err) {
    res.status(500).json(err);
  }
}
async function update(req, res, next) {
  try {
    const doc = await CousineTypeList.findById(req.params.id);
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
    await CousineTypeList.findByIdAndRemove(req.params.id);
    res.json({ message: "Cusine type deleted" });
  } catch (err) {
    res.status(500).json(err);
  }
}
