const config = require("../config.json");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const db = require("../helpers/db");
const { urlencoded } = require("body-parser");
const DishList = db.DishList;
module.exports = {
  getAll,
  getById,
  create,
  update,
  _delete,
};
async function getAll(req, res, next) {
  try {
    const orders = await DishList.find();
    res.json(orders);
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  const dishList = await DishList.findById(req.params.id);
  dishList ? res.json(dishList) : res.sendStatus(404);
}

async function create(req, res, next) {
  try {
    let userParams = req.body;
    const order = new DishList(userParams);
    // save user
    const orderData = await order.save();
    res.json({
      status: "200",
      message: "Added successfully",
      dishList: orderData,
    });
  } catch (err) {
    next(err);
  }
}
async function update(req, res, next) {
  try {
    const doc = await DishList.findById(req.params.id);
    if (doc.activeApproved != req.activeApproved) {
      Object.assign(doc, req.body);
      const updateStatus = await doc.save();
      res.json({});
    }
  } catch (err) {
    next(err);
  }
}

async function _delete(req, res, next) {
  try {
    await DishList.findByIdAndRemove(req.params.id);
    res.json({});
  } catch (err) {
    next(err);
  }
}
