const express = require("express");
const router = express.Router();
const { getAll, update } = require("../controllers/slider");

const multer = require("multer");

var storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/slider");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const uploadSlider = multer({ storage: storage });

// routes
router.get("/", getAll);
router.post("/", uploadSlider.array("images", 3), update);

module.exports = router;
