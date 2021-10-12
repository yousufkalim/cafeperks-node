// init
const express = require("express");
const router = express.Router();
const { pushNotificattion } = require("../controllers/notification");

// routes
router.post("/", pushNotificattion);

// export
module.exports = router;
