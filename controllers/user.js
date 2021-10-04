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

module.exports = {
  authenticate,
  getAll,
  getById,
  getCurrentById,
  create,
  update,
  _delete,
  createSocial,
  authenticateSocial,
  updateUserByadminSide,
  addCreditCard,
  removeCreditCard,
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
        ? res.json({
            status: 200,
            message: "User Login Successfully",
            user: userData,
          })
        : res
            .status(400)
            .json({ status: 400, message: "email or password is incorrect" });
    } else {
      res.status(400).send({ message: "Email or Password is invalid." });
    }
  } catch (err) {
    res.status(500).json(err);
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
    res.status(500).json(err);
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
    res.status(500).json(err);
  }
}

async function getById(req, res, next) {
  try {
    let user = await User.findById(req.params.id);
    user ? res.json(user) : res.sendStatus(404);
  } catch (err) {
    res.status(500).json(err);
  }
}

async function getCurrentById(req, res, next) {
  try {
    let user = await User.findById(req.user.sub);
    user ? res.json(user) : res.sendStatus(404);
  } catch (err) {
    res.status(500).json(err);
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
    res.status(500).json(err);
  }
}

async function create(req, res, next) {
  try {
    // validate

    if (await User.findOne({ email: req.body.email })) {
      return res
        .status(400)
        .json({ message: 'Email "' + req.body.email + '" is already taken' });
    }

    if (req.file) {
      req.body = { ...req.body, photo: req.file.path };
    }

    const user = new User(req.body);

    // hash password
    if (req.body.password) {
      user.password = bcrypt.hashSync(req.body.password, 10);
      user.cartCount = await getCartCount(user.id);
    }

    // save user
    await user.save();
    return res.json({ status: 200, message: "successfully register" });
  } catch (err) {
    res.status(500).json(err);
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

    if (req.file) {
      req.body = { ...req.body, photo: req.file.path };
    }

    if (req.body.password != undefined) {
      if (await bcrypt.compare(req.body.password, user.password)) {
        req.body.password = req.body.newPassword;
        req.body.password = await bcrypt.hash(req.body.password, 10);
        // copy userParam properties to user
        Object.assign(user, req.body);

        userData = await user.save();
        res.json({ user: userData });
      } else {
        res.json({ message: "Incorrect old password" });
      }
    } else {
      // copy userParam properties to user
      delete userParam.body.password;
      delete userParam.body.newPassword;
      Object.assign(user, req.body);
      userData = await user.save();
      res.json({ user: userData });
    }
  } catch (err) {
    res.status(500).json(err);
  }
}

async function _delete(req, res, next) {
  try {
    await User.findByIdAndRemove(req.params.id);
    res.json({ message: "user deleted" });
  } catch (err) {
    res.status(500).json(err);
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
    res.status(500).json(err);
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
    res.status(500).json(err);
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
    userInDb
      ? res.json({ status: 200, user: userInDb })
      : res.status(400).json({ status: 400, message: "User Not Found" });
  } catch (err) {
    res.status(500).json(err);
  }
}
