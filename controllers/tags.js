const config = require("../config.json");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const db = require("../helpers/db");
const Tags = db.Tags;

module.exports = {
  getAll,
};
async function getAll(req, res, next) {
  try {
    users = await Tags.find();
    res.json({ status: 200, users });
  } catch (err) {
    res.status(500).json(err);
  }
}
