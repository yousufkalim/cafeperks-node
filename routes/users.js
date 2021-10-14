const express = require("express");
const router = express.Router();
const {
  authenticate,
  getAll,
  getById,
  getCurrentById,
  create,
  updatePassword,
  update,
  _delete,
  createSocial,
  authenticateSocial,
  updateUserByadminSide,
  addCreditCard,
  removeCreditCard,
  logout,
} = require("../controllers/user");
const multer = require("multer");

var storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/users");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const uploadUsers = multer({ storage: storage });

// routes
router.post("/authenticate", authenticate);
router.put("/logout", logout);
router.post("/authenticate_social", authenticateSocial);

router.post("/register", uploadUsers.single("photo"), create);
router.post("/register_social", createSocial);

router.get("/", getAll);
router.get("/current", getCurrentById);
router.get("/:id", getById);
router.put("/:id", uploadUsers.single("photo"), update);
// update profile password
router.put("/updatePassword/:id", updatePassword);
router.put("/updateuserbyadmin/:id", updateUserByadminSide);
router.put("/addCreditCard/:id", addCreditCard); // Id in Params is User Id
router.put("/removeCreditCard/:id", removeCreditCard); // Id in Params is User Id
router.delete("/:id", _delete);

module.exports = router;

// function removeUserCreditCard(req, res, next) {
//   userService
//     .removeCreditCard(req.params.id)
//     .then((user) =>
//       user
//         ? res.json({ status: 200, user })
//         : res.status(400).json({ status: 400, message: "User Not Found" })
//     )
//     .catch((err) => next(err));
// }

// function addUserCreditCard(req, res, next) {
//   userService
//     .addCreditCard(req.params.id, req.body)
//     .then((user) => {
//       !user
//         ? res.status(404).json({ status: 404, message: "User Not Found" })
//         : user === "error"
//         ? res.status(400).json({
//             status: 400,
//             message: "Delete Prvious Card Then Add a New One",
//           })
//         : res.json({ status: 200, user });
//     })
//     .catch((err) => next(err));
// }

// function updateuserbyadmin(req, res, next) {
//   userService
//     .updateUserByadminSide(req.params.id, req.body)
//     .then((user) =>
//       user
//         ? res.json({ status: 200, user })
//         : res
//             .status(400)
//             .json({ status: 400, message: "email or password is incorrect" })
//     )
//     .catch((err) => next(err));
// }

// function authenticate(req, res, next) {
//   userService
//     .authenticate(req.body)
//     .then((user) =>
//       user
//         ? res.json({ status: 200, user })
//         : res
//             .status(400)
//             .json({ status: 400, message: "email or password is incorrect" })
//     )
//     .catch((err) => next(err));
// }

// function authenticateSocial(req, res, next) {
//   userService
//     .authenticateSocial(req.body)
//     .then((user) =>
//       user
//         ? res.json({ status: 200, user })
//         : res
//             .status(400)
//             .json({ status: 400, message: "email or password is incorrect" })
//     )
//     .catch((err) => next(err));
// }

// function registerSocial(req, res, next) {
//   userService
//     .createSocial(req.body)
//     .then((user) =>
//       user
//         ? res.json({ status: 200, user })
//         : res
//             .status(400)
//             .json({ status: 400, message: "email or password is incorrect" })
//     )
//     .catch((err) => next(err));
// }

// function register(req, res, next) {
//   userService
//     .create(req.body)
//     .then(() => res.json({ status: 200, message: "successfully register" }))
//     .catch((err) => next(err));
// }

// function getAll(req, res, next) {
//   userService
//     .getAll()
//     .then((users) => res.json({ status: 200, users }))
//     .catch((err) => next(err));
// }

// function getCurrent(req, res, next) {
//   userService
//     .getById(req.user.sub)
//     .then((user) => (user ? res.json(user) : res.sendStatus(404)))
//     .catch((err) => next(err));
// }

// function getById(req, res, next) {
//   userService
//     .getById(req.params.id)
//     .then((user) => (user ? res.json(user) : res.sendStatus(404)))
//     .catch((err) => next(err));
// }

// function update(req, res, next) {
//   userService
//     .update(req.params.id, req.body)
//     .then((user) => res.json(user))
//     .catch((err) => next(err));
// }

// function _delete(req, res, next) {
//   userService
//     .delete(req.params.id)
//     .then(() => res.json({}))
//     .catch((err) => next(err));
// }
