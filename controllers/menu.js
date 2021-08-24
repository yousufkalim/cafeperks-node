const config = require("../config.json");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const db = require("../helpers/db");
const Menu = db.Menu;

module.exports = {
  getAll,
  getById,
  create,
  update,
  _delete,
};

async function getAll(req, res, next) {
  try {
    users = await Menu.find();
    res.json(users);
  } catch (err) {
    res.status(500).json(err);
  }
}

async function getById(req, res, next) {
  try {
    user = await Menu.findById(req.params.id);
    user ? res.json(user) : res.sendStatus(404);
  } catch (err) {
    res.status(500).json(err);
  }
}

async function create(req, res, next) {
  try {
    if (req.file !== undefined && req.file !== null) {
      req.body.menu_image = req.file.path;
    }

    // validate

    const menu = new Menu(req.body);
    // save user
    const resturantData = await menu.save();

    res.json({
      status: "200",
      message: "successfully register",
      resturantData,
    });
  } catch (err) {
    res.status(500).json(err);
  }
}

async function update(req, res, next) {
  try {
    // upload file if available
    if (req.file !== undefined && req.file !== null) {
      req.body.resturant_image = req.file.path;
    }
    const menu = await Menu.findById(req.params.id);

    if (!menu) throw "res not found";

    // copy userParam properties to user
    // console.log('test',resturant,menuParams.body);
    Object.assign(menu, req.body);

    await menu.save();
    res.json({});
  } catch (err) {
    res.status(500).json(err);
  }
}

async function _delete(req, res, next) {
  try {
    await Menu.findByIdAndRemove(req.params.id);
    res.json({});
  } catch (err) {
    res.status(500).json(err);
  }
}
