const config = require("../config.json");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const db = require("../helpers/db");
const { urlencoded } = require("body-parser");
const { use } = require("../routes/dish");
const Cart = db.Cart;
const Dish = db.Dish;
const Order = db.Order;
const Chat = db.Chat;
const Pusher = require("pusher");
const Rating = db.Rating;
const RatingQueue = db.RatingQueue;
const { appId, key, secret, cluster } = require("../config.json");
const pusher = new Pusher({
  appId,
  key,
  secret,
  cluster,
  useTLS: true,
});
const mongoose = require("mongoose");
const Stripe = require("stripe");
const fs = require("fs");
const { nextTick } = require("process");
const stripe_sk = config.stripe_sk;
const stripe = Stripe(stripe_sk);

module.exports = {
  getAll,
  getById,
  create,
  updateStatus,
  getPastOrderById,
  getPastOrderByUserId,
  _delete,
};
async function getAll(req, res, next) {
  try {
    users = await Order.find().populate("resturant_id user_id");
    res.json({ status: 200, users });
  } catch (err) {
    next(err);
  }
}

async function getPastOrderByUserId(req, res, next) {
  try {
    const orderDetail = await Order.find({
      user_id: req.params.user_id,
    }).populate("resturant_id");

    orderDetail ? res.json({ status: 200, orderDetail }) : res.sendStatus(404);
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const chats = await Chat.find({ restaurant_id: req.params.user_id });
    if (chats != null) {
      let count = 0;
      chats.forEach((element) => {
        count += element.messages.length;
      });
    }

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const orderDetail = await Order.find({ resturant_id: id }).populate([
      {
        path: "cart_id",
        model: "Cart",
        populate: {
          path: "dish_id",
          model: "Dish",
        },
      },
    ]);
    // .where({ $or: [{ order_status: 0 }, { createdDate: { $gte: today } }] });

    orderDetail ? res.json({ status: 200, orderDetail }) : res.sendStatus(404);
  } catch (err) {
    next(err);
  }
}

async function getPastOrderById(req, res, next) {
  try {
    const orderDetail = await Order.find({
      resturant_id: req.params.user_id,
    }).populate([
      {
        path: "cart_id",
        model: "Cart",
        populate: {
          path: "dish_id",
          model: "Dish",
        },
      },
    ]);
    orderDetail ? res.json({ status: 200, orderDetail }) : res.sendStatus(404);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    let userParams = req.body;
    const order = new Order(userParams);
    // save user

    const user_id = userParams.user_id;
    const restaurant_id = userParams.resturant_id;
    const cartItems = [...userParams.cart_items];
    const dish_id = [];
    cartItems.forEach((element) => {
      dish_id.push(element.dish_id.id);
    });

    const orderData = await order.save();

    await orderData
      .populate("resturant_id")
      .populate("dish_id")
      .populate("user_id")
      .execPopulate();

    const ratingParams = {
      user_id: user_id,
      restaurant_id: restaurant_id,
      dish_id: dish_id,
    };
    const rating = new RatingQueue(ratingParams);
    await rating.save();
    console.log(JSON.stringify(rating));

    pusher.trigger(userParams.resturant_id, "food-ordered", {
      ...orderData._doc,
      for: "restaurant",
    });
    // pusher.trigger(userParams.user_id, "food-ordered", orderData);

    res.json({ status: "200", message: "successfully Add", orderData });
  } catch (err) {
    next(err);
  }
}
async function updateStatus(req, res, next) {
  // const doc = await Order.findById(id);
  // console.log(doc);
  // doc.order_status = userParam.order_status;
  // const updateStatus = await doc.save();
  // pusher.trigger("orderStatusChangeChannel", "status-changed", updateStatus);

  // return updateStatus;

  const { order_status } = req.body;

  // Order status 1 is for acceptance
  // If order is accepted then a payment is cut from the users card and sent to restaurant

  // Order status 2 is for rejection

  if (order_status === "2" || order_status === "3") {
    const doc = await Order.findByIdAndUpdate(
      req.params.id,
      {
        $set: { order_status },
      },
      { new: true }
    );
    if (!doc) {
      updateStatus = null;
      updateStatus
        ? res.json({ status: 200, updateStatus, message: "Success" })
        : res.status(404).json({ status: 200, message: "User Not Found" });
    }

    updateStatus = doc;
    updateStatus
      ? res.json({ status: 200, updateStatus, message: "Success" })
      : res.status(404).json({ status: 200, message: "User Not Found" });
  } else if (order_status === "1") {
    try {
      const doc = await Order.findByIdAndUpdate(
        req.params.id,
        {
          $set: { order_status },
        },
        { new: true }
      ).populate("resturant_id user_id");
      if (!doc) {
        updateStatus = null;
        updateStatus
          ? res.json({ status: 200, updateStatus, message: "Success" })
          : res.status(404).json({ status: 200, message: "User Not Found" });
      }

      const charge = await stripe.charges.create({
        amount: doc.total_price * 100,
        currency: "eur",
        receipt_email: doc.user_id.email,
        transfer_data: {
          destination: doc.resturant_id.bank.stripeID,
          amount: doc.total_price * 100,
        },
        customer: doc.user_id.creditCard.customerId,
        description: "Amount Paid by Customer",
      });

      updateStatus = doc;
      updateStatus
        ? res.json({ status: 200, updateStatus, message: "Success" })
        : res.status(404).json({ status: 200, message: "User Not Found" });
    } catch (err) {
      console.log(err);
    }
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
