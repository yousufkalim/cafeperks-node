const configs = require("../config.json");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const db = require("../helpers/db");
const User = db.User;
const Cart = db.Cart;
const Table = db.Tables;
const Stripe = require("stripe");
const user = require("../models/user");
const stripe_sk = configs.stripe_sk;
const stripe = Stripe(stripe_sk);

const {
  TWILIO_ACCOUNT_SID,
  TWILIO_AUTH_TOKEN,
  TWILIO_NUMBER,
} = require("../config.json");
const accountSid = TWILIO_ACCOUNT_SID;
const authToken = TWILIO_AUTH_TOKEN;
const twilio = require("twilio")(accountSid, authToken);

module.exports = {
  authenticate,
  getAll,
  getById,
  create,
  update,
  _delete,
  createSocial,
  authenticateSocial,
  updateUserByadminSide,
  addCreditCard,
  removeCreditCard,
  verifyOTP,
  resendOTP,
};

async function authenticate(req, res, next) {
  try {
    const email = req.body.email;
    const password = req.body.password;
    const user = await User.findOne({ email });

    if (user && bcrypt.compareSync(password, user.password)) {
      const token = jwt.sign({ sub: user.id }, configs.secret, {
        expiresIn: "7d",
      });
      user.cartCount = await getCartCount(user.id);
      const table = await getAssignedTable(user.id);
      if (table != null) {
        userData = {
          ...user.toJSON(),
          token,
          table,
        };
        userData
          ? res.json({ status: 200, user: userData })
          : res
              .status(400)
              .json({ status: 400, message: "email or password is incorrect" });
      }

      userData = {
        ...user.toJSON(),
        token,
      };
      userData
        ? res.json({ status: 200, user: userData })
        : res
            .status(400)
            .json({ status: 400, message: "email or password is incorrect" });
    } else {
      res.status(400).send("Email or Password is invalid.")
    }
  } catch (err) {
    next(err);
  }
}

async function authenticateSocial(req, res, next) {
  try {
    const user = await User.findOne({ email: req.body.email });

    if (user && bcrypt.compareSync("1122", user.password)) {
      const token = jwt.sign({ sub: user.id }, configs.secret, {
        expiresIn: "7d",
      });
      user.cartCount = await getCartCount(user.id);
      const table = await getAssignedTable(user.id);
      if (table != null) {
        userData = {
          ...user.toJSON(),
          token,
          table,
        };
        userData
          ? res.json({ status: 200, user: userData })
          : res
              .status(400)
              .json({ status: 400, message: "email or password is incorrect" });
      }

      userData = {
        ...user.toJSON(),
        token,
      };
      userData
        ? res.json({ status: 200, user: userData })
        : res
            .status(400)
            .json({ status: 400, message: "email or password is incorrect" });
    } else {
      userData = await createSocial(req.body);
      userData
        ? res.json({ status: 200, user: userData })
        : res
            .status(400)
            .json({ status: 400, message: "email or password is incorrect" });
    }
  } catch (err) {
    next(err);
  }
}

async function getCartCount(id) {
  const cart = await Cart.find({ user_id: id });
  if (cart != null) {
    return cart.length;
  } else return 0;
}

async function getAssignedTable(id) {
  console.log(id);
  const table = await Table.findOne({ users_id: id })
    .populate("resturant_id")
    .exec();
  console.log(JSON.stringify(table, null, 2));
  if (table != null && table != undefined) {
    let tableData = {
      user_id: null,
      restaurant_id: table.resturant_id.id,
      table_id: table.id,
      id: null,
      restaurantImage: table.resturant_id.resturant_image,
    }; // id: is chat id

    if (
      table.users_id != undefined &&
      table.users_id.length > 0 &&
      table.chats_id != undefined &&
      table.chats_id.length > 0
    ) {
      for (let i = 0; i < table.users_id.length; i++) {
        if (table.users_id[i] == id) {
          tableData.user_id = id;
          if (table.chats_id[i] != undefined) {
            tableData.id = table.chats_id[i];
            break;
          }
        }
      }
    }
    if (tableData.id != null && tableData.user_id != null) return tableData;
  }
  return null;
}

async function getAll(req, res, next) {
  try {
    users = await User.find();
    res.json({ status: 200, users });
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    user = await User.findById(req.params.id);
    user ? res.json(user) : res.sendStatus(404);
  } catch (err) {
    next(err);
  }
}

async function createSocial(req, res, next) {
  try {
    // validate

    if (await User.findOne({ email: req.body.email })) {
      const user = await User.findOne({ email: req.body.email });
      const token = jwt.sign({ sub: user.id }, configs.secret, {
        expiresIn: "7d",
      });
      userData = {
        ...user.toJSON(),
        token,
      };
      userData
        ? res.json({ status: 200, user: userData })
        : res
            .status(400)
            .json({ status: 400, message: "email or password is incorrect" });
    }

    const user = new User(req.body);

    // hash password
    user.password = bcrypt.hashSync("1122", 10);
    user.isSocial = true;
    user.cartCount = await getCartCount(user.id);

    // save user
    await user.save();

    const token = jwt.sign({ sub: user.id }, configs.secret, {
      expiresIn: "7d",
    });
    userData = {
      ...user.toJSON(),
      token,
    };
    userData
      ? res.json({ status: 200, user: userData })
      : res
          .status(400)
          .json({ status: 400, message: "email or password is incorrect" });
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    // validate

    if (await User.findOne({ email: req.body.email })) {
      throw 'Email "' + req.body.email + '" is already taken';
    }

    // Validating phone number
    if (await User.findOne({ phone: req.body.phone })) {
      throw 'Phone number "' + req.body.phone + '" already exist';
    }

    const user = new User(req.body);

    // genrate 6 digit otp
    let date = new Date();

    const otp = date
      .getTime()
      .toString()
      .slice(date.getTime().toString().length - 6);

    // hash password
    if (req.body.password) {
      user.password = bcrypt.hashSync(req.body.password, 10);
      user.cartCount = await getCartCount(user.id);
      user.otp = otp;
    }

    // sending otp to number
    twilio.messages
      .create({
        body: otp,
        from: TWILIO_NUMBER,
        to: req.body.phone,
      })
      .then(async () => {
        // save user
        await user.save();
        return res.json({ status: 200, message: "successfully register" });
      })
      .catch((e) => {
        return res.send({ status: 500, message: e.message });
      });
  } catch (err) {
    next(err);
  }
}

async function resendOTP(req, res, next) {
  try {
    const user = await User.findOne({ phone: req.body.phone });
    // sending otp to number
    twilio.messages
      .create({
        body: user.otp,
        from: TWILIO_NUMBER,
        to: req.body.phone,
      })
      .then(async () => {
        // save user
        return res.send({ status: 200, message: "OTP resent" });
      })
      .catch((e) => {
        return res.send({ status: 500, message: e.message });
      });
  } catch (err) {
    next(err);
  }
}

async function verifyOTP(req, res, next) {
  try {
    let user = await User.findOne({ otp: req.body.otp });
    if (!user) {
      throw "Invalid OTP";
    } else {
      user.isVerified = true;
      user.set("otp", undefined, { strict: false });
      userData = await user.save();
      res.json({ user: userData });
    }
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const user = await User.findById(req.params.id);
    //    console.log(JSON.stringify(user));

    // validate
    if (!user) throw "User not found";
    // if (await User.findOne({ email: userParam.email })) {
    //     throw 'Email "' + userParam.email + '" is already taken';
    // }

    // hash password if it was entered
    if (req.body.password != undefined) {
      console.log(req.body.password, user.password);
      if (await bcrypt.compare(req.body.password, user.password)) {
        req.body.password = req.body.newPassword;
        req.body.password = await bcrypt.hash(req.body.password, 10);
        // copy userParam properties to user
        Object.assign(user, req.body);

        userData = await user.save();
        res.json({ user: userData });
      } else {
        Object.assign(user, req.body);
        userData = await user.save();
        res.json({ user: userData });
      }
    } else {
      // copy userParam properties to user
      Object.assign(user, req.body);

      userData = await user.save();
      res.json({ user: userData });
    }
  } catch (err) {
    next(err);
  }
}

async function _delete(req, res, next) {
  try {
    await User.findByIdAndRemove(req.params.id);
    res.json({});
  } catch (err) {
    next(err);
  }
}

async function updateUserByadminSide(req, res, next) {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, {
      $set: { ...req.body },
    }).select("-password");
    user
      ? res.json({ status: 200, user })
      : res
          .status(400)
          .json({ status: 400, message: "email or password is incorrect" });
  } catch (err) {
    next(err);
  }
}

async function addCreditCard(req, res, next) {
  try {
    const { name, token, lastFourDigits } = req.body;

    const userInDb = await User.findById(req.params.id);
    if (!userInDb) {
      res.status(404).json({ status: 404, message: "User Not Found" });
    }

    // to check if the user already has a card or not
    // if he already has the card he needs to delete and then add a new one
    if (!userInDb.creditCard.isNull) {
      res.status(400).json({
        status: 400,
        message: "Delete Prvious Card Then Add a New One",
      });
    }

    const customer = await stripe.customers.create({
      name,
      email: userInDb.email,
      source: token,
      description: "Customer Creted for payment purposes",
    });

    userInDb.creditCard.lastFourDigits = lastFourDigits;
    userInDb.creditCard.customerId = customer.id;
    userInDb.creditCard.name = name;
    userInDb.creditCard.isNull = false;

    const user = await userInDb.save();

    // const userInDb = User.findByIdAndUpdate(
    //   user_id,
    //   {
    //     $set: {
    //       creditCard: { name, number, month, year, code },
    //     },
    //   },
    //   { new: true }
    // );

    res.json({ status: 200, user });
  } catch (err) {
    next(err);
  }
}

// To delete a user card
async function removeCreditCard(req, res, next) {
  try {
    const user_id = req.params.id;
    const userInDb = await User.findByIdAndUpdate(
      user_id,
      {
        $set: {
          creditCard: {
            name: "",
            lastFourDigits: "",
            customerId: "",
            isNull: true,
          },
        },
      },
      { new: true }
    );
    if (!userInDb) return null;
    userInDb
      ? res.json({ status: 200, user: userInDb })
      : res.status(400).json({ status: 400, message: "User Not Found" });
  } catch (err) {
    next(err);
  }
}
