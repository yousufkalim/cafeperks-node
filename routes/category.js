const express = require("express");
const router = express.Router();
const { getAll, create, disable, _delete } = require("../controllers/category");

// routes
router.get("/", getAll);
router.post("/", create);
router.put("/:id", disable);
router.delete("/:id", _delete);

module.exports = router;
